import React, { useState } from 'react';
import { ChevronDown } from 'lucide-react';

/**
 * The portal's floating sidebar: a sticky pane beside the page on desktop, and
 * on mobile a toggle that opens the same list in place, pushing the page down
 * instead of covering it.
 */
export default function PortalSidebar({ label, navLabel, currentName, selector, mobileTop, children }) {
  const [open, setOpen] = useState(false);
  return (
    <>
      <aside className="hidden flex-shrink-0 flex-col rounded-xl border border-border bg-card/75 p-4 lg:sticky lg:top-28 lg:flex lg:h-fit lg:w-60">
        <p className="mb-3 px-3 text-[10px] uppercase tracking-[0.24em] text-muted-foreground">{label}</p>
        {selector}
        <nav aria-label={navLabel} className="flex flex-col gap-1">
          {children}
        </nav>
      </aside>

      <div className="lg:hidden">
        {mobileTop}
        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          className="flex min-h-14 w-full items-center justify-between rounded-xl border border-border bg-card px-4 text-left"
        >
          <span className="min-w-0">
            <span className="block truncate text-[11px] font-medium uppercase tracking-[0.2em] text-muted-foreground">{label}</span>
            <span className="mt-1 block truncate text-base font-medium text-foreground">{currentName}</span>
          </span>
          <ChevronDown className={`h-5 w-5 flex-shrink-0 text-primary transition-transform ${open ? 'rotate-180' : ''}`} />
        </button>
        {open && (
          <nav onClickCapture={() => setOpen(false)} aria-label={`${navLabel} (mobile)`} className="mt-2 grid grid-cols-1 gap-1 rounded-xl border border-border bg-card p-2">
            {children}
          </nav>
        )}
      </div>
    </>
  );
}