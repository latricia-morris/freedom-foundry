// Client-facing status wording for a project request. Mirrors the lifecycle the
// agency team can assign on the request review screen.
export const STATUS_OPTIONS = [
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

const TONES = {
  submitted: 'bg-muted-foreground',
  in_review: 'bg-chart-3',
  in_conversation: 'bg-chart-1',
  proposal_in_process: 'bg-chart-4',
  proposal_sent: 'bg-chart-2',
  save_for_later: 'bg-muted-foreground',
  in_progress: 'bg-chart-1',
  scheduled: 'bg-chart-2',
  completed: 'bg-emerald-500',
  declined: 'bg-destructive',
};

export function statusLabel(value) {
  return STATUS_OPTIONS.find((item) => item.value === value)?.label || 'New';
}

export function statusTone(value) {
  return TONES[value] || 'bg-muted-foreground';
}

// "Acme project request — Dec 21, 2026"
export function requestTitle(row) {
  const who = row?.brand_name || row?.company_name || row?.contact_name || 'Project';
  const date = row?.created_date
    ? new Date(row.created_date).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })
    : '';
  return `${who} project request${date ? ` — ${date}` : ''}`;
}

export function requestSubject(row) {
  return `RE: ${requestTitle(row)}`;
}