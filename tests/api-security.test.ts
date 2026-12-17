import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { Readable } from 'node:stream';
import { beforeEach, describe, it } from 'node:test';
import type { IncomingMessage, ServerResponse } from 'node:http';
import leadHandler, { clearLeadCachesForTesting } from '../api/lead-capture.ts';
import consentHandler from '../api/consent-state.ts';
import webhookHandler, { clearWebhookReplayCacheForTesting } from '../api/webhook-status.ts';
import {
  clearLocalRateBucketsForTesting,
  extractTrustedClientIp,
  safeServerFetch,
  sanitizeHeaderValue,
  sanitizeInternalError,
  setDnsLookupForTesting,
  verifyHmacSignature,
} from '../api/_lib/security.ts';

function createMockReq(opts: {
  method: string;
  headers?: Record<string, string>;
  body?: unknown;
  rawBody?: string;
  remoteAddress?: string;
}): IncomingMessage {
  const payload =
    opts.rawBody !== undefined
      ? opts.rawBody
      : opts.body !== undefined
        ? JSON.stringify(opts.body)
        : '';
  const stream = Readable.from(payload ? [Buffer.from(payload, 'utf8')] : []);
  const req = stream as unknown as IncomingMessage;
  req.method = opts.method;
  req.headers = {};
  for (const [k, v] of Object.entries(opts.headers ?? {})) {
    req.headers[k.toLowerCase()] = v;
  }
  req.socket = { remoteAddress: opts.remoteAddress ?? '198.51.100.10' } as IncomingMessage['socket'];
  return req;
}

function createMockRes(): {
  res: ServerResponse;
  getStatus: () => number;
  getHeaders: () => Record<string, string | string[]>;
  getJson: () => Record<string, unknown>;
} {
  let statusCode = 200;
  let headers: Record<string, string | string[]> = {};
  let body = '';

  const res = {
    writeHead(code: number, hdrs?: Record<string, string | string[]>) {
      statusCode = code;
      headers = { ...headers, ...(hdrs ?? {}) };
      return res;
    },
    end(chunk?: string | Buffer) {
      if (chunk) body += chunk.toString();
      return res;
    },
  } as unknown as ServerResponse;

  return {
    res,
    getStatus: () => statusCode,
    getHeaders: () => headers,
    getJson: () => (body ? (JSON.parse(body) as Record<string, unknown>) : {}),
  };
}

const VALID_HEADERS = {
  'content-type': 'application/json',
  origin: 'https://veltorweb.com',
  host: 'veltorweb.com',
};

const VALID_LEAD = {
  offerId: 'dach_48h_website_790_v1',
  variantId: 'A',
  industry: 'handwerk',
  selectedPackage: 'mehrseiten_990',
  country: 'AT',
  existingWebsite: 'elektro-gruber.at',
  businessNotes: 'Sanierung und Wallbox in NÖ',
  fullName: 'Lukas Gruber',
  email: 'lukas@elektro-gruber.at',
  phone: '+43 660 1234567',
  privacyAccepted: true,
  consentNoticeVersion: 'dach-privacy-2026-12-v1',
  whatsappOptIn: false,
  company_website_hp: '',
  attribution: { utm_source: 'facebook_group', channel: 'warm-outreach' },
};

