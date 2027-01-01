import React from 'react';
import { Loader2, Trash2 } from 'lucide-react';

const STATUS = {
  ready: 'bg-primary',
  running: 'bg-primary animate-pulse',
  failed: 'bg-destructive',
  draft: 'bg-muted-foreground',
};

/** Past reports, newest first. */
export default function ReportList({ reports, activeId, onSelect, onDelete }) {
  if (!reports.length) {
    return (
      <p className="rounded-xl border border-border bg-card p-4 text-sm text-muted-foreground">
        No reports yet. Run your first one above.
      </p>
    );
  }

  return (
    <section className="overflow-hidden rounded-xl border border-border bg-card">
      <p className="px-4 py-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        Reports
      </p>
      <ul>
        {reports.map((report) => {
          const active = report.id === activeId;
          return (
            <li key={report.id} className="flex items-center gap-1 border-t border-border/40">
              <button
                type="button"
                onClick={() => onSelect(report.id)}
                className={`min-w-0 flex-1 px-4 py-3 text-left transition-colors ${
                  active ? 'bg-primary/5' : 'hover:bg-accent/40'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className={`h-1.5 w-1.5 flex-shrink-0 rounded-full ${STATUS[report.status] || STATUS.draft}`} />
                  <span className={`min-w-0 truncate text-sm ${active ? 'font-medium text-foreground' : 'text-foreground/90'}`}>
                    {report.website}
                  </span>
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {report.item_count || 0} keywords
                  {report.last_run_at ? ` · ${new Date(report.last_run_at).toLocaleDateString()}` : ''}
                </span>
              </button>
              <button
                type="button"
                onClick={() => onDelete(report)}
                aria-label={`Delete the report for ${report.website}`}
                className="mr-2 rounded-md p-2 text-muted-foreground transition-colors hover:text-destructive"
              >
                {report.status === 'running'
                  ? <Loader2 className="h-4 w-4 animate-spin" strokeWidth={1.5} />
                  : <Trash2 className="h-4 w-4" strokeWidth={1.5} />}
              </button>
            </li>
          );
        })}
      </ul>
    </section>
  );
}