export const OFFER_BUSINESS = {
  brand: 'VeltorWeb',
  authoritySubline: 'Direktanfrage · 48h Firmen-Website zum Festpreis (DACH)',
  email: 'info@veltorweb.com',
  emailHref: 'mailto:info@veltorweb.com',
  phoneDisplay: '[PLACEHOLDER: +43 / +49 Telefon- & WhatsApp-Nummer vor Livegang ergänzen]',
  domain: 'https://veltorweb.com',
  priceBaseNet: 790,
  priceUpsellNet: 200,
  priceTotalWithUpsellNet: 990,
  turnaroundHours: 48,
  paymentSplit: '50 % Anzahlung beim Start, 50 % vor dem Livegang',
  consentNoticeVersion: 'dach-privacy-2026-12-v1',
  legal: {
    legalName: '[PLACEHOLDER: Exakter Firmenwortlaut & Rechtsform z. B. e.U. / GmbH ergänzen]',
    owner: '[PLACEHOLDER: Vor- und Nachname Inhaber / Geschäftsführer ergänzen]',
    address: '[PLACEHOLDER: Ladungsfähige Anschrift, PLZ, Ort, Österreich ergänzen]',
    registerNumber: '[PLACEHOLDER: Firmenbuchnummer (FN) oder GISA-Zahl ergänzen]',
    registerCourt: '[PLACEHOLDER: Zuständiges Firmenbuchgericht / Gewerbebehörde ergänzen]',
    uid: '[PLACEHOLDER: UID-Nummer ATU… (falls vorhanden) ergänzen]',
    chamber: '[PLACEHOLDER: Wirtschaftskammer / Fachgruppe ergänzen]',
    tradeLaw: 'Gewerbeordnung (GewO 1994), abrufbar unter www.ris.bka.gv.at',
    businessPurpose: 'Erstellung von Firmen-Websites und digitalen Unternehmensauftritten im DACH-Raum',
    mediaLine: 'Informationen über Fixpreis-Website-Leistungen für kleine und mittlere Betriebe in Österreich, Deutschland und der Schweiz',
    hostingProviders: '[PLACEHOLDER: Hosting- & Auftragsverarbeiter-Liste (Vercel / Supabase / E-Mail-Provider) inkl. AVV-Status ergänzen]',
    accessibilityAuditDate: '[PLACEHOLDER: Datum der letzten vollständigen WCAG-2.2-AA-Selbstbewertung ergänzen]',
  },
} as const;

export interface IncludedItem {
  title: string;
  detail: string;
}

export const INCLUDED_CHECKLIST: readonly IncludedItem[] = [
  {
    title: 'Individuell angepasste Startseite (One-Pager)',
    detail:
      'Auf Basis unseres schnellen Templates, exakt abgestimmt auf dein Logo, deine Farben und deine Branche im DACH-Raum.',
  },
  {
    title: 'Perfekte Handy-Ansicht & Ladezeit unter 1 Sekunde',
    detail:
      'Sauberer Code lädt sofort am Smartphone, sodass lokale Interessenten direkt anrufen oder schreiben, statt abzuspringen.',
  },
  {
    title: 'Verkaufsstarke Texte komplett inklusive',
    detail:
      'Du schickst uns 5 kurze Stichpunkte zu deinem Betrieb. Wir schreiben daraus alle Überschriften, Leistungen und Handlungsaufforderungen fertig aus.',
  },
  {
    title: 'Direkte Kontaktwege ins Postfach & ans Handy',
    detail:
      'Funktionierendes Kontaktformular (Anfragen landen direkt in deinem E-Mail-Postfach) plus direkter Anruf- und WhatsApp-Button.',
  },
  {
    title: 'Rechtliche Basis-Seiten fertig eingebunden',
    detail:
      'Impressum und Datenschutzerklärung für Österreich, Deutschland oder die Schweiz sauber integriert (auf Basis deiner Firmendaten).',
  },
  {
    title: 'Google-Grundoptimierung & Social-Vorschau',
    detail:
      'Saubere Überschriften-Struktur, Meta-Title, Meta-Description und ein passendes Vorschaubild für WhatsApp, Facebook und Google.',
  },
  {
    title: '1 Korrekturschleife inklusive',
    detail:
      'Du prüfst die fertige Vorschau in Ruhe am Handy und am Computer. Danach setzen wir deine Anpassungen um und schalten direkt live.',
  },
];

export const EXCLUSIONS: readonly IncludedItem[] = [
  {
    title: 'Keine laufenden Agentur-Kosten',
    detail:
      'Die fertige Website gehört zu 100 % dir. Nach dem Livegang zahlst du nur dein eigenes Hosting und deine Domain (ca. 5–10 €/Monat direkt bei deinem Anbieter).',
  },
  {
    title: 'Kein Online-Shop oder Buchungssystem',
    detail:
      'Der Fokus liegt bewusst auf einer klaren Firmenpräsentation und direkten Kundenanfragen per Formular, Telefon oder WhatsApp.',
  },
  {
    title: 'Einfache Material-Lieferung in 5 Minuten',
    detail:
      'Logo, Fotos (oder lizenzfreie Branchenbilder aus unserer Auswahl) und deine Firmendaten übermittelst du nach dem Start über unser kurzes 5-Minuten-Formular.',
  },
];

export interface IndustryProfile {
  id: 'handwerk' | 'dienstleistung' | 'praxis_coach';
  title: string;
  audienceLine: string;
  problem: string;
  whatYouSend: string;
  outcome: string;
  ctaLabel: string;
}

