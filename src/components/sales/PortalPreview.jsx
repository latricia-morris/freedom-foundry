import React from 'react';
import { Image } from '@/components/ui/image';

/**
 * A screenshot of the course portal, under What you get. Visitors see it only
 * once an image is uploaded; the owner sees a marked slot until then.
 */
export default function PortalPreview({ url, canEdit }) {
  if (!url && !canEdit) return null;

  return (
    <div className="mt-6">
      {url ? (
        <div className="overflow-hidden rounded-xl border border-border bg-card">
          <Image src={url} alt="A look inside the Command the Room portal" className="w-full" />
        </div>
      ) : (
        <div className="rounded-xl border border-dashed border-border bg-card/60 p-8 text-center">
          <p className="text-[10px] uppercase tracking-[0.25em] text-muted-foreground">Course portal preview</p>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            Not added yet. Upload a screenshot under Course portal screenshot in the course settings and it appears here.
          </p>
        </div>
      )}
    </div>
  );
}