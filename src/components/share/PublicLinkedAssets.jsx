import { Image } from '@/components/ui/image';
import { linkDisplayName, linkEmbed, linkFields, linkPreview } from '@/lib/assetLinks';

/**
 * Linked assets on a shared brand kit: Canva designs and other external links
 * saved with the brand, shown with the design's own preview and original
 * title — no external-link icons or source labels.
 */
export default function PublicLinkedAssets({ links }) {
  const items = (Array.isArray(links) ? links : []).filter((item) => item?.url);
  if (!items.length) return null;
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
      {items.map((item, index) => {
        const fields = linkFields(item);
        let href = null;
        try {
          const url = new URL(fields.url.includes('://') ? fields.url : `https://${fields.url}`);
          href = ['http:', 'https:'].includes(url.protocol) ? url.href : null;
        } catch { href = null; }
        if (!href) return null;
        const preview = linkPreview(item);
        const embed = preview ? '' : linkEmbed(item);
        return (
          <a
            key={item.id || `link-${index}`}
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="overflow-hidden rounded-xl border border-[#3b3028]/12 bg-white transition-colors hover:border-[#9a6242]/40"
          >
            {preview ? (
              <div className="aspect-video w-full overflow-hidden">
                <Image src={preview} alt={fields.title || 'Linked asset'} fittingType="fill" className="h-full w-full" />
              </div>
            ) : embed ? (
              <div className="pointer-events-none aspect-video w-full overflow-hidden bg-[#f4efe9]">
                <iframe src={embed} title={fields.title || 'Linked asset'} loading="lazy" className="h-full w-full border-0" />
              </div>
            ) : null}
            <span className="block truncate px-4 py-3 text-sm font-semibold text-[#29221e]">
              {linkDisplayName(href, fields.title)}
            </span>
          </a>
        );
      })}
    </div>
  );
}