import React from 'react';
import HowGuaranteeWorks from '@/components/learn/HowGuaranteeWorks';
import { guaranteeSummary } from '@/lib/guarantee';

/** The guarantee's own words, in a bordered card directly above the final button. */
export default function GuaranteeCard({ offering }) {
  if (!offering?.guarantee?.enabled) return null;

  const course = {
    title: offering.title,
    days: offering.guarantee.days,
    exercise_count: offering.guarantee.exercise_count,
    workthrough_days: offering.guarantee.workthrough_days,
  };

  return (
    <div className="mx-auto mt-10 max-w-2xl rounded-xl border border-border bg-card p-6 text-left sm:p-8">
      <p className="text-[10px] uppercase tracking-[0.3em] text-primary">The guarantee</p>
      <p className="mt-3 text-lg leading-relaxed text-foreground sm:text-xl">{guaranteeSummary(course)}</p>
      <div className="mt-5">
        <HowGuaranteeWorks course={course} />
      </div>
    </div>
  );
}