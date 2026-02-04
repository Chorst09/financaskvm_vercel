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
            // Se não houver no localStorage, usar valores padrão
            setBranding({
              companyName: 'Finanças Zen',
              logoUrl: null
            });
          }
        } catch (error) {
          console.error('Erro ao carregar branding:', error);
          setBranding({
            companyName: 'Finanças Zen',
            logoUrl: null
          });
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

  // Se houver logo URL personalizado e for válido, mostrar imagem personalizada
  if (branding?.logoUrl && branding.logoUrl.trim() !== '') {
    return (
      <img
        src={branding.logoUrl}
        alt="Logo"
        className={className}
        style={{ maxHeight: '100%', width: 'auto' }}
        onError={(e) => {
          console.error('Erro ao carregar logo personalizado, usando logo padrão');
          // Se o logo personalizado falhar, usar o padrão
          (e.target as HTMLImageElement).src = '/logo.svg';
        }}
      />
    );
  }

  // Se não houver logo personalizado ou showText for false, mostrar logo padrão
  if (!showText) {
    return (
      <img
        src="/logo.svg"
        alt="Finanças Zen"
        className={className}
        style={{ maxHeight: '100%', width: 'auto' }}
        onError={(e) => {
          console.error('Erro ao carregar logo padrão');
          // Fallback para logo-zen.svg se logo.svg falhar
          (e.target as HTMLImageElement).src = '/logo-zen.svg';
        }}
      />
    );
  }

  // Se showText for true e houver nome personalizado, mostrar texto
  if (showText && branding?.companyName && branding.companyName.trim() !== '') {
    return (
      <span className={textClassName}>
        {branding.companyName}
      </span>
    );
  }

  // Fallback final - sempre mostrar o logo padrão se nada mais funcionar
  return (
    <img
      src="/logo.svg"
      alt="Finanças Zen"
      className={className}
      style={{ maxHeight: '100%', width: 'auto' }}
      onError={(e) => {
        console.error('Erro ao carregar logo padrão no fallback');
        (e.target as HTMLImageElement).src = '/logo-zen.svg';
      }}
    />
  );
}
