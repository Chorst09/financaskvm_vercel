"use client";

import * as React from 'react';
import { Car, ExternalLink, RefreshCw, ShieldCheck } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Vehicle } from '@/lib/api-client';
import { cn } from '@/lib/utils';

type VehicleImage = {
  url: string;
  title: string;
  pageUrl?: string;
  author?: string;
  license?: string;
  usageTerms?: string;
  source?: string;
};

interface VehicleModelImageCarouselProps {
  vehicle: Vehicle;
}

const FALLBACK_IMAGES: VehicleImage[] = [
  {
    url: 'https://images.unsplash.com/photo-1492144534655-ae79c964c9d7?w=1600&h=900&fit=crop&q=80',
    title: 'Carro esportivo',
    license: 'Unsplash',
    source: 'Unsplash',
  },
  {
    url: 'https://images.unsplash.com/photo-1503376780353-7e6692767b70?w=1600&h=900&fit=crop&q=80',
    title: 'Carro em estrada',
    license: 'Unsplash',
    source: 'Unsplash',
  },
  {
    url: 'https://images.unsplash.com/photo-1550355291-bbee04a92027?w=1600&h=900&fit=crop&q=80',
    title: 'Detalhe automotivo',
    license: 'Unsplash',
    source: 'Unsplash',
  },
];

export function VehicleModelImageCarousel({ vehicle }: VehicleModelImageCarouselProps) {
  const [images, setImages] = React.useState<VehicleImage[]>([]);
  const [isLoading, setIsLoading] = React.useState(false);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [brokenUrls, setBrokenUrls] = React.useState<string[]>([]);
  const [searchUrl, setSearchUrl] = React.useState<string | null>(null);
  const [apiSource, setApiSource] = React.useState<string>('Shutterstock');

  const fetchImages = React.useCallback(async () => {
    if (!vehicle.brand || !vehicle.model) {
      setImages([]);
      setSearchUrl(null);
      return;
    }

    setIsLoading(true);
    setLoadError(null);
    setBrokenUrls([]);
    setActiveIndex(0);

    try {
      const query = new URLSearchParams({
        brand: vehicle.brand,
        model: vehicle.model,
      });
      const response = await fetch(`/api/vehicle-images/search?${query.toString()}`, {
        method: 'GET',
        cache: 'no-store',
      });

      if (!response.ok) {
        throw new Error('Falha ao buscar imagens.');
      }

      const data = await response.json();
      setImages(Array.isArray(data.images) ? data.images : []);
      setSearchUrl(typeof data.searchUrl === 'string' ? data.searchUrl : null);
      setApiSource(typeof data.source === 'string' ? data.source : 'Shutterstock');
    } catch (error) {
      console.error('[VehicleModelImageCarousel] erro ao buscar imagens', error);
      setLoadError('Não foi possível carregar imagens do modelo agora.');
      setImages([]);
      setSearchUrl(null);
      setApiSource('Shutterstock');
    } finally {
      setIsLoading(false);
    }
  }, [vehicle.brand, vehicle.model]);

  React.useEffect(() => {
    fetchImages();
  }, [fetchImages]);

  const allImages = React.useMemo(() => {
    const sourceImages = images.length > 0 ? images : FALLBACK_IMAGES;
    const validUrls = new Set(brokenUrls);
    return sourceImages.filter((img) => !validUrls.has(img.url));
  }, [images, brokenUrls]);

  React.useEffect(() => {
    if (activeIndex >= allImages.length) {
      setActiveIndex(0);
    }
  }, [activeIndex, allImages.length]);

  React.useEffect(() => {
    if (allImages.length <= 1) return;
    const interval = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % allImages.length);
    }, 4500);
    return () => window.clearInterval(interval);
  }, [allImages.length]);

  const currentImage = allImages[activeIndex];
  const currentLabel = `${vehicle.brand} ${vehicle.model}`.trim();
  const resolvedSearchUrl =
    searchUrl ||
    `https://www.shutterstock.com/pt/search/${encodeURIComponent(currentLabel)}`;

  const handleImageError = (url: string) => {
    setBrokenUrls((prev) => (prev.includes(url) ? prev : [...prev, url]));
  };

  return (
    <Card className="overflow-hidden border border-blue-200/20 bg-gradient-to-br from-slate-900/90 via-blue-950/90 to-slate-900/90 text-white shadow-xl">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div>
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <Car className="h-4 w-4 text-cyan-300" />
              Visual do Modelo
            </CardTitle>
            <CardDescription className="mt-1 text-slate-300">
              Imagens em transição para {currentLabel}
            </CardDescription>
          </div>
          <Button
            type="button"
            size="sm"
            variant="secondary"
            onClick={fetchImages}
            disabled={isLoading}
            className="bg-white/10 text-white hover:bg-white/20"
          >
            <RefreshCw className={cn('h-3.5 w-3.5', isLoading && 'animate-spin')} />
            <span className="ml-1.5 hidden sm:inline">Atualizar</span>
          </Button>
        </div>
      </CardHeader>

      <CardContent>
        <div className="relative h-52 sm:h-64 md:h-72 overflow-hidden rounded-xl border border-white/10 bg-slate-950">
          {allImages.map((image, index) => (
            <Image
              key={image.url}
              src={image.url}
              alt={`${currentLabel} - ${image.title}`}
              fill
              sizes="(max-width: 1280px) 100vw, 66vw"
              priority={index === 0}
              onError={() => handleImageError(image.url)}
              className={cn(
                'absolute inset-0 h-full w-full object-cover transition-opacity duration-1000',
                index === activeIndex ? 'opacity-100' : 'opacity-0'
              )}
            />
          ))}

          {!currentImage && (
            <div className="absolute inset-0 flex items-center justify-center bg-slate-950 text-slate-300">
              <p className="text-sm">Nenhuma imagem disponível no momento.</p>
            </div>
          )}

          <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent p-3">
            <p className="text-sm font-medium text-white">{currentImage?.title || currentLabel}</p>
            <p className="text-xs text-slate-300">
              Fonte: {currentImage?.source || (images.length > 0 ? apiSource : 'Unsplash (fallback)')}
            </p>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between gap-3 text-xs text-slate-300">
          <div className="flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-cyan-300" />
            {currentImage?.license || 'Licença conforme fonte da imagem'}
          </div>
          {loadError && <span className="text-amber-300">{loadError}</span>}
        </div>

        <div className="mt-3">
          <Button
            asChild
            type="button"
            variant="outline"
            className="w-full border-cyan-300/40 bg-cyan-900/20 text-cyan-100 hover:bg-cyan-900/35"
          >
            <a href={resolvedSearchUrl} target="_blank" rel="noopener noreferrer">
              <ExternalLink className="mr-2 h-4 w-4" />
              Ver mais imagens no Shutterstock
            </a>
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
