import { base44 } from '@/api/base44Client';

/** Helpers for external asset links (Canva, Figma, etc.). */

function cleanCanvaTitle(value) {
  let title = (value || '').trim();
  if (/\s\|\s*Canva$/i.test(title)) title = title.replace(/\s\|\s*Canva$/i, '');
  return title.trim();
}

// Titles a page falls back to when the real design name is not public.
const GENERIC_TITLES = /^(canva|canva design|canva designs|check out this canva design|canva: design|untitled design|design|login|home|view)$/i;

const looksLikeUrl = (value) => /^https?:\/\//i.test(String(value || '').trim());

/** True when a value can actually be drawn as a picture. */
export function isImageUrl(value) {
  return /^https?:\/\/\S+\.(jpg|jpeg|png|webp|gif|avif)(\?|#|$)/i.test(String(value || '').trim());
}

/**
 * A link's address and name, tolerating records saved the wrong way round
 * (the address in the name field and the name in the address field).
 */
export function linkFields(link) {
  const title = String(link?.title || '').trim();
  const url = String(link?.url || '').trim();
  if (!looksLikeUrl(url) && looksLikeUrl(title)) return { url: title, title: url };
  return { url, title };
}

/** True when a stored title says nothing about the actual file. */
export function isGenericTitle(value) {
  const title = cleanCanvaTitle(value || '');
  return !title || GENERIC_TITLES.test(title);
}

function readableSlug(pathname) {
  const segments = (pathname || '').split('/').filter(Boolean).reverse();
  for (const segment of segments) {
    let value = segment;
    try { value = decodeURIComponent(segment); } catch { /* keep raw */ }
    value = value.replace(/\.[a-z0-9]{1,5}$/i, '');
    const words = value
      .split(/[-_+ ]+/)
      .filter((word) => /[a-z]{2,}/i.test(word) && !/^(?=.*\d)(?=.*[A-Z])[A-Za-z0-9]{8,}$/.test(word));
    if (words.length < 2) continue;
    return words.map((word) => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
  }
  return '';
}

/**
 * The name a link shows: the file's own title when it has a real one, else a
 * readable name derived from the URL, so a raw address is never on screen.
 */
export function linkDisplayName(url, title) {
  if (!isGenericTitle(title)) return cleanCanvaTitle(title);
  try {
    const slug = readableSlug(new URL(url).pathname);
    if (slug) return slug;
  } catch { /* not a URL */ }
  return /canva\./i.test(url || '') ? 'Canva design' : linkSourceLabel(url);
}

/** The saved preview image of a link, when it is a real picture. */
export function linkPreview(link) {
  const saved = String(link?.preview_url || '').trim();
  return isImageUrl(saved) ? saved : '';
}

/** Canva's saved embeddable preview of a design, when the link has one. */
export function linkEmbed(link) {
  const saved = String(link?.embed_url || '').trim();
  if (!/^https:\/\/www\.canva\.com\//.test(saved)) return '';
  // Without &meta the player shows the design itself, not Canva's toolbar.
  return saved.replace(/&meta\b/, '');
}

function pickPreviewImage(source) {
  // Prefer the public CDN preview (loads anywhere), then og:image.
  const pub = source.match(/https:\/\/media-public\.canva\.com\/[^"'\s<>]+?\/screen_2x\.jpg/i)
    || source.match(/https:\/\/media-public\.canva\.com\/[^"'\s<>]+?\/(?:screen|thumbnail-1)\.jpg/i);
  if (pub) return pub[0];
  const og = source.match(/<meta[^>]+(?:property|name)=["'](?:og:image|twitter:image)["'][^>]+content=["']([^"']+)["']/i)
    || source.match(/<meta[^>]+content=["']([^"']+)["'][^>]+(?:property|name)=["'](?:og:image|twitter:image)["']/i);
  return og ? og[1] : '';
}

/**
 * Resolves a link's own title and preview image (Canva design links).
 * The reader proxy runs from the browser, where Canva's server block does not
 * apply; the backend function is the fallback.
 */
export async function resolveLinkMeta(url) {
  let meta = {};
  try {
    const res = await fetch(`https://r.jina.ai/${url}`, { headers: { 'X-Return-Format': 'html' } });
    if (res.ok) {
      const html = (await res.text()).slice(0, 300000);
      meta = {
        title: cleanCanvaTitle(/<title[^>]*>([^<]+)<\/title>/i.exec(html)?.[1] || ''),
        image: pickPreviewImage(html),
      };
    }
  } catch { /* fall through to the backend */ }
  // The backend also asks Canva for the design's embeddable preview, which is
  // the only picture Canva will serve for a design link.
  try {
    const res = await base44.functions.invoke('fetch-link-title', { url });
    const data = (res?.data ?? res) || {};
    meta = {
      title: meta.title || data.title || '',
      image: meta.image || data.image || '',
      embed: data.embed || '',
    };
  } catch { /* keep what the reader proxy found */ }
  return meta;
}

/** Returns the embeddable Canva viewer URL for a Canva share/view link, else null. */
export function canvaEmbedUrl(url) {
  if (typeof url !== 'string') return null;
  const match = url.match(/canva\.com\/design\/([A-Za-z0-9_-]+)\/view/);
  return match ? `https://www.canva.com/design/${match[1]}/view?embed` : null;
}

/** Short human label for the link's source. */
export function linkSourceLabel(url) {
  if (/canva\.com/.test(url)) return 'Canva';
  if (/figma\.com/.test(url)) return 'Figma';
  if (/drive\.google\.com/.test(url)) return 'Shared files';
  try {
    return new URL(url).hostname.replace(/^www\./, '');
  } catch {
    return 'Link';
  }
}