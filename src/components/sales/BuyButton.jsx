import React, { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { base44 } from '@/api/base44Client';
import { currentPrice, money, startCheckout } from '@/lib/learn';

const BTN = 'btn-forge inline-flex items-center justify-center gap-2 rounded-md px-7 py-4 text-sm font-semibold tracking-[0.08em] disabled:opacity-50';

/**
 * The course button, labelled with the price in force right now. It reads the
 * launch deadline on the clock, so the label follows the price when it changes.
 */
export default function BuyButton({ offering, label, scrollTo, className = '' }) {
  const { toast } = useToast();
  const [busy, setBusy] = useState(false);
  const [now, setNow] = useState(Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 15000);
    return () => clearInterval(id);
  }, []);

  const text = `${label}, ${money(currentPrice(offering, now), offering.currency)}`;

  if (scrollTo) {
    return <a href={`#${scrollTo}`} className={`${BTN} ${className}`}>{text}</a>;
  }

  const buy = async () => {
    setBusy(true);
    try {
      const authed = await base44.auth.isAuthenticated();
      if (!authed) {
        base44.auth.redirectToLogin('/command-the-room');
        return;
      }
      await startCheckout(offering.id);
    } catch (e) {
      toast({ title: 'Checkout could not start', description: e.response?.data?.error || e.message, variant: 'destructive' });
    } finally {
      setBusy(false);
    }
  };

  return (
    <button type="button" onClick={buy} disabled={busy} className={`${BTN} ${className}`}>
      {busy && <Loader2 className="h-4 w-4 animate-spin" />} {text}
    </button>
  );
}