import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, FileDown, Headphones, Link2 } from 'lucide-react';
import { embedSrc, videoEmbedUrl } from '@/lib/learn';
import SummaryMarkdown from '@/components/learn/SummaryMarkdown';
import PlaybackSpeed from '@/components/learn/PlaybackSpeed';

const FRAME = 'relative w-full overflow-hidden rounded-xl border border-border bg-background';
const FILL = 'absolute inset-0 h-full w-full border-0';

/** A linked or uploaded video, held to a 16:9 frame. Renders nothing when there is no video. */
export function VideoBlock({ video, poster }) {
  const [rate, setRate] = useState(1);
  const videoRef = useRef(null);
  const file = video?.src || (video?.url && !videoEmbedUrl(video.url) ? video.url : '');
  const embed = !video?.src && videoEmbedUrl(video?.url);

  // The speed holds when a new source loads and when playback starts again.
  useEffect(() => {
    if (videoRef.current) videoRef.current.playbackRate = rate;
  }, [rate, file]);

  if (!file && !embed) return null;
  return (
    <div>
      <div className={FRAME} style={{ paddingTop: '56.25%' }} onContextMenu={(e) => e.preventDefault()}>
        {embed
          ? <iframe src={embed} title="Video" loading="lazy" className={FILL} allow="autoplay; fullscreen; picture-in-picture; encrypted-media" allowFullScreen />
          : <video
              ref={videoRef}
              src={file}
              poster={poster || undefined}
              controls
              controlsList="nodownload"
              disablePictureInPicture
              playsInline
              onLoadedMetadata={() => { if (videoRef.current) videoRef.current.playbackRate = rate; }}
              className={FILL} />}
      </div>
      {!embed && <PlaybackSpeed value={rate} onChange={setRate} />}
    </div>
  );
}

/**
 * The lesson audio, its transcript and the module's sources, in one card. The
 * player offers no download and no right-click save; the transcript and the
 * sources each stay collapsed until asked for. Renders nothing when there is
 * neither audio, transcript nor sources.
 */
export function ListenBlock({ src, transcript, references }) {
  const paragraphs = (transcript || '').split(/\n{2,}/).map((p) => p.trim()).filter(Boolean);
  const above = !!src || paragraphs.length > 0;
  if (!above && !references) return null;
  return (
    <section className="rounded-xl border border-border bg-card p-5">
      <h2 className="flex items-center gap-2 font-heading text-lg font-medium text-foreground">
        <Headphones className="h-4 w-4 flex-shrink-0 text-primary" strokeWidth={1.5} />
        {src ? 'Listen to this lesson' : 'Lesson transcript'}
      </h2>
      {src && (
        <audio
          src={src}
          controls
          preload="none"
          controlsList="nodownload noremoteplayback"
          disablePictureInPicture
          onContextMenu={(e) => e.preventDefault()}
          className="mt-4 w-full"
          style={{ accentColor: 'hsl(var(--primary))' }}
        />
      )}
      {paragraphs.length > 0 && (
        <details className="group mt-5 border-t border-border pt-4">
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
            Read the transcript
            <ChevronDown className="h-4 w-4 flex-shrink-0 text-primary transition-transform group-open:rotate-180" strokeWidth={1.5} />
          </summary>
          <div className="mt-4 max-w-prose space-y-4 font-body text-[15px] leading-[1.8] text-muted-foreground">
            {paragraphs.map((p, i) => <p key={i}>{p}</p>)}
          </div>
        </details>
      )}
      {references && (
        <details className={`group ${above ? 'mt-4 border-t border-border pt-4' : ''}`}>
          <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground transition-colors hover:text-foreground [&::-webkit-details-marker]:hidden">
            Sources
            <ChevronDown className="h-4 w-4 flex-shrink-0 text-primary transition-transform group-open:rotate-180" strokeWidth={1.5} />
          </summary>
          <div className="mt-4">
            <SummaryMarkdown content={references} />
          </div>
        </details>
      )}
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
      <ul className="divide-y divide-border overflow-hidden rounded-xl border border-border bg-card">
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