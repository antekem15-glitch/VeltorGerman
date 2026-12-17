import { Mail, Phone } from 'lucide-react';
import { OFFER_BUSINESS } from '../config/offerData';

interface LegalFooterProps {
  onOpenCookieSettings: () => void;
  onNavigateTeam: () => void;
}

export default function LegalFooter({ onOpenCookieSettings, onNavigateTeam }: LegalFooterProps) {
  return (
    <footer className="border-t border-dark-border bg-dark text-on-dark-muted">
      <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
          <div>
            <h2 className="text-base font-bold text-on-dark">{OFFER_BUSINESS.brand} · 48h Website (DACH)</h2>
            <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-on-dark-muted">
              Schnelle, verkaufsstarke Firmen-Websites in 48 Stunden zum Festpreis von 790 € netto
              für lokale Betriebe in Österreich, Deutschland und der Schweiz.
            </p>
            <button
              type="button"
              onClick={onNavigateTeam}
              className="mt-2 inline-flex min-h-[44px] items-center text-xs font-semibold text-on-dark underline hover:text-on-dark-muted"
            >
              Über den Ansprechpartner &amp; Arbeitsweise
            </button>
          </div>

          <div>
            <h2 className="text-base font-bold text-on-dark">Direkter Kontakt</h2>
            <ul className="mt-2.5 space-y-1.5 text-sm text-on-dark-muted">
              <li>
                <a
                  href={OFFER_BUSINESS.emailHref}
                  className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-on-dark underline hover:text-on-dark-muted"
                >
                  <Mail className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{OFFER_BUSINESS.email}</span>
                </a>
              </li>
              <li>
                <a
                  href={OFFER_BUSINESS.phoneHref}
                  className="inline-flex min-h-[44px] items-center gap-2 font-semibold text-on-dark underline hover:text-on-dark-muted"
                >
                  <Phone className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span>{OFFER_BUSINESS.phoneDisplay}</span>
                </a>
              </li>
              <li className="text-xs text-on-dark-muted">
                {OFFER_BUSINESS.legal.owner} · {OFFER_BUSINESS.legal.address}
              </li>
            </ul>
          </div>

          <div>
            <h2 className="text-base font-bold text-on-dark">Rechtliches (DACH)</h2>
            <ul className="mt-2.5 space-y-1 text-sm text-on-dark-muted">
              <li>
                <a
                  href="/impressum"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center font-semibold text-on-dark underline hover:text-on-dark-muted"
                >
                  Impressum (§ 5 ECG / § 5 DDG)
                </a>
              </li>
              <li>
                <a
                  href="/datenschutz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center font-semibold text-on-dark underline hover:text-on-dark-muted"
                >
                  Datenschutz &amp; KI-Transparenz (DSGVO)
                </a>
              </li>
              <li>
                <a
                  href="/barrierefreiheit"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-[44px] items-center font-semibold text-on-dark underline hover:text-on-dark-muted"
                >
                  Barrierefreiheit (WCAG 2.2 AA)
                </a>
              </li>
              <li>
                <button
                  type="button"
                  onClick={onOpenCookieSettings}
                  className="inline-flex min-h-[44px] items-center font-semibold text-on-dark underline hover:text-on-dark-muted"
                >
                  Cookie-Einstellungen ändern / widerrufen
                </button>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-dark-border pt-6 text-xs text-on-dark-muted">
          <p>
            © {new Date().getFullYear()} {OFFER_BUSINESS.brand} · Alle Preise verstehen sich netto
            (B2B-Angebot für Unternehmen in Österreich, Deutschland und der Schweiz).
          </p>
        </div>
      </div>
    </footer>
  );
}
