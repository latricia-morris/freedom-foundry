import { MODULE_WORKBOOKS } from './moduleWorkbooks';

/**
 * Every workbook exercise whose completion can be checked, with the answer
 * fields it writes. An admin picks from this list to set a course's guarantee.
 */
export const GUARANTEE_EXERCISES = Object.entries(MODULE_WORKBOOKS).flatMap(([num, list]) =>
  (list || []).flatMap((ex) => {
    const fields = ex.fields ? ex.fields.map((f) => f.id) : ex.field ? [ex.field] : [];
    if (!fields.length) return [];
    return [{ key: `${num}:${ex.id}`, module: Number(num), title: ex.title || ex.id, fields }];
  }),
);