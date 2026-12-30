import React from 'react';
import LongText from './LongText';
import ShortText from './ShortText';
import Dropdown from './Dropdown';
import CheckField from './CheckField';
import PracticeField from './PracticeField';

/**
 * Any workbook field, drawn by its type. `answers` is the answer set (or one
 * repeating entry), and `onChange(key, value)` writes into it.
 */
export default function Field({ field, answers, onChange }) {
  const value = answers[field.id] ?? '';
  const set = (v) => onChange(field.id, v);

  if (field.type === 'practice') return <PracticeField field={field} answers={answers} onChange={onChange} />;
  if (field.type === 'check') return <CheckField id={field.id} label={field.label} value={value} onChange={set} />;
  if (field.type === 'dropdown') {
    return <Dropdown id={field.id} label={field.label} value={value} onChange={set} options={field.options} />;
  }
  if (field.type === 'long') {
    return <LongText id={field.id} label={field.label} value={value} onChange={set} rows={field.rows} placeholder={field.placeholder} />;
  }
  return <ShortText id={field.id} label={field.label} value={value} onChange={set} placeholder={field.placeholder} />;
}