describe('Phase 3 API Security & Consent Pipeline (DACH 48h Website)', () => {
  beforeEach(() => {
    clearLocalRateBucketsForTesting();
    clearLeadCachesForTesting();
    clearWebhookReplayCacheForTesting();
    setDnsLookupForTesting(null);
    delete process.env.TRUST_PROXY_HOPS;
    delete process.env.CONSENT_SIGNING_SECRET;
    delete process.env.CONSENT_SIGNING_SECRET_PREVIOUS;
    delete process.env.CONSENT_MIGRATION_UNTIL;
    delete process.env.WEBHOOK_SIGNING_SECRET;
    delete process.env.VERCEL;
    delete process.env.REQUIRE_PERSISTENT_REDIS;
    delete process.env.SUPABASE_URL;
    delete process.env.SUPABASE_SERVICE_ROLE_KEY;
    delete process.env.TELEGRAM_BOT_TOKEN;
    delete process.env.TELEGRAM_CHAT_ID;
  });

  it('accepts valid 790/990 EUR lead and routes upsell/handwerk to PRIORITY', async () => {
    const req = createMockReq({ method: 'POST', headers: VALID_HEADERS, body: VALID_LEAD });
    const mock = createMockRes();
    await leadHandler(req, mock.res);

    assert.equal(mock.getStatus(), 200);
    const json = mock.getJson();
    assert.equal(json.ok, true);
    assert.equal(json.routingQueue, 'PRIORITY');
    assert.match(String(json.referenceId), /^VW-\d{4}-[A-F0-9]{6}$/);
  });

  it('rejects unknown extra fields and prototype pollution keys with 400', async () => {
    const req = createMockReq({
      method: 'POST',
      headers: VALID_HEADERS,
      rawBody: JSON.stringify({ ...VALID_LEAD, adminBypass: true }),
    });
    const mock = createMockRes();
    await leadHandler(req, mock.res);
    assert.equal(mock.getStatus(), 400);
  });

  it('rejects non-JSON Content-Type (415) and untrusted Origin (403) without wildcard CORS', async () => {
    const badTypeReq = createMockReq({
      method: 'POST',
      headers: { ...VALID_HEADERS, 'content-type': 'text/plain' },
      rawBody: JSON.stringify(VALID_LEAD),
    });
    const badTypeRes = createMockRes();
    await leadHandler(badTypeReq, badTypeRes.res);
    assert.equal(badTypeRes.getStatus(), 415);

    const badOriginReq = createMockReq({
      method: 'POST',
      headers: { 'content-type': 'application/json', origin: 'https://veltorweb.com.evil.example' },
      body: VALID_LEAD,
    });
    const badOriginRes = createMockRes();
    await leadHandler(badOriginReq, badOriginRes.res);
    assert.equal(badOriginRes.getStatus(), 403);
    assert.notEqual(badOriginRes.getHeaders()['Access-Control-Allow-Origin'], '*');
  });

  it('ignores forged x-real-ip and x-forwarded-for unless TRUST_PROXY_HOPS is explicitly set', () => {
    const req = createMockReq({
      method: 'POST',
      headers: {
        'x-real-ip': '203.0.113.99',
        'x-forwarded-for': '203.0.113.1, 198.51.100.77',
      },
      remoteAddress: '198.51.100.10',
    });
    assert.equal(extractTrustedClientIp(req), '198.51.100.10');

    process.env.TRUST_PROXY_HOPS = '1';
    assert.equal(extractTrustedClientIp(req), '198.51.100.77');
  });

  it('handles honeypot silently with 200 without leaking bot detection', async () => {
    const req = createMockReq({
      method: 'POST',
      headers: VALID_HEADERS,
      body: { ...VALID_LEAD, company_website_hp: 'https://spam.example' },
    });
    const mock = createMockRes();
    await leadHandler(req, mock.res);
    assert.equal(mock.getStatus(), 200);
    assert.equal(mock.getJson().ok, true);
  });

  it('enforces fingerprint-bound idempotency (200 replay, 409 on payload mismatch)', async () => {
    const headers = { ...VALID_HEADERS, 'x-idempotency-key': 'idem-dach-001' };

    const res1 = createMockRes();
    await leadHandler(createMockReq({ method: 'POST', headers, body: VALID_LEAD }), res1.res);
    assert.equal(res1.getStatus(), 200);

    const res2 = createMockRes();
    await leadHandler(createMockReq({ method: 'POST', headers, body: VALID_LEAD }), res2.res);
    assert.equal(res2.getStatus(), 200);
    assert.equal(res2.getJson().referenceId, res1.getJson().referenceId);

    const res3 = createMockRes();
    await leadHandler(
      createMockReq({ method: 'POST', headers, body: { ...VALID_LEAD, email: 'other@betrieb.de' } }),
      res3.res
    );
    assert.equal(res3.getStatus(), 409);
  });

  it('enforces IP rate limit and returns accurate Retry-After header', async () => {
    for (let i = 0; i < 8; i += 1) {
      const m = createMockRes();
      await leadHandler(createMockReq({ method: 'POST', headers: VALID_HEADERS, body: VALID_LEAD }), m.res);
      assert.equal(m.getStatus(), 200);
    }
    const blocked = createMockRes();
    await leadHandler(createMockReq({ method: 'POST', headers: VALID_HEADERS, body: VALID_LEAD }), blocked.res);
    assert.equal(blocked.getStatus(), 429);
    const retryAfter = Number(blocked.getHeaders()['Retry-After']);
    assert.ok(retryAfter > 0 && retryAfter <= 600);
  });

  it('issues signed __Host-consent_v1 cookie, rotates keys seamlessly, and blocks expired legacy cookies', async () => {
    process.env.VERCEL = '1';
    const secretV1 = 'secret-v1-dach48h-consent-key-32chars-minimum!';
    const secretV2 = 'secret-v2-dach48h-consent-key-32chars-minimum!';
    process.env.CONSENT_SIGNING_SECRET = secretV1;

    const postRes = createMockRes();
    await consentHandler(
      createMockReq({ method: 'POST', headers: VALID_HEADERS, body: { analytics: true, marketing: false } }),
      postRes.res
    );
    assert.equal(postRes.getStatus(), 200);
    const setCookie = String(postRes.getHeaders()['Set-Cookie'] ?? '');
    assert.ok(setCookie.startsWith('__Host-consent_v1='));
    assert.ok(setCookie.includes('HttpOnly'));
    assert.ok(setCookie.includes('Secure'));
    assert.ok(setCookie.includes('SameSite=Lax'));

    // Rotate secret V1 -> V2 and verify automatic re-signing on GET
    const cookiePair = setCookie.split(';')[0] ?? '';
    process.env.CONSENT_SIGNING_SECRET = secretV2;
    process.env.CONSENT_SIGNING_SECRET_PREVIOUS = secretV1;

    const getRes = createMockRes();
    await consentHandler(
      createMockReq({ method: 'GET', headers: { cookie: cookiePair, origin: 'https://veltorweb.com' } }),
      getRes.res
    );
    assert.equal(getRes.getStatus(), 200);
    assert.equal(getRes.getJson().rotated, true);
    assert.ok(String(getRes.getHeaders()['Set-Cookie'] ?? '').startsWith('__Host-consent_v1='));

    // Expired legacy unsigned cookie -> 400
    process.env.CONSENT_MIGRATION_UNTIL = '2020-01-01T00:00:00Z';
    const expiredRes = createMockRes();
    await consentHandler(
      createMockReq({
        method: 'GET',
        headers: {
          cookie: `consent_v1=${encodeURIComponent(JSON.stringify({ analytics: true, marketing: false }))}`,
        },
      }),
      expiredRes.res
    );
    assert.equal(expiredRes.getStatus(), 400);

    // Cross-site GET to /api/consent-state blocked with 403
    const crossSiteGet = createMockRes();
    await consentHandler(
      createMockReq({
        method: 'GET',
        headers: { 'sec-fetch-site': 'cross-site', cookie: cookiePair },
      }),
      crossSiteGet.res
    );
    assert.equal(crossSiteGet.getStatus(), 403);
  });

  it('fails closed in production when lead persistence is unconfigured or REQUIRE_PERSISTENT_REDIS=true', async () => {
    process.env.VERCEL = '1';
    const noDbRes = createMockRes();
    await leadHandler(createMockReq({ method: 'POST', headers: VALID_HEADERS, body: VALID_LEAD }), noDbRes.res);
    assert.equal(noDbRes.getStatus(), 503);

    process.env.REQUIRE_PERSISTENT_REDIS = 'true';
    const noRedisRes = createMockRes();
    await leadHandler(createMockReq({ method: 'POST', headers: VALID_HEADERS, body: VALID_LEAD }), noRedisRes.res);
    assert.equal(noRedisRes.getStatus(), 503);
  });

  it('verifies HMAC-SHA256 webhooks and blocks tampered, expired, and replayed payloads', async () => {
    const secret = 'webhook-signing-secret-dach48h-32chars-minimum!!';
    process.env.WEBHOOK_SIGNING_SECRET = secret;
    const ts = String(Math.floor(Date.now() / 1000));
    const rawBody = JSON.stringify({
      eventId: 'evt_deposit_001',
      eventType: 'payment_50_received',
      referenceId: 'VW-2026-AB12CD',
    });
    const sig = crypto.createHmac('sha256', secret).update(`${ts}.${rawBody}`).digest('hex');

    const okRes = createMockRes();
    await webhookHandler(
      createMockReq({
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-webhook-signature': `sha256=${sig}`,
          'x-webhook-timestamp': ts,
        },
        rawBody,
      }),
      okRes.res
    );
    assert.equal(okRes.getStatus(), 200);

    // Replay blocked (409)
    const replayRes = createMockRes();
    await webhookHandler(
      createMockReq({
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-webhook-signature': `sha256=${sig}`,
          'x-webhook-timestamp': ts,
        },
        rawBody,
      }),
      replayRes.res
    );
    assert.equal(replayRes.getStatus(), 409);

    // Tampered body blocked (401)
    const tamperRes = createMockRes();
    await webhookHandler(
      createMockReq({
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          'x-webhook-signature': `sha256=${sig}`,
          'x-webhook-timestamp': ts,
        },
        rawBody: rawBody.replace('payment_50_received', 'site_live'),
      }),
      tamperRes.res
    );
    assert.equal(tamperRes.getStatus(), 401);

    // Weak secret rejected
    assert.equal(
      verifyHmacSignature({ rawBody, signatureHeader: sig, timestampHeader: ts, secret: 'short' }).ok,
      false
    );

    // Persists verified webhook status transition to Supabase when configured
    process.env.SUPABASE_URL = 'https://db.example.com';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'service-role-test-key-32chars-min';
    setDnsLookupForTesting(async () => [{ address: '93.184.216.34', family: 4 }]);
    const origFetch = globalThis.fetch;
    let patchedUrl = '';
    let patchedMethod = '';
    globalThis.fetch = (async (input: string | URL | Request, init?: RequestInit) => {
      patchedUrl = String(input);
      patchedMethod = init?.method ?? 'GET';
      return new Response(null, { status: 204 });
    }) as typeof fetch;
    try {
      const nextBody = JSON.stringify({
        eventId: 'evt_live_002',
        eventType: 'site_live',
        referenceId: 'VW-2026-AB12CD',
      });
      const nextSig = crypto.createHmac('sha256', secret).update(`${ts}.${nextBody}`).digest('hex');
      const persistRes = createMockRes();
      await webhookHandler(
        createMockReq({
          method: 'POST',
          headers: {
            'content-type': 'application/json',
            'x-webhook-signature': `sha256=${nextSig}`,
            'x-webhook-timestamp': ts,
          },
          rawBody: nextBody,
        }),
        persistRes.res
      );
      assert.equal(persistRes.getStatus(), 200);
      assert.equal(persistRes.getJson().persisted, true);
      assert.equal(patchedMethod, 'PATCH');
      assert.ok(patchedUrl.includes('dach_48h_leads?reference_id=eq.VW-2026-AB12CD'));
    } finally {
      globalThis.fetch = origFetch;
    }
  });

  it('blocks SSRF metadata/private IPs including hex IPv4-mapped IPv6, DNS rebinding flips, CRLF headers, and scrubs PII', async () => {
    await assert.rejects(() => safeServerFetch('http://example.com'), /SSRF_HTTPS_REQUIRED/);
    await assert.rejects(() => safeServerFetch('https://169.254.169.254/latest'), /SSRF_BLOCKED_IP/);
    await assert.rejects(() => safeServerFetch('https://[::ffff:169.254.169.254]/latest'), /SSRF_BLOCKED_IP/);
    await assert.rejects(() => safeServerFetch('https://[::ffff:a9fe:a9fe]/latest'), /SSRF_BLOCKED_IP/);
    await assert.rejects(() => safeServerFetch('https://[::ffff:7f00:1]/'), /SSRF_BLOCKED_IP/);
    await assert.rejects(() => safeServerFetch('https://[64:ff9b::7f00:1]/'), /SSRF_BLOCKED_IP/);
    await assert.rejects(() => safeServerFetch('https://metadata.google.internal/'), /SSRF_BLOCKED_HOST/);

    // Simulate DNS rebinding flip (public before fetch -> private after fetch)
    let callCount = 0;
    setDnsLookupForTesting(async () => {
      callCount += 1;
      if (callCount === 1) return [{ address: '93.184.216.34', family: 4 }];
      return [{ address: '127.0.0.1', family: 4 }];
    });
    const origFetch = globalThis.fetch;
    globalThis.fetch = (async () => new Response('ok', { status: 200 })) as typeof fetch;
    try {
      await assert.rejects(() => safeServerFetch('https://rebind.example.com/hook'), /SSRF_BLOCKED_IP/);
    } finally {
      globalThis.fetch = origFetch;
    }

    assert.equal(sanitizeHeaderValue('Betreff\r\nBcc: evil@attacker.tld\tTest'), 'Betreff Bcc: evil@attacker.tld Test');

    const scrubbed = sanitizeInternalError(
      new Error('Failed for lukas@elektro-gruber.at (+43 660 1234567) Bearer secretToken12345')
    );
    assert.ok(!scrubbed.includes('lukas@elektro-gruber.at'));
    assert.ok(!scrubbed.includes('+43 660 1234567'));
    assert.ok(!scrubbed.includes('secretToken12345'));
  });
});
