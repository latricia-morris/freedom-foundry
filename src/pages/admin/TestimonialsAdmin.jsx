import React, { useState } from 'react';
import TestimonialQueue from '@/components/admin/testimonials/TestimonialQueue';
import GiftBatchPanel from '@/components/admin/testimonials/GiftBatchPanel';
import ReminderSettings from '@/components/admin/testimonials/ReminderSettings';

const TABS = [
  { key: 'reviews', label: 'Reviews' },
  { key: 'gift', label: 'Gift email' },
  { key: 'reminders', label: 'Reminders' },
];

/** The testimonial desk: what came in, the gift run, and the reminder. */
export default function TestimonialsAdmin() {
  const [tab, setTab] = useState('reviews');

  return (
    <div className="mx-auto max-w-5xl animate-fade-in pb-12">
      <div className="mb-6">
        <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Platform</p>
        <h1 className="mt-1 font-heading text-4xl font-light text-foreground">
          Testi<span className="molten-text italic">monials</span>
        </h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          What members said about a course or a service, the Command the Room gift run, and the reminder that follows either one.
        </p>
      </div>

      <div className="mb-6 flex flex-wrap gap-2 border-b border-border pb-3">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`rounded-md px-4 py-2 text-[10px] font-semibold uppercase tracking-widest transition-colors ${
              tab === t.key ? 'bg-primary/15 text-primary' : 'text-muted-foreground hover:text-foreground'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === 'reviews' && <TestimonialQueue />}
      {tab === 'gift' && <GiftBatchPanel />}
      {tab === 'reminders' && <ReminderSettings />}
    </div>
  );
}