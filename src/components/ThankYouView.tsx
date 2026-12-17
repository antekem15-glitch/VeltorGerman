import { ArrowLeft, CheckCircle2, Mail, Phone } from 'lucide-react';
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
        <div className="rounded-sm border-2 border-ink bg-surface p-6 shadow-md sm:p-8">
          <p className="inline-flex items-center gap-2 rounded-sm bg-trust-soft px-3 py-1 font-mono text-xs font-bold text-trust">
            <CheckCircle2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>BESTÄTIGT · REF {result.referenceId}</span>
          </p>
          <h1 className="mt-3 text-2xl font-extrabold text-ink sm:text-3xl">
            Danke, {result.fullName}. Dein 10-Minuten-Check ist vorgemerkt.
          </h1>
          <p className="mt-3 max-w-[62ch] text-base leading-relaxed text-body">{channelNote}</p>

          <dl className="mt-6 grid grid-cols-1 gap-4 border-y border-rule-strong py-5 sm:grid-cols-3">
            <div>
              <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
                Referenz-Nr.
              </dt>
              <dd className="mt-1 font-mono text-sm font-bold text-ink tabular-nums">
                {result.referenceId}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
                Vorgemerktes Paket
              </dt>
              <dd className="mt-1 text-sm font-bold text-ink">{packageLabel}</dd>
            </div>
            <div>
              <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
                Zahlung &amp; Rechtsbasis
              </dt>
              <dd className="mt-1 text-sm font-bold text-ink">
                {splitLabel} ({countryName})
              </dd>
            </div>
          </dl>

          <div className="mt-6">
            <h2 className="text-base font-bold text-ink">
              So starten wir nach dem 10-Minuten-Check in 48 Stunden durch
            </h2>
            <ol className="mt-3 max-w-[64ch] space-y-2.5 text-sm leading-relaxed text-body">
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold text-cta tabular-nums">01</span>
                <span>Halte 5 kurze Stichpunkte zu deinen wichtigsten Leistungen und deiner Region bereit.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold text-cta tabular-nums">02</span>
                <span>Falls vorhanden: dein Logo und 2–4 echte Fotos (sonst nutzen wir saubere lizenzfreie Branchenbilder).</span>
              </li>
              <li className="flex items-start gap-2.5">
                <span className="font-mono text-xs font-bold text-cta tabular-nums">03</span>
                <span>Deine Firmendaten für Impressum &amp; Datenschutz ({countryName}) trägst du erst nach deiner Zusage ins 5-Minuten-Formular ein.</span>
              </li>
            </ol>
          </div>

          <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-5">
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href={OFFER_BUSINESS.phoneHref}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-sm bg-cta px-4 text-sm font-bold text-on-cta transition-colors duration-150 hover:bg-cta-hover"
              >
                <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span>Direkt anrufen: {OFFER_BUSINESS.phoneDisplay}</span>
              </a>
              <a
                href={OFFER_BUSINESS.emailHref}
                className="inline-flex min-h-[48px] items-center gap-2 rounded-sm border border-ink bg-surface px-4 text-sm font-bold text-ink transition-colors duration-150 hover:bg-dark hover:text-on-dark"
              >
                <Mail className="h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
                <span>{OFFER_BUSINESS.email}</span>
              </a>
            </div>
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
