import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  MAX_BODY_BYTES,
  checkSharedRateLimit,
  extractTrustedClientIp,
  fireOpsAlert,
  getHeader,
  isPersistentRedisRequired,
  isProductionRuntime,
  isTrustedSameOrigin,
  readRawBody,
  resolveAllowedCorsOrigin,
  safeServerFetch,
  sanitizeInternalError,
  sanitizeText,
  sendJson,
} from './_lib/security.ts';
import { parseServerConsentCookie } from './consent-state.ts';

const ALLOWED_INDUSTRIES = new Set(['handwerk', 'dienstleistung', 'praxis_coach', 'sonstiges']);
const ALLOWED_PACKAGES = new Set(['onepager_790', 'mehrseiten_990']);
const ALLOWED_COUNTRIES = new Set(['AT', 'DE', 'CH']);
const ALLOWED_KEYS = new Set([
  'offerId',
  'variantId',
  'industry',
  'selectedPackage',
  'country',
  'existingWebsite',
  'businessNotes',
  'fullName',
  'email',
  'phone',
  'privacyAccepted',
  'consentNoticeVersion',
  'whatsappOptIn',
  'company_website_hp',
  'attribution',
]);

interface CachedIdempotencyRecord {
  fingerprint: string;
  referenceId: string;
  routingQueue: 'PRIORITY' | 'STANDARD';
  expiresAt: number;
}

const localIdempotency = new Map<string, CachedIdempotencyRecord>();
const localInFlightLocks = new Map<string, number>();

export function clearLeadCachesForTesting(): void {
  localIdempotency.clear();
  localInFlightLocks.clear();
}

async function acquireIdempotencyLock(idempKey: string): Promise<boolean> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    try {
      const resp = await safeServerFetch(
        `${upstashUrl}/set/${encodeURIComponent(`dach48h:lock:${idempKey}`)}/1/EX/30/NX`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${upstashToken}` },
        },
        2000
      );
      if (resp.ok) {
        const data = (await resp.json()) as { result?: string | null };
        return data.result === 'OK';
      }
    } catch (err) {
      console.error('[dach48h-lock-fallback]', { error: sanitizeInternalError(err) });
    }
  }

  const now = Date.now();
  if (localInFlightLocks.size > 500) {
    for (const [k, exp] of localInFlightLocks) {
      if (exp <= now) localInFlightLocks.delete(k);
    }
    if (localInFlightLocks.size > 500) localInFlightLocks.clear();
  }
  const existing = localInFlightLocks.get(idempKey);
  if (existing && existing > now) return false;
  localInFlightLocks.set(idempKey, now + 30_000);
  return true;
}

async function releaseIdempotencyLock(idempKey: string): Promise<void> {
  localInFlightLocks.delete(idempKey);
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (upstashUrl && upstashToken) {
    try {
      await safeServerFetch(
        `${upstashUrl}/del/${encodeURIComponent(`dach48h:lock:${idempKey}`)}`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${upstashToken}` },
        },
        1500
      );
    } catch (err) {
      console.error('[dach48h-lock-release-error]', { error: sanitizeInternalError(err) });
    }
  }
}

async function readIdempotencyRecord(idempKey: string): Promise<CachedIdempotencyRecord | null> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    try {
      const resp = await safeServerFetch(
        `${upstashUrl}/get/${encodeURIComponent(`dach48h:idemp:${idempKey}`)}`,
        {
          method: 'GET',
          headers: { Authorization: `Bearer ${upstashToken}` },
        },
        2000
      );
      if (resp.ok) {
        const data = (await resp.json()) as { result?: string | null };
        if (data.result) {
          return JSON.parse(data.result) as CachedIdempotencyRecord;
        }
      }
    } catch (err) {
      console.error('[dach48h-idemp-read-fallback]', { error: sanitizeInternalError(err) });
    }
  }

  const local = localIdempotency.get(idempKey);
  if (local && local.expiresAt > Date.now()) return local;
  return null;
}

