import { ArrowRight, Check, Layers, MinusCircle, ShieldAlert } from 'lucide-react';
import {
  EXCLUSIONS,
  FAQ_ITEMS,
  INCLUDED_CHECKLIST,
  OFFER_BUSINESS,
  PROCESS_STEPS,
} from '../config/offerData';
import type { OfferVariantCopy } from '../config/offerVariants';
import type { IndustryChoice, PackageChoice } from './MultiStepFunnel';
import IndustrySections from './IndustrySections';
import PhotoSlot from './PhotoSlot.jsx';

interface OfferSectionsProps {
  variant: OfferVariantCopy;
  selectedPackage: PackageChoice;
  onSelectUpsell: () => void;
  onSelectIndustry: (industry: IndustryChoice) => void;
  onJumpToCheck: () => void;
}

const COMPARISON_ROWS = [
  {
    criterion: 'Einmaliger Preis',
    agency: '2.500 – 4.000 € netto',
    veltor: '790 € netto Festpreis',
  },
  {
    criterion: 'Umsetzungsdauer',
    agency: 'Mehrere Wochen & viele Abstimmungen',
    veltor: '48 Stunden ab Materialeingang',
  },
  {
    criterion: 'Website-Texte',
    agency: 'Oft selbst liefern oder extra zahlen',
    veltor: 'Komplett inklusive (aus 5 Stichpunkten)',
  },
  {
    criterion: 'Laufende Agentur-Kosten',
    agency: 'Häufig monatliche Wartungsbindung',
    veltor: '0 € · 100 % dein Eigentum',
  },
  {
    criterion: 'Zahlung & Risiko',
    agency: 'Hohe Vorleistung',
    veltor: '50 % Start · 50 % erst vor Livegang',
  },
] as const;

