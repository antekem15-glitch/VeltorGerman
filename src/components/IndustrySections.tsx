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
      className="border-b border-rule bg-surface py-16 sm:py-20"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="max-w-[64ch]">
          <p className="font-mono text-xs font-bold uppercase tracking-wider text-cta">
            04 · Branchen im DACH-Raum
          </p>
          <h2 id="branchen-heading" className="mt-2 text-2xl font-extrabold text-ink sm:text-3xl">
            Für welche Betriebe die 48h-Website am besten funktioniert
          </h2>
          <p className="mt-2.5 text-sm leading-relaxed text-body sm:text-base">
            Ob Handwerk in Österreich, Dienstleistung in Deutschland oder kleine Praxis in der
            Schweiz: Du lieferst 5 kurze Stichpunkte, wir bauen den fertigen Auftritt.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 gap-6 border-t border-ink pt-8 lg:grid-cols-3">
          {INDUSTRY_PROFILES.map((item) => (
            <article
              key={item.id}
              id={`branche-${item.id}`}
              className="flex flex-col justify-between rounded-sm border border-rule-strong bg-canvas p-6 shadow-xs transition-all duration-200 hover:border-cta hover:bg-surface hover:shadow-md"
            >
              <div>
                <div className="flex items-start gap-3">
                  <span
                    className="flex h-10 w-10 shrink-0 items-center justify-center rounded-sm bg-cta-soft text-cta ring-1 ring-inset ring-cta-border"
                    aria-hidden="true"
                  >
                    {item.id === 'handwerk' ? (
                      <Hammer className="h-5 w-5" />
                    ) : item.id === 'dienstleistung' ? (
                      <Briefcase className="h-5 w-5" />
                    ) : (
                      <Stethoscope className="h-5 w-5" />
                    )}
                  </span>
                  <div>
                    <h3 className="text-lg font-bold text-ink">{item.title}</h3>
                    <p className="mt-0.5 text-xs font-semibold text-muted">{item.audienceLine}</p>
                  </div>
                </div>

                <dl className="mt-5 space-y-3.5 border-t border-rule pt-4 text-sm">
                  <div>
                    <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
                      Ausgangslage
                    </dt>
                    <dd className="mt-1 leading-relaxed text-body">{item.problem}</dd>
                  </div>
                  <div>
                    <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
                      Was du lieferst
                    </dt>
                    <dd className="mt-1 leading-relaxed text-body">{item.whatYouSend}</dd>
                  </div>
                  <div className="rounded-sm border-l-2 border-cta bg-cta-soft/75 px-3 py-2.5">
                    <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-cta">
                      Ergebnis in 48 Stunden
                    </dt>
                    <dd className="mt-1 font-medium leading-relaxed text-ink">{item.outcome}</dd>
                  </div>
                </dl>
              </div>

              <button
                type="button"
                onClick={() => onSelectIndustry(item.id)}
                className="mt-6 inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-sm border border-ink bg-surface px-4 text-sm font-bold text-ink transition-colors duration-150 hover:bg-dark hover:text-on-dark"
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
