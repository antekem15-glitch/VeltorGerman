export type ChannelCategory = 'cold-paid' | 'warm-outreach' | 'high-intent-search' | 'direct';

export interface AttributionSnapshot {
  utm_source: string;
  utm_medium: string;
  utm_campaign: string;
  utm_content: string;
  utm_term: string;
  gclid: string;
  fbclid: string;
  li_fat_id: string;
  msclkid: string;
  referrer: string;
  landingPath: string;
  channel: ChannelCategory;
  capturedAt: string;
}

const STORAGE_KEY = 'dach48h_attribution_v1';

function classifyChannel(params: URLSearchParams, referrer: string): ChannelCategory {
  const source = (params.get('utm_source') ?? '').toLowerCase();
  const medium = (params.get('utm_medium') ?? '').toLowerCase();
  if (params.get('fbclid') || medium.includes('paid') || medium.includes('cpc')) {
    return source.includes('google') ? 'high-intent-search' : 'cold-paid';
  }
  if (
    params.get('li_fat_id') ||
    source.includes('facebook') ||
    source.includes('fb_group') ||
    source.includes('linkedin') ||
    medium.includes('email') ||
    medium.includes('outreach') ||
    medium.includes('group')
  ) {
    return 'warm-outreach';
  }
  if (params.get('gclid') || params.get('msclkid') || referrer.includes('google.')) {
    return 'high-intent-search';
  }
  return 'direct';
}

export function captureAttribution(): AttributionSnapshot {
  if (typeof window === 'undefined') {
    return {
      utm_source: '',
      utm_medium: '',
      utm_campaign: '',
      utm_content: '',
      utm_term: '',
      gclid: '',
      fbclid: '',
      li_fat_id: '',
      msclkid: '',
      referrer: '',
      landingPath: '/',
      channel: 'direct',
      capturedAt: new Date().toISOString(),
    };
  }

  try {
    const existing = window.sessionStorage.getItem(STORAGE_KEY);
    if (existing) {
      return JSON.parse(existing) as AttributionSnapshot;
    }
  } catch {
    // Ignore restricted sessionStorage
  }

  const params = new URLSearchParams(window.location.search);
  const referrer = document.referrer || '';
  const snapshot: AttributionSnapshot = {
    utm_source: params.get('utm_source') ?? '',
    utm_medium: params.get('utm_medium') ?? '',
    utm_campaign: params.get('utm_campaign') ?? '',
    utm_content: params.get('utm_content') ?? '',
    utm_term: params.get('utm_term') ?? '',
    gclid: params.get('gclid') ?? '',
    fbclid: params.get('fbclid') ?? '',
    li_fat_id: params.get('li_fat_id') ?? '',
    msclkid: params.get('msclkid') ?? '',
    referrer: referrer.slice(0, 300),
    landingPath: window.location.pathname,
    channel: classifyChannel(params, referrer),
    capturedAt: new Date().toISOString(),
  };

  try {
    window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(snapshot));
  } catch {
    // Best effort
  }

  return snapshot;
}
