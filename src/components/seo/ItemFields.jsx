import React from 'react';

const LABEL = 'mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground';

/** The editable fields of one report row, used when editing and when adding. */
export default function ItemFields({ value, onChange }) {
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value });

  return (
    <div className="grid gap-3 sm:grid-cols-2">
      <div className="sm:col-span-2">
        <label className={LABEL} htmlFor="seo-item-keyword">Keyword</label>
        <input id="seo-item-keyword" className="admin-input" value={value.keyword} onChange={set('keyword')} placeholder="brand strategy consultant" />
      </div>
      <div>
        <label className={LABEL} htmlFor="seo-item-topic">Seed / topic</label>
        <input id="seo-item-topic" className="admin-input" value={value.topic} onChange={set('topic')} placeholder="brand strategy" />
      </div>
      <div>
        <label className={LABEL} htmlFor="seo-item-intent">Search intent</label>
        <input id="seo-item-intent" className="admin-input" value={value.search_intent} onChange={set('search_intent')} placeholder="commercial" />
      </div>
      <div>
        <label className={LABEL} htmlFor="seo-item-volume">Volume</label>
        <input id="seo-item-volume" className="admin-input" inputMode="numeric" value={value.volume ?? ''} onChange={set('volume')} placeholder="1200" />
      </div>
      <div>
        <label className={LABEL} htmlFor="seo-item-cpc">CPC</label>
        <input id="seo-item-cpc" className="admin-input" inputMode="decimal" value={value.cpc ?? ''} onChange={set('cpc')} placeholder="4.20" />
      </div>
      <div>
        <label className={LABEL} htmlFor="seo-item-difficulty">Difficulty</label>
        <input id="seo-item-difficulty" className="admin-input" inputMode="numeric" value={value.difficulty ?? ''} onChange={set('difficulty')} placeholder="38" />
      </div>
      <div>
        <label className={LABEL} htmlFor="seo-item-rank">Current rank</label>
        <input id="seo-item-rank" className="admin-input" value={value.current_rank_position} onChange={set('current_rank_position')} placeholder="12" />
      </div>
      <div className="sm:col-span-2">
        <label className={LABEL} htmlFor="seo-item-action">Recommended action</label>
        <input id="seo-item-action" className="admin-input" value={value.recommended_action} onChange={set('recommended_action')} placeholder="Optimize the existing service page" />
      </div>
      <div className="sm:col-span-2">
        <label className={LABEL} htmlFor="seo-item-serp">SERP features</label>
        <input id="seo-item-serp" className="admin-input" value={value.serp_features} onChange={set('serp_features')} placeholder="local_pack, people_also_ask" />
      </div>
    </div>
  );
}