async function writeIdempotencyRecord(idempKey: string, rec: CachedIdempotencyRecord): Promise<void> {
  if (localIdempotency.size > 500) localIdempotency.clear();
  localIdempotency.set(idempKey, rec);

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();
  if (upstashUrl && upstashToken) {
    try {
      await safeServerFetch(
        `${upstashUrl}/set/${encodeURIComponent(`dach48h:idemp:${idempKey}`)}/${encodeURIComponent(JSON.stringify(rec))}/EX/3600`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${upstashToken}` },
        },
        2000
      );
    } catch (err) {
      console.error('[dach48h-idemp-write-fallback]', { error: sanitizeInternalError(err) });
    }
  }
}

function sanitizeAttribution(raw: unknown): Record<string, string> {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) return {};
  const src = raw as Record<string, unknown>;
  const keys = [
    'utm_source',
    'utm_medium',
    'utm_campaign',
    'utm_content',
    'utm_term',
    'gclid',
    'fbclid',
    'li_fat_id',
    'msclkid',
    'referrer',
    'landingPath',
    'channel',
  ];
  const out: Record<string, string> = {};
  for (const k of keys) {
    const val = sanitizeText(src[k], 160);
    if (val) out[k] = val;
  }
  return out;
}

async function notifyTelegram(lead: {
  referenceId: string;
  routingQueue: 'PRIORITY' | 'STANDARD';
  fullName: string;
  email: string;
  phone: string;
  industry: string;
  selectedPackage: string;
  country: string;
  existingWebsite: string;
  businessNotes: string;
  whatsappOptIn: boolean;
  channel: string;
}): Promise<boolean> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return false;

  const pkgText =
    lead.selectedPackage === 'mehrseiten_990'
      ? '990 € netto (inkl. +200 € Mehr-Seiten-Upsell)'
      : '790 € netto (48h One-Pager)';
  const text = [
    `[${lead.routingQueue}] Neue 48h-Website-Anfrage (${lead.referenceId})`,
    `Paket: ${pkgText}`,
    `Branche: ${lead.industry} | Land: ${lead.country} | Kanal: ${lead.channel || 'direct'}`,
    `Name: ${lead.fullName}`,
    `Telefon: ${lead.phone} (WhatsApp Opt-in: ${lead.whatsappOptIn ? 'JA' : 'Nein'})`,
    `E-Mail: ${lead.email}`,
    lead.existingWebsite ? `Website: ${lead.existingWebsite}` : '',
    lead.businessNotes ? `Notiz: ${lead.businessNotes}` : '',
  ]
    .filter(Boolean)
    .join('\n');

  try {
    const resp = await safeServerFetch(
      `https://api.telegram.org/bot${token}/sendMessage`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ chat_id: chatId, text }),
      },
      4000
    );
    return resp.ok;
  } catch (err) {
    console.error('[dach48h-telegram-error]', {
      ref: lead.referenceId,
      error: sanitizeInternalError(err),
    });
    return false;
  }
}

