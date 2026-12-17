import { useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Briefcase,
  Building2,
  Check,
  Hammer,
  Lock,
  Phone,
  RotateCcw,
  Stethoscope,
} from 'lucide-react';
import { OFFER_BUSINESS } from '../config/offerData';
import type { VariantId } from '../config/offerVariants';
import { captureAttribution, type ChannelCategory } from '../utils/attribution';
import { pushConsentedEvent } from '../utils/consentManager';

export type IndustryChoice = 'handwerk' | 'dienstleistung' | 'praxis_coach' | 'sonstiges';
export type PackageChoice = 'onepager_790' | 'mehrseiten_990';
export type CountryChoice = 'AT' | 'DE' | 'CH';

export interface LeadSubmissionResult {
  referenceId: string;
  fullName: string;
  industry: IndustryChoice;
  selectedPackage: PackageChoice;
  country: CountryChoice;
  channel: ChannelCategory;
}

interface MultiStepFunnelProps {
  variantId: VariantId;
  offerId: string;
  prefillIndustry?: IndustryChoice | null;
  selectedPackage: PackageChoice;
  onPackageChange: (pkg: PackageChoice) => void;
  onComplete: (result: LeadSubmissionResult) => void;
}

const STEP_PROGRESS: Record<1 | 2 | 3 | 4, number> = {
  1: 35,
  2: 60,
  3: 82,
  4: 95,
};

const STEP_LABELS: ReadonlyArray<{ num: 1 | 2 | 3 | 4; label: string }> = [
  { num: 1, label: 'Branche' },
  { num: 2, label: 'Umfang' },
  { num: 3, label: 'Land' },
  { num: 4, label: 'Kontakt' },
];

const INDUSTRY_TILES: ReadonlyArray<{
  id: IndustryChoice;
  label: string;
  desc: string;
}> = [
  { id: 'handwerk', label: 'Handwerk & Bau', desc: 'Elektro, Installateur, Dach, Garten, Montage' },
  { id: 'dienstleistung', label: 'Lokaler Dienstleister', desc: 'Reinigung, KFZ, Transport, Service-Betrieb' },
  { id: 'praxis_coach', label: 'Praxis, Coach & Beratung', desc: 'Therapie, Training, Steuer-/Unternehmensberatung' },
  { id: 'sonstiges', label: 'Anderer DACH-Betrieb', desc: 'Einzelunternehmen, KMU oder lokales Geschäft' },
];

function createIdempotencyKey(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    return `vw-${Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('')}`;
  }
  return `vw-${Date.now()}`;
}

