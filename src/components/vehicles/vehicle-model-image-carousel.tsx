"use client";

import * as React from 'react';
import { Car, Images, ShieldCheck, Sparkles, Trash2, Upload } from 'lucide-react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import type { Vehicle } from '@/hooks/useVehiclesBackend';
import { cn } from '@/lib/utils';
import { VehicleRav4Showcase } from '@/components/vehicles/vehicle-rav4-showcase';

type VehicleImage = {
  url: string;
  title: string;
  pageUrl?: string;
  author?: string;
  license?: string;
  usageTerms?: string;
  source?: string;
  objectPosition?: string;
};

interface VehicleModelImageCarouselProps {
  vehicle: Vehicle;
}

const MAX_UPLOAD_IMAGES = 8;
const MAX_FILE_SIZE_BYTES = 1 * 1024 * 1024;
const STORAGE_PREFIX = 'vehicle-model-uploaded-images';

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

// Foto real de um RAV4 híbrido branco (geração XA50), domínio público (CC0) no Wikimedia Commons.
const RAV4_WHITE_PHOTO: VehicleImage = {
  url: '/images/vehicles/toyota-rav4-hibrido-branco-cc0.jpg',
  title: 'Toyota RAV4 Hybrid branco (XA50)',
  pageUrl: 'https://commons.wikimedia.org/wiki/File:Moscow,_Toyota_RAV4_(XA50)_white_Mar_2026_01.jpg',
  author: 'Retired electrician',
  license: 'Domínio público (CC0 1.0)',
  source: 'Wikimedia Commons, foto de Retired electrician',
  objectPosition: 'center 72%',
};

const isRav4Vehicle = (vehicle: Vehicle) =>
  /rav\s*-?\s*4/i.test(`${vehicle.brand ?? ''} ${vehicle.model ?? ''} ${vehicle.name ?? ''}`);

const getStorageKey = (vehicleId: string) => `${STORAGE_PREFIX}:${vehicleId}`;

const readFileAsDataUrl = (file: File): Promise<string> =>
  new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Erro ao ler arquivo'));
    reader.readAsDataURL(file);
  });

