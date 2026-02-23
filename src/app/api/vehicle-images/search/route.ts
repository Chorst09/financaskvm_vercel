import { NextRequest, NextResponse } from 'next/server';

const WIKIMEDIA_API_URL = 'https://commons.wikimedia.org/w/api.php';
const MAX_IMAGES = 8;
const SHUTTERSTOCK_BASE_URL = 'https://www.shutterstock.com';
const SHUTTERSTOCK_RAV4_SX_HYBRID_URL =
  'https://www.shutterstock.com/pt/search/toyota-rav4-hybrid?page=2&pl=PPC_GOO_BR_PM-&cr=c&kw=&ds_eid=2335660523&utm_source=GOOGLE&utm_campaign=CO%3DBR_LG%3DPT_BU%3DIMG_AD%3DPM_TS%3Dlggeneric_RG%3DAMER_AB%3DACQ_CH%3DSEM_OG%3DCONV_PB%3DGoogle_FF%3DPmax&ds_cid=22551837968&ds_ag=&ds_agid=&utm_medium=cpc&gclsrc=aw.ds&gad_source=1&gad_campaignid=22668982696&gbraid=0AAAAAD9FeHCD8V61BudGt7r2926YIsJTO&gclid=CjwKCAiAkvDMBhBMEiwAnUA9Bd_9m_5OSHEZEpO-iwEFVXD9Cdvk7O2wM5bofarTU1uMlXVt_uPWDxoCepoQAvD_BwE';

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
  source?: 'Shutterstock' | 'Wikimedia Commons';
};

const stripHtml = (value?: string): string | undefined => {
  if (!value) return undefined;
  return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim();
};

const toShutterstockDisplayUrl = (thumbnailUrl: string): string =>
  thumbnailUrl.replace('-260nw-', '-600w-');

const SHUTTERSTOCK_GENERIC_IMAGES: VehicleImage[] = [
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/new-york-june-16-red-toyota-260nw-1884497839.jpg'
    ),
    title: 'Veículo no Shutterstock',
    pageUrl:
      'https://www.shutterstock.com/image-photo/new-york-june-16-red-toyota-1884497839',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/february-7th-2024-lincoln-nebraska-white-260nw-2426170963.jpg'
    ),
    title: 'Modelo automotivo',
    pageUrl:
      'https://www.shutterstock.com/image-photo/february-7th-2024-lincoln-nebraska-white-2426170963',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/kyiv-ukraine-january-2-2023-toyota-260nw-2274887977.jpg'
    ),
    title: 'Carro em destaque',
    pageUrl:
      'https://www.shutterstock.com/image-photo/kyiv-ukraine-january-2-2023-toyota-2274887977',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
];

const SHUTTERSTOCK_TOYOTA_RAV4_HYBRID_IMAGES: VehicleImage[] = [
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/moscow-russia-october-20-2022-toyota-260nw-2229050685.jpg'
    ),
    title: 'Toyota RAV4 Hybrid',
    pageUrl:
      'https://www.shutterstock.com/image-photo/moscow-russia-october-20-2022-toyota-2229050685',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/chiang-mai-thailand-feb-20-2017-260nw-1868187916.jpg'
    ),
    title: 'Toyota RAV4 SX Hybrid',
    pageUrl:
      'https://www.shutterstock.com/image-photo/chiang-mai-thailand-feb-20-2017-1868187916',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/zagreb-croatia-april-06-2019-new-260nw-1361745746.jpg'
    ),
    title: 'Toyota RAV4',
    pageUrl:
      'https://www.shutterstock.com/image-photo/zagreb-croatia-april-06-2019-new-1361745746',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/krasnoyarsk-russia-august-18-2018-toyota-260nw-1181634712.jpg'
    ),
    title: 'Toyota RAV4 SUV',
    pageUrl:
      'https://www.shutterstock.com/image-photo/krasnoyarsk-russia-august-18-2018-toyota-1181634712',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/geneva-switzerland-march-5-2019-toyota-260nw-1330939892.jpg'
    ),
    title: 'Toyota RAV4 Híbrido',
    pageUrl:
      'https://www.shutterstock.com/image-photo/geneva-switzerland-march-5-2019-toyota-1330939892',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/moscow-russia-october-20-2022-new-260nw-2214907539.jpg'
    ),
    title: 'Toyota RAV4 2022',
    pageUrl:
      'https://www.shutterstock.com/image-photo/moscow-russia-october-20-2022-new-2214907539',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/almaty-kazakhstan-june-25-2019-toyota-260nw-1450411319.jpg'
    ),
    title: 'Toyota RAV4 Crossover',
    pageUrl:
      'https://www.shutterstock.com/image-photo/almaty-kazakhstan-june-25-2019-toyota-1450411319',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
  {
    url: toShutterstockDisplayUrl(
      'https://image.shutterstock.com/image-photo/kyiv-ukraine-january-2-2023-toyota-260nw-2274887977.jpg'
    ),
    title: 'Toyota RAV4 em rodagem',
    pageUrl:
      'https://www.shutterstock.com/image-photo/kyiv-ukraine-january-2-2023-toyota-2274887977',
    license: 'Shutterstock (prévia)',
    source: 'Shutterstock',
  },
];

const normalizeForMatch = (value: string): string =>
  value
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();

const isToyotaRav4Hybrid = (brand: string, model: string): boolean => {
  const normalizedBrand = normalizeForMatch(brand);
  const normalizedModel = normalizeForMatch(model);
  return normalizedBrand.includes('toyota') && normalizedModel.includes('rav4') && normalizedModel.includes('hybrid');
};

const buildShutterstockSearchUrl = (brand: string, model: string): string => {
  if (isToyotaRav4Hybrid(brand, model)) return SHUTTERSTOCK_RAV4_SX_HYBRID_URL;
  const query = encodeURIComponent(`${brand} ${model}`.trim());
  return `${SHUTTERSTOCK_BASE_URL}/pt/search/${query}`;
};

const resolveShutterstockImages = (brand: string, model: string): VehicleImage[] => {
  if (isToyotaRav4Hybrid(brand, model)) {
    return SHUTTERSTOCK_TOYOTA_RAV4_HYBRID_IMAGES.slice(0, MAX_IMAGES);
  }

  const modelLabel = `${brand} ${model}`.trim();
  return SHUTTERSTOCK_GENERIC_IMAGES.map((image) => ({
    ...image,
    title: `${modelLabel} - ${image.title}`,
  }));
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
        source: 'Wikimedia Commons',
      } satisfies VehicleImage;
    })
    .filter((image): image is VehicleImage => Boolean(image?.url));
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
    const searchUrl = buildShutterstockSearchUrl(brand, model);
    const shutterstockImages = resolveShutterstockImages(brand, model);
    const uniqueByUrl = new Map<string, VehicleImage>(
      shutterstockImages.map((image) => [image.url, image])
    );

    if (uniqueByUrl.size < MAX_IMAGES) {
      const searchTerms = buildSearchTerms(brand, model);
      for (const term of searchTerms) {
        const images = await fetchFromWikimedia(term);
        for (const image of images) {
          if (!uniqueByUrl.has(image.url)) {
            uniqueByUrl.set(image.url, image);
          }
        }
        if (uniqueByUrl.size >= MAX_IMAGES) break;
      }
    }

    return NextResponse.json({
      source: 'Shutterstock',
      query: `${brand} ${model}`.trim(),
      searchUrl,
      note: 'Pré-visualizações do Shutterstock (e fallback técnico da Wikimedia quando necessário).',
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
