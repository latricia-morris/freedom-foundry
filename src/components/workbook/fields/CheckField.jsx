import React from 'react';

/** A single checkbox that saves itself as a yes. */
export default function CheckField({ id, label, value, onChange }) {
  return (
    <label htmlFor={id} className="flex items-start gap-3 text-sm text-foreground">
      <input
        id={id}
        type="checkbox"
        className="mt-0.5 h-4 w-4 flex-shrink-0 accent-primary"
        checked={value === 'yes'}
        onChange={(e) => onChange(e.target.checked ? 'yes' : '')}
      />
      <span>{label}</span>
    </label>
  );
}