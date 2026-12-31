import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { MessageSquarePlus } from 'lucide-react';
import TestimonialCard from '@/components/testimonials/TestimonialCard';
import { reviewLink } from '@/lib/testimonials';
import { base44 } from '@/api/base44Client';
import { serviceTitle } from '@/lib/services';

/** Approved service reviews, grouped by the service they belong to. */
export default function ServiceTestimonials() {
  const [items, setItems] = useState(null);

  useEffect(() => {
    let active = true;
    base44.entities.Testimonial
      .filter({ item_type: 'service', status: 'approved' }, { sort: '-created_date', limit: 60 })
      .then((page) => { if (active) setItems(page?.items || []); })
      .catch(() => { if (active) setItems([]); });
    return () => { active = false; };
  }, []);

  if (!items?.length) return null;

  const groups = items.reduce((all, t) => {
    const key = t.item_id;
    all[key] = all[key] || [];
    all[key].push(t);
    return all;
  }, {});

  return (
    <section id="testimonials" aria-labelledby="service-testimonials-title" className="mb-16 md:mb-24 scroll-mt-8">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div className="max-w-2xl">
          <p className="mb-3 text-[10px] uppercase tracking-[0.3em] text-primary">In their words</p>
          <h2 id="service-testimonials-title" className="font-heading text-3xl font-light text-foreground sm:text-4xl">
            What clients say
          </h2>
        </div>
        <Link
          to={reviewLink('service', '')}
          className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
        >
          <MessageSquarePlus className="h-4 w-4" strokeWidth={1.5} /> Leave a testimonial
        </Link>
      </div>
      <div className="space-y-8">
        {Object.entries(groups).map(([id, list]) => (
          <div key={id}>
            <p className="mb-3 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">{serviceTitle(id)}</p>
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((t) => <TestimonialCard key={t.id} testimonial={t} />)}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}