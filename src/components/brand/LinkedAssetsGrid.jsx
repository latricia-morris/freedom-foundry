import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { isGenericTitle, linkDisplayName, linkFields, linkSourceLabel, resolveLinkMeta } from '@/lib/assetLinks';

function LinkTile({ link }) {
  const fields = linkFields(link);
  const [title, setTitle] = useState(fields.title);
  const name = linkDisplayName(fields.url, title);
  const source = linkSourceLabel(fields.url);

  // A link saved without its own name resolves it the first time it is shown,
  // then keeps it so later visits are instant. Canva links stay plain links:
  // their page cannot be previewed reliably, so no image is drawn.
  useEffect(() => {
    if (!isGenericTitle(fields.title)) return undefined;
    let active = true;
    resolveLinkMeta(fields.url)
      .then((data) => {
        if (!active || isGenericTitle(data.title)) return;
        setTitle(data.title);
        base44.entities.ClientAssetLink.update(link.id, { title: data.title }).catch(() => {});
      })
      .catch(() => {});
    return () => { active = false; };
  }, [link.id, fields.title, fields.url]);

  return (
    <a
      href={fields.url}
      target="_blank"
      rel="noopener noreferrer"
      className="flex items-center gap-3 rounded-xl border border-border bg-card px-4 py-3.5 transition-colors hover:border-primary/40"
    >
      <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
        {source.slice(0, 2)}
      </span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-sm font-medium text-foreground">{name}</span>
        <span className="mt-0.5 block truncate text-xs text-muted-foreground">{source}</span>
      </span>
      <span className="link-warm flex-shrink-0">Open</span>
    </a>
  );
}

/**
 * Client-facing "Linked Assets" section: Canva designs and other external
 * links saved by the agency, shown apart from Drive-browsed files.
 */
export default function LinkedAssetsGrid({ user, brandLinks }) {
  const [ownLinks, setLinks] = useState(null);
  // A selected brand supplies its own links; otherwise load the member's.
  const links = brandLinks !== undefined ? brandLinks : ownLinks;

  useEffect(() => {
    if (brandLinks !== undefined) return;
    if (!user?.id && !user?.email) return;
    let active = true;
    // A link matches by the client's account id or their contact email,
    // so links saved before the client's account exists still surface.
    base44.entities.ClientAssetLink.filter(
      { $or: [{ user_id: user.id }, { user_email: (user.email || '').toLowerCase() }] },
      '-created_date',
      50
    )
      .then((rows) => active && setLinks(rows || []))
      .catch(() => active && setLinks([]));
    return () => { active = false; };
  }, [user?.id, user?.email, brandLinks]);

  if (brandLinks === undefined && !user?.id && !user?.email) return null;

  return (
    <section className="mb-10">
      <h2 className="mb-4 font-heading text-xl text-foreground">Linked Assets</h2>
      {links === null ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground/70">Loading linked assets&hellip;</p>
        </div>
      ) : links.length === 0 ? (
        <div className="rounded-xl border border-border bg-card p-8 text-center">
          <p className="text-sm text-muted-foreground/70">No linked assets yet. Canva designs and other links your brand team saves will appear here.</p>
        </div>
      ) : (
        <div className="grid gap-3 sm:grid-cols-2">
          {links.map((link) => <LinkTile key={link.id} link={link} />)}
        </div>
      )}
    </section>
  );
}