export function VehicleModelImageCarousel({ vehicle }: VehicleModelImageCarouselProps) {
  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const [uploadedImages, setUploadedImages] = React.useState<VehicleImage[]>([]);
  const [loadError, setLoadError] = React.useState<string | null>(null);
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [brokenUrls, setBrokenUrls] = React.useState<string[]>([]);
  const hasAnimatedShowcase = isRav4Vehicle(vehicle);
  const [viewMode, setViewMode] = React.useState<'animated' | 'photos'>(hasAnimatedShowcase ? 'animated' : 'photos');

  React.useEffect(() => {
    setViewMode(hasAnimatedShowcase ? 'animated' : 'photos');
  }, [vehicle.id, hasAnimatedShowcase]);

  const showAnimated = hasAnimatedShowcase && viewMode === 'animated';

  React.useEffect(() => {
    setBrokenUrls([]);
    setActiveIndex(0);
    setLoadError(null);

    try {
      const rawData = localStorage.getItem(getStorageKey(vehicle.id));
      if (!rawData) {
        setUploadedImages([]);
        return;
      }

      const parsed = JSON.parse(rawData);
      if (!Array.isArray(parsed)) {
        setUploadedImages([]);
        return;
      }

      const validImages = parsed
        .filter((item) => item && typeof item.url === 'string')
        .slice(0, MAX_UPLOAD_IMAGES)
        .map((item, index) => ({
          url: String(item.url),
          title: item.title || `Foto ${index + 1}`,
          license: item.license || 'Foto enviada por você',
          source: 'Upload do usuário',
        }));

      setUploadedImages(validImages);
    } catch (error) {
      console.error('[VehicleModelImageCarousel] erro ao carregar fotos salvas', error);
      setUploadedImages([]);
    }
  }, [vehicle.id]);

  const persistUploadedImages = React.useCallback(
    (imagesToSave: VehicleImage[]) => {
      setUploadedImages(imagesToSave);
      localStorage.setItem(getStorageKey(vehicle.id), JSON.stringify(imagesToSave));
    },
    [vehicle.id]
  );

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const handleFilesSelected = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;

    setLoadError(null);
    const imageFiles = files.filter((file) => file.type.startsWith('image/'));
    if (imageFiles.length === 0) {
      setLoadError('Selecione arquivos de imagem (PNG, JPG ou WebP).');
      return;
    }

    const oversized = imageFiles.find((file) => file.size > MAX_FILE_SIZE_BYTES);
    if (oversized) {
      setLoadError('Cada foto deve ter no máximo 1MB.');
      return;
    }

    try {
      const baseIndex = uploadedImages.length;
      const dataUrls = await Promise.all(imageFiles.map((file) => readFileAsDataUrl(file)));

      const newImages: VehicleImage[] = dataUrls.map((url, index) => ({
        url,
        title: `${vehicle.brand} ${vehicle.model} - Foto ${baseIndex + index + 1}`,
        license: 'Foto enviada por você',
        source: 'Upload do usuário',
      }));

      const merged = [...uploadedImages, ...newImages].slice(0, MAX_UPLOAD_IMAGES);
      persistUploadedImages(merged);
      setActiveIndex(0);
    } catch (error) {
      console.error('[VehicleModelImageCarousel] erro ao processar upload', error);
      setLoadError('Não foi possível processar as fotos selecionadas.');
    } finally {
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleClearUploadedImages = () => {
    setUploadedImages([]);
    localStorage.removeItem(getStorageKey(vehicle.id));
    setActiveIndex(0);
    setLoadError(null);
  };

  const allImages = React.useMemo(() => {
    const vehiclePrimaryImage: VehicleImage[] = vehicle.photoUrl
      ? [
          {
            url: vehicle.photoUrl,
            title: `${vehicle.brand} ${vehicle.model} - Foto principal`,
            license: 'Foto do cadastro do veículo',
            source: 'Cadastro do veículo',
          },
        ]
      : [];

    const sourceImages =
      uploadedImages.length > 0
        ? uploadedImages
        : [...vehiclePrimaryImage, ...(hasAnimatedShowcase ? [RAV4_WHITE_PHOTO] : []), ...FALLBACK_IMAGES];
    const validUrls = new Set(brokenUrls);
    return sourceImages.filter((img) => !validUrls.has(img.url));
  }, [uploadedImages, vehicle.photoUrl, vehicle.brand, vehicle.model, brokenUrls, hasAnimatedShowcase]);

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
              {showAnimated
                ? 'Role a página para ver faróis, pisca, portas e capô em ação'
                : `Imagens em transição para ${currentLabel}`}
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            {hasAnimatedShowcase && (
              <div className="flex rounded-lg border border-white/10 bg-white/5 p-0.5" role="group" aria-label="Modo de visualização">
                <button
                  type="button"
                  onClick={() => setViewMode('animated')}
                  aria-pressed={showAnimated}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors',
                    showAnimated ? 'bg-cyan-400/25 text-cyan-50' : 'text-slate-300 hover:text-white'
                  )}
                >
                  <Sparkles className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Animação</span>
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode('photos')}
                  aria-pressed={!showAnimated}
                  className={cn(
                    'inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors',
                    !showAnimated ? 'bg-cyan-400/25 text-cyan-50' : 'text-slate-300 hover:text-white'
                  )}
                >
                  <Images className="h-3.5 w-3.5" />
                  <span className="hidden sm:inline">Fotos</span>
                </button>
              </div>
            )}
            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              multiple
              className="sr-only"
              onChange={handleFilesSelected}
            />
            <Button
              type="button"
              size="sm"
              variant="secondary"
              onClick={handleUploadClick}
              className="bg-white/10 text-white hover:bg-white/20"
            >
              <Upload className="h-3.5 w-3.5" />
              <span className="ml-1.5 hidden sm:inline">Fazer Upload de Fotos</span>
            </Button>
            {uploadedImages.length > 0 && (
              <Button
                type="button"
                size="sm"
                variant="secondary"
                onClick={handleClearUploadedImages}
                className="bg-red-500/20 text-red-100 hover:bg-red-500/35"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span className="ml-1.5 hidden sm:inline">Limpar</span>
              </Button>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent>
        {showAnimated ? (
          <VehicleRav4Showcase label={`${currentLabel}${vehicle.year ? ` ${vehicle.year}` : ''}`} />
        ) : (
        <>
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
              style={image.objectPosition ? { objectPosition: image.objectPosition } : undefined}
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
              Fonte:{' '}
              {currentImage?.pageUrl ? (
                <a
                  href={currentImage.pageUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline decoration-white/30 underline-offset-2 hover:text-white"
                >
                  {currentImage.source}
                </a>
              ) : (
                currentImage?.source || 'Unsplash (fallback)'
              )}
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
        </>
        )}
        <p className="mt-3 text-xs text-slate-400">
          Você pode enviar até {MAX_UPLOAD_IMAGES} fotos (máx. 1MB por foto). As fotos ficam salvas neste navegador.
        </p>
      </CardContent>
    </Card>
  );
}
