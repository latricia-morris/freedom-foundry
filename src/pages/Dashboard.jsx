import React from 'react';

import PersonaQuizBanner from '@/components/dashboard/PersonaQuizBanner';
import BrandUpCard from '@/components/dashboard/BrandUpCard';
import SetupProgressCard from '@/components/dashboard/SetupProgressCard';
import WorkbookProgressCard from '@/components/dashboard/WorkbookProgressCard';
import ActivityCard from '@/components/dashboard/ActivityCard';
import BrandHealthRequestCard from '@/components/brandAudit/AuditDashboardCard';

const EMBER_LOOP = 'https://media.base44.com/videos/public/6a6982f0647238bf2b5d67bf/8d01159f7_rising-golden-embers-on-black-background-2025-12-17-19-25-08-utc.mp4';

export default function Dashboard() {
  return (
    <div className="relative">
      <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
        <video
          className="h-full w-full object-cover"
          src={EMBER_LOOP}
          autoPlay
          loop
          muted
          playsInline
          preload="auto" />
        
        <div className="dash-ember-veil absolute inset-0" />
      </div>
      <div className="relative z-10 max-w-7xl mx-auto space-y-6 animate-fade-in">
        <PersonaQuizBanner />
        <BrandHealthRequestCard />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <BrandUpCard />
          </div>
          <div className="lg:col-span-1">
            <SetupProgressCard />
          </div>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ActivityCard />
          <WorkbookProgressCard />
        </div>
        <div className="flex items-center justify-center gap-3 py-6">
          <div className="h-px w-12 bg-border" />
          <span className="text-xs uppercase tracking-[0.3em] text-muted-foreground/60">Don't just build a brand. forge a legacy of freedom.

          </span>
          <div className="h-px w-12 bg-border" />
        </div>
      </div>
    </div>);

}