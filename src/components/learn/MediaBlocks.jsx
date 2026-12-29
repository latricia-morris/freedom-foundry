import React from 'react';
import { FileDown, Headphones, Link2 } from 'lucide-react';
import { embedSrc, videoEmbedUrl } from '@/lib/learn';

const FRAME = 'relative w-full overflow-hidden rounded-xl border border-border bg-background';
const FILL = 'absolute inset-0 h-full w-full border-0';

/** A linked or uploaded video, held to a 16:9 frame. Renders nothing when there is no video. */
export function VideoBlock({ video, poster }) {
  const file = video?.src || (video?.url && !videoEmbedUrl(video.url) ? video.url : '');
  const embed = !video?.src && videoEmbedUrl(video?.url);
  if (!file && !embed) return null;
  return (
    <div className={FRAME} style={{ paddingTop: '56.25%' }} onContextMenu={(e) => e.preventDefault()}>
      {embed
        ? <iframe src={embed} title="Video" loading="lazy" className={FILL} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
        : <video src={file} poster={poster || undefined} controls controlsList="nodownload noplaybackrate" disablePictureInPicture playsInline className={FILL} />}
    </div>
  );
}

/** The lesson audio, labeled, with the browser's own controls. Renders nothing when there is no audio. */
export function ListenBlock({ src }) {
  if (!src) return null;
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="flex items-center gap-2 font-heading text-lg font-medium text-foreground">
        <Headphones className="h-4 w-4 flex-shrink-0 text-primary" strokeWidth={1.5} /> Listen to this lesson
      </h2>
      <audio src={src} controls preload="none" className="mt-4 w-full" />
    </section>
  );
}

/** Embedded content. Only the https address from the pasted code is used, inside an isolated frame. */
export function EmbedBlock({ code }) {
  const src = embedSrc(code);
  if (!src) return null;
  return (
    <div className={FRAME} style={{ paddingTop: '56.25%' }}>
      <iframe src={src} title="Embedded content" loading="lazy" className={FILL} sandbox="allow-scripts allow-same-origin allow-forms allow-popups allow-presentation" allowFullScreen />
    </div>
  );
}

/** Files and links attached to a course, module or lesson. Renders nothing when empty. */
export function ResourceList({ title = 'Resources', items }) {
  if (!items?.length) return null;
  return (
    <section>
      <h3 className="mb-3 font-heading text-2xl text-foreground">{title}</h3>
      <ul className="divide-y divide-border border border-border bg-card">
        {items.map((r, i) => {
          const Icon = r.kind === 'file' ? FileDown : Link2;
          return (
            <li key={i}>
              <a href={r.url} target="_blank" rel="noopener noreferrer" className="group flex items-center gap-3 px-4 py-3.5 transition-colors hover:bg-accent/40">
                <Icon className="h-4 w-4 flex-shrink-0 text-primary" strokeWidth={1.5} />
                <span className="min-w-0 flex-1 truncate text-sm text-foreground">{r.title}</span>
              </a>
            </li>
          );
        })}
      </ul>
    </section>
  );
}