export default function MultiStepFunnel({
  variantId,
  offerId,
  prefillIndustry = null,
  selectedPackage,
  onPackageChange,
  onComplete,
}: MultiStepFunnelProps) {
  const [step, setStep] = useState<1 | 2 | 3 | 4>(() => (prefillIndustry ? 2 : 1));
  const [industry, setIndustry] = useState<IndustryChoice>(() => prefillIndustry ?? 'handwerk');
  const [country, setCountry] = useState<CountryChoice>('AT');
  const [existingWebsite, setExistingWebsite] = useState<string>('');
  const [businessNotes, setBusinessNotes] = useState<string>('');
  const [fullName, setFullName] = useState<string>('');
  const [email, setEmail] = useState<string>('');
  const [phone, setPhone] = useState<string>('');
  const [privacyAck, setPrivacyAck] = useState<boolean>(false);
  const [whatsappOptIn, setWhatsappOptIn] = useState<boolean>(false);
  const [honeypot, setHoneypot] = useState<string>('');

  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string>('');
  const [submitting, setSubmitting] = useState<boolean>(false);
  const [idempotencyKey] = useState<string>(() => createIdempotencyKey());
  const errorSummaryRef = useRef<HTMLDivElement | null>(null);
  const stepHeadingRef = useRef<HTMLHeadingElement | null>(null);

  const selectedIndustryLabel =
    INDUSTRY_TILES.find((t) => t.id === industry)?.label ?? 'DACH-Betrieb';

  const goToStep = (next: 1 | 2 | 3 | 4) => {
    setFieldErrors({});
    setSubmitError('');
    setStep(next);
    window.setTimeout(() => stepHeadingRef.current?.focus(), 0);
  };

  const handleSelectIndustry = (choice: IndustryChoice) => {
    setIndustry(choice);
    pushConsentedEvent('funnel_step_complete', {
      step_number: 1,
      step_name: 'industry_selection',
      offer_id: offerId,
      variant_id: variantId,
      industry: choice,
    });
    goToStep(2);
  };

  const handleStep2Next = (e: React.FormEvent) => {
    e.preventDefault();
    pushConsentedEvent('funnel_step_complete', {
      step_number: 2,
      step_name: 'package_selection',
      offer_id: offerId,
      variant_id: variantId,
      selected_package: selectedPackage,
    });
    goToStep(3);
  };

  const handleStep3Next = (e: React.FormEvent) => {
    e.preventDefault();
    pushConsentedEvent('funnel_step_complete', {
      step_number: 3,
      step_name: 'country_and_brief',
      offer_id: offerId,
      variant_id: variantId,
      country,
    });
    goToStep(4);
  };

  const validateSingleField = (field: 'fullName' | 'email' | 'phone', value: string) => {
    if (field === 'fullName') {
      const msg = value.trim().length < 2 ? 'Bitte gib deinen Vor- und Nachnamen an.' : '';
      setFieldErrors((p) => ({ ...p, fullName: msg }));
      return;
    }
    if (field === 'email') {
      const msg = !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(value.trim())
        ? 'Bitte gib eine gültige E-Mail-Adresse an.'
        : '';
      setFieldErrors((p) => ({ ...p, email: msg }));
      return;
    }
    if (field === 'phone') {
      const clean = value.replace(/[^\d+\s()-]/g, '').trim();
      const msg =
        clean.replace(/\D/g, '').length < 7
          ? 'Bitte gib eine erreichbare Telefonnummer für den 10-Minuten-Check an.'
          : '';
      setFieldErrors((p) => ({ ...p, phone: msg }));
    }
  };

  const submitLead = async () => {
    const errs: Record<string, string> = {};
    if (fullName.trim().length < 2) {
      errs.fullName = 'Bitte gib deinen Vor- und Nachnamen an.';
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      errs.email = 'Bitte gib eine gültige E-Mail-Adresse an.';
    }
    const cleanPhone = phone.replace(/[^\d+\s()-]/g, '').trim();
    if (cleanPhone.replace(/\D/g, '').length < 7) {
      errs.phone = 'Bitte gib eine erreichbare Telefonnummer für den 10-Minuten-Check an.';
    }
    if (!privacyAck) {
      errs.privacyAck =
        'Bitte bestätige die Kenntnisnahme der Datenschutzerklärung zur Bearbeitung deiner Anfrage.';
    }

    if (Object.keys(errs).length > 0) {
      setFieldErrors(errs);
      pushConsentedEvent('form_validation_error', {
        step_number: 4,
        error_fields: Object.keys(errs),
        offer_id: offerId,
        variant_id: variantId,
      });
      window.setTimeout(() => errorSummaryRef.current?.focus(), 0);
      return;
    }

    setFieldErrors({});
    setSubmitError('');
    setSubmitting(true);

    const attribution = captureAttribution();

    try {
      const res = await fetch('/api/lead-capture', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-Idempotency-Key': idempotencyKey,
        },
        body: JSON.stringify({
          offerId,
          variantId,
          industry,
          selectedPackage,
          country,
          existingWebsite: existingWebsite.trim(),
          businessNotes: businessNotes.trim(),
          fullName: fullName.trim(),
          email: email.trim().toLowerCase(),
          phone: cleanPhone,
          privacyAccepted: privacyAck,
          consentNoticeVersion: OFFER_BUSINESS.consentNoticeVersion,
          whatsappOptIn,
          company_website_hp: honeypot,
          attribution,
        }),
      });

      const data = (await res.json().catch(() => ({}))) as {
        ok?: boolean;
        referenceId?: string;
        error?: string;
      };

      if (!res.ok || !data.ok) {
        throw new Error(
          data.error ||
            `Die Anfrage konnte gerade nicht gesendet werden. Schreib uns direkt an ${OFFER_BUSINESS.email}.`
        );
      }

      const refId = data.referenceId || `VW-${new Date().getFullYear()}-LOCAL`;

      pushConsentedEvent('generate_lead', {
        event_id: refId,
        offer_id: offerId,
        variant_id: variantId,
        selected_package: selectedPackage,
        value_eur: selectedPackage === 'mehrseiten_990' ? 990 : 790,
        country,
      });

      onComplete({
        referenceId: refId,
        fullName: fullName.trim(),
        industry,
        selectedPackage,
        country,
        channel: attribution.channel,
      });
    } catch (err) {
      setSubmitError(
        err instanceof Error
          ? err.message
          : `Technischer Fehler beim Senden. Bitte schreib direkt an ${OFFER_BUSINESS.email}.`
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleFinalSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await submitLead();
  };

  const progressPct = STEP_PROGRESS[step];
  const activePrice =
    selectedPackage === 'mehrseiten_990'
      ? OFFER_BUSINESS.priceTotalWithUpsellNet
      : OFFER_BUSINESS.priceBaseNet;

  return (
    <div
      id="check"
      className="rounded-sm border-2 border-ink bg-surface p-5 shadow-md sm:p-6"
    >
      {/* Progress Header */}
      <div className="flex items-center justify-between gap-2">
        <span className="font-mono text-xs font-bold uppercase tracking-wider text-cta tabular-nums">
          Schritt {step} von 4
        </span>
        <span className="inline-flex items-center rounded-sm bg-cta-soft px-2 py-0.5 font-mono text-xs font-bold text-cta tabular-nums ring-1 ring-inset ring-cta-border">
          {progressPct} % · {activePrice} € netto
        </span>
      </div>

      <div
        role="progressbar"
        aria-label="Fortschritt des 10-Minuten-Checks"
        aria-valuenow={progressPct}
        aria-valuemin={0}
        aria-valuemax={100}
        className="mt-2.5 h-2 w-full overflow-hidden rounded-sm bg-surface-muted"
      >
        <div
          className="motion-progress h-full bg-cta transition-[width] duration-200"
          style={{ width: `${progressPct}%` }}
        />
      </div>

      {/* 4-Step Visual Stepper (clickable back to completed steps) */}
      <ol aria-label="Funnel-Schritte" className="mt-3 grid grid-cols-4 gap-1.5 border-b border-rule pb-3">
        {STEP_LABELS.map((item) => {
          const isCompleted = item.num < step;
          const isCurrent = item.num === step;
          return (
            <li key={item.num}>
              {isCompleted ? (
                <button
                  type="button"
                  onClick={() => goToStep(item.num)}
                  className="flex min-h-[32px] w-full items-center justify-center gap-1 rounded-sm bg-trust-soft px-1.5 text-[11px] font-bold text-trust transition-colors hover:bg-cta-soft hover:text-cta"
                >
                  <Check className="h-3 w-3 shrink-0" aria-hidden="true" />
                  <span className="truncate">{item.label}</span>
                </button>
              ) : (
                <span
                  aria-current={isCurrent ? 'step' : undefined}
                  className={`flex min-h-[32px] w-full items-center justify-center gap-1 rounded-sm px-1.5 text-[11px] font-bold ${
                    isCurrent
                      ? 'bg-dark text-on-dark'
                      : 'bg-surface-muted/70 text-muted'
                  }`}
                >
                  <span className="font-mono tabular-nums">{item.num}</span>
                  <span className="truncate">{item.label}</span>
                </span>
              )}
            </li>
          );
        })}
      </ol>

      {/* STEP 1: Foot-in-the-door Industry Selection */}
      {step === 1 && (
        <div className="mt-4">
          <h2
            ref={stepHeadingRef}
            tabIndex={-1}
            className="text-lg font-extrabold text-ink focus:outline-none sm:text-xl"
          >
            Welche Branche passt zu deinem Betrieb?
          </h2>
          <p className="mt-1 text-xs text-muted">
            1 Klick auf deine Branche, danach wählst du den Umfang (790 € oder optional 990 €).
          </p>

          <div className="mt-4 space-y-2.5">
            {INDUSTRY_TILES.map((tile) => (
              <button
                key={tile.id}
                type="button"
                onClick={() => handleSelectIndustry(tile.id)}
                className="group flex min-h-[60px] w-full items-center justify-between gap-3 rounded-sm border border-rule-strong bg-canvas px-3.5 py-2.5 text-left transition-all duration-150 hover:border-cta hover:bg-surface hover:shadow-md"
              >
                <div className="flex items-center gap-3">
                  <span
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-sm bg-dark text-on-dark transition-colors duration-150 group-hover:bg-cta"
                    aria-hidden="true"
                  >
                    {tile.id === 'handwerk' ? (
                      <Hammer className="h-4 w-4" />
                    ) : tile.id === 'dienstleistung' ? (
                      <Briefcase className="h-4 w-4" />
                    ) : tile.id === 'praxis_coach' ? (
                      <Stethoscope className="h-4 w-4" />
                    ) : (
                      <Building2 className="h-4 w-4" />
                    )}
                  </span>
                  <div>
                    <span className="block text-sm font-bold text-ink">{tile.label}</span>
                    <span className="block text-xs text-muted">{tile.desc}</span>
                  </div>
                </div>
                <ArrowRight
                  className="motion-decorative h-4 w-4 shrink-0 text-cta transition-transform duration-150 group-hover:translate-x-0.5"
                  aria-hidden="true"
                />
              </button>
            ))}
          </div>

          <p className="mt-4 border-t border-rule pt-3 text-xs font-medium text-muted">
            50 % Anzahlung erst bei Zusage im 10-Minuten-Check · 50 % vor Livegang.
          </p>
        </div>
      )}

      {/* STEP 2: Fixed-Price Offer + Optional +200€ 1-Click Upsell */}
      {step === 2 && (
        <form onSubmit={handleStep2Next} className="mt-4 space-y-4">
          <div>
            <p className="text-[11px] font-semibold text-muted">
              Gewählte Branche: <strong className="text-ink">{selectedIndustryLabel}</strong>
            </p>
            <h2
              ref={stepHeadingRef}
              tabIndex={-1}
              className="mt-0.5 text-lg font-extrabold text-ink focus:outline-none sm:text-xl"
            >
              Welcher Umfang passt für dich?
            </h2>
            <p className="mt-1 text-xs text-muted">
              Du legst dich erst nach unserem unverbindlichen 10-Minuten-Check verbindlich fest.
            </p>
          </div>

          <fieldset className="space-y-2.5">
            <legend className="sr-only">Umfang wählen</legend>
            <button
              type="button"
              onClick={() => onPackageChange('onepager_790')}
              aria-pressed={selectedPackage === 'onepager_790'}
              className={`flex min-h-[72px] w-full items-start justify-between gap-3 rounded-sm border p-3.5 text-left transition-all duration-150 ${
                selectedPackage === 'onepager_790'
                  ? 'border-2 border-cta bg-cta-soft text-ink shadow-xs'
                  : 'border-rule-strong bg-canvas text-ink hover:border-ink hover:bg-surface'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    selectedPackage === 'onepager_790'
                      ? 'border-cta bg-cta text-on-cta'
                      : 'border-rule-strong bg-surface'
                  }`}
                >
                  {selectedPackage === 'onepager_790' && <Check className="h-3 w-3" />}
                </span>
                <div>
                  <span className="block text-sm font-bold text-ink">
                    48h Firmen-Website (One-Pager) — Empfohlen
                  </span>
                  <span className="mt-0.5 block text-xs text-body">
                    Alle 7 Leistungen inklusive: Design, Texte, Kontaktformular, WhatsApp, Impressum &amp; SEO.
                  </span>
                </div>
              </div>
              <span className="shrink-0 font-mono text-sm font-extrabold text-cta tabular-nums">
                790 €
              </span>
            </button>

            <button
              type="button"
              onClick={() => onPackageChange('mehrseiten_990')}
              aria-pressed={selectedPackage === 'mehrseiten_990'}
              className={`flex min-h-[72px] w-full items-start justify-between gap-3 rounded-sm border p-3.5 text-left transition-all duration-150 ${
                selectedPackage === 'mehrseiten_990'
                  ? 'border-2 border-cta bg-cta-soft text-ink shadow-xs'
                  : 'border-rule-strong bg-canvas text-ink hover:border-ink hover:bg-surface'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <span
                  aria-hidden="true"
                  className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                    selectedPackage === 'mehrseiten_990'
                      ? 'border-cta bg-cta text-on-cta'
                      : 'border-rule-strong bg-surface'
                  }`}
                >
                  {selectedPackage === 'mehrseiten_990' && <Check className="h-3 w-3" />}
                </span>
                <div>
                  <span className="block text-sm font-bold text-ink">
                    + Mehr-Seiten-Erweiterung (+ 200 € optional)
                  </span>
                  <span className="mt-0.5 block text-xs text-body">
                    Zusätzlich 2–3 Unterseiten (z. B. Leistungen im Detail, Über uns / Team, Referenzen).
                  </span>
                </div>
              </div>
              <span className="shrink-0 font-mono text-sm font-extrabold text-accent tabular-nums">
                990 €
              </span>
            </button>
          </fieldset>

          <div>
            <label htmlFor="f-existing-site" className="block text-xs font-bold text-ink">
              Bestehende Website oder Facebook-Seite (optional)
            </label>
            <input
              id="f-existing-site"
              type="text"
              value={existingWebsite}
              onChange={(e) => setExistingWebsite(e.target.value.slice(0, 140))}
              placeholder="z. B. meine-firma.at oder noch keine vorhanden"
              className="mt-1.5 min-h-[48px] w-full rounded-sm border border-rule-strong bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-cta"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => goToStep(1)}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-sm border border-rule-strong bg-surface px-4 text-xs font-bold text-ink transition-colors hover:border-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Zurück</span>
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-sm bg-cta px-4 text-sm font-bold text-on-cta shadow-xs transition-colors hover:bg-cta-hover"
            >
              <span>Weiter zu Schritt 3</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: Country (AT/DE/CH) + Short Context */}
      {step === 3 && (
        <form onSubmit={handleStep3Next} className="mt-4 space-y-4">
          <div>
            <p className="text-[11px] font-semibold text-muted">
              Auswahl: <strong className="text-ink">{selectedIndustryLabel}</strong> ·{' '}
              <strong className="font-mono text-ink tabular-nums">{activePrice} € netto</strong>
            </p>
            <h2
              ref={stepHeadingRef}
              tabIndex={-1}
              className="mt-0.5 text-lg font-extrabold text-ink focus:outline-none sm:text-xl"
            >
              Land &amp; kurze Stichpunkte
            </h2>
            <p className="mt-1 text-xs text-muted">
              Wir richten Impressum, Datenschutz und Kontaktwege exakt für dein Land (AT, DE oder CH) ein.
            </p>
          </div>

          <fieldset>
            <legend className="text-xs font-bold text-ink">Unternehmenssitz (DACH)</legend>
            <div className="mt-1.5 grid grid-cols-3 gap-2">
              {(['AT', 'DE', 'CH'] as const).map((code) => {
                const active = country === code;
                const label = code === 'AT' ? 'Österreich' : code === 'DE' ? 'Deutschland' : 'Schweiz';
                return (
                  <button
                    key={code}
                    type="button"
                    onClick={() => setCountry(code)}
                    aria-pressed={active}
                    className={`min-h-[48px] rounded-sm border px-2 text-xs font-bold transition-colors duration-150 ${
                      active
                        ? 'border-dark bg-dark text-on-dark shadow-xs'
                        : 'border-rule-strong bg-canvas text-ink hover:border-cta hover:bg-surface'
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div>
            <label htmlFor="f-notes" className="block text-xs font-bold text-ink">
              Was macht dein Betrieb kurz gesagt? (optional)
            </label>
            <textarea
              id="f-notes"
              rows={3}
              value={businessNotes}
              onChange={(e) => setBusinessNotes(e.target.value.slice(0, 500))}
              placeholder="z. B. Elektrobetrieb in Niederösterreich, Schwerpunkt Sanierung & Wallbox, Ziel: mehr regionale Anfragen."
              className="mt-1.5 w-full rounded-sm border border-rule-strong bg-surface p-3 text-sm text-ink placeholder:text-muted focus:border-cta"
            />
          </div>

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => goToStep(2)}
              className="inline-flex min-h-[48px] items-center gap-1.5 rounded-sm border border-rule-strong bg-surface px-4 text-xs font-bold text-ink transition-colors hover:border-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Zurück</span>
            </button>
            <button
              type="submit"
              className="inline-flex min-h-[48px] flex-1 items-center justify-center gap-1.5 rounded-sm bg-cta px-4 text-sm font-bold text-on-cta shadow-xs transition-colors hover:bg-cta-hover"
            >
              <span>Weiter zum letzten Schritt</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 4: Contact Details + Strict DACH GDPR Split */}
      {step === 4 && (
        <form onSubmit={handleFinalSubmit} className="mt-4 space-y-3.5" noValidate>
          <div>
            <h2
              ref={stepHeadingRef}
              tabIndex={-1}
              className="text-lg font-extrabold text-ink focus:outline-none sm:text-xl"
            >
              Wohin dürfen wir uns melden?
            </h2>
            <p className="mt-1 text-xs text-muted">
              Vorgemerkt:{' '}
              <strong className="text-ink">
                {selectedPackage === 'mehrseiten_990'
                  ? '48h Website + Mehr-Seiten (990 € netto)'
                  : '48h Firmen-Website (790 € netto)'}
              </strong>{' '}
              ({country}) · Persönliche Rückmeldung von {OFFER_BUSINESS.legal.owner}.
            </p>
          </div>

          {Object.values(fieldErrors).some(Boolean) && (
            <div
              ref={errorSummaryRef}
              tabIndex={-1}
              role="alert"
              aria-live="assertive"
              aria-labelledby="funnel-error-summary-title"
              className="rounded-sm border border-error bg-error-soft p-3 text-xs font-semibold text-error"
            >
              <p id="funnel-error-summary-title" className="font-bold">
                Bitte prüfe noch die markierten Angaben:
              </p>
              <ul className="mt-1 list-disc space-y-0.5 pl-4">
                {fieldErrors.fullName && (
                  <li>
                    <a href="#f-name" className="underline">{fieldErrors.fullName}</a>
                  </li>
                )}
                {fieldErrors.email && (
                  <li>
                    <a href="#f-email" className="underline">{fieldErrors.email}</a>
                  </li>
                )}
                {fieldErrors.phone && (
                  <li>
                    <a href="#f-phone" className="underline">{fieldErrors.phone}</a>
                  </li>
                )}
                {fieldErrors.privacyAck && (
                  <li>
                    <a href="#f-privacy" className="underline">{fieldErrors.privacyAck}</a>
                  </li>
                )}
              </ul>
            </div>
          )}

          {/* Honeypot */}
          <div className="sr-only" aria-hidden="true">
            <label htmlFor="f-hp">Firmen-URL (frei lassen)</label>
            <input
              id="f-hp"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={honeypot}
              onChange={(e) => setHoneypot(e.target.value)}
            />
          </div>

          <div>
            <label htmlFor="f-name" className="block text-xs font-bold text-ink">
              Vor- und Nachname *
            </label>
            <input
              id="f-name"
              type="text"
              required
              autoComplete="name"
              aria-invalid={Boolean(fieldErrors.fullName)}
              aria-describedby={fieldErrors.fullName ? 'err-name' : undefined}
              value={fullName}
              onChange={(e) => {
                setFullName(e.target.value);
                if (fieldErrors.fullName) setFieldErrors((p) => ({ ...p, fullName: '' }));
              }}
              onBlur={(e) => validateSingleField('fullName', e.target.value)}
              placeholder="z. B. Lukas Gruber"
              className={`mt-1 min-h-[48px] w-full rounded-sm border bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-cta ${
                fieldErrors.fullName ? 'border-error' : 'border-rule-strong'
              }`}
            />
            {fieldErrors.fullName && (
              <p id="err-name" role="alert" className="mt-1 text-xs font-semibold text-error">
                {fieldErrors.fullName}
              </p>
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="f-email" className="block text-xs font-bold text-ink">
                E-Mail-Adresse *
              </label>
              <input
                id="f-email"
                type="email"
                required
                autoComplete="email"
                aria-invalid={Boolean(fieldErrors.email)}
                aria-describedby={fieldErrors.email ? 'err-email' : undefined}
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (fieldErrors.email) setFieldErrors((p) => ({ ...p, email: '' }));
                }}
                onBlur={(e) => validateSingleField('email', e.target.value)}
                placeholder="name@betrieb.at"
                className={`mt-1 min-h-[48px] w-full rounded-sm border bg-surface px-3 text-sm text-ink placeholder:text-muted focus:border-cta ${
                  fieldErrors.email ? 'border-error' : 'border-rule-strong'
                }`}
              />
              {fieldErrors.email && (
                <p id="err-email" role="alert" className="mt-1 text-xs font-semibold text-error">
                  {fieldErrors.email}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="f-phone" className="block text-xs font-bold text-ink">
                Telefon / WhatsApp *
              </label>
              <input
                id="f-phone"
                type="tel"
                required
                autoComplete="tel"
                aria-invalid={Boolean(fieldErrors.phone)}
                aria-describedby={fieldErrors.phone ? 'err-phone' : undefined}
                value={phone}
                onChange={(e) => {
                  setPhone(e.target.value);
                  if (fieldErrors.phone) setFieldErrors((p) => ({ ...p, phone: '' }));
                }}
                onBlur={(e) => validateSingleField('phone', e.target.value)}
                placeholder="+43 660 …"
                className={`mt-1 min-h-[48px] w-full rounded-sm border bg-surface px-3 font-mono text-sm text-ink placeholder:text-muted focus:border-cta ${
                  fieldErrors.phone ? 'border-error' : 'border-rule-strong'
                }`}
              />
              {fieldErrors.phone && (
                <p id="err-phone" role="alert" className="mt-1 text-xs font-semibold text-error">
                  {fieldErrors.phone}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-2.5 border-y border-rule py-3">
            <div className="flex items-start gap-2.5 text-xs leading-relaxed text-body">
              <input
                id="f-privacy"
                type="checkbox"
                required
                aria-invalid={Boolean(fieldErrors.privacyAck)}
                aria-describedby={fieldErrors.privacyAck ? 'err-privacy' : undefined}
                checked={privacyAck}
                onChange={(e) => {
                  setPrivacyAck(e.target.checked);
                  setFieldErrors((p) => ({ ...p, privacyAck: '' }));
                }}
                className="mt-0.5 h-5 w-5 shrink-0 accent-cta"
              />
              <div>
                <label htmlFor="f-privacy" className="cursor-pointer">
                  Ich habe die Datenschutzerklärung zur Kenntnis genommen. Meine Angaben werden
                  ausschließlich zur Bearbeitung meiner Anfrage (Art. 6 Abs. 1 lit. b DSGVO /
                  revDSG CH) verarbeitet. *
                </label>{' '}
                <a
                  href="/datenschutz"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-bold text-ink underline hover:text-cta"
                >
                  Datenschutzerklärung öffnen
                </a>
              </div>
            </div>
            {fieldErrors.privacyAck && (
              <p id="err-privacy" role="alert" className="text-xs font-semibold text-error">
                {fieldErrors.privacyAck}
              </p>
            )}

            <label className="flex items-start gap-2.5 border-t border-rule pt-2.5 text-xs leading-relaxed text-body">
              <input
                type="checkbox"
                checked={whatsappOptIn}
                onChange={(e) => setWhatsappOptIn(e.target.checked)}
                className="mt-0.5 h-5 w-5 shrink-0 accent-cta"
              />
              <span>
                <strong>Freiwillig:</strong> Ich stimme zu, dass mich {OFFER_BUSINESS.brand} zu meiner
                Anfrage auch per WhatsApp kontaktieren darf (Art. 6 Abs. 1 lit. a DSGVO / § 174 TKG
                / § 7 UWG, jederzeit widerrufbar).
              </span>
            </label>
          </div>

          {submitError && (
            <div
              role="alert"
              aria-live="assertive"
              className="space-y-2 rounded-sm border border-error bg-error-soft p-3 text-xs text-error"
            >
              <div className="flex items-start gap-2 font-semibold">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
              <div className="flex flex-wrap items-center gap-3 pl-6 pt-0.5 font-bold">
                <button
                  type="button"
                  onClick={() => void submitLead()}
                  disabled={submitting}
                  className="inline-flex items-center gap-1 underline hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Erneut versuchen</span>
                </button>
                <a
                  href={OFFER_BUSINESS.phoneHref}
                  className="inline-flex items-center gap-1 underline hover:text-ink"
                >
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{OFFER_BUSINESS.phoneDisplay}</span>
                </a>
              </div>
            </div>
          )}

          <div className="flex items-center justify-between gap-2 pt-1">
            <button
              type="button"
              onClick={() => goToStep(3)}
              disabled={submitting}
              className="inline-flex min-h-[52px] items-center gap-1.5 rounded-sm border border-rule-strong bg-surface px-4 text-xs font-bold text-ink transition-colors hover:border-ink"
            >
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              <span>Zurück</span>
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="inline-flex min-h-[52px] flex-1 items-center justify-center gap-2 rounded-sm bg-cta px-4 text-sm font-bold text-on-cta shadow-xs transition-colors hover:bg-cta-hover disabled:opacity-60"
            >
              <Check className="h-4 w-4 shrink-0" aria-hidden="true" />
              <span>{submitting ? 'Wird übermittelt…' : '10-Min-Check anfragen'}</span>
            </button>
          </div>

          <p className="flex items-center gap-1.5 text-xs text-muted">
            <Lock className="h-3.5 w-3.5 shrink-0 text-trust" aria-hidden="true" />
            <span>Antwort persönlich per E-Mail oder Telefon. Keine automatische Buchung.</span>
          </p>
        </form>
      )}
    </div>
  );
}
