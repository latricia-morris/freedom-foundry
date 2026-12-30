import React, { useEffect, useRef } from 'react';
import { Mic } from 'lucide-react';
import useDictation from '@/hooks/useDictation';

/** A long answer, with a speak control for anyone who would rather talk it out. */
export default function LongText({ id, label, value, onChange, rows = 5, placeholder }) {
  const valueRef = useRef(value);
  useEffect(() => { valueRef.current = value; }, [value]);
  const { supported, listening, toggle } = useDictation((text) => {
    const base = valueRef.current ? `${valueRef.current.trimEnd()} ` : '';
    onChange(`${base}${text}`);
  });

  return (
    <div>
      <div className="mb-2 flex items-center justify-between gap-3">
        {label
          ? <label htmlFor={id} className="text-sm font-medium text-foreground">{label}</label>
          : <span />}
        {supported && (
          <button
            type="button"
            onClick={toggle}
            aria-pressed={listening}
            className={`inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.2em] transition-colors ${listening ? 'text-primary' : 'text-muted-foreground hover:text-foreground'}`}
          >
            <Mic className="h-3.5 w-3.5 flex-shrink-0" strokeWidth={1.5} />
            {listening ? 'Stop' : 'Speak'}
          </button>
        )}
      </div>
      <textarea
        id={id}
        rows={rows}
        className="admin-input min-h-24 resize-y"
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </div>
  );
}