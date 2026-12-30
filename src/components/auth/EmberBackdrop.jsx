import React from 'react';

// The same ember loop the signed-in dashboard runs behind its glass panels.
const EMBER_LOOP =
  'https://base44.app/api/apps/6a6982f0647238bf2b5d67bf/files/mp/public/6a6982f0647238bf2b5d67bf/b2772dfa0cf5f771b438cea30a823ed0_embers.mp4';

/** Full-screen ember video with the veil that keeps text readable over it. */
export default function EmberBackdrop() {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
      <video
        className="h-full w-full object-cover"
        src={EMBER_LOOP}
        autoPlay
        loop
        muted
        playsInline
        preload="auto" />
      
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(5,5,6,0.58)_0%,rgba(5,5,6,0.42)_42%,rgba(5,5,6,0.82)_100%)] lg:bg-[linear-gradient(90deg,rgba(5,5,6,0.82)_0%,rgba(5,5,6,0.62)_46%,rgba(5,5,6,0.45)_100%)]" />
    </div>);
}