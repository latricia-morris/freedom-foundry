import React, { useEffect, useMemo, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { useToast } from '@/components/ui/use-toast';

const STATUSES = ['workthrough', 'requested', 'approved', 'declined', 'refunded'];
const day = (iso) => (iso ? new Date(iso).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : '—');

/** Every refund request, with the course it belongs to and a filter by course. */
export default function AdminRefunds() {
  const { toast } = useToast();
  const [rows, setRows] = useState(null);
  const [course, setCourse] = useState('all');

  useEffect(() => {
    base44.entities.LearnRefundRequest.filter({}, '-created_date', 500).then((r) => setRows(r || []));
  }, []);

  const courses = useMemo(
    () => [...new Map((rows || []).map((r) => [r.offering_id, r.offering_title || 'Untitled course'])).entries()],
    [rows],
  );
  const shown = (rows || []).filter((r) => course === 'all' || r.offering_id === course);

  const setStatus = async (row, status) => {
    setRows((prev) => prev.map((r) => (r.id === row.id ? { ...r, status } : r)));
    try {
      await base44.entities.LearnRefundRequest.update(row.id, { status });
    } catch (e) {
      toast({ title: 'Could not save', description: e.message, variant: 'destructive' });
    }
  };

  return (
    <div className="mx-auto max-w-6xl animate-fade-in pb-12">
      <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Academy</p>
          <h1 className="mt-1 font-heading text-4xl font-light text-foreground">Refund requests</h1>
        </div>
        <label className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Course
          <select className="admin-input mt-2 min-w-52" value={course} onChange={(e) => setCourse(e.target.value)}>
            <option value="all">All courses</option>
            {courses.map(([id, title]) => <option key={id} value={id}>{title}</option>)}
          </select>
        </label>
      </div>

      {!rows ? (
        <div className="flex justify-center py-24"><div className="h-10 w-10 animate-spin rounded-full border-2 border-border border-t-primary" /></div>
      ) : !shown.length ? (
        <div className="dashboard-card p-10 text-center"><p className="text-sm text-muted-foreground">No refund requests here yet.</p></div>
      ) : (
        <div className="dashboard-card overflow-x-auto p-0">
          <table className="w-full">
            <thead>
              <tr className="border-b border-border/50 text-left text-[10px] uppercase tracking-widest text-muted-foreground/70">
                <th className="px-5 py-3 font-medium">Student</th>
                <th className="px-5 py-3 font-medium">Course</th>
                <th className="px-5 py-3 font-medium">Purchased</th>
                <th className="px-5 py-3 font-medium">Requested</th>
                <th className="px-5 py-3 font-medium">Exercises</th>
                <th className="px-5 py-3 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((r) => (
                <tr key={r.id} className="border-t border-border/30 align-top">
                  <td className="px-5 py-3 text-sm text-foreground">
                    <span className="block break-words">{r.user_name || r.user_email}</span>
                    {r.user_name && <span className="block break-words text-xs text-muted-foreground">{r.user_email}</span>}
                  </td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{r.offering_title}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{day(r.purchased_at)}</td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">
                    {r.requested_at ? day(r.requested_at) : r.workthrough_ends_at ? `Window to ${day(r.workthrough_ends_at)}` : '—'}
                    {r.reason && <span className="mt-1 block max-w-xs text-xs break-words">{r.reason}</span>}
                  </td>
                  <td className="px-5 py-3 text-sm text-muted-foreground">{r.completed_exercises ?? 0} of {r.required_exercises ?? 0}</td>
                  <td className="px-5 py-3">
                    <select className="admin-input min-w-36" value={r.status} onChange={(e) => setStatus(r, e.target.value)}>
                      {STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}