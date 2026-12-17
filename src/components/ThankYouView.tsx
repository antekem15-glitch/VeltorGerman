import { ArrowLeft, CheckCircle2, Mail } from 'lucide-react';
import { OFFER_BUSINESS } from '../config/offerData';
import type { LeadSubmissionResult } from './MultiStepFunnel';

interface ThankYouViewProps {
  result: LeadSubmissionResult;
  onReset: () => void;
}

export default function ThankYouView({ result, onReset }: ThankYouViewProps) {
  const channelNote =
    result.channel === 'cold-paid'
      ? 'Wir melden uns zeitnah telefonisch oder per E-Mail für deinen unverbindlichen 10-Minuten-Check, damit wir direkt starten können.'
      : result.channel === 'warm-outreach'
        ? 'Danke für deine Anfrage aus unserer Gruppe bzw. Direktnachricht. Wir melden uns kurz für den 10-Minuten-Check und senden dir danach das 5-Minuten-Materialformular.'
        : 'Deine Anfrage ist eingegangen. Wir melden uns persönlich mit einem kurzen Terminvorschlag für deinen 10-Minuten-Check.';

  const isUpsell = result.selectedPackage === 'mehrseiten_990';
  const packageLabel = isUpsell
    ? '48h Firmen-Website + Mehr-Seiten (990 € netto)'
    : '48h Firmen-Website One-Pager (790 € netto)';
  const splitLabel = isUpsell
    ? '495 € Start · 495 € vor Livegang'
    : '395 € Start · 395 € vor Livegang';
  const countryName =
    result.country === 'AT' ? 'Österreich' : result.country === 'DE' ? 'Deutschland' : 'Schweiz';

  return (
    <main id="main-content" className="bg-canvas py-12 sm:py-16">
      <div className="mx-auto max-w-3xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-sm border border-rule-strong bg-surface p-6 shadow-sm sm:p-8">
          <h1 className="text-2xl font-bold text-ink sm:text-3xl">
            Danke, {result.fullName}. Dein 10-Minuten-Check ist vorgemerkt.
          </h1>
          <p className="mt-2 inline-flex items-center gap-2 rounded-sm bg-trust-soft px-3 py-1 font-mono text-xs font-bold text-trust">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>BESTÄTIGT · REF {result.referenceId}</span>
          </p>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-body">{channelNote}</p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-rule py-4 sm:grid-cols-3">
            <div>
              <dt className="text-xs font-semibold text-muted">Referenz-Nr.</dt>
              <dd className="mt-0.5 font-mono text-sm font-bold text-ink tabular-nums">
                {result.referenceId}
              </dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">Vorgemerktes Paket</dt>
              <dd className="mt-0.5 text-sm font-bold text-ink">{packageLabel}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold text-muted">Zahlung &amp; Rechtsbasis</dt>
              <dd className="mt-0.5 text-sm font-bold text-ink">
                {splitLabel} ({countryName})
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <h2 className="text-base font-bold text-ink">
              So starten wir nach dem 10-Minuten-Check in 48 Stunden durch
            </h2>
            <ul className="mt-2.5 max-w-[64ch] space-y-2 text-sm text-body">
              <li>1. Halte 5 kurze Stichpunkte zu deinen wichtigsten Leistungen und deiner Region bereit.</li>
              <li>2. Falls vorhanden: dein Logo und 2–4 echte Fotos (sonst nutzen wir saubere lizenzfreie Branchenbilder).</li>
              <li>3. Deine Firmendaten für Impressum &amp; Datenschutz ({countryName}) trägst du erst nach deiner Zusage ins 5-Minuten-Formular ein.</li>
            </ul>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5">
            <a
              href={OFFER_BUSINESS.emailHref}
              className="inline-flex min-h-[48px] items-center gap-2 rounded-sm border border-ink bg-surface px-4 text-sm font-bold text-ink hover:bg-dark hover:text-on-dark"
            >
              <Mail className="h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
              <span>Direkt schreiben: {OFFER_BUSINESS.email}</span>
            </a>
            <button
              type="button"
              onClick={onReset}
              className="inline-flex min-h-[44px] items-center gap-1.5 text-xs font-bold text-ink underline hover:text-cta"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Zurück zur Angebotsseite</span>
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
