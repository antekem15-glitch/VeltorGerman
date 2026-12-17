import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  MAX_BODY_BYTES,
  checkSharedRateLimit,
  extractTrustedClientIp,
  getHeader,
  hashIpForAudit,
  isProductionRuntime,
  isTrustedSameOrigin,
  readRawBody,
  resolveAllowedCorsOrigin,
  sendJson,
} from './_lib/security.ts';

const COOKIE_MAX_AGE_SEC = 180 * 24 * 60 * 60; // 180 days
const DEFAULT_MIGRATION_DEADLINE = '2026-12-31T23:59:59Z';

export interface SignedConsentPayload {
  v: 1;
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

export interface ParsedConsentResult {
  valid: boolean;
  needsResign: boolean;
  isLegacyUnsigned: boolean;
  legacyExpired: boolean;
  payload: SignedConsentPayload | null;
}

function getCookieName(): string {
  return isProductionRuntime() ? '__Host-consent_v1' : 'consent_v1';
}

function getActiveSecret(): string {
  const s = process.env.CONSENT_SIGNING_SECRET?.trim() ?? '';
  if (s.length >= 32) return s;
  if (isProductionRuntime()) return '';
  return 'dev-only-dach48h-consent-signing-secret-32chars-min';
}

function getPreviousSecret(): string {
  const s = process.env.CONSENT_SIGNING_SECRET_PREVIOUS?.trim() ?? '';
  return s.length >= 32 ? s : '';
}

function getMigrationDeadlineMs(): number {
  const raw = process.env.CONSENT_MIGRATION_UNTIL?.trim() || DEFAULT_MIGRATION_DEADLINE;
  const parsed = Date.parse(raw);
  return Number.isFinite(parsed) ? parsed : Date.parse(DEFAULT_MIGRATION_DEADLINE);
}

function signPayload(encodedPayload: string, secret: string): string {
  return crypto.createHmac('sha256', secret).update(encodedPayload, 'utf8').digest('base64url');
}

function constantTimeEqualB64(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  return bufA.length === bufB.length && crypto.timingSafeEqual(bufA, bufB);
}

function encodeSignedCookie(payload: SignedConsentPayload, secret: string): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = signPayload(encoded, secret);
  return `${encoded}.${sig}`;
}

function buildSetCookieHeader(value: string): string {
  const name = getCookieName();
  const base = `${name}=${value}; Path=/; Max-Age=${COOKIE_MAX_AGE_SEC}; HttpOnly; SameSite=Lax`;
  return isProductionRuntime() ? `${base}; Secure` : base;
}

function readCookieValue(cookieHeader: string, targetName: string): string | null {
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const k = part.slice(0, idx).trim();
    const v = part.slice(idx + 1).trim();
    if (k === targetName) return v;
  }
  return null;
}

function validatePayloadObject(obj: unknown): SignedConsentPayload | null {
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) return null;
  const rec = obj as Record<string, unknown>;
  if (typeof rec.analytics !== 'boolean' || typeof rec.marketing !== 'boolean') return null;
  const updatedAt =
    typeof rec.updatedAt === 'string' && !Number.isNaN(Date.parse(rec.updatedAt))
      ? rec.updatedAt
      : new Date().toISOString();
  return {
    v: 1,
    analytics: rec.analytics,
    marketing: rec.marketing,
    updatedAt,
  };
}

