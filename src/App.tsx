import { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowDownRight, Check, Clock, Phone, ShieldCheck } from 'lucide-react';
import { OFFER_BUSINESS } from './config/offerData';
import { OFFER_VARIANTS, resolveActiveVariant, type VariantId } from './config/offerVariants';
import { captureAttribution } from './utils/attribution';
import Header from './components/Header';
import MultiStepFunnel, {
  type IndustryChoice,
  type LeadSubmissionResult,
  type PackageChoice,
} from './components/MultiStepFunnel';
import OfferSections from './components/OfferSections';
import FunnelErrorBoundary from './components/FunnelErrorBoundary';
import CookieBanner from './components/CookieBanner';
import LegalFooter from './components/LegalFooter';
import type { LegalPageType } from './components/LegalPages';

const LegalPages = lazy(() => import('./components/LegalPages'));
const TeamPage = lazy(() => import('./components/TeamPage'));
const ThankYouView = lazy(() => import('./components/ThankYouView'));

function getPathname(): string {
  if (typeof window === 'undefined') return '/';
  return window.location.pathname.replace(/\/+$/, '') || '/';
}

function getLegalPageType(pathname: string): LegalPageType | null {
  if (pathname === '/impressum') return 'impressum';
  if (pathname === '/datenschutz') return 'datenschutz';
  if (pathname === '/barrierefreiheit') return 'barrierefreiheit';
  return null;
}

