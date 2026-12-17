import crypto from 'node:crypto';
import dns from 'node:dns/promises';
import net from 'node:net';
import type { IncomingMessage, ServerResponse } from 'node:http';

export const MAX_BODY_BYTES = 16 * 1024;
const DEFAULT_PROD_ORIGINS = ['https://veltorweb.com', 'https://www.veltorweb.com'] as const;

type DnsLookupFn = (
  hostname: string,
  options: { all: true }
) => Promise<Array<{ address: string; family: number }>>;

let activeDnsLookup: DnsLookupFn = (hostname, options) => dns.lookup(hostname, options);

export function setDnsLookupForTesting(fn: DnsLookupFn | null): void {
  activeDnsLookup = fn ?? ((hostname, options) => dns.lookup(hostname, options));
}

export function getHeader(headers: IncomingMessage['headers'], key: string): string {
  const val = headers[key.toLowerCase()];
  if (Array.isArray(val)) return val[0] ?? '';
  return typeof val === 'string' ? val : '';
}

export function sendJson(
  res: ServerResponse,
  status: number,
  body: Record<string, unknown>,
  extraHeaders: Record<string, string> = {}
): void {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store, max-age=0',
    'X-Content-Type-Options': 'nosniff',
    ...extraHeaders,
  });
  res.end(JSON.stringify(body));
}

export function isProductionRuntime(): boolean {
  return process.env.VERCEL === '1' || process.env.NODE_ENV === 'production';
}

export function resolveAllowedOrigins(): Set<string> {
  const extra = (process.env.ALLOWED_ORIGINS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);
  return new Set([...DEFAULT_PROD_ORIGINS, ...extra]);
}

export function resolveAllowedCorsOrigin(headers: IncomingMessage['headers']): string {
  const origin = getHeader(headers, 'origin').trim();
  if (!origin) return '';
  if (!isProductionRuntime() && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return origin;
  }
  return resolveAllowedOrigins().has(origin) ? origin : '';
}

export function isTrustedSameOrigin(headers: IncomingMessage['headers']): boolean {
  const origin = getHeader(headers, 'origin').trim();
  const isProd = isProductionRuntime();

  if (!origin) {
    return !isProd;
  }
  if (!isProd && /^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) {
    return true;
  }
  return resolveAllowedOrigins().has(origin);
}

/**
 * Trusted proxy IP extraction:
 * 1. Trusts x-vercel-forwarded-for (overwritten at Vercel edge).
 * 2. Trusts right-to-left x-forwarded-for ONLY when TRUST_PROXY_HOPS (1..5) is explicitly configured.
 * 3. Never trusts unauthenticated x-real-ip or leftmost x-forwarded-for.
 */
export function extractTrustedClientIp(req: IncomingMessage): string {
  const vercelIp = getHeader(req.headers, 'x-vercel-forwarded-for').split(',')[0]?.trim();
  if (vercelIp && net.isIP(vercelIp)) {
    return vercelIp;
  }

  const hopsRaw = (process.env.TRUST_PROXY_HOPS ?? '').trim();
  if (/^[1-5]$/.test(hopsRaw)) {
    const hops = Number(hopsRaw);
    const xff = getHeader(req.headers, 'x-forwarded-for')
      .split(',')
      .map((s) => s.trim())
      .filter((s) => net.isIP(s) !== 0);
    if (xff.length >= hops) {
      const target = xff[xff.length - hops];
      if (target) return target;
    }
  }

  const remote = req.socket?.remoteAddress?.trim() ?? '';
  return remote || 'unknown';
}

const EPHEMERAL_AUDIT_SALT = crypto.randomBytes(32).toString('hex');

export function hashIpForAudit(ip: string): string {
  const salt = process.env.CONSENT_SIGNING_SECRET?.trim() || EPHEMERAL_AUDIT_SALT;
  return crypto.createHash('sha256').update(`${salt}:${ip}`).digest('hex').slice(0, 16);
}

export function sanitizeText(value: unknown, maxLen: number): string {
  if (typeof value !== 'string') return '';
  let out = '';
  for (let i = 0; i < value.length && out.length < maxLen; i += 1) {
    const code = value.charCodeAt(i);
    if (code === 9 || code === 10 || code === 13 || code >= 32) {
      out += value[i];
    }
  }
  return out.trim();
}

