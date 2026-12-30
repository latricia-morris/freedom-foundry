import React from 'react';
import { videoEmbedUrl } from '@/lib/learn';

/**
 * The sales video. Visitors see it only once a link is set; the owner sees a
 * marked slot instead, so no placeholder ever reaches a buyer.
 */
export default function HeroVideo({ url, canEdit }) {
  const src = videoEmbedUrl(url);

  if (!src) {
    if (!canEdit) return null;
    return (
      <div className="mx-auto mt-10 max-w-3xl rounded-xl border border-dashed border-border bg-card/60 p-8 text-center">
        <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Sales video</p>
        <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
          Not added yet. Paste the Bunny embed link under Sales page video in the course settings and it appears here.
        </p>
      </div>
    );
  }

  return (
    <div
      className="relative mx-auto mt-10 w-full max-w-3xl overflow-hidden rounded-xl border border-border bg-background"
      style={{ paddingTop: '56.25%' }}
      onContextMenu={(e) => e.preventDefault()}
    >
      <iframe
        src={src}
        title="Command the Room"
        loading="lazy"
        className="absolute inset-0 h-full w-full border-0"
        allow="autoplay; fullscreen; picture-in-picture; encrypted-media"
        allowFullScreen
      />
    </div>
  );
}