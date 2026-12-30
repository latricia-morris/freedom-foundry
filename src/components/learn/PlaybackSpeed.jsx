import React from 'react';

// A few notches either way, so a fast talker can be slowed down to catch every point.
const RATES = [0.75, 1, 1.25, 1.5];

/** Playback speed notches for a lesson video. */
export default function PlaybackSpeed({ value, onChange }) {
  return (
    <div className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        Speed
      </span>
      <div className="flex items-center gap-1 rounded-full border border-border bg-card p-1">
        {RATES.map((rate) => {
          const active = value === rate;
          return (
            <button
              key={rate}
              type="button"
              onClick={() => onChange(rate)}
              aria-pressed={active}
              className={`min-w-[46px] rounded-full px-2.5 py-1 text-xs font-medium transition-colors ${
                active
                  ? 'bg-primary text-primary-foreground'
                  : 'text-muted-foreground hover:bg-accent/60 hover:text-foreground'
              }`}
            >
              {rate}×
            </button>
          );
        })}
      </div>
    </div>
  );
}