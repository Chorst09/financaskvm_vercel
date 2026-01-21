import { useState, useEffect } from 'react';

export interface BrandingSettings {
  logoUrl?: string;
  companyName?: string;
}

export function useBrandingSettings() {
  const [branding, setBranding] = useState<BrandingSettings>({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Load from localStorage
    if (typeof window !== 'undefined') {
      try {
        const saved = localStorage.getItem('branding-settings');
        if (saved) {
          setBranding(JSON.parse(saved));
        }
      } catch (error) {
        console.error('Error loading branding settings:', error);
      }
    }
    setIsLoading(false);
  }, []);

  const updateBranding = (newBranding: BrandingSettings) => {
    setBranding(newBranding);
    if (typeof window !== 'undefined') {
      localStorage.setItem('branding-settings', JSON.stringify(newBranding));
    }
  };

  return {
    branding,
    isLoading,
    updateBranding,
  };
}