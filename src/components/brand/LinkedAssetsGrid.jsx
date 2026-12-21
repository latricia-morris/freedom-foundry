import React, { useEffect, useState } from 'react';
import { base44 } from '@/api/base44Client';
import { Image } from '@/components/ui/image';
import {
  isGenericTitle, isImageUrl, linkDisplayName, linkEmbed, linkFields, linkPreview, linkSourceLabel, resolveLinkMeta,
} from '@/lib/assetLinks';

function LinkTile({ link }) {
  const fields = linkFields(link);
  const [title, setTitle] = useState(fields.title);
  const [image, setImage] = useState(() => linkPreview(link));
  const [embed, setEmbed] = useState(() => linkEmbed(link));
  const name = linkDisplayName(fields.url, title);
  const source = linkSourceLabel(fields.url);

  // A link saved without its own name or preview resolves both the first time
  // it is shown, then keeps them so later visits are instant. Only a real
  // picture is stored, never a page address that cannot be drawn.
  useEffect(() => {
    const needsTitle = isGenericTitle(fields.title);
    const needsPreview = !image && !embed;
    if (!needsTitle && !needsPreview) return undefined;
    let active = true;
    resolveLinkMeta(fields.url)
      .then((data) => {
        if (!active) return;
        const patch = {};
        if (needsTitle && !isGenericTitle(data.title)) {
          setTitle(data.title);
          patch.title = data.title;
        }
        if (needsPreview && isImageUrl(data.image)) {
          setImage(data.image);
          patch.preview_url = data.image;
        } else if (needsPreview && data.embed) {
          setEmbed(data.embed);
          patch.embed_url = data.embed;
        }
        if (Object.keys(patch).length) {
          base44.entities.ClientAssetLink.update(link.id, patch).catch(() => {});
        }
      })
      .catch(() => {});
    return () => { active = false; };
  }, [link.id, fields.title, fields.url, image, embed]);

  return (
    <a
      href={fields.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card transition-colors hover:border-primary/40"
    >
      {image ? (
        <span className="block aspect-video w-full overflow-hidden bg-muted">
          <Image src={image} alt={name} className="h-full w-full object-cover object-center transition-transform duration-700 group-hover:scale-105" />
        </span>
      ) : embed ? (
        <span className="pointer-events-none block aspect-video w-full overflow-hidden bg-muted">
          <iframe src={embed} title={name} loading="lazy" className="h-full w-full border-0" />
        </span>
      ) : null}
      <span className="flex items-center gap-3 px-4 py-3.5">
        <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">
          {source.slice(0, 2)}
        </span>
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-foreground">{name}</span>
          <span className="mt-0.5 block truncate text-xs text-muted-foreground">{source}</span>
        </span>
        <span className="link-warm flex-shrink-0">Open</span>
      </span>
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