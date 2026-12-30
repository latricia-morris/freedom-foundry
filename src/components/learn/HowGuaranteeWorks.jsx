import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { guaranteeSummary, guaranteeTerms } from '@/lib/guarantee';

/** The guarantee's terms for one course, written in that course's own numbers. */
export default function HowGuaranteeWorks({ course, children }) {
  return (
    <Dialog>
      <DialogTrigger asChild>
        {children || (
          <button type="button" className="text-xs font-semibold uppercase tracking-widest text-primary underline-offset-4 hover:underline">
            How the guarantee works
          </button>
        )}
      </DialogTrigger>
      <DialogContent className="max-h-[85vh] max-w-lg overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl font-light">How the guarantee works</DialogTitle>
        </DialogHeader>
        <p className="text-sm leading-relaxed text-muted-foreground">{guaranteeSummary(course)}</p>
        <ul className="space-y-3 border-t border-border pt-4">
          {guaranteeTerms(course).map((line) => (
            <li key={line} className="flex gap-3 text-sm leading-relaxed text-muted-foreground">
              <span className="mt-2 h-1 w-1 flex-none rounded-full bg-primary" />
              {line}
            </li>
          ))}
        </ul>
      </DialogContent>
    </Dialog>
  );
}