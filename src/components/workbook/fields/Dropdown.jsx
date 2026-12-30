import React from 'react';

/** A pick-one field. */
export default function Dropdown({ id, label, value, onChange, options = [] }) {
  return (
    <div>
      {label && <label htmlFor={id} className="mb-2 block text-sm font-medium text-foreground">{label}</label>}
      <select id={id} className="admin-input" value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">Choose one</option>
        {options.map((option) => <option key={option} value={option}>{option}</option>)}
      </select>
    </div>
  );
}