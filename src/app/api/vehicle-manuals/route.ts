import { NextRequest, NextResponse } from 'next/server';

const OWNERS_MANUALS_BASE = 'http://ownersmanuals2.com';
const JINA_PREFIX = 'https://r.jina.ai/http://';

type LinkItem = {
  title: string;
  url: string;
  year?: number;
  score?: number;
};

type CategorizedLinks = {
  ownerManuals: LinkItem[];
  partsAndAccessories: LinkItem[];
  quickGuides: LinkItem[];
};

const BRAND_SLUG_ALIASES: Record<string, string> = {
  vw: 'volkswagen',
  volkswagen: 'volkswagen',
  chevrolet: 'chevrolet',
  chevy: 'chevrolet',
  toyota: 'toyota',
  honda: 'honda-autos',
  kia: 'kia',
  hyundai: 'hyundai',
  fiat: 'fiat',
  ford: 'ford',
  nissan: 'nissan',
  jeep: 'jeep',
  bmw: 'bmw-auto',
  mercedes: 'mercedes-benz',
  'mercedes-benz': 'mercedes-benz',
};

const OFFICIAL_OWNER_PORTAL: Record<string, string> = {
  toyota: 'https://www.toyota.com/owners/warranty-owners-manuals/',
  'honda-autos': 'https://owners.honda.com/vehicle-information/manuals',
  volkswagen: 'https://www.vwserviceandparts.com/digital-resources/online-owners-manual/',
  chevrolet: 'https://www.chevrolet.com/support/vehicle/manuals-guides',
  ford: 'https://www.ford.com/support/owner-manuals/',
  hyundai: 'https://owners.hyundaiusa.com/us/en/resources/manuals-warranties',
  kia: 'https://owners.kia.com/content/owners/en/manuals.html',
  nissan: 'https://www.nissanusa.com/owners/ownership/manuals-guides.html',
  fiat: 'https://www.fiatusa.com/owners.html',
  jeep: 'https://www.jeep.com/webselfservice/jeep/index.html',
};

const OWNER_MANUAL_REGEX =
  /(owner'?s manual|manual do propriet|manual del propietario|manuel du propriétaire|betriebsanleitung|instrukcja|manuale|руководство|manual de usuario)/i;
const PARTS_ACCESSORIES_REGEX =
  /(parts|accessories|acess[oó]rios|peças|pecas|repairs and modifications|service manual|catalog|catálogo|catalogo)/i;
const QUICK_GUIDE_REGEX =
  /(quick-?start|guide|guia r[aá]pido|driving tips|in an emergency|faq|maintenance guide)/i;

function normalizeText(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

function slugify(value: string): string {
  return normalizeText(value).replace(/\s+/g, '-');
}

function decodeHtmlEntities(value: string): string {
  return value
    .replace(/&amp;/g, '&')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, ' ');
}

function toJinaUrl(url: string): string {
  const withoutProtocol = url.replace(/^https?:\/\//, '');
  return `${JINA_PREFIX}${withoutProtocol}`;
}

async function fetchMarkdown(url: string): Promise<string> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const response = await fetch(toJinaUrl(url), {
      method: 'GET',
      cache: 'no-store',
      signal: controller.signal,
    });
    if (!response.ok) return '';
    return await response.text();
  } finally {
    clearTimeout(timeout);
  }
}

function extractMarkdownLinks(markdown: string): LinkItem[] {
  const regex = /\[([^\]]{2,220})\]\((https?:\/\/[^\s)]+)\)/g;
  const result: LinkItem[] = [];
  const seen = new Set<string>();
  let match: RegExpExecArray | null;

  while ((match = regex.exec(markdown)) !== null) {
    const title = decodeHtmlEntities(match[1]).trim();
    const url = match[2].trim().replace(/^http:\/\//, 'https://');

    if (!title || !url) continue;
    if (title.includes('Image')) continue;
    if (url.includes('/login') || url.includes('/register')) continue;
    if (url.includes('privacy-policy') || url.includes('/contact')) continue;
    if (seen.has(url)) continue;
    seen.add(url);

    const yearMatch = `${title} ${url}`.match(/\b(19|20)\d{2}\b/);
    result.push({
      title,
      url,
      year: yearMatch ? Number(yearMatch[0]) : undefined,
    });
  }

  return result;
}

