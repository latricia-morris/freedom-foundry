import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Affiliate destinations open in a new tab and are marked sponsored.
const components = {
  p: ({ node, ...props }) => <p className="text-sm leading-relaxed text-muted-foreground" {...props} />,
  ul: ({ node, ...props }) => <ul className="space-y-4" {...props} />,
  li: ({ node, ...props }) => <li className="flex items-center gap-4" {...props} />,
  strong: ({ node, ...props }) => <strong className="font-semibold text-foreground" {...props} />,
  a: ({ node, ...props }) => (
    <a
      className="text-muted-foreground transition-colors hover:text-primary"
      target="_blank"
      rel="sponsored noopener noreferrer"
      {...props}
    />
  ),
  // Covers keep their own proportions: no frame, no fill color, rounded corners only.
  img: ({ node, ...props }) => (
    <img loading="lazy" decoding="async" className="max-h-40 w-auto max-w-[55%] flex-none rounded-lg object-contain" {...props} />
  ),
};

/** A module's recommended reading, shown as a compact card. Renders nothing when empty. */
export default function RecommendedResources({ content }) {
  if (!content) return null;
  return (
    <aside className="rounded-xl border border-border bg-card p-5">
      <h2 className="text-[10px] font-semibold uppercase tracking-[0.24em] text-muted-foreground">
        Recommended resources
      </h2>
      <div className="mt-4">
        <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
          {content}
        </ReactMarkdown>
      </div>
    </aside>
  );
}