import crypto from 'node:crypto';
import type { IncomingMessage, ServerResponse } from 'node:http';
import {
  MAX_BODY_BYTES,
  checkSharedRateLimit,
  extractTrustedClientIp,
  fireOpsAlert,
  getHeader,
  isPersistentRedisRequired,
  readRawBody,
  safeServerFetch,
  sanitizeInternalError,
  sanitizeText,
  sendJson,
  verifyHmacSignature,
} from './_lib/security.ts';

const ALLOWED_EVENTS = new Set([
  'check_scheduled',
  'payment_50_received',
  'preview_sent',
  'site_live',
  'lead_cancelled',
]);
const ALLOWED_KEYS = new Set(['eventId', 'eventType', 'referenceId']);
const localReplayCache = new Map<string, number>();

export function clearWebhookReplayCacheForTesting(): void {
  localReplayCache.clear();
}

async function claimReplayKey(replayKey: string): Promise<'claimed' | 'duplicate' | 'unavailable'> {
  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL?.trim();
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN?.trim();

  if (upstashUrl && upstashToken) {
    try {
      const resp = await safeServerFetch(
        `${upstashUrl}/set/${encodeURIComponent(`dach48h:wh:${replayKey}`)}/1/EX/600/NX`,
        {
          method: 'POST',
          headers: { Authorization: `Bearer ${upstashToken}` },
        },
        2500
      );
      if (resp.ok) {
        const data = (await resp.json()) as { result?: string | null };
        return data.result === 'OK' ? 'claimed' : 'duplicate';
      }
    } catch (err) {
      console.error('[dach48h-webhook-replay-fallback]', { error: sanitizeInternalError(err) });
    }
  }

  if (isPersistentRedisRequired()) {
    return 'unavailable';
  }

  const now = Date.now();
  if (localReplayCache.size > 500) {
    for (const [k, exp] of localReplayCache) {
      if (exp <= now) localReplayCache.delete(k);
    }
    if (localReplayCache.size > 500) localReplayCache.clear();
  }
  const existing = localReplayCache.get(replayKey);
  if (existing && existing > now) return 'duplicate';
  localReplayCache.set(replayKey, now + 600_000);
  return 'claimed';
}

async function persistWebhookStatus(params: {
  referenceId: string;
  eventType: string;
  eventId: string;
}): Promise<{ persisted: boolean; configured: boolean }> {
  const supabaseUrl = process.env.SUPABASE_URL?.trim();
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.trim();
  if (!supabaseUrl || !supabaseKey) {
    return { persisted: false, configured: false };
  }

  try {
    const resp = await safeServerFetch(
      `${supabaseUrl}/rest/v1/dach_48h_leads?reference_id=eq.${encodeURIComponent(params.referenceId)}`,
      {
        method: 'PATCH',
        headers: {
          apikey: supabaseKey,
          Authorization: `Bearer ${supabaseKey}`,
          'Content-Type': 'application/json',
          Prefer: 'return=minimal',
        },
        body: JSON.stringify({
          project_status: params.eventType,
          last_webhook_event_id: params.eventId,
        }),
      },
      4000
    );
    return { persisted: resp.ok, configured: true };
  } catch (err) {
    console.error('[dach48h-webhook-db-error]', {
      ref: params.referenceId,
      error: sanitizeInternalError(err),
    });
    return { persisted: false, configured: true };
  }
}

/**
 * HMAC-SHA256 verified webhook endpoint for payment/project status updates
 * (e.g. Stripe/Make/CRM -> 50% deposit confirmed / preview ready / live).
 */
export default async function handler(req: IncomingMessage, res: ServerResponse): Promise<void> {
  if (req.method !== 'POST') {
    sendJson(res, 405, { ok: false, error: 'Methode nicht erlaubt.' });
    return;
  }

  const contentType = getHeader(req.headers, 'content-type').split(';')[0]?.trim().toLowerCase();
  if (contentType !== 'application/json') {
    sendJson(res, 415, { ok: false, error: 'Nur application/json zulässig.' });
    return;
  }

  const contentLength = Number(getHeader(req.headers, 'content-length') || '0');
  if (Number.isFinite(contentLength) && contentLength > MAX_BODY_BYTES) {
    sendJson(res, 413, { ok: false, error: 'Payload zu groß.' });
    return;
  }

  const rl = await checkSharedRateLimit('webhook', extractTrustedClientIp(req), 30, 300);
  if (rl.storeUnavailable) {
    sendJson(res, 503, { ok: false, error: 'Replay-Store nicht verfügbar.' });
    return;
  }
  if (!rl.allowed) {
    sendJson(res, 429, { ok: false, error: 'Rate-Limit erreicht.' }, { 'Retry-After': String(rl.retryAfterSec) });
    return;
  }

  let rawBody: string;
  try {
    rawBody = await readRawBody(req, MAX_BODY_BYTES);
  } catch {
    sendJson(res, 413, { ok: false, error: 'Payload zu groß.' });
    return;
  }

  const sigCheck = verifyHmacSignature({
    rawBody,
    signatureHeader: getHeader(req.headers, 'x-webhook-signature'),
    timestampHeader: getHeader(req.headers, 'x-webhook-timestamp'),
    secret: process.env.WEBHOOK_SIGNING_SECRET,
  });

  if (!sigCheck.ok) {
    sendJson(res, 401, { ok: false, error: 'Ungültige Webhook-Signatur.' });
    return;
  }

  let parsed: Record<string, unknown>;
  try {
    const json: unknown = JSON.parse(rawBody);
    if (!json || typeof json !== 'object' || Array.isArray(json)) throw new Error('INVALID_JSON');
    parsed = json as Record<string, unknown>;
  } catch {
    sendJson(res, 400, { ok: false, error: 'Ungültiges JSON.' });
    return;
  }

  for (const key of Object.keys(parsed)) {
    if (!ALLOWED_KEYS.has(key) || key === '__proto__' || key === 'constructor' || key === 'prototype') {
      sendJson(res, 400, { ok: false, error: 'Unzulässiges Feld.' });
      return;
    }
  }

  const eventId = sanitizeText(parsed.eventId, 80);
  const eventType = sanitizeText(parsed.eventType, 40);
  const referenceId = sanitizeText(parsed.referenceId, 60);

  if (
    eventId.length < 4 ||
    !ALLOWED_EVENTS.has(eventType) ||
    !/^VW-\d{4}-[A-Z0-9]{4,12}$/.test(referenceId)
  ) {
    sendJson(res, 400, { ok: false, error: 'Ungültige Event-Felder.' });
    return;
  }

  const replayHash = crypto.createHash('sha256').update(`${eventId}:${referenceId}`).digest('hex').slice(0, 24);
  const claimState = await claimReplayKey(replayHash);
  if (claimState === 'unavailable') {
    sendJson(res, 503, { ok: false, error: 'Replay-Schutz derzeit nicht verfügbar.' });
    return;
  }
  if (claimState === 'duplicate') {
    sendJson(res, 409, { ok: false, error: 'Webhook-Event bereits verarbeitet.' });
    return;
  }

  const dbResult = await persistWebhookStatus({ referenceId, eventType, eventId });
  if (dbResult.configured && !dbResult.persisted) {
    await fireOpsAlert('webhook_status_db_failed', { ref: referenceId, eventType });
    sendJson(res, 502, { ok: false, error: 'Status-Update konnte nicht gespeichert werden.' });
    return;
  }

  console.info('[dach48h-webhook-accepted]', { eventType, referenceId, persisted: dbResult.persisted });
  sendJson(res, 200, { ok: true, eventType, referenceId, persisted: dbResult.persisted });
}
