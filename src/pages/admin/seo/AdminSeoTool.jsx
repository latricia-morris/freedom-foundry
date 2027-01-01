import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import ReportSetupCard from '@/components/seo/ReportSetupCard';
import ReportList from '@/components/seo/ReportList';
import ReportItems from '@/components/seo/ReportItems';
import { cleanDomain, cleanItem, splitKeywords } from '@/lib/seo';

const EMPTY_FORM = {
  website: '',
  keywords: '',
  location: 'United States',
  language: 'English',
  suggestions: 25,
};

export default function AdminSeoTool() {
  const [form, setForm] = useState(EMPTY_FORM);
  const [reports, setReports] = useState([]);
  const [items, setItems] = useState([]);
  const [activeId, setActiveId] = useState('');
  const [running, setRunning] = useState(false);
  const [error, setError] = useState('');

  const active = reports.find((r) => r.id === activeId) || null;

  const loadReports = async (selectId) => {
    const list = await base44.entities.SeoReport.list('-created_date', 50);
    setReports(list);
    setActiveId((prev) => {
      const next = selectId || prev;
      if (next && list.some((r) => r.id === next)) return next;
      return list[0]?.id || '';
    });
    return list;
  };

  const loadItems = async (reportId) => {
    if (!reportId) { setItems([]); return; }
    const page = await base44.entities.SeoReportItem.filter(
      { report_id: reportId },
      { sort: '-volume', limit: 500 },
    );
    setItems(page.items || []);
  };

  useEffect(() => { loadReports().catch(() => setReports([])); }, []);
  useEffect(() => { loadItems(activeId).catch(() => setItems([])); }, [activeId]);

  const runReport = async () => {
    setError('');
    setRunning(true);
    try {
      const created = await base44.entities.SeoReport.create({
        website: cleanDomain(form.website),
        keywords: splitKeywords(form.keywords),
        location: form.location,
        language: form.language,
        suggestions_per_seed: Number(form.suggestions) || 25,
        status: 'running',
        item_count: 0,
        error: '',
      });
      await base44.functions.invoke('seo-report', { report_id: created.id });
      await loadReports(created.id);
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'The report did not finish.');
      await loadReports().catch(() => {});
    } finally {
      setRunning(false);
    }
  };

  const saveItem = async (id, draft) => {
    await base44.entities.SeoReportItem.update(id, cleanItem(draft));
    await loadItems(activeId);
  };

  const addItem = async (draft) => {
    await base44.entities.SeoReportItem.create({
      ...cleanItem(draft),
      report_id: activeId,
      source: 'manual',
    });
    await loadItems(activeId);
    await base44.entities.SeoReport.update(activeId, { item_count: items.length + 1 });
    await loadReports(activeId);
  };

  const deleteItem = async (item) => {
    if (!window.confirm(`Remove "${item.keyword}" from this report?`)) return;
    await base44.entities.SeoReportItem.delete(item.id);
    await loadItems(activeId);
    await base44.entities.SeoReport.update(activeId, { item_count: Math.max(items.length - 1, 0) });
    await loadReports(activeId);
  };

  const deleteReport = async (report) => {
    if (!window.confirm(`Delete the report for ${report.website} and all of its keywords?`)) return;
    await base44.entities.SeoReportItem.deleteMany({ report_id: report.id });
    await base44.entities.SeoReport.delete(report.id);
    if (activeId === report.id) setActiveId('');
    await loadReports();
  };

  return (
    <div className="space-y-6">
      <header>
        <p className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Brand Intelligence
        </p>
        <h1 className="mt-1 font-heading text-3xl text-foreground">SEO Keyword Tool</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted-foreground">
          Run an initial DataForSEO report on a website and its seed keywords, then keep the list honest by adding, editing or removing keywords yourself.
        </p>
      </header>

      <ReportSetupCard
        form={form}
        onChange={setForm}
        onRun={runReport}
        running={running}
        error={error}
      />

      <div className="grid gap-6 lg:grid-cols-[minmax(0,240px)_minmax(0,1fr)]">
        <ReportList
          reports={reports}
          activeId={activeId}
          onSelect={setActiveId}
          onDelete={deleteReport}
        />

        <div className="min-w-0 space-y-4">
          {!active ? (
            <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Choose a report to review its keywords.
            </p>
          ) : (
            <>
              <div className="rounded-xl border border-border bg-card px-4 py-3">
                <h2 className="break-words font-heading text-xl text-foreground">{active.website}</h2>
                <p className="mt-1 text-xs text-muted-foreground">
                  {[active.location, active.language].filter(Boolean).join(' · ')}
                  {active.last_run_at ? ` · Last run ${new Date(active.last_run_at).toLocaleString()}` : ''}
                </p>
                {active.keywords?.length > 0 && (
                  <p className="mt-2 break-words text-xs text-muted-foreground">
                    Seeds: {active.keywords.join(', ')}
                  </p>
                )}
                {active.status === 'failed' && active.error && (
                  <p className="mt-2 break-words text-sm text-destructive">{active.error}</p>
                )}
              </div>

              <ReportItems
                reportId={active.id}
                items={items}
                onAdd={addItem}
                onSave={saveItem}
                onDelete={deleteItem}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}