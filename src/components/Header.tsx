import { ArrowDownRight, Mail } from 'lucide-react';
import { OFFER_BUSINESS } from '../config/offerData';

interface HeaderProps {
  isCorporateRoute: boolean;
  pathname: string;
  onNavigate: (path: string) => void;
  onJumpToCheck: () => void;
}

/**
 * Conversion-Isolated Header (Landingpage /):
 * ZERO navigation menu links — unlinked brand mark + static authority subline + direct CTA.
 */
export default function Header({
  isCorporateRoute,
  pathname,
  onNavigate,
  onJumpToCheck,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-40 border-b border-rule bg-surface/95 backdrop-blur-sm">
      <div className="mx-auto flex h-[64px] max-w-6xl flex-nowrap items-center justify-between gap-3 px-4 sm:h-[72px] sm:px-6 lg:px-8">
        <div className="flex min-w-0 items-center gap-3">
          <span
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-dark font-mono text-xs font-bold text-on-dark"
            aria-hidden="true"
          >
            48h
          </span>
          <div className="min-w-0">
            <span className="block truncate text-sm font-bold tracking-tight text-ink sm:text-base">
              {OFFER_BUSINESS.brand}
            </span>
            <span className="hidden truncate text-xs text-muted md:block">
              {OFFER_BUSINESS.authoritySubline}
            </span>
          </div>
        </div>

        {isCorporateRoute && (
          <nav aria-label="Seitennavigation" className="hidden items-center gap-6 md:flex">
            <a
              href="/"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onNavigate('/');
              }}
              className="text-sm font-semibold text-body hover:text-cta"
            >
              790 € Angebot
            </a>
            <a
              href="/team"
              onClick={(e) => {
                if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
                e.preventDefault();
                onNavigate('/team');
              }}
              aria-current={pathname === '/team' ? 'page' : undefined}
              className={`text-sm font-semibold ${
                pathname === '/team' ? 'text-cta underline underline-offset-4' : 'text-body hover:text-cta'
              }`}
            >
              Über mich
            </a>
          </nav>
        )}

        <div className="flex shrink-0 items-center gap-2">
          <a
            href={OFFER_BUSINESS.emailHref}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-rule-strong bg-surface px-3 text-xs font-semibold text-ink transition-colors hover:border-ink sm:px-3.5"
          >
            <Mail className="h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
            <span className="hidden sm:inline">{OFFER_BUSINESS.email}</span>
            <span className="sm:hidden">E-Mail</span>
          </a>
          <button
            type="button"
            onClick={onJumpToCheck}
            className="inline-flex min-h-[44px] items-center justify-center gap-1.5 whitespace-nowrap rounded-sm bg-cta px-3.5 text-xs font-bold text-on-cta transition-colors hover:bg-cta-hover sm:px-4 sm:text-sm"
          >
            <span className="sm:hidden">Anfragen</span>
            <span className="hidden sm:inline">10-Min-Check sichern</span>
            <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
          </button>
        </div>
      </div>
    </header>
  );
}