export function sanitizeHeaderValue(value: unknown, maxLen = 200): string {
  if (typeof value !== 'string') return '';
  let out = '';
  for (let i = 0; i < value.length && out.length < maxLen; i += 1) {
    const code = value.charCodeAt(i);
    if (code >= 32 && code !== 127) {
      out += value[i];
    } else if (code === 9 || code === 10 || code === 13) {
      out += ' ';
    }
  }
  return out.replace(/\s+/g, ' ').trim().slice(0, maxLen);
}

export function sanitizeInternalError(err: unknown): string {
  const raw =
    err instanceof Error
      ? `${err.name}: ${err.message}`
      : typeof err === 'string'
        ? err
        : 'InternalError';
  // Cap length BEFORE regex scrubbing to prevent ReDoS on huge upstream payloads
  const bounded = raw.slice(0, 1000);
  return bounded
    .replace(/[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi, '[REDACTED_EMAIL]')
    .replace(/\+?\d[\d\s()-]{6,}\d/g, '[REDACTED_PHONE]')
    .replace(/Bearer\s+[A-Za-z0-9._~+/-]+=*/gi, 'Bearer [REDACTED]')
    .replace(/bot\d+:[A-Za-z0-9_-]{20,}/g, 'bot[REDACTED]')
    .slice(0, 300);
}

export async function readRawBody(req: IncomingMessage, maxBytes = MAX_BODY_BYTES): Promise<string> {
  const chunks: Buffer[] = [];
  let total = 0;
  for await (const chunk of req) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    total += buf.length;
    if (total > maxBytes) {
      throw new Error('PAYLOAD_TOO_LARGE');
    }
    chunks.push(buf);
  }
  return Buffer.concat(chunks).toString('utf8');
}

function isBlockedIpv4(ip: string): boolean {
  const parts = ip.split('.').map(Number);
  if (parts.length !== 4 || parts.some((n) => !Number.isInteger(n) || n < 0 || n > 255)) {
    return true;
  }
  const [a, b] = parts as [number, number, number, number];
  if (a === 0 || a === 10 || a === 127) return true;
  if (a === 100 && b >= 64 && b <= 127) return true; // CGNAT 100.64.0.0/10
  if (a === 169 && b === 254) return true; // Link-local / cloud metadata
  if (a === 172 && b >= 16 && b <= 31) return true;
  if (a === 192 && b === 168) return true;
  if (a >= 224) return true;
  return false;
}

