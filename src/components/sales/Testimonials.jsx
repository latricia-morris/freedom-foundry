import React from 'react';
import { Image } from '@/components/ui/image';
import { videoEmbedUrl } from '@/lib/learn';

/** Short quotes from people who took the course. Nothing shows until there is at least one. */
export default function Testimonials({ items }) {
  if (!items?.length) return null;

  return (
    <section className="border-t border-border">
      <div className="mx-auto max-w-6xl px-5 py-12 sm:px-8 sm:py-16">
        <p className="text-[10px] uppercase tracking-[0.3em] text-primary">What they say</p>
        <h2 className="mt-3 font-heading text-3xl font-light text-foreground sm:text-4xl">In their words</h2>
        <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {items.map((t) => {
            const video = videoEmbedUrl(t.video_url);
            return (
              <figure key={t.id} className="editorial-card flex flex-col">
                <blockquote className="text-base leading-relaxed text-foreground/85">&ldquo;{t.quote}&rdquo;</blockquote>
                {video && (
                  <div className="relative mt-5 overflow-hidden rounded-lg border border-border" style={{ paddingTop: '56.25%' }}>
                    <iframe
                      src={video}
                      title={t.name || 'Testimonial'}
                      loading="lazy"
                      className="absolute inset-0 h-full w-full border-0"
                      allow="fullscreen; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                )}
                <figcaption className="mt-auto flex items-center gap-3 border-t border-border pt-4">
                  {t.photo_url && <Image src={t.photo_url} alt="" className="h-10 w-10 flex-none rounded-full" />}
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-foreground">{t.name || 'Course member'}</span>
                    {t.free_access && (
                      <span className="mt-1 block text-xs leading-relaxed text-muted-foreground">
                        Received free access in exchange for feedback.
                      </span>
                    )}
                  </span>
                </figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
}