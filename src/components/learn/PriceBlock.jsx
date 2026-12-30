import React, { useEffect, useState } from 'react';
import { launchEndLabel, money, regularPrice } from '@/lib/learn';

const pad = (n) => String(n).padStart(2, '0');
const clock = (ms) => {
  const s = Math.max(0, Math.floor(ms / 1000));
  return `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
};

/**
 * The price a course is selling at right now. It reads the launch deadline on
 * the clock, so when the deadline passes the price, the launch wording and the
 * countdown all change on their own, with no reload.
 */
export default function PriceBlock({ offering, large = false, className = '' }) {
  const [now, setNow] = useState(Date.now());
  const ends = offering.launch_ends_at ? Date.parse(offering.launch_ends_at) : NaN;
  const launch = offering.launch_price_cents || 0;
  const regular = regularPrice(offering);
  const currency = offering.currency || 'usd';
  const active = launch > 0 && launch < regular && Number.isFinite(ends) && now < ends;
  const left = Number.isFinite(ends) ? ends - now : 0;
  const counting = active && left > 0 && left <= 48 * 3600 * 1000;

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), counting ? 1000 : 30000);
    return () => clearInterval(id);
  }, [counting]);

  if (!active) {
    return (
      <p className={`${large ? 'font-heading text-5xl font-light' : 'text-base'} text-foreground ${className}`}>
        {money(regular, currency)}
      </p>
    );
  }

  return (
    <div className={className}>
      <div className="flex flex-wrap items-baseline gap-3">
        <span className={`${large ? 'font-heading text-5xl font-light sm:text-6xl' : 'text-lg font-medium'} text-foreground`}>
          {money(launch, currency)}
        </span>
        <span className={`${large ? 'text-2xl' : 'text-sm'} text-muted-foreground line-through`}>
          {money(regular, currency)}
        </span>
      </div>
      <p className={`mt-2 ${large ? 'text-sm' : 'text-xs'} text-muted-foreground`}>
        {money(launch, currency)} through {launchEndLabel(offering.launch_ends_at)} Eastern, then {money(regular, currency)}.
      </p>
      {counting && (
        <p className="mt-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-primary" aria-live="polite">
          Launch price ends in {clock(left)}
        </p>
      )}
    </div>
  );
}