export default function OfferSections({
  variant,
  selectedPackage,
  onSelectUpsell,
  onSelectIndustry,
  onJumpToCheck,
}: OfferSectionsProps) {
  return (
    <>
      {/* 1. Was exakt im 790 € Festpreis enthalten ist (7-Punkte-Checkliste) */}
      <section id="leistungen" className="border-b border-rule bg-surface py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-ink pb-6 md:flex-row md:items-end">
            <div className="max-w-[64ch]">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-cta">
                01 · Leistungsumfang
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
                Was exakt in den 790 € netto enthalten ist
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-body sm:text-base">
                Du bekommst eine fertige Firmen-Website mit allen sieben Bausteinen, die lokale
                Kunden für eine direkte Anfrage brauchen.
              </p>
            </div>
            <div className="inline-flex shrink-0 items-center rounded-sm bg-cta-soft px-3.5 py-2 font-mono text-xs font-bold text-cta tabular-nums ring-1 ring-inset ring-cta-border sm:text-sm">
              790 € netto einmalig · 48h Lieferzeit
            </div>
          </div>

          <ul className="divide-y divide-rule">
            {INCLUDED_CHECKLIST.map((item, idx) => (
              <li
                key={item.title}
                className="grid grid-cols-1 gap-2 py-5 transition-colors hover:bg-canvas/70 md:grid-cols-12 md:items-baseline md:gap-6 md:px-2"
              >
                <div className="flex items-start gap-3 md:col-span-5">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-cta-soft text-cta ring-1 ring-inset ring-cta-border">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-bold text-ink">
                    <span className="mr-2 font-mono text-xs text-muted tabular-nums">
                      0{idx + 1}
                    </span>
                    {item.title}
                  </h3>
                </div>
                <p className="max-w-[64ch] pl-9 text-sm leading-relaxed text-body md:col-span-7 md:pl-0">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>

          {/* Optionaler 1-Klick-Upsell (+ 200 €) in kontraststarkem Navy-Band */}
          <div className="mt-10 grid grid-cols-1 items-center gap-6 rounded-sm border border-dark bg-dark p-6 text-on-dark shadow-md sm:p-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <p className="inline-flex items-center gap-1.5 rounded-sm bg-accent-soft px-2.5 py-0.5 font-mono text-[11px] font-bold uppercase tracking-wider text-accent">
                <Layers className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                <span>Optionales Upgrade · + 200 € einmalig</span>
              </p>
              <h3 className="mt-2.5 text-lg font-extrabold text-on-dark sm:text-xl">
                „Mehr-Seiten-Erweiterung“ (gesamt 990 € netto)
              </h3>
              <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-on-dark-muted">
                Wenn dir ein One-Pager zu knapp ist, ergänzen wir direkt 2–3 eigene Unterseiten
                (z. B. <strong className="text-on-dark">Leistungen im Detail</strong>,{' '}
                <strong className="text-on-dark">Über uns / Team</strong> und{' '}
                <strong className="text-on-dark">Referenzen</strong>). Freiwillig wählbar beim
                10-Minuten-Check.
              </p>
            </div>
            <div className="flex flex-col items-stretch gap-2 md:col-span-4 md:items-end">
              <button
                type="button"
                onClick={onSelectUpsell}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-sm bg-surface px-5 text-sm font-bold text-ink transition-colors duration-150 hover:bg-cta-soft"
              >
                <span>
                  {selectedPackage === 'mehrseiten_990'
                    ? 'Im Check vorgemerkt (990 €)'
                    : 'Mit + 200 € vormerken'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
              </button>
              <span className="font-mono text-xs text-on-dark-muted tabular-nums">
                + 200 € einmalig · weiterhin 0 € monatlich
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Sachlicher Vergleich: Klassische Agentur vs. 48h Festpreis */}
      <section id="vergleich" className="border-b border-rule bg-canvas py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div className="max-w-[64ch]">
              <p className="font-mono text-xs font-bold uppercase tracking-wider text-cta">
                02 · Direkter Vergleich
              </p>
              <h2 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
                Warum lokale Betriebe den 790 € Festpreis einer Agentur vorziehen
              </h2>
            </div>
            <button
              type="button"
              onClick={onJumpToCheck}
              className="inline-flex min-h-[48px] shrink-0 items-center justify-center gap-2 rounded-sm bg-cta px-5 text-sm font-bold text-on-cta shadow-xs transition-colors duration-150 hover:bg-cta-hover"
            >
              <span>10-Minuten-Check sichern</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          <div className="mt-8 overflow-x-auto rounded-sm border border-rule-strong bg-surface shadow-xs">
            <table className="w-full min-w-[580px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-ink bg-surface-muted/70 text-xs font-bold uppercase tracking-wider text-muted">
                  <th scope="col" className="px-5 py-3.5">Kriterium</th>
                  <th scope="col" className="px-5 py-3.5">Klassische Webagentur</th>
                  <th scope="col" className="bg-cta-soft px-5 py-3.5 text-cta">
                    {OFFER_BUSINESS.brand} · 48h Festpreis
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {COMPARISON_ROWS.map((row) => (
                  <tr key={row.criterion}>
                    <th scope="row" className="px-5 py-4 font-bold text-ink">
                      {row.criterion}
                    </th>
                    <td className="px-5 py-4 text-body">{row.agency}</td>
                    <td className="bg-cta-soft/60 px-5 py-4 font-bold text-ink">
                      <span className="inline-flex items-center gap-2">
                        <Check className="h-4 w-4 shrink-0 text-trust" aria-hidden="true" />
                        <span>{row.veltor}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* 3. Drei klare Ausschlüsse & Authentische PhotoSlots */}
      <section id="ausschluesse" className="border-b border-rule bg-canvas py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-[64ch]">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-accent">
              03 · Klare Spielregeln
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
              Drei klare Grenzen vorab, damit beide Seiten planen können
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-body sm:text-base">
              Diese drei Punkte stehen genauso in der Auftragsbestätigung, damit später alles
              eindeutig geregelt ist:
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {EXCLUSIONS.map((item) => (
              <article
                key={item.title}
                className="space-y-2.5 rounded-sm border border-rule-strong bg-surface p-6 shadow-xs"
              >
                <h3 className="flex items-start gap-2.5 text-base font-bold text-ink">
                  <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-accent-soft text-accent">
                    <MinusCircle className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <span>{item.title}</span>
                </h3>
                <p className="text-sm leading-relaxed text-body">{item.detail}</p>
              </article>
            ))}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2">
            <PhotoSlot
              slotId="DEMO-PREVIEW-01"
              title="Beispiel-Ansicht: Schnelle 48h Firmen-Website am Handy & Desktop"
              brief="Echter Screenshot einer fertig umgesetzten DACH-Betriebswebsite inkl. Ladezeit-Nachweis unter 1 Sekunde (WebP < 120 KB, keine generischen Mockups)."
              aspect="4/3"
            />
            <PhotoSlot
              slotId="FOUNDER-CHECK-02"
              title="Persönlicher Ansprechpartner für deinen 10-Minuten-Check"
              brief="Authentisches Porträtfoto von Ante Katic — kein Stock-Gesicht, klare direkte Zuordnung für Facebook-Gruppen-Interessenten."
              aspect="4/3"
            />
          </div>
        </div>
      </section>

      {/* 4. Substantive DACH Industry Use-Cases (Handwerk, Dienstleister, Praxen/Coaches) */}
      <IndustrySections onSelectIndustry={onSelectIndustry} />

      {/* 5. Ablauf in 48 Stunden + Ehrliche Einordnung + FAQ */}
      <section id="ablauf" className="border-b border-rule bg-canvas py-16 sm:py-20">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-[64ch]">
            <p className="font-mono text-xs font-bold uppercase tracking-wider text-cta">
              05 · Ablauf &amp; Häufige Fragen
            </p>
            <h2 className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
              So läuft dein Projekt in 48 Stunden ab
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-body sm:text-base">
              {OFFER_BUSINESS.paymentSplit}. Klare Schritte vom ersten Check bis zum Livegang.
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
            {PROCESS_STEPS.map((step) => (
              <li
                key={step.num}
                className="space-y-2.5 rounded-sm border border-rule-strong bg-surface p-6 shadow-xs"
              >
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-sm bg-dark font-mono text-xs font-bold text-on-dark tabular-nums">
                  {step.num}
                </span>
                <h3 className="text-base font-bold text-ink">{step.title}</h3>
                <p className="text-sm leading-relaxed text-body">{step.detail}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col justify-between gap-6 rounded-sm border border-rule-strong bg-surface p-6 shadow-xs sm:p-8 md:flex-row md:items-center">
            <div className="max-w-[56ch]">
              <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                <ShieldAlert className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <span>Für wen das Angebot passt und für wen nicht</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-body">{variant.damagingAdmission}</p>
            </div>
            <button
              type="button"
              onClick={onJumpToCheck}
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-sm bg-cta px-6 text-sm font-bold text-on-cta shadow-xs transition-colors duration-150 hover:bg-cta-hover"
            >
              <span>10-Minuten-Check starten</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* 5 Kurze FAQ */}
          <div className="mt-14">
            <h2 className="text-xl font-extrabold text-ink sm:text-2xl">
              Häufige Fragen zum 790 € Festpreis
            </h2>
            <div className="mt-4 divide-y divide-rule rounded-sm border border-rule-strong bg-surface">
              {FAQ_ITEMS.map((item) => (
                <details key={item.question} className="group px-5 py-4 transition-colors hover:bg-canvas/70">
                  <summary className="flex min-h-[36px] list-none items-center justify-between gap-4 text-sm font-bold text-ink sm:text-base">
                    <span>{item.question}</span>
                    <span
                      className="motion-decorative flex h-7 w-7 shrink-0 items-center justify-center rounded-sm bg-cta-soft font-mono text-base font-bold text-cta transition-transform duration-150 group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-3 max-w-[68ch] text-sm leading-relaxed text-body">
                    {item.answer}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
