import React, { useEffect, useState } from 'react';
import { Loader2, Upload } from 'lucide-react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import StarRating from '@/components/testimonials/StarRating';
import { testimonialApi } from '@/lib/testimonials';

const FIELD = 'w-full rounded-xl border border-border bg-input px-4 py-3 text-sm text-foreground placeholder:text-muted-foreground/60 focus:border-primary focus:outline-none';

/** The review form. Everything is validated again on the server. */
export default function TestimonialForm({ initialType = 'course', initialId = '' }) {
  const [items, setItems] = useState(null);
  const [selected, setSelected] = useState(initialId ? `${initialType}:${initialId}` : '');
  const [existing, setExisting] = useState(null);
  const [rating, setRating] = useState(0);
  const [text, setText] = useState('');
  const [displayName, setDisplayName] = useState('');
  const [titleBusiness, setTitleBusiness] = useState('');
  const [headshotUrl, setHeadshotUrl] = useState('');
  const [permission, setPermission] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);

  useEffect(() => {
    testimonialApi('items')
      .then((data) => {
        setItems(data.items || []);
        if (!selected && data.items?.length) {
          const first = data.items[0];
          setSelected(`${first.type}:${first.id}`);
        }
      })
      .catch(() => setItems([]));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Pre-fill from their own pending review, if they have one for this item.
  useEffect(() => {
    if (!selected) return undefined;
    let active = true;
    const [itemType, itemId] = selected.split(':');
    testimonialApi('mine', { item_type: itemType, item_id: itemId })
      .then((data) => {
        if (!active) return;
        const t = data.testimonial;
        setExisting(t && t.status !== 'pending' ? t : null);
        setRating(t?.rating || 0);
        setText(t?.text || '');
        setDisplayName(t?.display_name || '');
        setTitleBusiness(t?.title_business || '');
        setHeadshotUrl(t?.headshot_url || '');
        setPermission(!!t?.public_permission);
      })
      .catch(() => {});
    return () => { active = false; };
  }, [selected]);

  const upload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setError('');
    try {
      const { file_url } = await base44.integrations.Core.UploadPublicFile({ file });
      setHeadshotUrl(file_url);
    } catch (e) {
      setError(e.message || 'That image did not upload.');
    } finally {
      setUploading(false);
    }
  };

  const submit = async (event) => {
    event.preventDefault();
    setError('');
    setSaving(true);
    try {
      const [itemType, itemId] = selected.split(':');
      await testimonialApi('submit', {
        item_type: itemType,
        item_id: itemId,
        rating,
        text,
        display_name: displayName,
        title_business: titleBusiness,
        headshot_url: headshotUrl,
        public_permission: permission,
      });
      setDone(true);
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'That did not save.');
    } finally {
      setSaving(false);
    }
  };

  if (done) {
    return (
      <div className="rounded-xl border border-border bg-card p-10 text-center">
        <p className="text-[10px] uppercase tracking-[0.3em] text-primary">Received</p>
        <h2 className="mt-3 font-heading text-3xl font-light text-foreground">Thank you, truly.</h2>
        <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
          It is in my hands now. I read every one of these myself before it goes up, so give me a day or two.
        </p>
      </div>
    );
  }

  if (!items) {
    return <div className="flex justify-center py-16"><Loader2 className="h-6 w-6 animate-spin text-primary" /></div>;
  }

  if (!items.length) {
    return (
      <div className="rounded-xl border border-border bg-card p-8">
        <p className="text-sm text-muted-foreground">
          There is nothing to review on your account yet. Once a course or service is yours, it shows up here.
        </p>
      </div>
    );
  }

  if (existing) {
    return (
      <div className="rounded-xl border border-border bg-card p-8">
        <p className="font-heading text-2xl font-light text-foreground">You have already reviewed this one.</p>
        <p className="mt-3 text-sm text-muted-foreground">
          {existing.status === 'approved'
            ? 'It is live on the page. Thank you for saying it out loud.'
            : 'Thank you for taking the time. If you want to add something, just reply to any of my emails.'}
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={submit} className="space-y-6 rounded-xl border border-border bg-card p-6 sm:p-8">
      <div>
        <label htmlFor="item" className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Which course or service are you reviewing?
        </label>
        <select id="item" value={selected} onChange={(e) => setSelected(e.target.value)} className={FIELD}>
          {items.map((item) => (
            <option key={`${item.type}:${item.id}`} value={`${item.type}:${item.id}`}>
              {item.type === 'service' ? 'Service · ' : 'Course · '}{item.title}
            </option>
          ))}
        </select>
      </div>

      <div>
        <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">Your rating</span>
        <StarRating value={rating} onChange={setRating} size="h-7 w-7" label="Your rating" />
      </div>

      <div>
        <label htmlFor="text" className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          What did you find inside?
        </label>
        <textarea
          id="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={6}
          placeholder="Say it the way you would say it to a friend."
          className={FIELD}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            Display name
          </label>
          <input id="name" value={displayName} onChange={(e) => setDisplayName(e.target.value)} className={FIELD} placeholder="How your name should read" />
        </div>
        <div>
          <label htmlFor="business" className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
            Title or business <span className="normal-case tracking-normal text-muted-foreground/70">(optional)</span>
          </label>
          <input id="business" value={titleBusiness} onChange={(e) => setTitleBusiness(e.target.value)} className={FIELD} placeholder="Founder, Acme Co." />
        </div>
      </div>

      <div>
        <span className="mb-2 block text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
          Headshot <span className="normal-case tracking-normal text-muted-foreground/70">(optional)</span>
        </span>
        <div className="flex items-center gap-4">
          {headshotUrl && <Image src={headshotUrl} alt="" className="h-14 w-14 overflow-hidden rounded-full" />}
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-md border border-border px-4 py-2 text-xs font-semibold uppercase tracking-widest text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground">
            {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" strokeWidth={1.5} />}
            {headshotUrl ? 'Replace photo' : 'Upload photo'}
            <input type="file" accept="image/*" onChange={upload} className="hidden" disabled={uploading} />
          </label>
        </div>
      </div>

      <label className="flex items-start gap-3 text-sm text-muted-foreground">
        <input
          type="checkbox"
          checked={permission}
          onChange={(e) => setPermission(e.target.checked)}
          className="mt-1 h-4 w-4 rounded border-border accent-primary"
        />
        I give permission to display this publicly with my name.
      </label>

      {error && <p className="text-sm text-destructive">{error}</p>}

      <div className="flex flex-wrap items-center gap-3">
        <button type="submit" disabled={saving} className="btn-forge inline-flex items-center gap-2 px-6 py-3 text-xs font-semibold uppercase tracking-widest disabled:opacity-50">
          {saving && <Loader2 className="h-4 w-4 animate-spin" />} Send it in
        </button>
        <span className="text-xs text-muted-foreground">I read these myself. Nothing goes up without my say-so.</span>
      </div>
    </form>
  );
}