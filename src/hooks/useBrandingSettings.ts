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
    const loadBranding = () => {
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
    };

    loadBranding();

    // Escutar evento de atualização
    const handleUpdate = () => {
      loadBranding();
    };

    window.addEventListener('branding-updated', handleUpdate);
    return () => window.removeEventListener('branding-updated', handleUpdate);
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