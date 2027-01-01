import React from 'react';
import { Loader2, Search } from 'lucide-react';
import { SEO_LANGUAGES, SEO_LOCATIONS, SUGGESTION_OPTIONS, cleanDomain, splitKeywords } from '@/lib/seo';

const LABEL = 'mb-1 block text-[10px] font-semibold uppercase tracking-[0.2em] text-muted-foreground';

/** Website and keywords for an initial report run. */
export default function ReportSetupCard({ form, onChange, onRun, running, error }) {
  const set = (key) => (e) => onChange({ ...form, [key]: e.target.value });
  const keywords = splitKeywords(form.keywords);
  const ready = !!cleanDomain(form.website) && keywords.length > 0;

  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <form
        onSubmit={(e) => { e.preventDefault(); if (ready && !running) onRun(); }}
        className="space-y-4"
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL} htmlFor="seo-website">Website</label>
            <input
              id="seo-website"
              className="admin-input"
              value={form.website}
              onChange={set('website')}
              placeholder="thebrandrevivalist.com"
              autoComplete="off"
            />
          </div>
          <div>
            <label className={LABEL} htmlFor="seo-location">Location</label>
            <select id="seo-location" className="admin-input" value={form.location} onChange={set('location')}>
              {SEO_LOCATIONS.map((place) => <option key={place} value={place}>{place}</option>)}
            </select>
          </div>
        </div>

        <div>
          <label className={LABEL} htmlFor="seo-keywords">Seed keywords</label>
          <textarea
            id="seo-keywords"
            className="admin-input min-h-24"
            value={form.keywords}
            onChange={set('keywords')}
            placeholder="brand strategy&#10;brand designer&#10;personal branding"
          />
          <p className="mt-1 text-xs text-muted-foreground">
            {keywords.length ? `${keywords.length} seed ${keywords.length === 1 ? 'keyword' : 'keywords'} · separate with commas or new lines` : 'One per line, or comma separated.'}
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label className={LABEL} htmlFor="seo-language">Language</label>
            <select id="seo-language" className="admin-input" value={form.language} onChange={set('language')}>
              {SEO_LANGUAGES.map((lang) => <option key={lang} value={lang}>{lang}</option>)}
            </select>
          </div>
          <div>
            <label className={LABEL} htmlFor="seo-suggestions">Suggestions per seed</label>
            <select
              id="seo-suggestions"
              className="admin-input"
              value={form.suggestions}
              onChange={(e) => onChange({ ...form, suggestions: Number(e.target.value) })}
            >
              {SUGGESTION_OPTIONS.map((n) => <option key={n} value={n}>{n}</option>)}
            </select>
          </div>
        </div>

        {error && <p className="text-sm text-destructive">{error}</p>}

        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={!ready || running}
            className="btn-forge inline-flex items-center gap-2 px-4 py-2.5 text-[10px] font-semibold uppercase tracking-widest disabled:opacity-50"
          >
            {running ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Search className="h-3.5 w-3.5" />}
            {running ? 'Running report…' : 'Run report'}
          </button>
          <p className="text-xs text-muted-foreground">Pulls live DataForSEO keyword data for this site.</p>
        </div>
      </form>
    </section>
  );
}