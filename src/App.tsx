import { Suspense, lazy, useEffect, useState } from 'react';
import { ArrowDownRight, Check, Clock, ShieldCheck } from 'lucide-react';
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
          {/* Archetyp B: High-Contrast Swiss Typographic Grid (7-col Argumentation / 5-col Sticky Funnel) */}
          <section className="border-b border-rule bg-canvas">
            <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8 lg:py-16">
              <div className="grid grid-cols-1 items-start gap-10 lg:grid-cols-12">
                {/* Left 7 columns: Clear Single-Offer Outcome + Hard Process Facts */}
                <div className="lg:col-span-7">
                  <h1 className="text-3xl font-bold leading-[1.08] tracking-tight text-ink sm:text-4xl lg:text-[2.75rem]">
                    {activeVariant.heroTitle}
                  </h1>

                  <p className="mt-4 max-w-[62ch] text-base leading-relaxed text-body sm:text-lg">
                    {activeVariant.heroSubtitle}
                  </p>

                  {/* Tabular Process Metrics (100% real offer facts — zero invented stats) */}
                  <dl className="mt-7 grid grid-cols-2 gap-4 border-y border-rule-strong py-5 sm:grid-cols-4">
                    <div>
                      <dt className="text-xs font-semibold text-muted">Festpreis</dt>
                      <dd className="mt-1 font-mono text-xl font-bold text-ink tabular-nums">790 €</dd>
                      <dd className="text-xs text-muted">netto einmalig</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-muted">Lieferzeit</dt>
                      <dd className="mt-1 font-mono text-xl font-bold text-cta tabular-nums">48 Std.</dd>
                      <dd className="text-xs text-muted">ab Materialeingang</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-muted">Zahlung</dt>
                      <dd className="mt-1 font-mono text-xl font-bold text-ink tabular-nums">50 / 50</dd>
                      <dd className="text-xs text-muted">Start &amp; vor Livegang</dd>
                    </div>
                    <div>
                      <dt className="text-xs font-semibold text-muted">Laufende Kosten</dt>
                      <dd className="mt-1 font-mono text-xl font-bold text-trust tabular-nums">0 €</dd>
                      <dd className="text-xs text-muted">keine Agentur-Bindung</dd>
                    </div>
                  </dl>

                  {/* Mobile Above-the-Fold Primary Action (Phone-First CRO check) */}
                  <div className="mt-5 lg:hidden">
                    <button
                      type="button"
                      onClick={scrollToCheck}
                      className="inline-flex min-h-[52px] w-full items-center justify-center gap-2 rounded-sm bg-cta px-5 text-sm font-bold text-on-cta transition-colors hover:bg-cta-hover"
                    >
                      <span>{activeVariant.primaryCta}</span>
                      <ArrowDownRight className="h-4 w-4 shrink-0" aria-hidden="true" />
                    </button>
                  </div>

                  {/* Quick Scannable Proof Points above the fold */}
                  <ul className="mt-6 space-y-2.5 text-sm text-ink">
                    <li className="flex items-start gap-2.5">
                      <Check className="mt-0.5 h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
                      <span>
                        <strong>Texte komplett inklusive:</strong> Aus 5 kurzen Stichpunkten erstellen wir alle Sektionen.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <Clock className="mt-0.5 h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
                      <span>
                        <strong>Unter 1 Sekunde Ladezeit am Handy:</strong> Sauberer Code lädt sofort ohne Baukasten-Bremse.
                      </span>
                    </li>
                    <li className="flex items-start gap-2.5">
                      <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-cta" aria-hidden="true" />
                      <span>
                        <strong>DACH-Rechtsbasis inklusive:</strong> Impressum, Datenschutz, Kontaktformular &amp; WhatsApp-Button.
                      </span>
                    </li>
                  </ul>

                  <p className="mt-5 text-xs font-medium text-muted">
                    {activeVariant.primaryCtaBridge} · Direkte Rückfragen:{' '}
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
