import React, { useEffect, useState } from 'react';
import { launchEndLabel } from '@/lib/learn';

/**
 * The line under the hero button. It reads the launch deadline on the clock, so
 * the launch sentence drops away on its own when the deadline passes.
 */
export default function PricePromise({ offering }) {
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(id);
  }, []);

  const ends = offering.launch_ends_at ? Date.parse(offering.launch_ends_at) : NaN;
  const launch = offering.launch_price_cents || 0;
  const regular = offering.regular_price_cents || 0;
  const launching = launch > 0 && launch < regular && Number.isFinite(ends) && now < ends;
  const days = offering.guarantee?.days || 30;

  return (
    <p className="mt-6 text-base font-medium leading-relaxed text-foreground sm:text-lg">
      {days}-day guarantee.
      {launching && ` Launch price ends ${launchEndLabel(offering.launch_ends_at)} Eastern.`}
    </p>
  );
}