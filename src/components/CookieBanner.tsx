import { useEffect, useState } from 'react';
import { Shield } from 'lucide-react';
import {
  applyConsentChoice,
  getSavedConsent,
  hydrateSavedConsent,
} from '../utils/consentManager';

interface CookieBannerProps {
  forceOpenCount: number;
}

/**
 * § 165 TKG 2021 / § 25 TDDDG compliant Cookie Banner:
 * - Equal visual weight & contrast for "Nur Notwendige" and "Alle akzeptieren".
 * - Deferred reveal (first interaction or 4500ms timeout) so LCP stays unobstructed.
 */
export default function CookieBanner({ forceOpenCount }: CookieBannerProps) {
  const [autoRevealed, setAutoRevealed] = useState(false);
  const [dismissedAtCount, setDismissedAtCount] = useState(0);
  const visible = autoRevealed || forceOpenCount > dismissedAtCount;

  useEffect(() => {
    const saved = hydrateSavedConsent();
    if (saved) return;

    let shown = false;
    const reveal = () => {
      if (shown) return;
      shown = true;
      setAutoRevealed(true);
    };

    const events: Array<keyof WindowEventMap> = ['pointerdown', 'keydown', 'scroll'];
    for (const evt of events) {
      window.addEventListener(evt, reveal, { once: true, passive: true });
    }
    const timer = window.setTimeout(reveal, 4500);

    return () => {
      window.clearTimeout(timer);
      for (const evt of events) {
        window.removeEventListener(evt, reveal);
      }
    };
  }, []);

  useEffect(() => {
    if (!visible) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && getSavedConsent()) {
        setAutoRevealed(false);
        setDismissedAtCount(forceOpenCount);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visible, forceOpenCount]);

  if (!visible) return null;

  const handleReject = () => {
    applyConsentChoice({ analytics: false, marketing: false });
    setAutoRevealed(false);
    setDismissedAtCount(forceOpenCount);
  };

  const handleAccept = () => {
    applyConsentChoice({ analytics: true, marketing: true });
    setAutoRevealed(false);
    setDismissedAtCount(forceOpenCount);
  };

  return (
    <div
      role="dialog"
      aria-modal="false"
      aria-labelledby="cookie-banner-title"
      className="fixed inset-x-0 bottom-0 z-50 border-t-2 border-ink bg-surface shadow-2xl"
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-4 px-4 py-5 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="max-w-[66ch]">
          <div className="flex items-center gap-2">
            <Shield className="h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
            <h2 id="cookie-banner-title" className="text-sm font-bold text-ink">
              Datenschutz &amp; Cookie-Einstellungen (§ 165 TKG 2021 / § 25 TDDDG)
            </h2>
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-body">
            Wir nutzen technisch notwendige Speicherungen für den sicheren Versand deiner Anfrage.
            Optionale Analyse- oder Marketing-Tags werden erst nach deiner ausdrücklichen Zustimmung
            aktiviert. Widerruf jederzeit im Footer möglich.{' '}
            <a
              href="/datenschutz"
              target="_blank"
              rel="noopener noreferrer"
              className="font-bold text-ink underline hover:text-cta"
            >
              Datenschutzerklärung
            </a>
          </p>
        </div>

        <div className="flex shrink-0 flex-col gap-2.5 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={handleReject}
            className="min-h-[48px] whitespace-nowrap rounded-sm border border-dark bg-dark px-5 text-sm font-bold text-on-dark transition-colors hover:bg-dark-surface"
          >
            Nur Notwendige
          </button>
          <button
            type="button"
            onClick={handleAccept}
            className="min-h-[48px] whitespace-nowrap rounded-sm border border-dark bg-dark px-5 text-sm font-bold text-on-dark transition-colors hover:bg-dark-surface"
          >
            Alle akzeptieren
          </button>
        </div>
      </div>
    </div>
  );
}
