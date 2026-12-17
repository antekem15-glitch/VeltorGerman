import { clearAbVariantCookie } from '../config/offerVariants';

export interface ConsentState {
  analytics: boolean;
  marketing: boolean;
  updatedAt: string;
}

const STORAGE_KEY = 'dach48h_consent_v1';

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
    gtag?: (...args: unknown[]) => void;
  }
}

function ensureGtagDefaultDenied(): void {
  if (typeof window === 'undefined') return;
  window.dataLayer = window.dataLayer || [];
  if (typeof window.gtag !== 'function') {
    window.gtag = (...args: unknown[]) => {
      window.dataLayer?.push({ gtag: args });
    };
    window.gtag('consent', 'default', {
      analytics_storage: 'denied',
      ad_storage: 'denied',
      ad_user_data: 'denied',
      ad_personalization: 'denied',
    });
  }
}

function syncServerConsent(choice: { analytics: boolean; marketing: boolean }): void {
  if (typeof window === 'undefined') return;
  void fetch('/api/consent-state', {
    method: 'POST',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ analytics: choice.analytics, marketing: choice.marketing }),
  }).catch(() => {
    // Non-blocking: local consent state remains enforced even offline
  });
}

function refreshServerConsentCookie(): void {
  if (typeof window === 'undefined') return;
  void fetch('/api/consent-state', {
    method: 'GET',
    credentials: 'same-origin',
  }).catch(() => {
    // Non-blocking rotation check
  });
}

export function getSavedConsent(): ConsentState | null {
  if (typeof window === 'undefined') return null;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<ConsentState>;
    if (typeof parsed.analytics !== 'boolean' || typeof parsed.marketing !== 'boolean') return null;
    return {
      analytics: parsed.analytics,
      marketing: parsed.marketing,
      updatedAt: typeof parsed.updatedAt === 'string' ? parsed.updatedAt : new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function hydrateSavedConsent(): ConsentState | null {
  ensureGtagDefaultDenied();
  const saved = getSavedConsent();
  if (saved) {
    refreshServerConsentCookie();
    if (saved.analytics || saved.marketing) {
      window.gtag?.('consent', 'update', {
        analytics_storage: saved.analytics ? 'granted' : 'denied',
        ad_storage: saved.marketing ? 'granted' : 'denied',
        ad_user_data: saved.marketing ? 'granted' : 'denied',
        ad_personalization: saved.marketing ? 'granted' : 'denied',
      });
    }
  }
  return saved;
}

export function applyConsentChoice(choice: { analytics: boolean; marketing: boolean }): ConsentState {
  ensureGtagDefaultDenied();
  const state: ConsentState = {
    analytics: choice.analytics,
    marketing: choice.marketing,
    updatedAt: new Date().toISOString(),
  };

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }

  if (!choice.analytics) {
    clearAbVariantCookie();
  }

  window.gtag?.('consent', 'update', {
    analytics_storage: state.analytics ? 'granted' : 'denied',
    ad_storage: state.marketing ? 'granted' : 'denied',
    ad_user_data: state.marketing ? 'granted' : 'denied',
    ad_personalization: state.marketing ? 'granted' : 'denied',
  });

  syncServerConsent({ analytics: state.analytics, marketing: state.marketing });
  return state;
}

export function pushConsentedEvent(eventName: string, payload: Record<string, unknown>): void {
  const saved = getSavedConsent();
  if (!saved || !saved.analytics) return;
  window.dataLayer = window.dataLayer || [];
  window.dataLayer.push({ event: eventName, ...payload });
}
