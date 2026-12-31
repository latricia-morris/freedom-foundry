import React from 'react';
import { Star } from 'lucide-react';

/** Five stars. Pass onChange to make it a rating input. */
export default function StarRating({ value = 0, onChange, size = 'h-5 w-5', label }) {
  const stars = [1, 2, 3, 4, 5];
  if (!onChange) {
    return (
      <div className="flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
        {stars.map((n) => (
          <Star
            key={n}
            className={`${size} ${n <= value ? 'fill-primary text-primary' : 'text-muted-foreground/40'}`}
            strokeWidth={1.5}
          />
        ))}
      </div>
    );
  }
  return (
    <div className="flex items-center gap-1" role="radiogroup" aria-label={label || 'Rating'}>
      {stars.map((n) => (
        <button
          key={n}
          type="button"
          role="radio"
          aria-checked={value === n}
          aria-label={`${n} star${n === 1 ? '' : 's'}`}
          onClick={() => onChange(n)}
          className="rounded-full p-1 transition-transform hover:scale-110"
        >
          <Star
            className={`${size} ${n <= value ? 'fill-primary text-primary' : 'text-muted-foreground/50'}`}
            strokeWidth={1.5}
          />
        </button>
      ))}
    </div>
  );
}