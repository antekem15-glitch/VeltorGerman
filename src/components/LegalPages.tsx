import { Accessibility, ArrowLeft, FileCheck, Shield } from 'lucide-react';
import { OFFER_BUSINESS } from '../config/offerData';

export type LegalPageType = 'impressum' | 'datenschutz' | 'barrierefreiheit';

interface LegalPagesProps {
  pageType: LegalPageType;
  onBackHome: () => void;
}

export default function LegalPages({ pageType, onBackHome }: LegalPagesProps) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="border-b border-dark-border bg-dark text-on-dark">
        <div className="mx-auto flex h-[64px] max-w-4xl items-center justify-between px-4 sm:px-6">
          <span className="text-sm font-bold sm:text-base">{OFFER_BUSINESS.brand} · Rechtliches (DACH)</span>
          <button
            type="button"
            onClick={onBackHome}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-sm border border-dark-border px-3.5 text-xs font-bold text-on-dark hover:border-on-dark"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            <span>Zurück zur Landingpage</span>
          </button>
        </div>
      </header>

      <main id="main-content" className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-12">
        {pageType === 'impressum' && (
          <article className="space-y-6 rounded-sm border border-rule-strong bg-surface p-6 sm:p-8">
            <div>
              <h1 className="flex items-center gap-2.5 text-3xl font-bold text-ink">
                <FileCheck className="h-6 w-6 shrink-0 text-cta" aria-hidden="true" />
                <span>Impressum</span>
              </h1>
              <p className="mt-1.5 text-xs font-semibold text-muted">
                Pflichtangaben für Österreich (§ 5 ECG · § 14 UGB · § 63 GewO · § 25 MedienG),
                Deutschland (§ 5 DDG · § 18 Abs. 2 MStV) &amp; Schweiz (Art. 3 lit. s UWG)
              </p>
            </div>

            <dl className="divide-y divide-rule border-y border-rule text-sm">
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Firmenwortlaut / Rechtsform</dt>
                <dd className="font-semibold text-ink sm:col-span-2">{OFFER_BUSINESS.legal.legalName}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Inhaber / Verantwortlich i. S. d. § 18 MStV</dt>
                <dd className="font-semibold text-ink sm:col-span-2">{OFFER_BUSINESS.legal.owner}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Ladungsfähige Anschrift</dt>
                <dd className="font-semibold text-ink sm:col-span-2">{OFFER_BUSINESS.legal.address}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:items-center">
                <dt className="text-xs font-semibold text-muted">E-Mail</dt>
                <dd className="font-semibold text-ink sm:col-span-2">
                  <a href={OFFER_BUSINESS.emailHref} className="inline-flex min-h-[44px] items-center underline hover:text-cta">
                    {OFFER_BUSINESS.email}
                  </a>
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Telefon</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.phoneDisplay}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Unternehmensgegenstand</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.legal.businessPurpose}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Blattlinie (§ 25 MedienG AT)</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.legal.mediaLine}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Firmenbuch / GISA-Zahl</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.legal.registerNumber}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Behörde / Gericht</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.legal.registerCourt}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">UID-Nummer</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.legal.uid}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Kammerzugehörigkeit &amp; Berufsrecht</dt>
                <dd className="text-body sm:col-span-2">
                  {OFFER_BUSINESS.legal.chamber} · {OFFER_BUSINESS.legal.tradeLaw}
                </dd>
              </div>
            </dl>

            <section className="max-w-[68ch] space-y-2 text-xs leading-relaxed text-body">
              <h2 className="text-base font-bold text-ink">Zielmarkt-Hinweis (DACH · B2B)</h2>
              <p>
                Dieses Angebot richtet sich ausschließlich an Unternehmerinnen und Unternehmer im
                DACH-Raum (Österreich, Deutschland, Schweiz). Alle angegebenen Festpreise verstehen
                sich netto zuzüglich allfälliger gesetzlicher Umsatzsteuer bzw. nach
                Reverse-Charge-Verfahren im B2B-Verkehr.
              </p>
            </section>
          </article>
        )}

        {pageType === 'datenschutz' && (
          <article className="space-y-6 rounded-sm border border-rule-strong bg-surface p-6 text-sm leading-relaxed text-body sm:p-8">
            <div>
              <h1 className="flex items-center gap-2.5 text-3xl font-bold text-ink">
                <Shield className="h-6 w-6 shrink-0 text-cta" aria-hidden="true" />
                <span>Datenschutzerklärung &amp; KI-Transparenz</span>
              </h1>
              <p className="mt-1.5 text-xs font-semibold text-muted">
                DSGVO (EU 2016/679) · AT-DSG · § 165 &amp; § 174 TKG 2021 · DE-BDSG · § 25 TDDDG ·
                CH-revDSG · EU AI Act Art. 50 · Stand: {OFFER_BUSINESS.consentNoticeVersion}
              </p>
            </div>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">1. Verantwortlicher</h2>
              <p>
                {OFFER_BUSINESS.legal.legalName}, {OFFER_BUSINESS.legal.owner},{' '}
                {OFFER_BUSINESS.legal.address}, E-Mail: {OFFER_BUSINESS.email}, Telefon:{' '}
                {OFFER_BUSINESS.phoneDisplay}.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">
                2. Verarbeitung bei Projektanfragen (Art. 6 Abs. 1 lit. b DSGVO / Art. 31 Abs. 2 lit. a revDSG)
              </h2>
              <p>
                Deine Angaben aus dem 10-Minuten-Check (Name, E-Mail, Telefonnummer, Branche,
                Paketwahl 790 € oder 990 €, Land AT/DE/CH, optionale Website-URL und Stichpunkte)
                verarbeiten wir ausschließlich zur Bearbeitung deiner konkreten Anfrage und zur
                Durchführung vorvertraglicher Maßnahmen. Die Pflicht-Checkbox im Formular bestätigt
                ausschließlich die Kenntnisnahme dieser Datenschutzerklärung (keine
                Marketing-Einwilligung).
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">
                3. Freiwillige WhatsApp-Kontaktaufnahme (Art. 6 Abs. 1 lit. a DSGVO / § 174 TKG / § 7 UWG)
              </h2>
              <p>
                Eine Kontaktaufnahme per WhatsApp erfolgt ausschließlich, wenn du die separate,
                freiwillige und nicht vorausgewählte Opt-in-Checkbox aktiv anhakst. Du kannst diese
                Einwilligung jederzeit formlos per E-Mail an {OFFER_BUSINESS.email} mit Wirkung für
                die Zukunft widerrufen.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">
                4. Cookies, Endgerätezugriff &amp; Google Consent Mode v2 (§ 165 TKG 2021 / § 25 TDDDG)
              </h2>
              <p>
                Vor deiner ausdrücklichen Zustimmung im Cookie-Banner werden keinerlei optionale
                Analyse- oder Marketing-Tags geladen (Google Consent Mode v2 startet standardmäßig im
                Status „denied“). Technisch notwendige Speicherungen dienen ausschließlich dem
                sicheren Versand und der Doppelsendungs-Vermeidung deiner Anfrage. Widerruf und
                Anpassung sind jederzeit über „Cookie-Einstellungen ändern / widerrufen“ im Footer
                möglich.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2 border-y border-ink py-4">
              <h2 className="text-lg font-bold text-ink">
                5. Transparenzhinweis gemäß EU AI Act (Art. 50) &amp; Art. 22 DSGVO
              </h2>
              <p>
                <strong>Kein KI-Chatbot und keine vollautomatisierte Entscheidung:</strong> Auf
                dieser Landingpage interagierst du mit keinem KI-System. Im Backend läuft weder ein
                LLM-Chatbot noch ein automatisiertes ML-Lead-Scoring; jede eingehende Anfrage wird
                persönlich gelesen und beantwortet.
              </p>
              <p className="text-xs text-muted">
                Vorbehalt für künftige Erweiterungen: Sollte im Backend künftig ein LLM- oder
                ML-gestütztes System zur Anfrage-Vorqualifizierung oder Antwort-Vorbereitung
                aktiviert werden, kennzeichnen wir dies vor Inbetriebnahme klar sichtbar gemäß
                Art. 50 EU AI Act und ergänzen Anbieter sowie Auftragsverarbeitungsverträge an dieser
                Stelle.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">
                6. Auftragsverarbeiter, Speicherdauer &amp; Aufsichtsbehörden (AT / DE / CH)
              </h2>
              <p>
                Auftragsverarbeiter: {OFFER_BUSINESS.legal.hostingProviders}. Anfragedaten werden
                gelöscht, sobald der Zweck entfällt und keine gesetzlichen Aufbewahrungsfristen
                (z. B. 7 Jahre nach BAO/UGB AT bzw. 6–10 Jahre nach HGB/AO DE bzw. 10 Jahre nach
                OR CH bei Vertragsabschluss) entgegenstehen.
              </p>
              <p>
                Dir stehen die Rechte auf Auskunft, Berichtigung, Löschung, Einschränkung,
                Datenübertragbarkeit, Widerruf und Widerspruch (Art. 15–21 DSGVO bzw. Art. 25 ff.
                revDSG CH) zu. Zuständige Aufsichtsbehörden: Österreichische Datenschutzbehörde
                (DSB, dsb.gv.at), in Deutschland die jeweils zuständige Landesdatenschutzbehörde, in
                der Schweiz der Eidgenössische Datenschutz- und Öffentlichkeitsbeauftragte (EDÖB,
                edoeb.admin.ch).
              </p>
            </section>
          </article>
        )}

        {pageType === 'barrierefreiheit' && (
          <article className="space-y-6 rounded-sm border border-rule-strong bg-surface p-6 text-sm leading-relaxed text-body sm:p-8">
            <div>
              <h1 className="flex items-center gap-2.5 text-3xl font-bold text-ink">
                <Accessibility className="h-6 w-6 shrink-0 text-cta" aria-hidden="true" />
                <span>Erklärung zur Barrierefreiheit</span>
              </h1>
              <p className="mt-1.5 text-xs font-semibold text-muted">
                WCAG 2.2 Konformitätsstufe AA · BaFG (AT) · BFSG (DE) · EAA
              </p>
            </div>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">1. Stand der Vereinbarkeit (WCAG 2.2 AA)</h2>
              <p>
                Diese Website ist nach den Anforderungen der WCAG 2.2 AA sowie des österreichischen
                Barrierefreiheitsgesetzes (BaFG) und des deutschen Barrierefreiheitsstärkungsgesetzes
                (BFSG) umgesetzt:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>Text- und Button-Kontraste durchgehend &ge; 4,5:1 (Primär-CTA `#1D4ED8` auf Weiß: 6,70:1; Fließtext `#0F172A`/`#334155`: &ge; 12:1).</li>
                <li>Vollständige Tastaturbedienbarkeit mit Skip-Link, sichtbarem `:focus-visible`-Rahmen, Fokus-Übergabe zwischen allen 4 Funnel-Schritten und `aria-invalid`/`aria-describedby`-Fehlermeldungen.</li>
                <li>Touch-Ziele mindestens 44 px bis 58 px Höhe und gezielte `prefers-reduced-motion`-Unterstützung.</li>
              </ul>
              <p className="text-xs text-muted">
                Letzte Selbstbewertung: {OFFER_BUSINESS.legal.accessibilityAuditDate}.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">2. Barrieren melden &amp; Durchsetzungsstellen</h2>
              <p>
                Wenn du auf eine Barriere stößt oder Unterstützung beim 10-Minuten-Check brauchst,
                schreib uns direkt an{' '}
                <a href={OFFER_BUSINESS.emailHref} className="font-bold text-ink underline hover:text-cta">
                  {OFFER_BUSINESS.email}
                </a>
                . Zuständige Stellen: Sozialministeriumservice (AT, sozialministeriumservice.at) bzw.
                Schlichtungsstelle BGG (DE, schlichtungsstelle-bgg.de).
              </p>
            </section>
          </article>
        )}
      </main>
    </div>
  );
}
