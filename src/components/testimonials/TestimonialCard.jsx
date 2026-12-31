import React from 'react';
import { Image } from '@/components/ui/image';
import StarRating from '@/components/testimonials/StarRating';

/** One approved review: name, business, stars, and the words. */
export default function TestimonialCard({ testimonial: t }) {
  return (
    <figure className="rounded-xl border border-border bg-card p-6">
      <StarRating value={t.rating || 0} size="h-4 w-4" />
      <blockquote className="mt-4 text-[15px] leading-relaxed text-foreground">“{t.text}”</blockquote>
      <figcaption className="mt-5 flex items-center gap-3 border-t border-border pt-4">
        {t.headshot_url ? (
          <Image
            src={t.headshot_url}
            alt={t.display_name || ''}
            className="h-10 w-10 flex-shrink-0 overflow-hidden rounded-full"
          />
        ) : (
          <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary/15 font-heading text-sm text-primary">
            {(t.display_name || 'A').slice(0, 1).toUpperCase()}
          </span>
        )}
        <span className="min-w-0">
          <span className="block text-sm font-medium text-foreground">{t.display_name || 'A member'}</span>
          {t.title_business && <span className="block text-xs text-muted-foreground">{t.title_business}</span>}
        </span>
      </figcaption>
    </figure>
  );
}