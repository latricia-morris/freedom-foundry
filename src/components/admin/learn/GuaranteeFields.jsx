import React from 'react';
import { Field } from '@/components/admin/learn/fields';
import { GUARANTEE_EXERCISES } from '@/lib/guaranteeExercises';
import { fromEasternInput, toEasternInput } from '@/lib/learn';

const BY_MODULE = GUARANTEE_EXERCISES.reduce(
  (all, ex) => ({ ...all, [ex.module]: [...(all[ex.module] || []), ex] }),
  {},
);

/** Launch price and the moment it stops applying. Leave the price empty for no launch price. */
export function LaunchPriceFields({ value, onChange }) {
  const launchPrice = value.launch_price_cents ? (value.launch_price_cents / 100).toFixed(2) : '';
  return (
    <div className="grid gap-4 sm:grid-cols-2">
      <Field label="Launch price (USD)" hint="Charged until the deadline below, then the regular price applies. Leave empty for none.">
        <input
          className="admin-input" type="number" min="0" step="0.01" value={launchPrice}
          onChange={(e) => onChange({ launch_price_cents: Math.round(Number(e.target.value) * 100) || 0 })}
        />
      </Field>
      <Field label="Launch ends (Eastern)" hint="The regular price takes over at this minute, checked at checkout.">
        <input
          className="admin-input" type="datetime-local"
          value={toEasternInput(value.launch_ends_at)}
          onChange={(e) => onChange({ launch_ends_at: fromEasternInput(e.target.value) })}
        />
      </Field>
    </div>
  );
}

/** The money-back guarantee: its window, the exercises that count, and who hears about a request. */
export function GuaranteeFields({ value, onChange }) {
  const ids = value.guarantee_exercise_ids || [];
  const toggle = (ex) => {
    const on = ex.fields.every((f) => ids.includes(f));
    const next = on ? ids.filter((f) => !ex.fields.includes(f)) : [...new Set([...ids, ...ex.fields])];
    const count = GUARANTEE_EXERCISES.filter((e) => e.fields.every((f) => next.includes(f))).length;
    onChange({ guarantee_exercise_ids: next, guarantee_exercise_count: count });
  };
  const count = GUARANTEE_EXERCISES.filter((e) => e.fields.length && e.fields.every((f) => ids.includes(f))).length;

  return (
    <div className="space-y-4 rounded-xl border border-border p-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Money-back guarantee</p>
          <p className="mt-1 text-sm text-foreground">{value.guarantee_enabled ? `On · ${count} exercise${count === 1 ? '' : 's'} required` : 'Off'}</p>
        </div>
        <label className="inline-flex items-center gap-2 text-sm text-muted-foreground">
          <input type="checkbox" checked={!!value.guarantee_enabled} onChange={(e) => onChange({ guarantee_enabled: e.target.checked })} />
          Enabled
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Guarantee window (days)" hint="Counted from the purchase date.">
          <input className="admin-input" type="number" min="1" value={value.guarantee_days ?? 30}
            onChange={(e) => onChange({ guarantee_days: Number(e.target.value) || 0 })} />
        </Field>
        <Field label="Work-through window (days)" hint="One time per student, per course.">
          <input className="admin-input" type="number" min="1" value={value.guarantee_workthrough_days ?? 5}
            onChange={(e) => onChange({ guarantee_workthrough_days: Number(e.target.value) || 0 })} />
        </Field>
        <Field label="Refund contact email" hint="Where refund requests are sent.">
          <input className="admin-input" type="email" value={value.refund_contact_email || ''}
            onChange={(e) => onChange({ refund_contact_email: e.target.value })} />
        </Field>
      </div>

      <div>
        <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">Eligibility exercises</p>
        <p className="mt-1 text-xs text-muted-foreground">None selected means the guarantee stays off until you pick them.</p>
        <div className="mt-3 space-y-4">
          {Object.entries(BY_MODULE).map(([module, list]) => (
            <div key={module}>
              <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">Module {module}</p>
              <ul className="mt-2 space-y-1.5">
                {list.map((ex) => (
                  <li key={ex.key}>
                    <label className="flex items-start gap-2 text-sm text-muted-foreground">
                      <input type="checkbox" className="mt-1" checked={ex.fields.every((f) => ids.includes(f))} onChange={() => toggle(ex)} />
                      <span className="min-w-0">{ex.title}</span>
                    </label>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}