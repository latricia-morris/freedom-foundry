import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';

// Raw HTML is never rendered: react-markdown escapes anything that is not Markdown.
const components = {
  h1: ({ node, ...props }) => <h2 className="pt-2 font-heading text-3xl font-medium leading-tight text-foreground" {...props} />,
  h2: ({ node, ...props }) => <h3 className="pt-6 font-heading text-2xl font-medium leading-snug text-foreground" {...props} />,
  h3: ({ node, ...props }) => <h4 className="pt-4 font-heading text-xl font-medium text-foreground" {...props} />,
  h4: ({ node, ...props }) => <h5 className="pt-3 font-heading text-lg font-medium text-foreground" {...props} />,
  p: ({ node, ...props }) => <p className="font-body text-[1.05rem] leading-[1.75] text-foreground/90" {...props} />,
  strong: ({ node, ...props }) => <strong className="font-semibold text-foreground" {...props} />,
  em: ({ node, ...props }) => <em className="italic" {...props} />,
  ul: ({ node, ...props }) => <ul className="ml-6 list-disc space-y-2 font-body text-[1.05rem] leading-[1.7] text-foreground/90" {...props} />,
  ol: ({ node, ...props }) => <ol className="ml-6 list-decimal space-y-2 font-body text-[1.05rem] leading-[1.7] text-foreground/90" {...props} />,
  li: ({ node, ...props }) => <li className="pl-1" {...props} />,
  blockquote: ({ node, ...props }) => <blockquote className="border-l-2 border-primary pl-5 font-body italic text-foreground/90" {...props} />,
  hr: () => <hr className="border-border" />,
  a: ({ node, ...props }) => <a className="text-primary underline" target="_blank" rel="noopener noreferrer" {...props} />,
};

/** A lesson summary written as Markdown, rendered with the app's own type and colors. */
export default function SummaryMarkdown({ content }) {
  if (!content) return null;
  return (
    <div className="space-y-4">
      <ReactMarkdown remarkPlugins={[remarkGfm]} components={components}>
        {content}
      </ReactMarkdown>
    </div>
  );
}