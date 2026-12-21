export const SERVICES = ['Brand Strategy & Rebranding', 'Logo Work & Visual Identity', 'Web Design & Development', 'Website Optimization', 'Graphic Design', 'Copywriting', 'Brand Coaching', 'Ad Campaign', 'Email Campaign', 'Apps & Digital Tools', 'Other / Help Me Scope It'];
export const TIMELINES = [
  { value: 'asap', label: 'As soon as possible' },
  { value: 'one_month', label: 'Within a month' },
  { value: 'one_to_three_months', label: 'Within 1–3 months' },
  { value: 'three_to_six_months', label: 'Within 3–6 months' },
  { value: 'flexible', label: 'My timing is flexible' },
  { value: 'specific_deadline', label: 'I have a specific deadline' },
];
// The lifecycle the team moves a request through. Clients see whichever status is assigned.
export const STATUSES = [
  { value: 'submitted', label: 'New' },
  { value: 'in_review', label: 'In review' },
  { value: 'in_conversation', label: 'In conversation' },
  { value: 'proposal_in_process', label: 'Proposal in process' },
  { value: 'proposal_sent', label: 'Proposal sent' },
  { value: 'save_for_later', label: 'Saved for later' },
  { value: 'in_progress', label: 'In progress' },
  { value: 'scheduled', label: 'Scheduled' },
  { value: 'completed', label: 'Completed' },
  { value: 'declined', label: 'Project declined' },
];

export function statusLabel(value) {
  return STATUSES.find((item) => item.value === value)?.label || 'New';
}

// "Acme project request — Dec 21, 2026", used in thread subjects and emails.
export function requestTitle(record) {
  const who = record?.brand_name || record?.company_name || record?.contact_name || 'Project';
  const date = record?.created_date
    ? new Date(record.created_date).toLocaleDateString('en-US', { timeZone: 'America/New_York', month: 'short', day: 'numeric', year: 'numeric' })
    : '';
  return `${who} project request${date ? ` — ${date}` : ''}`;
}

export function requestSubject(record) {
  return `RE: ${requestTitle(record)}`;
}

// Only a complete, unambiguous amount/range is normalized. The original is never replaced.
export function normalizeBudget(original) {
  const text = String(original || '').trim();
  const amount = '(?:\\d{1,3}(?:,\\d{3})+|\\d+)(?:\\.\\d{1,2})?\\s*[kK]?';
  const match = text.match(new RegExp(`^(?:USD\\s*)?\\$?\\s*(${amount})(?:\\s*(?:-|–|—|to)\\s*\\$?\\s*(${amount}))?(?:\\s*USD)?$`, 'i'));
  if (!match) return {};
  const number = (value) => Number(value.replace(/[,\skK]/g, '')) * (/[kK]/.test(value) ? 1000 : 1);
  const min = number(match[1]);
  const max = match[2] ? number(match[2]) : min;
  return Number.isFinite(min) && Number.isFinite(max) && min <= max ? { budget_min: min, budget_max: max } : {};
}

export const BUDGET_CURRENCIES = ['usd', 'cad', 'gbp', 'eur', 'aud', 'nzd', 'jmd', 'ttd', 'zar', 'ngn', 'inr', 'aed', 'sgd', 'jpy', 'chf', 'sek', 'brl', 'mxn'];

export function normalizeCurrency(value) {
  const code = String(value || '').trim().toLowerCase();
  return BUDGET_CURRENCIES.includes(code) ? code : 'usd';
}

// A bare domain is a valid reference: thebrandrevivalist.com becomes an https link.
export function normalizeLink(value) {
  const raw = String(value || '').trim();
  if (!raw) return '';
  const candidate = /^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`;
  try {
    const parsed = new URL(candidate);
    if (!['http:', 'https:'].includes(parsed.protocol)) return '';
    if (!/^[a-z0-9-]+(\.[a-z0-9-]+)+$/i.test(parsed.hostname)) return '';
    return parsed.toString();
  } catch {
    return '';
  }
}

export function budgetSummary(record) {
  const amount = String(record?.budget_original || '').trim();
  if (!amount) return record?.budget_help_requested ? 'Wants help determining the budget' : 'Not provided';
  const currency = normalizeCurrency(record?.budget_currency).toUpperCase();
  const basis = record?.budget_basis === 'monthly' ? 'monthly' : 'total project';
  return `${amount} (${currency} · ${basis})`;
}

// Everything the submitter entered, used by both notification emails.
export function projectRequestSummary(record) {
  const attachments = record?.details?.attachments || [];
  const submitted = record?.created_date
    ? `${new Date(record.created_date).toLocaleString('en-US', { timeZone: 'America/New_York', dateStyle: 'medium', timeStyle: 'short' })} ET`
    : '';
  return [
    { label: 'Submitted', value: submitted },
    { label: 'Name', value: record?.contact_name || '' },
    { label: 'Email', value: record?.contact_email || '' },
    { label: 'Brand', value: record?.brand_name || record?.company_name || '' },
    { label: 'Request type', value: record?.request_purpose === 'brand_health_index' ? 'Brand Health Index' : 'Project request' },
    { label: 'Services', value: (record?.service_options || []).join(', ') || record?.service_type || '' },
    { label: 'Project details', value: record?.notes || record?.details?.message || '' },
    { label: 'Requested timing', value: record?.timeline || '' },
    { label: 'Completion date', value: record?.deadline_date ? `${record.deadline_date} (${record.deadline_firm ? 'firm' : 'not firm'})` : '' },
    { label: 'Deadline note', value: record?.deadline_note || '' },
    { label: 'Budget', value: budgetSummary(record) },
    { label: 'Reference link', value: record?.details?.link || '' },
    { label: 'Attachments', value: attachments.length ? attachments.join(', ') : 'None' },
  ].filter((row) => String(row.value || '').trim() !== '');
}

export async function accountProfile(base44, user) {
  const page = await base44.entities.UserProfile.filter({ $or: [{ user_id: user.id }, { created_by_id: user.id }] }, { sort: '-updated_date', limit: 1 });
  const profile = page.items[0] || {};
  return { name: [profile.first_name, profile.last_name].filter(Boolean).join(' ') || user.full_name || user.email, email: user.email, company_name: profile.business_name || '' };
}