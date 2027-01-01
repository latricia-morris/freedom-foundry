// Shared helpers for the internal SEO keyword tool.

export const SEO_LOCATIONS = [
  'United States',
  'Canada',
  'United Kingdom',
  'Australia',
];

export const SEO_LANGUAGES = ['English'];

export const SUGGESTION_OPTIONS = [10, 25, 50, 100];

/** Keywords typed as commas or new lines, cleaned into a list. */
export function splitKeywords(value) {
  return String(value || '')
    .split(/[\n,]/)
    .map((k) => k.trim())
    .filter(Boolean);
}

/** A site typed with or without its protocol, reduced to the bare domain. */
export function cleanDomain(value) {
  return String(value || '')
    .trim()
    .replace(/^https?:\/\//i, '')
    .replace(/^www\./i, '')
    .replace(/\/+$/, '');
}

export function formatNumber(value) {
  const n = Number(value);
  if (value === '' || value === null || value === undefined || !Number.isFinite(n)) return '—';
  return n.toLocaleString('en-US');
}

export function formatMoney(value) {
  const n = Number(value);
  if (value === '' || value === null || value === undefined || !Number.isFinite(n)) return '—';
  return `$${n.toFixed(2)}`;
}

/** Difficulty as a readable tier, colored by how hard the term is to win. */
export function difficultyTier(score) {
  const n = Number(score);
  if (score === '' || score === null || score === undefined || !Number.isFinite(n)) {
    return { label: '—', className: 'text-muted-foreground' };
  }
  if (n <= 29) return { label: `Easy · ${n}`, className: 'text-foreground' };
  if (n <= 59) return { label: `Moderate · ${n}`, className: 'text-primary' };
  return { label: `Hard · ${n}`, className: 'text-destructive' };
}

export function blankItem(reportId) {
  return {
    report_id: reportId || '',
    keyword: '',
    topic: '',
    search_intent: '',
    volume: null,
    cpc: null,
    difficulty: null,
    current_rank_position: '',
    recommended_action: '',
    serp_features: '',
    source: 'manual',
  };
}

/** Only the fields the report stores, trimmed for saving. */
export function cleanItem(item) {
  const number = (v) => (v === '' || v === null || v === undefined ? null : Number(v));
  return {
    keyword: String(item.keyword || '').trim(),
    topic: String(item.topic || '').trim(),
    search_intent: String(item.search_intent || '').trim(),
    volume: number(item.volume),
    cpc: number(item.cpc),
    difficulty: number(item.difficulty),
    current_rank_position: String(item.current_rank_position || '').trim(),
    recommended_action: String(item.recommended_action || '').trim(),
    serp_features: String(item.serp_features || '').trim(),
  };
}