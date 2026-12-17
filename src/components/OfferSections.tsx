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
      <section id="leistungen" className="border-b border-rule bg-surface py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-ink pb-6 md:flex-row md:items-end">
            <div className="max-w-[64ch]">
              <h2 className="text-2xl font-bold text-ink sm:text-3xl">
                Was exakt in den 790 € netto enthalten ist
              </h2>
              <p className="mt-2 text-sm text-body sm:text-base">
                Du bekommst eine fertige Firmen-Website mit allen sieben Bausteinen, die lokale
                Kunden für eine direkte Anfrage brauchen.
              </p>
            </div>
            <div className="shrink-0 font-mono text-sm font-bold text-ink tabular-nums">
              790 € netto einmalig · 48h Lieferzeit
            </div>
          </div>

          <ul className="divide-y divide-rule">
            {INCLUDED_CHECKLIST.map((item, idx) => (
              <li
                key={item.title}
                className="grid grid-cols-1 gap-2 py-5 md:grid-cols-12 md:items-baseline md:gap-6"
              >
                <div className="flex items-start gap-3 md:col-span-5">
                  <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-sm bg-cta-soft text-cta">
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  </span>
                  <h3 className="text-base font-bold text-ink">
                    <span className="mr-2 font-mono text-xs text-muted tabular-nums">
                      0{idx + 1}
                    </span>
                    {item.title}
                  </h3>
                </div>
                <p className="max-w-[64ch] pl-8 text-sm leading-relaxed text-body md:col-span-7 md:pl-0">
                  {item.detail}
                </p>
              </li>
            ))}
          </ul>

          {/* Optionaler 1-Klick-Upsell (+ 200 €) */}
          <div className="mt-8 grid grid-cols-1 items-center gap-6 rounded-sm border border-ink bg-canvas p-6 sm:p-8 md:grid-cols-12">
            <div className="md:col-span-8">
              <h3 className="flex items-center gap-2 text-lg font-bold text-ink sm:text-xl">
                <Layers className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <span>Optional: „Mehr-Seiten-Erweiterung“ (+ 200 €, gesamt 990 € netto)</span>
              </h3>
              <p className="mt-2 max-w-[64ch] text-sm leading-relaxed text-body">
                Wenn dir ein One-Pager zu knapp ist, ergänzen wir direkt 2–3 eigene Unterseiten
                (z. B. <strong>Leistungen im Detail</strong>, <strong>Über uns / Team</strong> und{' '}
                <strong>Referenzen</strong>). Freiwillig wählbar beim 10-Minuten-Check.
              </p>
            </div>
            <div className="flex flex-col items-stretch gap-2 md:col-span-4 md:items-end">
              <button
                type="button"
                onClick={onSelectUpsell}
                className="inline-flex min-h-[52px] items-center justify-center gap-2 rounded-sm border border-ink bg-dark px-5 text-sm font-bold text-on-dark transition-colors hover:bg-dark-surface"
              >
                <span>
                  {selectedPackage === 'mehrseiten_990'
                    ? 'Im Check vorgemerkt (990 €)'
                    : 'Mit + 200 € vormerken'}
                </span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
              <span className="font-mono text-xs text-muted tabular-nums">
                + 200 € einmalig · weiterhin 0 € monatlich
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Drei klare Ausschlüsse & Authentische PhotoSlots */}
      <section id="ausschluesse" className="border-b border-rule bg-canvas py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-[64ch]">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              Drei klare Grenzen vorab, damit beide Seiten planen können
            </h2>
            <p className="mt-2 text-sm text-body sm:text-base">
              Diese drei Punkte stehen genauso in der Auftragsbestätigung, damit später alles
              eindeutig geregelt ist:
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-6 border-t border-rule-strong pt-8 md:grid-cols-3">
            {EXCLUSIONS.map((item) => (
              <article key={item.title} className="space-y-2">
                <h3 className="flex items-start gap-2 text-base font-bold text-ink">
                  <MinusCircle className="mt-0.5 h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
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
              brief="Authentisches Porträtfoto des Ansprechpartners — kein Stock-Gesicht, klare direkte Zuordnung für Facebook-Gruppen-Interessenten."
              aspect="4/3"
            />
          </div>
        </div>
      </section>

      {/* 3. Substantive DACH Industry Use-Cases (Handwerk, Dienstleister, Praxen/Coaches) */}
      <IndustrySections onSelectIndustry={onSelectIndustry} />

      {/* 4. Ablauf in 48 Stunden + Ehrliche Einordnung + FAQ */}
      <section id="ablauf" className="border-b border-rule bg-canvas py-14 sm:py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-[64ch]">
            <h2 className="text-2xl font-bold text-ink sm:text-3xl">
              So läuft dein Projekt in 48 Stunden ab
            </h2>
            <p className="mt-2 text-sm text-body sm:text-base">
              {OFFER_BUSINESS.paymentSplit}. Klare Schritte vom ersten Check bis zum Livegang.
            </p>
          </div>

          <ol className="mt-8 grid grid-cols-1 gap-6 border-t border-ink pt-8 md:grid-cols-3">
            {PROCESS_STEPS.map((step) => (
              <li key={step.num} className="space-y-2">
                <h3 className="flex items-baseline gap-2.5 text-base font-bold text-ink">
                  <span className="font-mono text-sm font-bold text-cta tabular-nums">
                    {step.num}
                  </span>
                  <span>{step.title}</span>
                </h3>
                <p className="text-sm leading-relaxed text-body">{step.detail}</p>
              </li>
            ))}
          </ol>

          <div className="mt-10 flex flex-col justify-between gap-6 border-y border-rule-strong py-6 md:flex-row md:items-center">
            <div className="max-w-[54ch]">
              <h3 className="flex items-center gap-2 text-base font-bold text-ink">
                <ShieldAlert className="h-5 w-5 shrink-0 text-accent" aria-hidden="true" />
                <span>Für wen das Angebot passt und für wen nicht</span>
              </h3>
              <p className="mt-2 text-sm leading-relaxed text-body">{variant.damagingAdmission}</p>
            </div>
            <button
              type="button"
              onClick={onJumpToCheck}
              className="inline-flex min-h-[52px] shrink-0 items-center justify-center gap-2 rounded-sm bg-cta px-6 text-sm font-bold text-on-cta transition-colors hover:bg-cta-hover"
            >
              <span>10-Minuten-Check starten</span>
              <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
            </button>
          </div>

          {/* 5 Kurze FAQ */}
          <div className="mt-12">
            <h2 className="text-xl font-bold text-ink sm:text-2xl">
              Häufige Fragen zum 790 € Festpreis
            </h2>
            <div className="mt-4 divide-y divide-rule border-y border-rule">
              {FAQ_ITEMS.map((item) => (
                <details key={item.question} className="group py-4">
                  <summary className="flex list-none items-center justify-between gap-4 text-sm font-bold text-ink sm:text-base">
                    <span>{item.question}</span>
                    <span
                      className="motion-decorative shrink-0 font-mono text-lg font-bold text-cta transition-transform group-open:rotate-45"
                      aria-hidden="true"
                    >
                      +
                    </span>
                  </summary>
                  <p className="mt-2.5 max-w-[68ch] text-sm leading-relaxed text-body">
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
