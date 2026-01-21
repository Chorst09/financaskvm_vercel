'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';

interface LogoDisplayProps {
  className?: string;
  textClassName?: string;
  showText?: boolean;
}

export function LogoDisplay({ 
  className = 'h-12 w-auto',
  textClassName = 'text-2xl font-bold',
  showText = true 
}: LogoDisplayProps) {
  const [branding, setBranding] = useState<{ logoUrl?: string; companyName?: string } | null>(null);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    
    const loadBranding = () => {
      if (typeof window !== 'undefined') {
        try {
          const saved = localStorage.getItem('branding-settings');
          if (saved) {
            const parsed = JSON.parse(saved);
            setBranding(parsed);
          } else {
            setBranding({});
          }
        } catch (error) {
          console.error('Erro ao carregar branding:', error);
          setBranding({});
        }
      }
    };

    loadBranding();

    const handleBrandingUpdate = () => {
      loadBranding();
    };
    
    window.addEventListener('branding-updated', handleBrandingUpdate);
    return () => window.removeEventListener('branding-updated', handleBrandingUpdate);
  }, []);

  if (!mounted) {
    return <div className={className} />;
  }

  if (branding?.logoUrl) {
    return (
      <img
        src={branding.logoUrl}
        alt="Logo"
        className={className}
      />
    );
  }

  if (showText) {
    return (
      <span className={textClassName}>
        {branding?.companyName || 'Finanças Zen'}
      </span>
    );
  }

  return null;
}
