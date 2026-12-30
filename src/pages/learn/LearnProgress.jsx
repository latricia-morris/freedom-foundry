import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import RefundPanel from '@/components/learn/RefundPanel';
import { LearnSpinner } from '@/components/learn/LearnState';
import { learnApi } from '@/lib/learn';

/** My progress: how far through each course the member is, and where the guarantee stands. */
export default function LearnProgress() {
  const [offerings, setOfferings] = useState(null);

  useEffect(() => {
    learnApi('catalog').then((res) => setOfferings(res.offerings || [])).catch(() => setOfferings([]));
  }, []);

  if (!offerings) return <LearnSpinner />;

  const mine = offerings.filter((o) => o.has_access && o.lesson_count > 0);

  return (
    <div className="mx-auto max-w-3xl animate-fade-in pb-12">
      <Link to="/learn" className="mb-6 inline-flex items-center gap-2 text-xs uppercase tracking-widest text-muted-foreground hover:text-foreground">
        <ArrowLeft className="h-4 w-4" /> The Academy
      </Link>
      <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">My progress</p>
      <h1 className="mt-3 font-heading text-4xl font-light leading-tight text-foreground sm:text-5xl">Where you are</h1>

      <div className="mt-10 space-y-4">
        {!mine.length && (
          <div className="editorial-card">
            <p className="text-sm text-muted-foreground">Nothing started yet. Pick a course in the Academy to begin.</p>
          </div>
        )}
        {mine.map((o) => {
          const pct = o.lesson_count ? Math.round((o.completed_count / o.lesson_count) * 100) : 0;
          return (
            <Link key={o.id} to={`/learn/${o.id}`} className="editorial-card block transition-colors hover:border-primary/40">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <h2 className="font-heading text-xl text-foreground">{o.title}</h2>
                <span className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
                  {o.completed_count} of {o.lesson_count} lessons
                </span>
              </div>
              <div className="well-track mt-4 h-1.5 w-full">
                <div className="molten-bar h-full rounded-full" style={{ width: `${pct}%` }} />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-10">
        <RefundPanel />
      </div>
    </div>
  );
}