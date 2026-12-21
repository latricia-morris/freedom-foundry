import React from 'react';
import { statusLabel, statusTone } from '@/lib/requestStatus';

/** The request's current status, shown beside it and on its expanded page. */
export default function RequestStatusBadge({ status }) {
  return (
    <span className="inline-flex shrink-0 items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
      <span className={`h-1.5 w-1.5 rounded-full ${statusTone(status)}`} aria-hidden="true" />
      {statusLabel(status)}
    </span>
  );
}