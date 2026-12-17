import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import { OFFER_BUSINESS } from '../config/offerData';
import PhotoSlot from './PhotoSlot.jsx';

interface TeamPageProps {
  onBackHome: () => void;
  onGoToCheck: () => void;
}

export default function TeamPage({ onBackHome, onGoToCheck }: TeamPageProps) {
  return (
    <main id="main-content" className="bg-canvas py-10 sm:py-14">
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={onBackHome}
          className="inline-flex min-h-[44px] items-center gap-2 rounded-sm border border-rule-strong bg-surface px-4 text-xs font-bold text-ink hover:border-ink"
        >
          <ArrowLeft className="h-4 w-4 shrink-0" aria-hidden="true" />
          <span>Zurück zum 790 € Festpreis-Angebot</span>
        </button>

        <div className="mt-6 grid grid-cols-1 gap-8 lg:grid-cols-12">
          <div className="lg:col-span-7">
            <h1 className="text-3xl font-bold text-ink sm:text-4xl">
              Direkte Umsetzung statt Agentur-Wasserkopf.
            </h1>
            <p className="mt-2 text-sm font-semibold text-cta">
              {OFFER_BUSINESS.brand} · 48h Firmen-Websites für lokale DACH-Betriebe
            </p>
            <p className="mt-4 max-w-[64ch] text-base leading-relaxed text-body">
              Handwerker, Dienstleister, Coaches und kleine Praxen brauchen keine 6-wöchige
              Agentur-Präsentation für 3.500 €. Sie brauchen eine blitzschnelle, saubere Website,
              die auf dem Smartphone sofort Vertrauen aufbaut und direkt Anfragen ins Postfach bringt.
            </p>

            <ul className="mt-6 space-y-2.5 border-t border-rule pt-5 text-sm text-body">
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
                <span>Direkter Kontakt ohne Projektmanager-Zwischenstufe.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
                <span>Volles Eigentum an der fertigen Website — 0 € monatliche Agentur-Bindung.</span>
              </li>
              <li className="flex items-start gap-2.5">
                <Check className="mt-0.5 h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
                <span>Transparente Bezahlung: 50 % beim Start, 50 % erst vor dem Livegang.</span>
              </li>
            </ul>

            <div className="mt-6">
              <button
                type="button"
                onClick={onGoToCheck}
                className="inline-flex min-h-[52px] items-center gap-2 rounded-sm bg-cta px-6 text-sm font-bold text-on-cta hover:bg-cta-hover"
              >
                <span>Unverbindlichen 10-Minuten-Check sichern</span>
                <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-5">
            <PhotoSlot
              slotId="TEAM-FOUNDER-01"
              title="Ansprechpartner — 48h Firmen-Website DACH"
              brief="Echtes Tageslicht-Porträt des Gründers (Querformat 4:3, WebP < 100 KB, kein Stock-Foto)."
              aspect="4/3"
            />
          </div>
        </div>
      </div>
    </main>
  );
}
