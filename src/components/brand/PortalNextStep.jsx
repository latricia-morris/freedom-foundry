import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check } from 'lucide-react';
import { brandStore } from '@/lib/brandContent';
import { SETUP_TASKS, calculateTaskProgress } from '@/lib/setupProgress';

// The foundation areas, in the order a brand is built.
const STEPS = [
  { key: 'corporate', label: 'Corporate Brand', path: '/brand-portal/corporate', desc: 'Company identity, colors, and brand system.' },
  { key: 'personal', label: 'Personal Brand', path: '/brand-portal/personal', desc: 'Bios, fonts, voice, and personal identity.' },
  { key: 'media_kit', label: 'Media Kit', path: '/brand-portal/media-kit', desc: 'Press-ready bios, headshots, and links.' },
];

const taskFor = (key) => SETUP_TASKS.find((t) => t.key === key);

/**
 * One setup prompt at a time: the first foundation area still to be finished,
 * with the rest of the order kept as a quiet queue behind it.
 */
export default function PortalNextStep({ brandId }) {
  const [records, setRecords] = useState({});
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let alive = true;
    setLoading(true);
    Promise.all(STEPS.map((s) => brandStore(s.key, brandId).load().catch(() => null)))
      .then((loaded) => {
        if (!alive) return;
        setRecords(Object.fromEntries(STEPS.map((s, i) => [s.key, loaded[i]])));
      })
      .finally(() => alive && setLoading(false));
    return () => { alive = false; };
  }, [brandId]);

  if (loading) {
    return <div className="h-56 animate-pulse rounded-2xl border border-border bg-card/60" />;
  }

  const progressOf = (step) => {
    const task = taskFor(step.key);
    return task ? calculateTaskProgress(task, records[step.key]) : 0;
  };

  const current = STEPS.find((step) => progressOf(step) < 100);
  const queue = current ? STEPS.slice(STEPS.indexOf(current) + 1) : [];

  if (!current) {
    return (
      <section className="rounded-2xl border border-border bg-card p-6 lg:p-8 forged-panel">
        <div className="flex items-center gap-2 text-[10px] uppercase tracking-[0.3em] text-primary">
          <Check className="h-3.5 w-3.5" /> Foundation complete
        </div>
        <h2 className="mt-2 font-heading text-2xl font-light text-foreground lg:text-3xl">
          Your brand foundation is in place.
        </h2>
        <p className="mt-2 max-w-xl text-base text-muted-foreground">
          Review or update any part of it whenever things change.
        </p>
        <div className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
          {STEPS.map((step) => (
            <Link key={step.key} to={step.path} className="link-warm text-xs">
              {step.label}
            </Link>
          ))}
        </div>
      </section>
    );
  }

  const progress = progressOf(current);
  const position = STEPS.indexOf(current) + 1;

  return (
    <div>
      <section className="rounded-2xl border border-border bg-card p-6 lg:p-8 forged-panel">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="text-[10px] uppercase tracking-[0.3em] text-primary">Next step</span>
          <span className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground">
            Step {position} of {STEPS.length}
          </span>
        </div>

        <h2 className="mt-3 font-heading text-2xl font-light text-foreground lg:text-3xl">
          {current.label}
        </h2>
        <p className="mt-2 max-w-lg text-base leading-relaxed text-muted-foreground">
          {current.desc}
        </p>

        {progress > 0 && (
          <div className="mt-6 max-w-md">
            <div className="mb-2 flex items-center justify-between text-xs text-muted-foreground">
              <span>{progress}% complete</span>
              <span>Pick up where you left off</span>
            </div>
            <div className="well-track h-1.5">
              <div className="molten-bar h-full rounded-full" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        <Link
          to={current.path}
          className="btn-forge mt-6 inline-flex items-center gap-2 px-6 py-3 text-xs uppercase tracking-widest"
        >
          {progress > 0 ? 'Continue' : 'Set up'} {current.label}
          <ArrowRight className="h-4 w-4" />
        </Link>
      </section>

      {queue.length > 0 && (
        <div className="mt-6 flex flex-wrap items-center gap-x-3 gap-y-2">
          <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Then</span>
          {queue.map((step, i) => (
            <React.Fragment key={step.key}>
              <Link to={step.path} className="text-sm text-muted-foreground transition-colors hover:text-foreground">
                {step.label}
              </Link>
              {i < queue.length - 1 && <span className="text-muted-foreground/40">›</span>}
            </React.Fragment>
          ))}
        </div>
      )}
    </div>
  );
}