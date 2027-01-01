import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';
import { secrets } from 'base44:runtime';

// Internal SEO keyword tool. Runs a DataForSEO report for one saved report:
// keyword ideas per seed, keyword difficulty, and where the site already ranks.
const BASE = 'https://api.dataforseo.com/v3';
const MAX_ITEMS = 120;
const MAX_SEEDS = 8;

function recommend(rank, difficulty) {
  const position = Number(rank);
  if (position && position <= 3) return 'Defend and refresh the current page';
  if (position && position <= 10) return 'Improve this page to break into the top 3';
  if (position && position <= 30) return 'Optimize the existing page';
  if ((difficulty || 0) >= 60) return 'Target later, high competition';
  return 'Build a dedicated page for this term';
}

export default async function (req: Request): Promise<Response> {
  let reportId = '';
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
    if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

    const { report_id } = await req.json().catch(() => ({}));
    if (!report_id) return Response.json({ error: 'report_id is required' }, { status: 400 });

    reportId = report_id;
    const db = base44.asServiceRole.entities;
    const report = await db.SeoReport.get(report_id).catch((e) => (e.status === 404 ? null : Promise.reject(e)));
    if (!report) return Response.json({ error: 'Report not found' }, { status: 404 });

    const login = secrets.get('DATAFORSEO_LOGIN');
    const password = secrets.get('DATAFORSEO_PASSWORD');
    if (!login || !password) {
      return Response.json({ error: 'DataForSEO credentials are not set for this app.' }, { status: 500 });
    }

    const auth = `Basic ${btoa(`${login}:${password}`)}`;
    const call = async (path, payload) => {
      const res = await fetch(`${BASE}${path}`, {
        method: 'POST',
        headers: { Authorization: auth, 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: AbortSignal.timeout(60000),
      });
      const data = await res.json().catch(() => ({}));
      const task = data?.tasks?.[0];
      if (!res.ok || !task || task.status_code >= 40000) {
        const message = task?.status_message || data?.status_message || `DataForSEO request failed (${res.status})`;
        throw new Error(message);
      }
      return task.result || [];
    };

    const location = report.location || 'United States';
    const language = report.language || 'English';
    const seeds = (report.keywords || []).map((k) => String(k).trim()).filter(Boolean).slice(0, MAX_SEEDS);
    if (!seeds.length) return Response.json({ error: 'Add at least one seed keyword first.' }, { status: 400 });
    const perSeed = Math.min(Math.max(Number(report.suggestions_per_seed) || 25, 5), 100);

    // Keyword ideas per seed, six at a time to stay inside the connection budget.
    const candidates = new Map();
    const failures = [];
    for (let i = 0; i < seeds.length; i += 6) {
      const batch = seeds.slice(i, i + 6);
      const settled = await Promise.allSettled(batch.map((seed) => call('/dataforseo_labs/google/keyword_ideas/live', [{
        keywords: [seed],
        location_name: location,
        language_name: language,
        limit: perSeed,
        order_by: ['keyword_info.search_volume,desc'],
      }]).then((result) => ({ seed, result }))));
      settled.forEach((outcome) => {
        if (outcome.status === 'rejected') {
          failures.push(outcome.reason?.message || 'A keyword ideas request failed.');
          return;
        }
        const { seed, result } = outcome.value;
        for (const item of (result[0]?.items || [])) {
          const keyword = String(item?.keyword || '').trim();
          if (!keyword) continue;
          const key = keyword.toLowerCase();
          if (candidates.has(key)) continue;
          candidates.set(key, {
            keyword,
            topic: seed,
            volume: item?.keyword_info?.search_volume ?? null,
            cpc: item?.keyword_info?.cpc ?? null,
            difficulty: item?.keyword_properties?.keyword_difficulty ?? null,
            intent: item?.search_intent_info?.main_intent || '',
          });
        }
      });
    }
    if (!candidates.size && failures.length) {
      throw new Error(failures[0]);
    }

    // Where the site already ranks, for the same terms and for the site's own keywords.
    const ranks = new Map();
    try {
      const ranked = await call('/dataforseo_labs/google/ranked_keywords/live', [{
        target: report.website,
        location_name: location,
        language_name: language,
        limit: 1000,
        order_by: ['keyword_data.keyword_info.search_volume,desc'],
      }]);
      for (const item of (ranked[0]?.items || [])) {
        const keyword = String(item?.keyword_data?.keyword || '').trim();
        if (!keyword) continue;
        const position = item?.ranked_serp_element?.serp_item?.rank_group
          ?? item?.ranked_serp_element?.rank_group
          ?? null;
        const key = keyword.toLowerCase();
        if (position) ranks.set(key, String(position));
        if (!candidates.has(key)) {
          candidates.set(key, {
            keyword,
            topic: item?.keyword_data?.keyword_info?.categories?.[0]
              ? String(item.keyword_data.keyword_info.categories[0])
              : '',
            volume: item?.keyword_data?.keyword_info?.search_volume ?? null,
            cpc: item?.keyword_data?.keyword_info?.cpc ?? null,
            difficulty: item?.keyword_data?.keyword_properties?.keyword_difficulty ?? null,
            intent: item?.keyword_data?.search_intent_info?.main_intent || '',
          });
        }
      }
    } catch (error) {
      console.error('ranked keywords failed:', error.message);
    }

    const rows = [...candidates.values()]
      .sort((a, b) => (b.volume || 0) - (a.volume || 0))
      .slice(0, MAX_ITEMS)
      .map((c) => {
        const rank = ranks.get(c.keyword.toLowerCase()) || '';
        return {
          report_id,
          keyword: String(c.keyword),
          topic: c.topic ? String(c.topic) : '',
          search_intent: c.intent ? String(c.intent) : '',
          volume: Number.isFinite(c.volume) ? c.volume : null,
          cpc: Number.isFinite(c.cpc) ? c.cpc : null,
          difficulty: Number.isFinite(c.difficulty) ? c.difficulty : null,
          current_rank_position: String(rank),
          recommended_action: recommend(rank, c.difficulty),
          serp_features: '',
          source: 'dataforseo',
        };
      });

    // Only the machine-run rows are replaced; keywords added by hand stay.
    await db.SeoReportItem.deleteMany({ report_id, source: 'dataforseo' });
    if (rows.length) await db.SeoReportItem.bulkCreate(rows);

    const manual = await db.SeoReportItem.filter({ report_id, source: 'manual' }, '-created_date', 500);
    await db.SeoReport.update(report_id, {
      status: 'ready',
      item_count: rows.length + manual.length,
      last_run_at: new Date().toISOString(),
      error: failures.length ? `Some seed keywords failed: ${failures[0]}` : '',
    });

    console.log(`SEO report ${report_id}: ${rows.length} keywords for ${report.website}`);
    return Response.json({ report_id, created: rows.length, failures });
  } catch (error) {
    console.error('seo-report error:', error.message);
    if (reportId) {
      try {
        const base44 = createClientFromRequest(req);
        await base44.asServiceRole.entities.SeoReport.update(reportId, {
          status: 'failed',
          error: error.message,
          last_run_at: new Date().toISOString(),
        });
      } catch (saveError) {
        console.error('could not mark report failed:', saveError.message);
      }
    }
    return Response.json({ error: error.message }, { status: 502 });
  }
}