export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  const corsOrigin = resolveAllowedCorsOrigin(req.headers);
  const corsHeaders: Record<string, string> = corsOrigin
    ? {
        'Access-Control-Allow-Origin': corsOrigin,
        'Access-Control-Allow-Credentials': 'true',
        Vary: 'Origin',
      }
    : { Vary: 'Origin' };

  if (req.method === 'OPTIONS') {
    if (!isTrustedSameOrigin(req.headers)) {
      sendJson(res, 403, { ok: false, error: 'Origin nicht zulässig.' }, corsHeaders);
      return;
    }
    res.writeHead(204, {
      ...corsHeaders,
      'Access-Control-Allow-Methods': 'POST, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, X-Idempotency-Key',
    });
    res.end();
    return;
  }

  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Methode nicht erlaubt.' }, corsHeaders);
    return;
  }

  if (!isTrustedSameOrigin(req.headers)) {
    sendJson(res, 403, { ok: false, error: 'Anfrage-Ursprung nicht zulässig.' }, corsHeaders);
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

  const clientIp = extractTrustedClientIp(req);
  const rl = await checkSharedRateLimit('lead', clientIp, 8, 600);
  if (rl.storeUnavailable) {
    sendJson(
      res,
      503,
      { ok: false, error: 'Dienst kurzzeitig nicht verfügbar. Bitte schreib direkt an info@veltorweb.com.' },
      { ...corsHeaders, 'Retry-After': String(rl.retryAfterSec) }
    );
    return;
  }
  if (!rl.allowed) {
    sendJson(
      res,
      429,
      { ok: false, error: 'Zu viele Anfragen in kurzer Zeit. Bitte warte kurz.' },
      { ...corsHeaders, 'Retry-After': String(rl.retryAfterSec) }
    );
    return;
  }

  let body: Record<string, unknown>;
  try {
    const raw = await readRawBody(req, MAX_BODY_BYTES);
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
      throw new Error('INVALID_JSON');
    }
    body = parsed as Record<string, unknown>;
  } catch (err) {
    const status = err instanceof Error && err.message === 'PAYLOAD_TOO_LARGE' ? 413 : 400;
    sendJson(res, status, { ok: false, error: 'Ungültige Anfragedaten.' }, corsHeaders);
    return;
  }

  for (const key of Object.keys(body)) {
    if (!ALLOWED_KEYS.has(key) || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      sendJson(res, 400, { ok: false, error: 'Unzulässiges Feld in der Anfrage.' }, corsHeaders);
      return;
    }
  }

  // Silent honeypot sink
  if (sanitizeText(body.company_website_hp, 120).length > 0) {
    sendJson(
      res,
      200,
      { ok: true, referenceId: `VW-${new Date().getFullYear()}-OK`, routingQueue: 'STANDARD' },
      corsHeaders
    );
    return;
  }

  const offerId = sanitizeText(body.offerId, 64) || 'dach_48h_website_790_v1';
  const variantId = sanitizeText(body.variantId, 8) === 'B' ? 'B' : 'A';
  const industry = sanitizeText(body.industry, 32);
  const selectedPackage = sanitizeText(body.selectedPackage, 32);
  const country = sanitizeText(body.country, 8);
  const fullName = sanitizeText(body.fullName, 120);
  const email = sanitizeText(body.email, 160).toLowerCase();
  const phone = sanitizeText(body.phone, 40);
  const existingWebsite = sanitizeText(body.existingWebsite, 160);
  const businessNotes = sanitizeText(body.businessNotes, 600);
  const privacyAccepted = body.privacyAccepted === true;
  const consentNoticeVersion = sanitizeText(body.consentNoticeVersion, 48) || 'dach-privacy-2026-12-v1';
  const whatsappOptIn = body.whatsappOptIn === true;
  const attribution = sanitizeAttribution(body.attribution);

  if (
    !ALLOWED_INDUSTRIES.has(industry) ||
    !ALLOWED_PACKAGES.has(selectedPackage) ||
    !ALLOWED_COUNTRIES.has(country) ||
    fullName.length < 2 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email) ||
    phone.replace(/\D/g, '').length < 7 ||
    !privacyAccepted
  ) {
    sendJson(res, 400, { ok: false, error: 'Bitte prüfe alle Pflichtfelder.' }, corsHeaders);
    return;
  }

  const idempKey = sanitizeText(getHeader(req.headers, 'x-idempotency-key'), 100);
  const fingerprint = crypto
    .createHash('sha256')
    .update(`${industry}|${selectedPackage}|${country}|${email}|${phone}`)
    .digest('hex');

  if (idempKey) {
    const existing = await readIdempotencyRecord(idempKey);
    if (existing) {
      if (existing.fingerprint !== fingerprint) {
        sendJson(res, 409, { ok: false, error: 'Abweichende Anfrage für denselben Schlüssel.' }, corsHeaders);
        return;
      }
      sendJson(
        res,
        200,
        { ok: true, referenceId: existing.referenceId, routingQueue: existing.routingQueue },
        corsHeaders
      );
      return;
    }

    if (isPersistentRedisRequired() && (!process.env.UPSTASH_REDIS_REST_URL?.trim() || !process.env.UPSTASH_REDIS_REST_TOKEN?.trim())) {
      sendJson(
        res,
        503,
        { ok: false, error: 'Dienst kurzzeitig nicht verfügbar. Bitte schreib direkt an info@veltorweb.com.' },
        corsHeaders
      );
      return;
    }

    const locked = await acquireIdempotencyLock(idempKey);
    if (!locked) {
      sendJson(res, 409, { ok: false, error: 'Anfrage wird bereits verarbeitet.' }, corsHeaders);
      return;
    }
  }

  try {
    const referenceId = `VW-${new Date().getFullYear()}-${crypto.randomBytes(3).toString('hex').toUpperCase()}`;
    const routingQueue: 'PRIORITY' | 'STANDARD' =
      selectedPackage === 'mehrseiten_990' || industry === 'handwerk' || industry === 'praxis_coach'
        ? 'PRIORITY'
        : 'STANDARD';

    const serverConsent = parseServerConsentCookie(req.headers, { clientIp });

    // The Brain: write to persistent Supabase Postgres queue FIRST before downstream notification
    let dbSaved = false;
    const supabaseUrl = process.env.SUPABASE_URL?.trim();
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
    if (supabaseUrl && supabaseKey) {
      try {
        const dbResp = await safeServerFetch(
          `${supabaseUrl}/rest/v1/dach_48h_leads`,
          {
            method: 'POST',
            headers: {
              apikey: supabaseKey,
              Authorization: `Bearer ${supabaseKey}`,
              'Content-Type': 'application/json',
              Prefer: 'return=minimal',
            },
            body: JSON.stringify({
              reference_id: referenceId,
              idempotency_key: idempKey || null,
              offer_id: offerId,
              variant_id: variantId,
              routing_queue: routingQueue,
              industry,
              selected_package: selectedPackage,
              price_net_eur: selectedPackage === 'mehrseiten_990' ? 990 : 790,
              country,
              full_name: fullName,
              email,
              phone,
              existing_website: existingWebsite,
              business_notes: businessNotes,
              privacy_accepted: privacyAccepted,
              consent_notice_version: consentNoticeVersion,
              whatsapp_opt_in: whatsappOptIn,
              server_consent: serverConsent.valid ? serverConsent.payload : null,
              attribution,
            }),
          },
          4000
        );
        dbSaved = dbResp.ok;
        if (!dbResp.ok) {
          console.error('[dach48h-supabase-error]', { ref: referenceId, status: dbResp.status });
          await fireOpsAlert('supabase_insert_failed', { ref: referenceId, status: dbResp.status });
        }
      } catch (err) {
        console.error('[dach48h-supabase-exception]', {
          ref: referenceId,
          error: sanitizeInternalError(err),
        });
        await fireOpsAlert('supabase_exception', { ref: referenceId });
      }
    }

    const telegramSent = await notifyTelegram({
      referenceId,
      routingQueue,
      fullName,
      email,
      phone,
      industry,
      selectedPackage,
      country,
      existingWebsite,
      businessNotes,
      whatsappOptIn,
      channel: attribution.channel ?? 'direct',
    });

    const hasSupabase = Boolean(supabaseUrl && supabaseKey);
    const hasTelegram = Boolean(process.env.TELEGRAM_BOT_TOKEN?.trim() && process.env.TELEGRAM_CHAT_ID?.trim());

    if (isProductionRuntime() && !hasSupabase && !hasTelegram) {
      console.error('[dach48h-no-persistence-configured]', { ref: referenceId });
      await fireOpsAlert('lead_persistence_unconfigured', { ref: referenceId });
      sendJson(
        res,
        503,
        {
          ok: false,
          error: 'Anfrage-Empfang derzeit nicht konfiguriert. Bitte schreib direkt an info@veltorweb.com.',
        },
        corsHeaders
      );
      return;
    }

    if ((hasSupabase || hasTelegram) && !dbSaved && !telegramSent) {
      await fireOpsAlert('lead_delivery_both_failed', { ref: referenceId });
      sendJson(
        res,
        503,
        {
          ok: false,
          error: 'Anfrage konnte gerade nicht gespeichert werden. Bitte schreib direkt an info@veltorweb.com.',
        },
        corsHeaders
      );
      return;
    }

    if (idempKey) {
      await writeIdempotencyRecord(idempKey, {
        fingerprint,
        referenceId,
        routingQueue,
        expiresAt: Date.now() + 3600_000,
      });
    }

    sendJson(res, 200, { ok: true, referenceId, routingQueue }, corsHeaders);
  } finally {
    if (idempKey) {
      await releaseIdempotencyLock(idempKey);
    }
  }
}
