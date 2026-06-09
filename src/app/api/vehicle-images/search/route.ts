import { NextRequest, NextResponse } from 'next/server';

const WIKIMEDIA_API_URL = 'https://commons.wikimedia.org/w/api.php';
const MAX_IMAGES = 8;

type WikimediaPage = {
  title?: string;
  imageinfo?: Array<{
    thumburl?: string;
    url?: string;
    descriptionurl?: string;
    extmetadata?: {
      Artist?: { value?: string };
      LicenseShortName?: { value?: string };
      UsageTerms?: { value?: string };
    };
  }>;
};

type WikimediaResponse = {
  query?: {
    pages?: WikimediaPage[];
  };
};

type VehicleImage = {
  url: string;
  title: string;
  pageUrl?: string;
  author?: string;
  license?: string;
  usageTerms?: string;
};

const stripHtml = (value?: string): string | undefined => {
  if (!value) return undefined;
  return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
};

function buildSearchTerms(brand: string, model: string): string[] {
  const normalizedBrand = brand.trim();
  const normalizedModel = model.trim();
  const fullName = `${normalizedBrand} ${normalizedModel}`.trim();

  return [
    `${fullName} car`,
    `${fullName} automobile`,
    `${normalizedBrand} ${normalizedModel}`,
    `${normalizedBrand} car`,
  ].filter(Boolean);
}

async function fetchFromWikimedia(searchTerm: string): Promise<VehicleImage[]> {
  const params = new URLSearchParams({
    action: 'query',
    generator: 'search',
    gsrsearch: searchTerm,
    gsrnamespace: '6',
    gsrlimit: String(MAX_IMAGES),
    gsrwhat: 'text',
    prop: 'imageinfo',
    iiprop: 'url|extmetadata',
    iiurlwidth: '1280',
    format: 'json',
    formatversion: '2',
  });

  const response = await fetch(`${WIKIMEDIA_API_URL}?${params.toString()}`, {
    method: 'GET',
    headers: {
      'User-Agent': 'FinancasZen/1.0 Vehicle Images',
    },
    cache: 'no-store',
  });

  if (!response.ok) {
    return [];
  }

  const data = (await response.json()) as WikimediaResponse;
  const pages = data.query?.pages ?? [];

  return pages
    .map((page) => {
      const info = page.imageinfo?.[0];
      if (!info?.thumburl && !info?.url) return null;

      const metadata = info.extmetadata;
      return {
        url: info.thumburl || info.url || '',
        title: (page.title || 'Imagem do veículo').replace(/^File:/i, ''),
        pageUrl: info.descriptionurl,
        author: stripHtml(metadata?.Artist?.value),
        license: stripHtml(metadata?.LicenseShortName?.value),
        usageTerms: stripHtml(metadata?.UsageTerms?.value),
      } satisfies VehicleImage;
    })
    .filter((image): image is NonNullable<typeof image> => image !== null && Boolean(image.url));
}

export async function GET(request: NextRequest) {
  const brand = request.nextUrl.searchParams.get('brand')?.trim() || '';
  const model = request.nextUrl.searchParams.get('model')?.trim() || '';

  if (!brand || !model) {
    return NextResponse.json(
      { error: 'Parâmetros "brand" e "model" são obrigatórios.' },
      { status: 400 }
    );
  }

  try {
    const searchTerms = buildSearchTerms(brand, model);
    const uniqueByUrl = new Map<string, VehicleImage>();

    for (const term of searchTerms) {
      const images = await fetchFromWikimedia(term);
      for (const image of images) {
        if (!uniqueByUrl.has(image.url)) {
          uniqueByUrl.set(image.url, image);
        }
      }
      if (uniqueByUrl.size >= MAX_IMAGES) break;
    }

    return NextResponse.json({
      source: 'Wikimedia Commons',
      query: `${brand} ${model}`.trim(),
      images: Array.from(uniqueByUrl.values()).slice(0, MAX_IMAGES),
    });
  } catch (error) {
    console.error('[vehicle-images/search] erro ao buscar imagens:', error);
    return NextResponse.json(
      { error: 'Não foi possível buscar imagens na internet.' },
      { status: 500 }
    );
  }
}
// @ts-nocheck