function scoreSimilarity(target: string, candidate: string): number {
  const t = normalizeText(target);
  const c = normalizeText(candidate);
  if (!t || !c) return 0;
  if (t === c) return 200;

  let score = 0;
  if (c.includes(t) || t.includes(c)) score += 120;
  for (const token of t.split(' ')) {
    if (token.length > 1 && c.includes(token)) score += 25;
  }
  return score;
}

function pickBestMakeLink(brand: string, makeLinks: LinkItem[]): LinkItem | null {
  const brandKey = normalizeText(brand);
  const aliasSlug = BRAND_SLUG_ALIASES[brandKey];

  let best: LinkItem | null = null;
  let bestScore = -1;

  for (const link of makeLinks) {
    const slug = link.url.split('/make/')[1]?.split('/')[0] || '';
    const byLabel = scoreSimilarity(brand, link.title);
    const bySlug = scoreSimilarity(brand, slug.replace(/-/g, ' '));
    const aliasBoost = aliasSlug && slug === aliasSlug ? 1000 : 0;
    const score = byLabel + bySlug + aliasBoost;

    if (score > bestScore) {
      best = link;
      bestScore = score;
    }
  }

  return bestScore > 0 ? best : null;
}

function pickBestModelLink(model: string, modelLinks: LinkItem[]): LinkItem | null {
  let best: LinkItem | null = null;
  let bestScore = -1;

  for (const link of modelLinks) {
    const slug = link.url.split('/').filter(Boolean).pop() || '';
    const score = scoreSimilarity(model, link.title) + scoreSimilarity(model, slug.replace(/-/g, ' '));
    if (score > bestScore) {
      best = link;
      bestScore = score;
    }
  }

  return bestScore > 0 ? best : null;
}

function rankLinks(links: LinkItem[], targetYear?: number): LinkItem[] {
  return [...links]
    .map((link) => {
      let score = 0;
      if (targetYear && link.year) {
        score += Math.max(0, 35 - Math.abs(targetYear - link.year) * 5);
      }
      if (/portugu/i.test(link.title)) score += 8;
      if (/english/i.test(link.title)) score += 5;
      return { ...link, score };
    })
    .sort((a, b) => (b.score || 0) - (a.score || 0));
}

function dedupeAndLimit(links: LinkItem[], limit = 8): LinkItem[] {
  const seen = new Set<string>();
  const result: LinkItem[] = [];
  for (const link of links) {
    if (seen.has(link.url)) continue;
    seen.add(link.url);
    result.push(link);
    if (result.length >= limit) break;
  }
  return result;
}

function categorizeLinks(links: LinkItem[], targetYear?: number): CategorizedLinks {
  const ownerManuals: LinkItem[] = [];
  const partsAndAccessories: LinkItem[] = [];
  const quickGuides: LinkItem[] = [];

  for (const link of links) {
    const haystack = `${link.title} ${link.url}`;
    if (PARTS_ACCESSORIES_REGEX.test(haystack)) {
      partsAndAccessories.push(link);
      continue;
    }
    if (OWNER_MANUAL_REGEX.test(haystack)) {
      ownerManuals.push(link);
      continue;
    }
    if (QUICK_GUIDE_REGEX.test(haystack)) {
      quickGuides.push(link);
    }
  }

  return {
    ownerManuals: dedupeAndLimit(rankLinks(ownerManuals, targetYear)),
    partsAndAccessories: dedupeAndLimit(rankLinks(partsAndAccessories, targetYear)),
    quickGuides: dedupeAndLimit(rankLinks(quickGuides, targetYear)),
  };
}

function buildFallbackLinks(brand: string, model: string, makeSlug?: string): CategorizedLinks {
  const queryBase = `${brand} ${model}`.trim();
  const officialPortal = makeSlug ? OFFICIAL_OWNER_PORTAL[makeSlug] : undefined;

  return {
    ownerManuals: [
      ...(officialPortal
        ? [{ title: `Portal oficial de manuais - ${brand}`, url: officialPortal }]
        : []),
      {
        title: `Buscar manual do usuário (${queryBase})`,
        url: `https://duckduckgo.com/?q=${encodeURIComponent(`${queryBase} owner's manual pdf`)}`,
      },
    ],
    partsAndAccessories: [
      {
        title: `Buscar catálogo de peças e acessórios (${queryBase})`,
        url: `https://duckduckgo.com/?q=${encodeURIComponent(`${queryBase} parts accessories manual`)}`,
      },
    ],
    quickGuides: [
      {
        title: `Buscar guias rápidos (${queryBase})`,
        url: `https://duckduckgo.com/?q=${encodeURIComponent(`${queryBase} quick start guide`)}`,
      },
      {
        title: 'Guias gerais de uso e manutenção',
        url: `${OWNERS_MANUALS_BASE}/guides`,
      },
    ],
  };
}

