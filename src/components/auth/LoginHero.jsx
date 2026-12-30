import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

/** The marketing column beside the sign-in panel. Desktop only. */
export default function LoginHero({ registerPath }) {
  return (
    <section className="hidden min-w-0 max-w-[720px] lg:block">
      <p className="font-sans text-xs font-medium uppercase tracking-[0.22em] text-[#D5A06A]">
        Insider access by The Brand Revivalist
      </p>

      <p className="mt-8 text-[31px] font-medium leading-[1.15]">
        <span className="[font-family:'Urbanist',_sans-serif] text-[hsl(var(--popover-foreground))]">
          Don&apos;t just build a business.
        </span>
      </p>

      <h1 className="mt-4 font-heading text-[72px] font-normal leading-[0.96] text-[#F3F4F6] xl:text-[100px]">
        <span className="block">Forge your freedom</span>
        <span className="block">and your legacy.</span>
      </h1>

      <p className="mt-8 max-w-[590px] text-base leading-8 text-[#E5DFD7]/80">
        Freedom Foundry is your access point to brand-building tools, strategic
        resources, and the thinking behind The Brand Revivalist. Create a free
        account to step inside or sign in to access your dedicated brand portal.
      </p>

      <div className="mt-8">
        <Link
          to={registerPath}
          className="group relative inline-flex items-center gap-2.5 overflow-hidden rounded-[7px] bg-[linear-gradient(105deg,#9F1824_0%,#D55835_47%,#E29A61_100%)] px-5 py-3 text-[11px] font-medium uppercase tracking-[0.10em] text-white shadow-[0_8px_22px_rgba(184,52,32,0.22)] transition duration-300 hover:brightness-110 hover:shadow-[0_12px_28px_rgba(217,117,74,0.30)] focus:outline-none focus:ring-4 focus:ring-[#D8754A]/25">
          
          <span className="absolute inset-x-0 top-0 h-px bg-white/40" />
          <span className="relative">Create a free account</span>
          <ArrowRight
            className="relative h-3.5 w-3.5 transition-transform duration-300 group-hover:translate-x-1"
            strokeWidth={1.7} />
          
        </Link>
      </div>
    </section>);
}