export const INDUSTRY_PROFILES: readonly IndustryProfile[] = [
  {
    id: 'handwerk',
    title: 'Handwerk & Bau',
    audienceLine: 'Elektro, Installateur, Dachdecker, Tischlerei, Gartenbau (AT · DE · CH)',
    problem:
      'Kunden suchen dich nach Empfehlungen oder in Facebook-Gruppen am Handy. Wenn die Seite langsam lädt oder die Telefonnummer versteckt ist, rufen sie den nächsten Betrieb an.',
    whatYouSend:
      '5 Stichpunkte zu deinen Hauptleistungen, deinem Einsatzgebiet (z. B. Bezirk/Stadt), deiner Rufnummer und 2–4 echte Baustellen- oder Teamfotos.',
    outcome:
      'Klare Leistungsliste, direkter Anruf- und WhatsApp-Button im Sichtfeld sowie ein kurzes Anfrageformular direkt in dein Postfach.',
    ctaLabel: 'Für Handwerksbetrieb anfragen',
  },
  {
    id: 'dienstleistung',
    title: 'Lokale Dienstleister',
    audienceLine: 'Reinigung, KFZ-Service, Hausbetreuung, Transport & Montage',
    problem:
      'Zwischen Kundenaufträgen fehlt dir die Zeit für komplizierte Baukästen oder wochenlange Agentur-Abstimmungen.',
    whatYouSend:
      'Deine Kernangebote, deine Region, dein Logo (falls vorhanden) und wie Kunden dich am liebsten erreichen.',
    outcome:
      'Eine schnelle Startseite mit sauberer Link-Vorschau für Facebook-Gruppen und WhatsApp, damit Interessenten dich sofort seriös einordnen.',
    ctaLabel: 'Für Dienstleistungsbetrieb anfragen',
  },
  {
    id: 'praxis_coach',
    title: 'Praxen, Coaches & Beratung',
    audienceLine: 'Therapie, Training, Kosmetik, Steuer- & Unternehmensberatung',
    problem:
      'Wer eine Beratung oder Behandlung bucht, prüft vor dem ersten Kontakt Seriosität, Klarheit und Ansprechpartner.',
    whatYouSend:
      'Dein Schwerpunkt, deine Zielgruppe, ein echtes Porträtfoto (optional) und dein bevorzugter Weg für das Erstgespräch.',
    outcome:
      'Ruhige, vertrauenswürdige Präsentation im 790 € One-Pager oder mit dem + 200 € Upsell inkl. eigener Leistungs- und Über-mich-Unterseiten.',
    ctaLabel: 'Für Praxis oder Beratung anfragen',
  },
];

export const PROCESS_STEPS = [
  {
    num: '01',
    title: '10-Minuten-Check & Start (50 % Anzahlung)',
    detail:
      'Du wählst deine Branche und wir klären in 10 Minuten per Telefon oder Nachricht, ob der 790 € One-Pager oder die + 200 € Erweiterung besser passt.',
  },
  {
    num: '02',
    title: '5-Minuten-Formular und Umsetzung in 48 Stunden',
    detail:
      'Du schickst 5 Stichpunkte, Logo und Firmendaten. Wir texten alle Sektionen, passen Farben und Kontaktwege an und senden dir den Vorschau-Link.',
  },
  {
    num: '03',
    title: '1 Korrekturschleife & Livegang (Rest 50 %)',
    detail:
      'Du prüfst die Vorschau am Handy und am Computer. Nach deinem Okay und der zweiten Hälfte der Zahlung geht deine neue Website direkt live.',
  },
] as const;

export const FAQ_ITEMS = [
  {
    question: 'Wie ist der Festpreis von 790 € netto bei 48 Stunden Umsetzung möglich?',
    answer:
      'Wir arbeiten mit einer bewährten, schnellen Grundstruktur für lokale DACH-Betriebe und passen Farben, Logo, Texte und Kontaktwege gezielt an dein Unternehmen an. Dadurch sparst du dir wochenlange Abstimmungsrunden und Agentur-Overhead.',
  },
  {
    question: 'Muss ich die Texte selbst schreiben?',
    answer:
      'Nein. Fünf kurze Stichpunkte über deine Leistungen, deine Region und was dich ausmacht reichen aus. Wir formulieren daraus alle Texte klar und kundenorientiert aus.',
  },
  {
    question: 'Wann genau bezahle ich?',
    answer:
      'In zwei klaren Hälften: 50 % (395 € netto) beim Projektstart und die restlichen 50 % (395 € netto) erst nach deiner Prüfung, direkt vor dem Livegang.',
  },
  {
    question: 'Was kostet mich die Website nach dem Livegang?',
    answer:
      'Bei uns 0 €. Es gibt keine monatliche Agentur-Bindung. Du zahlst nur deine eigene Domain und dein Hosting (typischerweise ca. 5–10 € pro Monat direkt bei deinem Anbieter).',
  },
  {
    question: 'Brauche ich die + 200 € Mehr-Seiten-Erweiterung überhaupt?',
    answer:
      'Für viele Handwerker, Dienstleister und lokale Betriebe reicht der 790 € One-Pager völlig aus. Die Mehr-Seiten-Erweiterung (+ 200 €, gesamt 990 € netto) lohnt sich, wenn du zusätzlich 2–3 eigene Unterseiten (z. B. Leistungen im Detail, Über uns / Team, Referenzen) möchtest.',
  },
] as const;