function extractMappedIpv4FromIpv6(normalized: string): string | null {
  const dotted = normalized.match(/^(?:::|(?:0+:){1,5}:?)ffff:(\d+\.\d+\.\d+\.\d+)$/);
  if (dotted?.[1]) return dotted[1];

  const hexPair = normalized.match(/^(?:::|(?:0+:){1,5}:?)ffff:([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (hexPair?.[1] && hexPair[2]) {
    const hi = Number.parseInt(hexPair[1], 16);
    const lo = Number.parseInt(hexPair[2], 16);
    return `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
  }

  // NAT64 well-known prefix 64:ff9b::/96 (RFC 6052)
  const nat64Hex = normalized.match(/^64:ff9b::([0-9a-f]{1,4}):([0-9a-f]{1,4})$/);
  if (nat64Hex?.[1] && nat64Hex[2]) {
    const hi = Number.parseInt(nat64Hex[1], 16);
    const lo = Number.parseInt(nat64Hex[2], 16);
    return `${(hi >> 8) & 255}.${hi & 255}.${(lo >> 8) & 255}.${lo & 255}`;
  }
  return null;
}

export function isBlockedIpAddress(ip: string): boolean {
  const normalized = ip.trim().toLowerCase().replace(/^\[|\]$/g, '');
  if (!normalized) return true;
  if (net.isIPv4(normalized)) return isBlockedIpv4(normalized);
  if (net.isIPv6(normalized)) {
    if (normalized === '::' || normalized === '::1') return true;
    if (normalized.startsWith('fe80:') || normalized.startsWith('fc') || normalized.startsWith('fd')) {
      return true;
    }
    const mappedV4 = extractMappedIpv4FromIpv6(normalized);
    if (mappedV4) return isBlockedIpv4(mappedV4);
    return false;
  }
  return true;
}

const BLOCKED_HOSTNAMES = new Set([
  'localhost',
  'metadata.google.internal',
  'metadata.aws.internal',
  'instance-data',
]);

async function assertHostResolvesPublic(hostname: string): Promise<void> {
  const lower = hostname.trim().toLowerCase().replace(/\.$/, '');
  if (!lower || BLOCKED_HOSTNAMES.has(lower) || lower.endsWith('.local') || lower.endsWith('.internal')) {
    throw new Error('SSRF_BLOCKED_HOST');
  }
  if (net.isIP(lower.replace(/^\[|\]$/g, ''))) {
    if (isBlockedIpAddress(lower)) {
      throw new Error('SSRF_BLOCKED_IP');
    }
    return;
  }
  const records = await activeDnsLookup(lower, { all: true });
  if (!records || records.length === 0) {
    throw new Error('SSRF_DNS_EMPTY');
  }
  for (const rec of records) {
    if (isBlockedIpAddress(rec.address)) {
      throw new Error('SSRF_BLOCKED_IP');
    }
  }
}

/**
 * SSRF-hardened server fetch:
 * - HTTPS only, redirect: 'error'
 * - Pre- AND post-connection DNS resolution check against private/CGNAT/loopback/metadata IP ranges
 */
export async function safeServerFetch(
  rawUrl: string,
  init: RequestInit = {},
  timeoutMs = 5000
): Promise<Response> {
  let parsed: URL;
  try {
    parsed = new URL(rawUrl);
  } catch {
    throw new Error('SSRF_INVALID_URL');
  }
  if (parsed.protocol !== 'https:') {
    throw new Error('SSRF_HTTPS_REQUIRED');
  }
  await assertHostResolvesPublic(parsed.hostname);

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const response = await fetch(parsed.toString(), {
      ...init,
      redirect: 'error',
      signal: controller.signal,
    });
    // Re-verify DNS post-connection to guard against short-TTL DNS rebinding
    await assertHostResolvesPublic(parsed.hostname);
    return response;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * Atomic shared rate limit via Upstash Redis Lua script (INCR + EXPIRE + TTL in one atomic op),
 * falling back to bounded in-memory sliding counter with explicit log warning.
 */
const localRateBuckets = new Map<string, { count: number; resetAt: number }>();

export function clearLocalRateBucketsForTesting(): void {
  localRateBuckets.clear();
}

const ATOMIC_RATE_LIMIT_LUA =
  'local c = redis.call("INCR", KEYS[1]); if c == 1 then redis.call("EXPIRE", KEYS[1], ARGV[1]); end; local t = redis.call("TTL", KEYS[1]); return {c, t};';

export function isPersistentRedisRequired(): boolean {
  return (process.env.REQUIRE_PERSISTENT_REDIS ?? '').trim().toLowerCase() === 'true';
}

export async function checkSharedRateLimit(
  namespace: string,
  ip: string,
  maxRequests: number,
  windowSec: number
): Promise<{ allowed: boolean; retryAfterSec: number; remaining: number; storeUnavailable?: boolean }> {
  const keyHash = crypto.createHash('sha256').update(`${namespace}:${ip}`).digest('hex').slice(0, 20);
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    try {
      const redisKey = `dach48h:rl:${namespace}:${keyHash}`;
      const resp = await safeServerFetch(
        `${upstashUrl}/eval`,
        {
          method: 'POST',
          headers: {
            Authorization: `Bearer ${upstashToken}`,
            'Content-Type': 'application/json',
          },
          body: JSON.stringify([ATOMIC_RATE_LIMIT_LUA, 1, redisKey, windowSec]),
        },
        2500
      );
      if (resp.ok) {
        const data = (await resp.json()) as { result?: [number, number] };
        const count = Number(data.result?.[0] ?? 1);
        const ttl = Math.max(1, Number(data.result?.[1] ?? windowSec));
        return {
          allowed: count <= maxRequests,
          retryAfterSec: ttl,
          remaining: Math.max(0, maxRequests - count),
        };
      }
    } catch (err) {
      console.error('[dach48h-ratelimit-local-fallback]', {
        namespace,
        reason: sanitizeInternalError(err),
      });
    }
  } else if (isProductionRuntime()) {
    console.error('[dach48h-ratelimit-local-fallback]', {
      namespace,
      reason: 'UPSTASH_REDIS_REST_URL/TOKEN not configured',
    });
  }

  if (isPersistentRedisRequired()) {
    return { allowed: false, retryAfterSec: 30, remaining: 0, storeUnavailable: true };
  }

  const now = Date.now();
  if (localRateBuckets.size > 500) {
    for (const [k, v] of localRateBuckets) {
      if (v.resetAt <= now) localRateBuckets.delete(k);
    }
    if (localRateBuckets.size > 500) localRateBuckets.clear();
  }

  const bucketKey = `${namespace}:${keyHash}`;
  const current = localRateBuckets.get(bucketKey);
  if (!current || current.resetAt <= now) {
    localRateBuckets.set(bucketKey, { count: 1, resetAt: now + windowSec * 1000 });
    return {
      allowed: true,
      retryAfterSec: windowSec,
      remaining: Math.max(0, maxRequests - 1),
    };
  }

  current.count += 1;
  const retryAfterSec = Math.max(1, Math.ceil((current.resetAt - now) / 1000));
  return {
    allowed: current.count <= maxRequests,
    retryAfterSec,
    remaining: Math.max(0, maxRequests - current.count),
  };
}

/**
 * Constant-time HMAC-SHA256 webhook verification with replay timestamp window (±300s).
 * Rejects weak/short secrets (< 32 chars) to prevent empty/default secret footguns.
 */
export function verifyHmacSignature(params: {
  rawBody: string;
  signatureHeader: string;
  timestampHeader: string;
  secret: string | undefined;
  maxSkewSec?: number;
  nowSec?: number;
}): { ok: boolean; reason: string } {
  const { rawBody, signatureHeader, timestampHeader, secret, maxSkewSec = 300 } = params;
  if (!secret || secret.trim().length < 32) {
    return { ok: false, reason: 'SECRET_UNCONFIGURED_OR_WEAK' };
  }

  const tsStr = timestampHeader.trim();
  if (!/^\d{10,13}$/.test(tsStr)) {
    return { ok: false, reason: 'INVALID_TIMESTAMP' };
  }
  const tsNum = tsStr.length === 13 ? Math.floor(Number(tsStr) / 1000) : Number(tsStr);
  const nowSec = params.nowSec ?? Math.floor(Date.now() / 1000);
  if (!Number.isSafeInteger(tsNum) || Math.abs(nowSec - tsNum) > maxSkewSec) {
    return { ok: false, reason: 'TIMESTAMP_EXPIRED' };
  }

  const providedHex = signatureHeader.trim().replace(/^sha256=/i, '').toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(providedHex)) {
    return { ok: false, reason: 'INVALID_SIGNATURE_FORMAT' };
  }

  const expectedHex = crypto
    .createHmac('sha256', secret.trim())
    .update(`${tsStr}.${rawBody}`, 'utf8')
    .digest('hex');

  const a = Buffer.from(providedHex, 'hex');
  const b = Buffer.from(expectedHex, 'hex');
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) {
    return { ok: false, reason: 'SIGNATURE_MISMATCH' };
  }

  return { ok: true, reason: 'OK' };
}

export async function fireOpsAlert(event: string, detail: Record<string, string | number>): Promise<void> {
  const alertUrl = process.env.ALERT_WEBHOOK_URL?.trim();
  if (!alertUrl) return;
  try {
    await safeServerFetch(
      alertUrl,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          service: 'dach-48h-website',
          event,
          timestamp: new Date().toISOString(),
          detail,
        }),
      },
      2500
    );
  } catch (err) {
    console.error('[dach48h-alert-failed]', { event, error: sanitizeInternalError(err) });
  }
}
