import React from 'react';
import { Link } from 'react-router-dom';
import { Check, Lock } from 'lucide-react';

/** Every lesson in order. The current one is marked; coming-soon lessons are not links. */
export default function LessonNav({ offeringId, lessons, currentId, hasAccess }) {
  return lessons.map((l, i) => {
    const active = l.id === currentId;
    const shell = `flex items-center gap-2 border-l-2 px-3 py-2.5 transition-colors ${
      active ? 'border-primary bg-primary/5' : 'border-transparent hover:bg-accent'
    }`;
    const body = (
      <>
        <span className="w-6 flex-shrink-0 text-[11px] tabular-nums text-muted-foreground">{String(i + 1).padStart(2, '0')}</span>
        <span className={`min-w-0 flex-1 truncate text-sm ${active ? 'font-medium text-foreground' : 'text-muted-foreground'}`}>{l.title}</span>
        {l.coming_soon && <span className="flex-shrink-0 text-[9px] uppercase tracking-widest text-muted-foreground">Coming soon</span>}
        {!l.coming_soon && l.completed && <Check className="h-3.5 w-3.5 flex-shrink-0 text-primary" strokeWidth={2} />}
        {!l.coming_soon && !l.completed && !hasAccess && <Lock className="h-3.5 w-3.5 flex-shrink-0 text-muted-foreground" strokeWidth={1.5} />}
      </>
    );

    if (!hasAccess || l.coming_soon) {
      return (
        <div key={l.id} className={`${shell} ${l.coming_soon ? 'cursor-default opacity-60' : ''}`} aria-current={active ? 'page' : undefined}>
          {body}
        </div>
      );
    }
    return (
      <Link key={l.id} to={`/learn/${offeringId}/${l.id}`} aria-current={active ? 'page' : undefined} className={shell}>
        {body}
      </Link>
    );
  });
}