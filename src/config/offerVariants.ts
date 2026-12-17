export type VariantId = 'A' | 'B';

export interface OfferVariantCopy {
  offerId: string;
  variantId: VariantId;
  heroTitle: string;
  heroSubtitle: string;
  primaryCta: string;
  primaryCtaBridge: string;
  damagingAdmission: string;
}

export const OFFER_VARIANTS: Record<VariantId, OfferVariantCopy> = {
  A: {
    offerId: 'dach_48h_website_790_v1',
    variantId: 'A',
    heroTitle: 'Deine neue Firmen-Website in 48 Stunden – 790 € Festpreis.',
    heroSubtitle:
      'Für Handwerker, Dienstleister, Coaches und kleine Praxen in Österreich, Deutschland und der Schweiz: Individuelle Startseite in deinen Farben, Texte aus 5 Stichpunkten inklusive, unter 1 Sekunde Ladezeit und 0 € laufende Agentur-Kosten.',
    primaryCta: 'Unverbindlichen 10-Minuten-Check sichern',
    primaryCtaBridge: 'Branche in 45 Sekunden wählen · 50 % Start, 50 % vor Livegang',
    damagingAdmission:
      'Klare Ansage vorab: Wenn du einen Online-Shop mit Warenkorb oder ein komplexes Buchungsportal suchst, ist dieses Paket falsch für dich. Wenn du als lokaler DACH-Betrieb in 48 Stunden eine schnelle, überzeugende Website für mehr Kundenanfragen zum Festpreis willst, passt es.',
  },
  B: {
    offerId: 'dach_48h_website_790_v1',
    variantId: 'B',
    heroTitle: 'Firmen-Website in 48 Stunden für 790 € netto, statt 3.500 € Agentur-Budget.',
    heroSubtitle:
      'Ein glasklarer Festpreis für lokale DACH-Betriebe: Wir schreiben deine Texte aus 5 kurzen Stichpunkten, binden Kontaktformular, WhatsApp & Impressum fertig ein und schalten nach 1 Korrekturschleife direkt live.',
    primaryCta: '48h-Umsetzung unverbindlich anfragen',
    primaryCtaBridge: 'Kurzer Check in 45 Sekunden · Zusage erst nach dem 10-Minuten-Gespräch',
    damagingAdmission:
      'Ehrlich vor dem ersten Gespräch: Wir bauen hier bewusst keinen Online-Shop und keine mehrmonatige Markenstrategie. Du bekommst genau eine schnelle, rechtssichere Firmen-Website für Anfragen zum festen Preis von 790 € netto.',
  },
};

export interface AbHypothesis {
  id: string;
  title: string;
  iceScore: string;
  expectedLift: string;
  minSampleSize: string;
  metric: string;
}

export const AB_HYPOTHESES: readonly AbHypothesis[] = [
  {
    id: 'H1-Outcome-vs-Anchor',
    title:
      'Ergebnis + Festpreis im Titel (Variante A) vs. direkter Preis-Anker gegen klassische Agenturen (Variante B) bei Facebook-Gruppen-Besuchern',
    iceScore: 'ICE 25/30 (Impact 9 · Confidence 8 · Ease 8)',
    expectedLift: '+10 % bis +20 % höhere Funnel-Abschlussquote bei warmem Facebook-Gruppen-Traffic',
    minSampleSize: '[PLACEHOLDER: Baseline-Rate vor Teststart messen — Richtwert ab ca. 300 Sessions pro Variante]',
    metric: 'funnel_step_1_complete -> generate_lead',
  },
  {
    id: 'H2-Upsell-Timing',
    title:
      'Optionalen + 200 € Mehr-Seiten-Upsell direkt als Auswahl in Schritt 2 zeigen vs. erst im 10-Minuten-Check anbieten',
    iceScore: 'ICE 23/30 (Impact 8 · Confidence 7 · Ease 8)',
    expectedLift: '+15 % bis +25 % höherer durchschnittlicher Auftragswert (AOV) ohne Conversion-Verlust',
    minSampleSize: '[PLACEHOLDER: Baseline-Rate vor Teststart messen — Richtwert ab ca. 250 qualifizierten Leads]',
    metric: 'upsell_selected_rate & generate_lead',
  },
];

const AB_COOKIE_NAME = 'eg_ab_variant';
const CONSENT_STORAGE_KEY = 'dach48h_consent_v1';

function hasAnalyticsConsent(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    const raw = window.localStorage.getItem(CONSENT_STORAGE_KEY);
    if (!raw) return false;
    const parsed = JSON.parse(raw) as { analytics?: unknown };
    return parsed.analytics === true;
  } catch {
    return false;
  }
}

function readCookie(name: string): string | null {
  if (typeof document === 'undefined') return null;
  for (const part of document.cookie.split(';')) {
    const [k, v] = part.trim().split('=');
    if (k === name && v) return decodeURIComponent(v);
  }
  return null;
}

export function clearAbVariantCookie(): void {
  if (typeof document === 'undefined') return;
  const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
  document.cookie = `${AB_COOKIE_NAME}=; Path=/; Max-Age=0; SameSite=Strict${secureAttr}`;
}

export function resolveActiveVariant(): VariantId {
  if (typeof window === 'undefined') return 'A';
  const params = new URLSearchParams(window.location.search);
  const queryV = params.get('v')?.toUpperCase();
  if (queryV === 'A' || queryV === 'B') {
    if (hasAnalyticsConsent()) {
      const secureAttr = window.location.protocol === 'https:' ? '; Secure' : '';
      document.cookie = `${AB_COOKIE_NAME}=${queryV}; Path=/; Max-Age=2592000; SameSite=Strict${secureAttr}`;
    }
    return queryV;
  }
  if (!hasAnalyticsConsent()) return 'A';
  return readCookie(AB_COOKIE_NAME)?.toUpperCase() === 'B' ? 'B' : 'A';
}
