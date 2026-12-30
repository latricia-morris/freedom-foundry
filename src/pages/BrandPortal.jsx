import React from 'react';
import { usePortalBrand } from '@/hooks/usePortalBrand';
import PortalNextStep from '@/components/brand/PortalNextStep';

export default function BrandPortal() {
  const { brand } = usePortalBrand();

  return (
    <div className="max-w-3xl animate-fade-in">
      <div className="mb-8">
        <span className="text-[10px] uppercase tracking-[0.3em] text-muted-foreground">Brand Portal</span>
        <h1 className="font-heading text-3xl lg:text-4xl font-light text-foreground mt-1 mb-2">
          Your Brand <span className="molten-text italic">Space</span>
        </h1>
        <p className="text-base text-muted-foreground leading-relaxed max-w-md">
          Everything needed to build, communicate, and protect your brand, all in one place.
        </p>
      </div>

      <PortalNextStep brandId={brand?.id} />
    </div>
  );
}