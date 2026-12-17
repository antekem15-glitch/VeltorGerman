import { ArrowRight, Briefcase, Hammer, Stethoscope } from 'lucide-react';
import { INDUSTRY_PROFILES } from '../config/offerData';
import type { IndustryChoice } from './MultiStepFunnel';

interface IndustrySectionsProps {
  onSelectIndustry: (industry: IndustryChoice) => void;
}

/**
 * Substantive, non-doorway DACH industry sections (Handwerk, Dienstleister, Praxen/Coaches).
 * Each section explains concrete input requirements (5 bullet points) and direct outcomes,
 * and pre-fills the funnel directly to Step 2 on click.
 */
export default function IndustrySections({ onSelectIndustry }: IndustrySectionsProps) {
  return (
    <section
      id="branchen"
      aria-labelledby="branchen-heading"
      className="border-b border-rule bg-surface py-14 sm:py-16"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[64ch]">
          <h2 id="branchen-heading" className="text-2xl font-bold text-ink sm:text-3xl">
            Für welche Betriebe im DACH-Raum die 48h-Website am besten funktioniert
          </h2>
          <p className="mt-2 text-sm text-body sm:text-base">
            Ob Handwerk in Österreich, Dienstleistung in Deutschland oder kleine Praxis in der
            Schweiz: Du lieferst 5 kurze Stichpunkte, wir bauen den fertigen Auftritt.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-ink pt-8 lg:grid-cols-3">
          {INDUSTRY_PROFILES.map((item) => (
            <article
              key={item.id}
              id={`branche-${item.id}`}
              className="flex flex-col justify-between rounded-sm border border-rule-strong bg-canvas p-6"
            >
              <div>
                <h3 className="flex items-center gap-2.5 text-lg font-bold text-ink">
                  {item.id === 'handwerk' ? (
                    <Hammer className="h-5 w-5 shrink-0 text-cta" aria-hidden="true" />
                  ) : item.id === 'dienstleistung' ? (
                    <Briefcase className="h-5 w-5 shrink-0 text-cta" aria-hidden="true" />
                  ) : (
                    <Stethoscope className="h-5 w-5 shrink-0 text-cta" aria-hidden="true" />
                  )}
                  <span>{item.title}</span>
                </h3>
                <p className="mt-1 text-xs font-semibold text-muted">{item.audienceLine}</p>

                <dl className="mt-4 space-y-3 border-t border-rule pt-4 text-sm">
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-muted">Ausgangslage</dt>
                    <dd className="mt-1 leading-relaxed text-body">{item.problem}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-muted">Was du lieferst</dt>
                    <dd className="mt-1 leading-relaxed text-body">{item.whatYouSend}</dd>
                  </div>
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-muted">Ergebnis in 48h</dt>
                    <dd className="mt-1 leading-relaxed text-ink">{item.outcome}</dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => onSelectIndustry(item.id)}
                className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-sm border border-ink bg-surface px-4 text-sm font-bold text-ink transition-colors hover:bg-dark hover:text-on-dark"
              >
                <span>{item.ctaLabel}</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
