import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquarePlus } from 'lucide-react';
import TestimonialCard from '@/components/testimonials/TestimonialCard';
import { approvedTestimonials, reviewLink } from '@/lib/testimonials';

/**
 * Approved reviews for one course or service, plus the prompt to leave one for
 * members who own it. Renders nothing when there is nothing to show.
 */
export default function TestimonialSection({ itemType, itemId, canReview }) {
  const [items, setItems] = useState(null);

  useEffect(() => {
    let active = true;
    if (!itemId) return undefined;
    approvedTestimonials(itemType, itemId)
      .then((list) => { if (active) setItems(list); })
      .catch(() => { if (active) setItems([]); });
    return () => { active = false; };
  }, [itemType, itemId]);

  const list = items || [];
  if (!list.length && !canReview) return null;

  return (
    <section className="border-t border-border pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-primary">In their words</p>
          <h2 className="mt-2 font-heading text-3xl font-light text-foreground">What people say</h2>
        </div>
        {canReview && (
          <Link
            to={reviewLink(itemType, itemId)}
            className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
          >
            <MessageSquarePlus className="h-4 w-4" strokeWidth={1.5} /> Leave a testimonial
          </Link>
        )}
      </div>

      {list.length > 0 ? (
        <div className="mt-6 grid gap-4 sm:grid-cols-2">
          {list.map((t) => <TestimonialCard key={t.id} testimonial={t} />)}
        </div>
      ) : (
        <p className="mt-4 max-w-xl text-sm text-muted-foreground">
          Nothing here yet. If this helped you, you can be the first to say so.
        </p>
      )}
    </section>
  );
}