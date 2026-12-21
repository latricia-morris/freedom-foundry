import React from 'react';
import { CURRENCIES, DEFAULT_CURRENCY, currencyCode } from '@/lib/currencies';

export default function RequestBudget({ form, update }) {
  return <fieldset className="space-y-3">
    <legend className="font-medium text-foreground">Have a budget in mind?</legend>
    <p id="budget-help" className="text-sm text-muted-foreground not-italic">If you have an amount or range allocated, you can share it here. It is also fine to leave this blank.</p>
    <label className="block text-sm" htmlFor="budget-original">Budget amount, range, or note</label>
    <div className="flex gap-2">
      <input id="budget-original" className="admin-input min-w-0 flex-1" aria-describedby="budget-help" placeholder="An amount or range, if you have one." value={form.budget_original} onChange={(e) => update('budget_original', e.target.value)} />
      <select id="budget-currency" aria-label="Budget currency" title="Budget currency" className="admin-input w-24 shrink-0" value={currencyCode(form.budget_currency || DEFAULT_CURRENCY)} onChange={(e) => update('budget_currency', e.target.value)}>
        {CURRENCIES.map((currency) => <option key={currency.code} value={currency.code}>{currency.label}</option>)}
      </select>
    </div>
    {form.budget_original.trim() && <div className="flex flex-wrap gap-3" role="group" aria-label="Budget basis">
      {[['total_project', 'Total project budget'], ['monthly', 'Monthly budget']].map(([value, label]) => <label key={value} className="request-option flex cursor-pointer items-center gap-2 px-3 py-2.5 text-sm"><input type="radio" name="budget_basis" checked={form.budget_basis === value} onChange={() => update('budget_basis', value)} />{label}</label>)}
    </div>}
    <label className="request-check-row"><input type="checkbox" checked={form.budget_help_requested} onChange={(e) => update('budget_help_requested', e.target.checked)} /><span className="text-sm">I would like help determining the budget.</span></label>
    <p className="text-sm text-muted-foreground">If this amount also includes advertising spend, printing, or other outside costs, mention that in your project details.</p>
  </fieldset>;
}