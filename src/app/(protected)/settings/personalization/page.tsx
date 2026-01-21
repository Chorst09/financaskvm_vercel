'use client';

import { BrandingCustomization } from '@/components/settings/branding-customization';

export default function PersonalizationPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Personalização</h1>
        <p className="text-muted-foreground mt-2">
          Customize a aparência do aplicativo com seu logo e nome
        </p>
      </div>

      <BrandingCustomization />
    </div>
  );
}