async function findBestModelPage(brand: string, model: string): Promise<{ makeSlug?: string; modelPageUrl?: string; modelPageMarkdown?: string }> {
  const makeIndexMarkdown = await fetchMarkdown(`${OWNERS_MANUALS_BASE}/make`);
  const makeIndexLinks = extractMarkdownLinks(makeIndexMarkdown).filter((link) =>
    /ownersmanuals2\.com\/make\/[^/]+$/i.test(link.url)
  );
  const makeLink = pickBestMakeLink(brand, makeIndexLinks);
  if (!makeLink) return {};

  const makeSlug = makeLink.url.split('/make/')[1]?.split('/')[0];
  if (!makeSlug) return {};

  const makePageMarkdown = await fetchMarkdown(`${OWNERS_MANUALS_BASE}/make/${makeSlug}`);
  const modelLinks = extractMarkdownLinks(makePageMarkdown).filter((link) =>
    new RegExp(`ownersmanuals2\\.com/make/${makeSlug}/[^/]+$`, 'i').test(link.url)
  );
  const modelLink = pickBestModelLink(model, modelLinks);

  if (!modelLink) {
    const fallbackModelSlug = slugify(model);
    const modelPageUrl = `${OWNERS_MANUALS_BASE}/make/${makeSlug}/${fallbackModelSlug}`;
    const modelPageMarkdown = await fetchMarkdown(modelPageUrl);
    return { makeSlug, modelPageUrl, modelPageMarkdown };
  }

  const modelPageUrl = modelLink.url.replace(/^http:\/\//, 'https://');
  const modelPageMarkdown = await fetchMarkdown(modelPageUrl);
  return { makeSlug, modelPageUrl, modelPageMarkdown };
}

export async function GET(request: NextRequest) {
  const brand = request.nextUrl.searchParams.get('brand')?.trim() || '';
  const model = request.nextUrl.searchParams.get('model')?.trim() || '';
  const yearRaw = request.nextUrl.searchParams.get('year');
  const year = yearRaw ? Number(yearRaw) : undefined;

  if (!brand || !model) {
    return NextResponse.json(
      { error: 'Parâmetros "brand" e "model" são obrigatórios.' },
      { status: 400 }
    );
  }

  try {
    const { makeSlug, modelPageUrl, modelPageMarkdown } = await findBestModelPage(brand, model);
    const extractedLinks = extractMarkdownLinks(modelPageMarkdown || '');
    const categorized = categorizeLinks(extractedLinks, Number.isFinite(year) ? year : undefined);

    if (
      categorized.ownerManuals.length === 0 &&
      categorized.partsAndAccessories.length === 0 &&
      categorized.quickGuides.length === 0
    ) {
      const fallback = buildFallbackLinks(brand, model, makeSlug);
      return NextResponse.json({
        source: 'internet-search-fallback',
        query: `${brand} ${model}`.trim(),
        makeSlug,
        modelPageUrl,
        ...fallback,
        generatedAt: new Date().toISOString(),
      });
    }

    const withFallback = {
      ownerManuals: categorized.ownerManuals.length
        ? categorized.ownerManuals
        : buildFallbackLinks(brand, model, makeSlug).ownerManuals,
      partsAndAccessories: categorized.partsAndAccessories.length
        ? categorized.partsAndAccessories
        : buildFallbackLinks(brand, model, makeSlug).partsAndAccessories,
      quickGuides: categorized.quickGuides.length
        ? categorized.quickGuides
        : buildFallbackLinks(brand, model, makeSlug).quickGuides,
    };

    return NextResponse.json({
      source: 'ownersmanuals2.com',
      query: `${brand} ${model}`.trim(),
      makeSlug,
      modelPageUrl,
      ...withFallback,
      generatedAt: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[vehicle-manuals] erro ao buscar manuais:', error);
    const fallback = buildFallbackLinks(brand, model);
    return NextResponse.json({
      source: 'internet-search-fallback',
      query: `${brand} ${model}`.trim(),
      ...fallback,
      generatedAt: new Date().toISOString(),
    });
  }
}
