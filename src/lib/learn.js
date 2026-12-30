// Shared helpers for the Academy (courses and books).
import { base44 } from '@/api/base44Client';

export const STATUS_LABELS = { draft: 'Draft', published: 'Published', archived: 'Archived' };

/** What an offering is called on screen: Course, Book, or the resource's own type. */
export const kindLabel = (o) => (o.kind === 'resource' ? o.resource_type || 'Resource' : o.kind === 'book' ? 'Book' : 'Course');

export const money = (cents, currency = 'usd') =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: (currency || 'usd').toUpperCase() }).format((cents || 0) / 100);

export const priceLabel = (o) => (o.is_free || !o.price_cents ? 'Free' : money(currentPrice(o), o.currency));

/** The regular price of a course, whether or not a launch price is running. */
export const regularPrice = (o) => o.regular_price_cents ?? o.price_cents ?? 0;

/** The price in force right now, worked out the same way the server does. */
export function currentPrice(o, now = Date.now()) {
  const regular = regularPrice(o);
  const launch = o.launch_price_cents || 0;
  const ends = o.launch_ends_at ? Date.parse(o.launch_ends_at) : NaN;
  return launch > 0 && launch < regular && Number.isFinite(ends) && now < ends ? launch : regular;
}

/** A launch deadline as a person reads it, in Eastern time: "Thursday, January 7, 2027 at 11:59 PM". */
export function launchEndLabel(iso) {
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  const date = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }).format(d);
  const time = new Intl.DateTimeFormat('en-US', { timeZone: 'America/New_York', hour: 'numeric', minute: '2-digit' }).format(d);
  return `${date} at ${time}`;
}

/** A stored deadline as a datetime field reads in Eastern time: "2027-01-07T23:59". */
export function toEasternInput(iso) {
  if (!iso) return '';
  const d = new Date(iso);
  if (!Number.isFinite(d.getTime())) return '';
  return new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/New_York', dateStyle: 'short', timeStyle: 'short', hour12: false,
  }).format(d).replace(' ', 'T');
}

/** An Eastern datetime field ("2027-01-07T23:59") stored as a real moment in time. */
export function fromEasternInput(local) {
  if (!local) return '';
  const asUtc = Date.parse(`${local.length === 16 ? local : local.slice(0, 16)}:00Z`);
  if (!Number.isFinite(asUtc)) return '';
  const shown = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/New_York', dateStyle: 'short', timeStyle: 'short', hour12: false,
  }).format(new Date(asUtc)).replace(' ', 'T');
  const offset = Date.parse(`${shown}:00Z`) - asUtc;
  return new Date(asUtc - offset).toISOString();
}

/** Calls the learner API and returns its data. */
export async function learnApi(action, payload = {}) {
  const res = await base44.functions.invoke('learn', { action, ...payload });
  return res.data;
}

/**
 * Starts the course checkout through the Academy's own payment flow. Checkout
 * opens as its own page: when this runs inside the preview frame the tab is
 * opened during the click, before the session is created.
 */
export async function startCheckout(offeringId) {
  const framed = window.self !== window.top;
  const tab = framed ? window.open('', '_blank') : null;
  if (framed && !tab) throw new Error('Allow popups to continue to checkout.');
  if (tab) tab.opener = null;
  try {
    const data = await learnApi('checkout', { offering_id: offeringId });
    if (data.has_access) { tab?.close(); return { has_access: true }; }
    if (tab) tab.location.replace(data.url);
    else window.location.assign(data.url);
    return { url: data.url, amount_cents: data.amount_cents };
  } catch (e) {
    tab?.close();
    throw e;
  }
}

// Bunny Stream player settings: a lesson never starts on its own and is never muted.
const BUNNY_PARAMS = 'autoplay=false&muted=false&loop=false&preload=true&responsive=true';

/** The Bunny Stream player address for a library embed link, with lesson playback settings applied. */
export function bunnyEmbedUrl(url) {
  const u = (url || '').trim();
  if (!/^https:\/\/player\.mediadelivery\.net\/embed\/[\w-]+\/[\w-]+/i.test(u)) return null;
  return `${u.split('?')[0]}?${BUNNY_PARAMS}`;
}

/** Turns a Bunny, YouTube or Vimeo link into its player address; null for anything else. */
export function videoEmbedUrl(url) {
  const u = (url || '').trim();
  const bunny = bunnyEmbedUrl(u);
  if (bunny) return bunny;
  const yt = u.match(/(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}?rel=0&modestbranding=1`;
  const vm = u.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  if (vm) return `https://player.vimeo.com/video/${vm[1]}`;
  return null;
}

/** The https address inside pasted embed code (or a plain link). Nothing else from the code is used. */
export function embedSrc(code) {
  const c = (code || '').trim();
  const m = c.match(/<iframe[^>]*\ssrc=["'](https:\/\/[^"']+)["']/i);
  if (m) return m[1];
  return /^https:\/\/\S+$/.test(c) ? c : null;
}

/** The worksheet prompt with the learner's answers filled in. */
export function composePrompt(worksheet, answers) {
  const qs = worksheet?.questions || [];
  const block = qs
    .map((q, i) => `${i + 1}. ${q.label}\n${(answers?.[q.id] || '').trim() || '(not answered)'}`)
    .join('\n\n');
  const template = (worksheet?.prompt_template || '').trim();
  if (template.includes('{{answers}}')) return template.replace(/\{\{answers\}\}/g, block);
  return [template, block].filter(Boolean).join('\n\n');
}

export const formatTime = (s) => {
  if (!Number.isFinite(s)) return '0:00';
  const m = Math.floor(s / 60);
  return `${m}:${String(Math.floor(s % 60)).padStart(2, '0')}`;
};