export function parseServerConsentCookie(
  headers: IncomingMessage['headers'],
  opts: { clientIp?: string; nowMs?: number } = {}
): ParsedConsentResult {
  const cookieHeader = getHeader(headers, 'cookie');
  const raw =
    readCookieValue(cookieHeader, getCookieName()) ??
    readCookieValue(cookieHeader, 'consent_v1');

  if (!raw) {
    return { valid: false, needsResign: false, isLegacyUnsigned: false, legacyExpired: false, payload: null };
  }

  const activeSecret = getActiveSecret();
  const prevSecret = getPreviousSecret();
  const dotIdx = raw.indexOf('.');

  // Legacy unsigned JSON cookie migration path (14-day window)
  if (dotIdx === -1) {
    try {
      const decoded = JSON.parse(decodeURIComponent(raw)) as unknown;
      const payload = validatePayloadObject(decoded);
      if (!payload) {
        return { valid: false, needsResign: false, isLegacyUnsigned: true, legacyExpired: true, payload: null };
      }
      const nowMs = opts.nowMs ?? Date.now();
      const deadlineMs = getMigrationDeadlineMs();
      if (nowMs > deadlineMs) {
        return { valid: false, needsResign: false, isLegacyUnsigned: true, legacyExpired: true, payload: null };
      }
      console.info('[dach48h-consent-legacy-migration]', {
        ipHash: hashIpForAudit(opts.clientIp ?? 'unknown'),
        analytics: payload.analytics,
        marketing: payload.marketing,
      });
      return { valid: true, needsResign: true, isLegacyUnsigned: true, legacyExpired: false, payload };
    } catch {
      return { valid: false, needsResign: false, isLegacyUnsigned: true, legacyExpired: true, payload: null };
    }
  }

  const encoded = raw.slice(0, dotIdx);
  const providedSig = raw.slice(dotIdx + 1);
  if (!encoded || !providedSig || !activeSecret) {
    return { valid: false, needsResign: false, isLegacyUnsigned: false, legacyExpired: false, payload: null };
  }

  const matchesActive = constantTimeEqualB64(providedSig, signPayload(encoded, activeSecret));
  const matchesPrev =
    !matchesActive && prevSecret
      ? constantTimeEqualB64(providedSig, signPayload(encoded, prevSecret))
      : false;

  if (!matchesActive && !matchesPrev) {
    return { valid: false, needsResign: false, isLegacyUnsigned: false, legacyExpired: false, payload: null };
  }

  try {
    const parsedJson = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as unknown;
    const payload = validatePayloadObject(parsedJson);
    if (!payload) {
      return { valid: false, needsResign: false, isLegacyUnsigned: false, legacyExpired: false, payload: null };
    }
    return {
      valid: true,
      needsResign: matchesPrev,
      isLegacyUnsigned: false,
      legacyExpired: false,
      payload,
    };
  } catch {
    return { valid: false, needsResign: false, isLegacyUnsigned: false, legacyExpired: false, payload: null };
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const corsOrigin = resolveAllowedCorsOrigin(req.headers);
  const corsHeaders: Record<string, string> = corsOrigin
    ? { 'Access-Control-Allow-Origin': corsOrigin, 'Access-Control-Allow-Credentials': 'true', Vary: 'Origin' }
    : { Vary: 'Origin' };

  if (req.method === 'OPTIONS') {
    if (!isTrustedSameOrigin(req.headers)) {
      sendJson(res, 403, { ok: false, error: 'Origin nicht zulässig.' }, corsHeaders);
      return;
    }
    res.writeHead(204, {
      ...corsHeaders,
      'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type',
    });
    res.end();
    return;
  }

  const secFetchSite = getHeader(req.headers, 'sec-fetch-site').trim().toLowerCase();
  if (secFetchSite === 'cross-site' || (getHeader(req.headers, 'origin') && !isTrustedSameOrigin(req.headers))) {
    sendJson(res, 403, { ok: false, error: 'Cross-Site-Anfrage nicht zulässig.' }, corsHeaders);
    return;
  }

  const clientIp = extractTrustedClientIp(req);
  const rl = await checkSharedRateLimit('consent', clientIp, 30, 300);
  if (rl.storeUnavailable) {
    sendJson(res, 503, { ok: false, error: 'Dienst kurzzeitig nicht verfügbar.' }, corsHeaders);
    return;
  }
  if (!rl.allowed) {
    sendJson(
      res,
      429,
      { ok: false, error: 'Zu viele Anfragen.' },
      { ...corsHeaders, 'Retry-After': String(rl.retryAfterSec) }
    );
    return;
  }

  const activeSecret = getActiveSecret();
  if (!activeSecret) {
    sendJson(res, 503, { ok: false, error: 'Consent-Signatur nicht konfiguriert.' }, corsHeaders);
    return;
  }

  if (req.method === 'GET') {
    if (isProductionRuntime() && secFetchSite && secFetchSite !== 'same-origin') {
      sendJson(res, 403, { ok: false, error: 'Nur Same-Origin-Abruf zulässig.' }, corsHeaders);
      return;
    }
    const parsed = parseServerConsentCookie(req.headers, { clientIp });
    if (parsed.legacyExpired) {
      sendJson(res, 400, { ok: false, error: 'Unsignierter Consent-Cookie abgelaufen.' }, corsHeaders);
      return;
    }
    if (!parsed.valid || !parsed.payload) {
      sendJson(res, 200, { ok: true, consent: null }, corsHeaders);
      return;
    }
    const headers: Record<string, string> = { ...corsHeaders };
    if (parsed.needsResign) {
      headers['Set-Cookie'] = buildSetCookieHeader(encodeSignedCookie(parsed.payload, activeSecret));
    }
    sendJson(res, 200, { ok: true, consent: parsed.payload, rotated: parsed.needsResign }, headers);
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Methode nicht erlaubt.' }, corsHeaders);
    return;
  }

  if (!isTrustedSameOrigin(req.headers)) {
    sendJson(res, 403, { ok: false, error: 'Origin nicht zulässig.' }, corsHeaders);
    return;
  }

  const contentType = getHeader(req.headers, 'content-type').split(';')[0]?.trim().toLowerCase();
  if (contentType !== 'application/json') {
    sendJson(res, 415, { ok: false, error: 'Nur application/json zulässig.' }, corsHeaders);
    return;
  }

  const contentLength = Number(getHeader(req.headers, 'content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    sendJson(res, 413, { ok: false, error: 'Anfrage zu groß.' }, corsHeaders);
    return;
  }

  let body: Record<string, unknown>;
  try {
    const raw = await readRawBody(req, 4096);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('INVALID_JSON');
    }
    body = parsed as Record<string, unknown>;
  } catch {
    sendJson(res, 400, { ok: false, error: 'Ungültige Consent-Daten.' }, corsHeaders);
    return;
  }

  const allowedKeys = new Set(['analytics', 'marketing']);
  for (const k of Object.keys(body)) {
    if (!allowedKeys.has(k)) {
      sendJson(res, 400, { ok: false, error: 'Unzulässiges Feld.' }, corsHeaders);
      return;
    }
  }

  if (typeof body.analytics !== 'boolean' || typeof body.marketing !== 'boolean') {
    sendJson(res, 400, { ok: false, error: 'analytics und marketing müssen boolean sein.' }, corsHeaders);
    return;
  }

  const payload: SignedConsentPayload = {
    v: 1,
    analytics: body.analytics,
    marketing: body.marketing,
    updatedAt: new Date().toISOString(),
  };
  const cookieHeader = buildSetCookieHeader(encodeSignedCookie(payload, activeSecret));
  sendJson(res, 200, { ok: true, consent: payload }, { ...corsHeaders, 'Set-Cookie': cookieHeader });
}