export default function App() {
  const [pathname, setPathname] = useState<string>(() => getPathname());
  const [variantId] = useState<VariantId>(() => resolveActiveVariant());
  const [selectedPackage, setSelectedPackage] = useState<PackageChoice>('onepager_790');
  const [prefillIndustry, setPrefillIndustry] = useState<IndustryChoice | null>(null);
  const [funnelKey, setFunnelKey] = useState<number>(0);
  const [submittedResult, setSubmittedResult] = useState<LeadSubmissionResult | null>(null);
  const [cookieOpenCount, setCookieOpenCount] = useState<number>(0);

  const activeVariant = OFFER_VARIANTS[variantId];
  const legalPage = getLegalPageType(pathname);
  const isCorporateRoute = pathname === '/uebersicht' || pathname === '/team';

  useEffect(() => {
    const onPopState = () => setPathname(getPathname());
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  useEffect(() => {
    captureAttribution();
  }, []);

  const navigate = (nextPath: string) => {
    setSubmittedResult(null);
    if (window.location.pathname !== nextPath) {
      window.history.pushState(null, '', nextPath);
    }
    setPathname(nextPath);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const scrollToCheck = () => {
    if (pathname === '/team') {
      navigate('/');
      window.setTimeout(() => {
        document.getElementById('check')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }, 60);
      return;
    }
    document.getElementById('check')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleSelectUpsell = () => {
    setSelectedPackage('mehrseiten_990');
    scrollToCheck();
  };

  const handleSelectIndustry = (industry: IndustryChoice) => {
    setPrefillIndustry(industry);
    setFunnelKey((k) => k + 1);
    scrollToCheck();
  };

  if (legalPage) {
    return (
      <Suspense fallback={<div className="min-h-screen bg-canvas" />}>
        <LegalPages pageType={legalPage} onBackHome={() => navigate('/')} />
      </Suspense>
    );
  }

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip bg-canvas text-ink">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-sm focus:bg-cta focus:px-4 focus:py-2 focus:text-sm focus:font-bold focus:text-on-cta"
      >
        Direkt zum Inhalt springen
      </a>

      <Header
        isCorporateRoute={isCorporateRoute}
        pathname={pathname}
        onNavigate={navigate}
        onJumpToCheck={scrollToCheck}
      />

      {submittedResult ? (
        <Suspense fallback={<main id="main-content" className="min-h-[60vh] bg-canvas" />}>
          <ThankYouView
            result={submittedResult}
            onReset={() => {
              setSubmittedResult(null);
              window.scrollTo({ top: 0, behavior: 'instant' });
            }}
          />
        </Suspense>
      ) : pathname === '/team' ? (
        <Suspense fallback={<main id="main-content" className="min-h-[60vh] bg-canvas" />}>
          <TeamPage onBackHome={() => navigate('/')} onGoToCheck={scrollToCheck} />
        </Suspense>
      ) : (
        <main id="main-content">
          {/* Trust & Authority + Conversion Hero (7-col Argumentation / 5-col Sticky Funnel) */}
          <section className="bg-swiss-grid border-b border-rule bg-canvas">
            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
              <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
                {/* Left 7 columns: Clear Single-Offer Outcome + Hard Process Facts */}
                <div className="lg:col-span-7">
                  <p className="inline-flex flex-wrap items-center gap-2 rounded-sm border border-rule-strong bg-surface px-3 py-1 font-mono text-[11px] font-bold uppercase tracking-wider text-ink shadow-xs">
                    <span className="h-2 w-2 rounded-full bg-trust" aria-hidden="true" />
                    <span>DACH B2B · {OFFER_BUSINESS.legal.owner} (Wien · WKO UBIT)</span>
                  </p>

                  <h1 className="mt-4 text-3xl font-extrabold leading-[1.08] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
                    {activeVariant.heroTitle}
                  </h1>

                  <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-body sm:text-lg">
                    {activeVariant.heroSubtitle}
                  </p>

                  {/* Tabular Process Metrics (100% real offer facts — zero invented stats) */}
                  <dl className="mt-7 grid grid-cols-2 divide-y divide-rule rounded-sm border border-rule-strong bg-surface shadow-xs sm:grid-cols-4 sm:divide-x sm:divide-y-0">
                    <div className="p-4">
                      <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
                        Festpreis
                      </dt>
                      <dd className="mt-1 font-mono text-xl font-extrabold text-ink tabular-nums">
                        790 €
                      </dd>
                      <dd className="text-xs text-muted">netto einmalig</dd>
                    </div>
                    <div className="p-4">
                      <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
                        Lieferzeit
                      </dt>
                      <dd className="mt-1 font-mono text-xl font-extrabold text-cta tabular-nums">
                        48 Std.
                      </dd>
                      <dd className="text-xs text-muted">ab Materialeingang</dd>
                    </div>
                    <div className="p-4">
                      <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
                        Zahlung
                      </dt>
                      <dd className="mt-1 font-mono text-xl font-extrabold text-ink tabular-nums">
                        50 / 50
                      </dd>
                      <dd className="text-xs text-muted">Start &amp; vor Livegang</dd>
                    </div>
                    <div className="p-4">
                      <dt className="font-mono text-[11px] font-bold uppercase tracking-wider text-muted">
                        Laufende Kosten
                      </dt>
                      <dd className="mt-1 font-mono text-xl font-extrabold text-trust tabular-nums">
                        0 €
                      </dd>
                      <dd className="text-xs text-muted">keine Bindung</dd>
                    </div>
                  </dl>

                  {/* Mobile Above-the-Fold Dual Action (Funnel + Click-to-Call for High-Intent Visitors) */}
                  <div className="mt-5 grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:hidden">
                    <button
                      type="button"
                      onClick={scrollToCheck}
                      className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-sm bg-cta px-5 text-sm font-bold text-on-cta shadow-xs transition-colors hover:bg-cta-hover"
                    >
                      <span>{activeVariant.primaryCta}</span>
                      <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                    <a
                      href={OFFER_BUSINESS.phoneHref}
                      className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-sm border border-ink bg-surface px-5 text-sm font-bold text-ink transition-colors hover:bg-dark hover:text-on-dark"
                    >
                      <Phone className="h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
                      <span className="font-mono tabular-nums">{OFFER_BUSINESS.phoneDisplay}</span>
                    </a>
                  </div>

                  {/* Quick Scannable Proof Points above the fold */}
                  <ul className="mt-6 space-y-3 text-sm text-ink">
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-cta-soft text-cta ring-1 ring-inset ring-cta-border">
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>
                        <strong>Texte komplett inklusive:</strong> Aus 5 kurzen Stichpunkten erstellen wir alle Sektionen.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-cta-soft text-cta ring-1 ring-inset ring-cta-border">
                        <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>
                        <strong>Unter 1 Sekunde Ladezeit am Handy:</strong> Sauberer Code lädt sofort ohne Baukasten-Bremse.
                      </span>
                    </li>
                    <li className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-sm bg-cta-soft text-cta ring-1 ring-inset ring-cta-border">
                        <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                      </span>
                      <span>
                        <strong>DACH-Rechtsbasis inklusive:</strong> Impressum, Datenschutz, Kontaktformular &amp; WhatsApp-Button.
                      </span>
                    </li>
                  </ul>

                  <p className="mt-6 text-xs font-medium text-muted">
                    {activeVariant.primaryCtaBridge} · Direkte Rückfragen:{' '}
                    <a href={OFFER_BUSINESS.phoneHref} className="font-mono font-semibold text-ink underline hover:text-cta">
                      {OFFER_BUSINESS.phoneDisplay}
                    </a>{' '}
                    ·{' '}
                    <a href={OFFER_BUSINESS.emailHref} className="font-semibold text-ink underline hover:text-cta">
                      {OFFER_BUSINESS.email}
                    </a>
                  </p>
                </div>

                {/* Right 5 columns: Sticky Multi-Step Funnel Card */}
                <div className="lg:sticky lg:top-24 lg:col-span-5">
                  <FunnelErrorBoundary>
                    <MultiStepFunnel
                      key={funnelKey}
                      variantId={variantId}
                      offerId={activeVariant.offerId}
                      prefillIndustry={prefillIndustry}
                      selectedPackage={selectedPackage}
                      onPackageChange={setSelectedPackage}
                      onComplete={(res) => {
                        setSubmittedResult(res);
                        window.scrollTo({ top: 0, behavior: 'instant' });
                      }}
                    />
                  </FunnelErrorBoundary>
                </div>
              </div>
            </div>
          </section>

          <OfferSections
            variant={activeVariant}
            selectedPackage={selectedPackage}
            onSelectUpsell={handleSelectUpsell}
            onSelectIndustry={handleSelectIndustry}
            onJumpToCheck={scrollToCheck}
          />
        </main>
      )}

      <LegalFooter
        onOpenCookieSettings={() => setCookieOpenCount((c) => c + 1)}
        onNavigateTeam={() => navigate('/team')}
      />
      <CookieBanner forceOpenCount={cookieOpenCount} />
    </div>
  );
}
