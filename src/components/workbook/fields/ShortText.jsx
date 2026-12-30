import React from 'react';

/** A one-line answer. */
export default function ShortText({ id, label, value, onChange, placeholder }) {
  return (
    <div>
      {label && <label htmlFor={id} className="mb-2 block text-sm font-medium text-foreground">{label}</label>}
      <input
        id={id}
        type="text"
        className="admin-input"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}