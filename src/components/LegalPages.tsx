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
                Informationen und Offenlegung gemäß § 5 (1) ECG, § 25 MedienG, § 63 GewO und § 14 UGB
                (Österreich) sowie § 5 DDG / § 18 Abs. 2 MStV (Deutschland) &amp; Art. 3 lit. s UWG (Schweiz)
              </p>
            </div>

            <dl className="divide-y divide-rule border-y border-rule text-sm">
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Webseitenbetreiber</dt>
                <dd className="font-semibold text-ink sm:col-span-2">
                  {OFFER_BUSINESS.legal.owner} ({OFFER_BUSINESS.brand})
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Anschrift</dt>
                <dd className="font-semibold text-ink sm:col-span-2">{OFFER_BUSINESS.legal.address}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:items-center">
                <dt className="text-xs font-semibold text-muted">Telefon</dt>
                <dd className="font-semibold text-ink sm:col-span-2">
                  <a
                    href={OFFER_BUSINESS.phoneHref}
                    className="inline-flex min-h-[44px] items-center underline hover:text-cta"
                  >
                    {OFFER_BUSINESS.phoneDisplay} ({OFFER_BUSINESS.phoneLocalDisplay})
                  </a>
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3 sm:items-center">
                <dt className="text-xs font-semibold text-muted">E-Mail</dt>
                <dd className="font-semibold text-ink sm:col-span-2">
                  <a
                    href={OFFER_BUSINESS.legalEmailHref}
                    className="inline-flex min-h-[44px] items-center underline hover:text-cta"
                  >
                    {OFFER_BUSINESS.legalEmail}
                  </a>
                  <span className="block text-xs font-normal text-muted">
                    Geschäftliche Projektanfragen:{' '}
                    <a href={OFFER_BUSINESS.emailHref} className="underline hover:text-cta">
                      {OFFER_BUSINESS.email}
                    </a>
                  </span>
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Gewerbeaufsichtsbehörde</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.legal.authority}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Mitgliedschaften</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.legal.chamber}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Anwendbare Rechtsvorschrift</dt>
                <dd className="text-body sm:col-span-2">
                  Gewerbeordnung (GewO), abrufbar unter{' '}
                  <a
                    href={OFFER_BUSINESS.legal.tradeLawUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-semibold text-ink underline hover:text-cta"
                  >
                    www.ris.bka.gv.at
                  </a>
                </dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Berufsbezeichnung / Unternehmensgegenstand</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.legal.businessPurpose}</dd>
              </div>
              <div className="grid grid-cols-1 gap-1 py-3 sm:grid-cols-3">
                <dt className="text-xs font-semibold text-muted">Blattlinie (§ 25 MedienG AT)</dt>
                <dd className="text-body sm:col-span-2">{OFFER_BUSINESS.legal.mediaLine}</dd>
              </div>
            </dl>

            <section className="max-w-[68ch] space-y-2 text-sm leading-relaxed text-body">
              <h2 className="text-base font-bold text-ink">Zielmarkt-Hinweis (DACH · B2B)</h2>
              <p>
                Dieses Angebot richtet sich ausschließlich an Unternehmerinnen und Unternehmer im
                DACH-Raum (Österreich, Deutschland, Schweiz). Alle angegebenen Festpreise verstehen
                sich netto zuzüglich allfälliger gesetzlicher Umsatzsteuer bzw. nach
                Reverse-Charge-Verfahren im B2B-Verkehr.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2 text-sm leading-relaxed text-body">
              <h2 className="text-base font-bold text-ink">Online-Streitbeilegung &amp; Verbraucherschlichtung</h2>
              <p>
                Unser Leistungsangebot richtet sich ausschließlich an Unternehmer (B2B). Die frühere
                Online-Streitbeilegungsplattform (OS-Plattform) der Europäischen Kommission wurde
                gemäß Verordnung (EU) 2024/3228 mit 20. Juli 2025 eingestellt. Wir sind weder
                verpflichtet noch bereit, an einem Streitbeilegungsverfahren vor einer
                Verbraucherschlichtungsstelle (AStG / VSBG) teilzunehmen.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2 text-sm leading-relaxed text-body">
              <h2 className="text-base font-bold text-ink">Urheberrecht</h2>
              <p>
                Die Inhalte dieser Webseite unterliegen, soweit dies rechtlich möglich ist, diversen
                Schutzrechten (z. B. dem Urheberrecht). Jegliche Verwendung oder Verbreitung von
                bereitgestelltem Material, welche urheberrechtlich untersagt ist, bedarf schriftlicher
                Zustimmung des Webseitenbetreibers.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2 text-sm leading-relaxed text-body">
              <h2 className="text-base font-bold text-ink">Haftungsausschluss</h2>
              <p>
                Trotz sorgfältiger inhaltlicher Kontrolle übernimmt der Webseitenbetreiber dieser
                Webseite keine Haftung für die Inhalte externer Links. Für den Inhalt der verlinkten
                Seiten sind ausschließlich deren Betreiber verantwortlich. Sollten Sie dennoch auf
                ausgehende Links aufmerksam werden, welche auf eine Webseite mit rechtswidriger
                Tätigkeit oder Information verweisen, ersuchen wir um entsprechenden Hinweis, um
                diese nach § 17 Abs. 2 ECG umgehend zu entfernen.
              </p>
              <p>
                Die Urheberrechte Dritter werden vom Betreiber dieser Webseite mit größter Sorgfalt
                beachtet. Sollten Sie trotzdem auf eine Urheberrechtsverletzung aufmerksam werden,
                bitten wir um einen entsprechenden Hinweis. Bei Bekanntwerden derartiger
                Rechtsverletzungen werden wir den betroffenen Inhalt umgehend entfernen.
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
                Informationspflichten gemäß Art. 13 &amp; 14 DSGVO (EU 2016/679) · AT-DSG · § 165 &amp;
                § 174 TKG 2021 · DE-BDSG · § 25 TDDDG · CH-revDSG · EU AI Act Art. 50 · Stand: 17.12.2026
              </p>
            </div>

            <p className="max-w-[68ch]">
              Im Rahmen unserer unternehmerischen Tätigkeit verarbeiten wir personenbezogene Daten.
              Nachfolgend informieren wir Sie gemäß der Datenschutz-Grundverordnung (DSGVO), welche
              Daten das sind, auf welcher Rechtsgrundlage wir diese verarbeiten und welche Rechte
              Ihnen zustehen.
            </p>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">
                1. Bezeichnung der Verarbeitungstätigkeit &amp; Verantwortlicher
              </h2>
              <p>
                <strong>Verarbeitungstätigkeit:</strong> Betrieb dieser Website, technische Absicherung
                und Missbrauchsschutz, Bearbeitung von Projekt- und 10-Minuten-Check-Anfragen,
                freiwillige WhatsApp-Kontaktaufnahme sowie optionales Cookie-/Consent-Management.
              </p>
              <p>
                <strong>Verantwortlicher:</strong> {OFFER_BUSINESS.legal.owner} ({OFFER_BUSINESS.brand}),{' '}
                {OFFER_BUSINESS.legal.address}
                <br />
                Telefon:{' '}
                <a href={OFFER_BUSINESS.phoneHref} className="font-semibold text-ink underline hover:text-cta">
                  {OFFER_BUSINESS.phoneDisplay}
                </a>
                <br />
                E-Mail (Datenschutz &amp; Rechtliches):{' '}
                <a href={OFFER_BUSINESS.legalEmailHref} className="font-semibold text-ink underline hover:text-cta">
                  {OFFER_BUSINESS.legalEmail}
                </a>{' '}
                (Geschäftsanfragen:{' '}
                <a href={OFFER_BUSINESS.emailHref} className="underline hover:text-cta">
                  {OFFER_BUSINESS.email}
                </a>
                )
              </p>
              <p className="text-xs text-muted">
                Datenschutzbeauftragter: Es ist kein Datenschutzbeauftragter bestellt, da die
                gesetzlichen Voraussetzungen gemäß Art. 37 DSGVO nicht vorliegen.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">2. Zuständige Aufsichtsbehörden</h2>
              <p>
                <strong>Österreich (Hauptniederlassung):</strong> Österreichische Datenschutzbehörde
                (DSB), Barichgasse 40–42, 1030 Wien, Telefon: +43 1 52 152-0, E-Mail: dsb@dsb.gv.at,
                Web: www.dsb.gv.at.
              </p>
              <p className="text-xs text-muted">
                Für Betroffene in Deutschland ist ergänzend die jeweilige Landesdatenschutzbehörde,
                in der Schweiz der Eidgenössische Datenschutz- und Öffentlichkeitsbeauftragte (EDÖB,
                www.edoeb.admin.ch) zuständig.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">3. Verarbeitete Datenkategorien</h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Kontaktdaten &amp; Anfragedaten:</strong> Vor- und Nachname, E-Mail-Adresse,
                  Telefonnummer, Branche, gewünschtes Paket (790 € One-Pager oder 990 € inkl.
                  Mehr-Seiten-Erweiterung), Land (AT/DE/CH), optionale Website-URL sowie Ihre
                  Stichpunkte zum Betrieb.
                </li>
                <li>
                  <strong>Vertrags- &amp; Verrechnungsdaten (bei Auftragserteilung):</strong> Firmenwortlaut,
                  Rechnungsanschrift, UID-Nummer, Leistungs- und Zahlungsdaten (50 % Anzahlung / 50 %
                  Schlusszahlung).
                </li>
                <li>
                  <strong>Technische Zugriffs-, Sicherheits- &amp; Einwilligungsdaten:</strong> IP-Adresse
                  (für Rate-Limiting gehasht), Zeitstempel, Browser-/Geräteinformationen, Referrer,
                  Kampagnen-Parameter (UTM/Click-IDs sofern vorhanden) sowie serverseitig signierter
                  Consent-Status und Zeitstempel Ihrer freiwilligen Opt-ins.
                </li>
              </ul>
            </section>

            <section className="max-w-[68ch] space-y-3">
              <h2 className="text-lg font-bold text-ink">4. Rechtsgrundlagen &amp; Zwecke der Verarbeitung</h2>

              <div className="space-y-1">
                <h3 className="font-bold text-ink">
                  a) Vertragserfüllung &amp; vorvertragliche Maßnahmen (Art. 6 Abs. 1 lit. b DSGVO / Art. 31 Abs. 2 lit. a revDSG)
                </h3>
                <p>
                  Die im 10-Minuten-Check-Formular als Pflichtfelder gekennzeichneten Daten sind zur
                  Bearbeitung Ihrer konkreten Projektanfrage, zur Abstimmung des Leistungsumfangs
                  sowie zur späteren Vertragserfüllung erforderlich. Ohne diese Angaben können wir
                  Ihre Anfrage nicht bearbeiten und keinen Vertrag mit Ihnen abschließen. Die
                  Pflicht-Checkbox im Formular dokumentiert ausschließlich die Kenntnisnahme dieser
                  Datenschutzerklärung und stellt keine Marketing-Einwilligung dar.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="font-bold text-ink">
                  b) Einwilligung (Art. 6 Abs. 1 lit. a DSGVO / § 165 &amp; § 174 TKG 2021 / § 25 TDDDG / § 7 UWG)
                </h3>
                <p>
                  Wir verarbeiten Daten auf Grundlage Ihrer ausdrücklichen, freiwilligen Einwilligung
                  ausschließlich für folgende Zwecke: (1) Kontaktaufnahme über WhatsApp, sofern Sie
                  die separate, nicht vorausgewählte WhatsApp-Checkbox aktiv anhaken; (2) Aktivierung
                  optionaler Analyse- oder Marketing-Cookies (Google Consent Mode v2 startet
                  standardmäßig im Status „denied“ und wird serverseitig erst nach Ihrem Opt-in über
                  ein signiertes HttpOnly-Cookie freigegeben).
                </p>
                <p>
                  <strong>Widerruf von Einwilligungen:</strong> Alle Einwilligungen können unabhängig
                  voneinander jederzeit mit Wirkung für die Zukunft widerrufen werden – ohne dass die
                  Rechtmäßigkeit der bis zum Widerruf erfolgten Verarbeitung berührt wird. Wenden Sie
                  sich hierzu an {OFFER_BUSINESS.legal.owner} ({OFFER_BUSINESS.legalEmail}) oder nutzen
                  Sie für Cookies jederzeit „Cookie-Einstellungen ändern / widerrufen“ im Footer.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="font-bold text-ink">
                  c) Rechtliche Verpflichtung (Art. 6 Abs. 1 lit. c DSGVO)
                </h3>
                <p>
                  Bei Zustandekommen eines Auftrags verarbeiten und speichern wir Vertrags- und
                  Rechnungsdaten zur Erfüllung gesetzlicher Buchführungs-, Steuer- und
                  Aufbewahrungspflichten (insb. § 132 BAO und § 212 UGB in Österreich; entsprechende
                  Fristen nach HGB/AO DE bzw. OR CH) sowie zur Erfüllung datenschutzrechtlicher
                  Nachweispflichten (Art. 7 Abs. 1 DSGVO). Ohne diese Angaben kann keine gesetzmäßige
                  Rechnungslegung erfolgen.
                </p>
              </div>

              <div className="space-y-1">
                <h3 className="font-bold text-ink">
                  d) Berechtigte Interessen (Art. 6 Abs. 1 lit. f DSGVO)
                </h3>
                <p>
                  Beim Aufruf der Website und beim Absenden des Formulars verarbeiten wir technische
                  Zugriffs- und Sicherheitsdaten (z. B. IP-Rate-Limiting, Duplikatsschutz,
                  Honeypot-Spam-Filter, Fehlerprotokolle ohne Klartext-PII) auf Basis unseres
                  überwiegenden berechtigten Interesses an einem sicheren, stabilen und vor Missbrauch
                  geschützten Betrieb dieser Website.
                </p>
              </div>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">
                5. Empfänger, Auftragsverarbeiter &amp; Drittlandübermittlung (Art. 28, 44 ff. DSGVO)
              </h2>
              <p>
                Wir geben Ihre Daten nicht zu Werbezwecken an Dritte weiter. Zur technischen
                Bereitstellung dieser Website und zum ausfallsicheren Empfang Ihrer Anfrage setzen wir
                sorgfältig ausgewählte Dienstleister ein:
              </p>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Vercel Inc. (USA)</strong> – Hosting der Website und Ausführung der
                  Serverless-API-Endpunkte. Datenübermittlung in die USA auf Grundlage des EU-US Data
                  Privacy Framework (Angemessenheitsbeschluss gemäß Art. 45 DSGVO) sowie
                  EU-Standardvertragsklauseln (Art. 46 Abs. 2 lit. c DSGVO).
                </li>
                <li>
                  <strong>Supabase Inc. (sofern aktiv)</strong> – persistente, verschlüsselte
                  Speicherung eingehender Projektanfragen mit Row-Level-Security (AVV gemäß Art. 28
                  DSGVO; EU-Region bzw. EU-Standardvertragsklauseln).
                </li>
                <li>
                  <strong>Upstash Inc. (sofern aktiv)</strong> – serverseitiges Rate-Limiting und
                  Schutz vor Doppelsendungen (AVV gemäß Art. 28 DSGVO / EU-Standardvertragsklauseln).
                </li>
                <li>
                  <strong>Telegram Messenger / Telegram FZ-LLC (sofern aktiv)</strong> – interne
                  Sofort-Benachrichtigung an den Webseitenbetreiber über neu eingegangene
                  Projektanfragen, damit eine rasche Rückmeldung sichergestellt ist.
                </li>
              </ul>
              <p className="text-xs text-muted">
                Bei Vertragsabschluss können Daten im erforderlichen Umfang an Steuerberatung, Banken
                oder zuständige Finanzbehörden übermittelt werden.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">6. Speicherdauer</h2>
              <ul className="list-disc space-y-1.5 pl-5">
                <li>
                  <strong>Technische Sicherheits- &amp; Rate-Limit-Daten:</strong> Kurzfristig für die
                  Dauer des Sicherheitsfensters (10 Minuten bis max. 30 Tage).
                </li>
                <li>
                  <strong>Consent-Status-Cookie:</strong> Maximal 180 Tage oder bis zum vorherigen
                  Widerruf im Footer.
                </li>
                <li>
                  <strong>Anfragedaten ohne Vertragsabschluss:</strong> Löschung nach Abschluss der
                  Anfragebearbeitung, spätestens jedoch nach 12 Monaten.
                </li>
                <li>
                  <strong>Vertrags- &amp; Rechnungsdaten:</strong> 7 Jahre gemäß § 132 BAO / § 212 UGB
                  (bzw. 6–10 Jahre nach HGB/AO DE oder 10 Jahre nach OR CH), im Streitfall darüber
                  hinaus bis zur rechtskräftigen Erledigung.
                </li>
              </ul>
            </section>

            <section className="max-w-[68ch] space-y-2 border-y border-ink py-4">
              <h2 className="text-lg font-bold text-ink">
                7. Automatisierte Entscheidungsfindung (Art. 22 DSGVO) &amp; EU AI Act (Art. 50)
              </h2>
              <p>
                <strong>Keine automatisierte Entscheidungsfindung &amp; kein KI-Chatbot:</strong> Es
                findet keine ausschließlich automatisierte Entscheidungsfindung einschließlich
                Profiling gemäß Art. 22 DSGVO statt. Auf dieser Landingpage interagieren Sie mit
                keinem KI-System; jede eingehende Anfrage wird persönlich von{' '}
                {OFFER_BUSINESS.legal.owner} gelesen und beantwortet.
              </p>
              <p className="text-xs text-muted">
                Vorbehalt für künftige Erweiterungen: Sollte im Backend künftig ein KI-gestütztes
                System zur Vorqualifizierung oder Antwort-Vorbereitung aktiviert werden, wird dies
                vorab klar sichtbar gemäß Art. 50 EU AI Act gekennzeichnet und diese Erklärung
                entsprechend ergänzt.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">
                8. Rechtsbehelfsbelehrung (Ihre Rechte nach DSGVO &amp; revDSG)
              </h2>
              <p>
                Ihnen stehen grundsätzlich die Rechte auf <strong>Auskunft</strong> (Art. 15 DSGVO),{' '}
                <strong>Berichtigung</strong> (Art. 16 DSGVO), <strong>Löschung</strong> (Art. 17
                DSGVO), <strong>Einschränkung der Verarbeitung</strong> (Art. 18 DSGVO),{' '}
                <strong>Datenübertragbarkeit</strong> (Art. 20 DSGVO), <strong>Widerruf</strong>{' '}
                erteilter Einwilligungen (Art. 7 Abs. 3 DSGVO) sowie <strong>Widerspruch</strong>{' '}
                gegen Verarbeitungen auf Grundlage berechtigter Interessen (Art. 21 DSGVO) zu.
              </p>
              <p>
                Zur Ausübung Ihrer Rechte genügt eine formlose Nachricht an{' '}
                <a href={OFFER_BUSINESS.legalEmailHref} className="font-bold text-ink underline hover:text-cta">
                  {OFFER_BUSINESS.legalEmail}
                </a>
                . Wenn Sie der Ansicht sind, dass die Verarbeitung Ihrer personenbezogenen Daten
                gegen das Datenschutzrecht verstößt, haben Sie das Recht auf Beschwerde bei der
                Österreichischen Datenschutzbehörde (Barichgasse 40–42, 1030 Wien, dsb@dsb.gv.at) oder
                einer anderen zuständigen Aufsichtsbehörde (Art. 77 DSGVO).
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
                <li>
                  Text- und Button-Kontraste durchgehend &ge; 4,5:1 (Primär-CTA `#0369A1` auf Weiß:
                  5,93:1; Hover `#075985`: 7,73:1; Fließtext `#020617`/`#334155`: &ge; 12:1).
                </li>
                <li>
                  Vollständige Tastaturbedienbarkeit mit Skip-Link, sichtbarem `:focus-visible`-Rahmen,
                  Fokus-Übergabe zwischen allen 4 Funnel-Schritten und `aria-invalid`/`aria-describedby`-Fehlermeldungen.
                </li>
                <li>
                  Touch-Ziele mindestens 44 px bis 58 px Höhe und gezielte
                  `prefers-reduced-motion`-Unterstützung.
                </li>
              </ul>
              <p className="text-xs text-muted">
                Letzte Selbstbewertung: {OFFER_BUSINESS.legal.accessibilityAuditDate}.
              </p>
            </section>

            <section className="max-w-[68ch] space-y-2">
              <h2 className="text-lg font-bold text-ink">2. Barrieren melden &amp; Durchsetzungsstellen</h2>
              <p>
                Wenn Sie auf eine Barriere stoßen oder Unterstützung beim 10-Minuten-Check brauchen,
                schreiben Sie uns direkt an{' '}
                <a href={OFFER_BUSINESS.legalEmailHref} className="font-bold text-ink underline hover:text-cta">
                  {OFFER_BUSINESS.legalEmail}
                </a>{' '}
                oder rufen Sie an unter{' '}
                <a href={OFFER_BUSINESS.phoneHref} className="font-bold text-ink underline hover:text-cta">
                  {OFFER_BUSINESS.phoneDisplay}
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
