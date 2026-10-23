// Serviço de mapas/rotas baseado em OpenStreetMap (gratuito e sem chave de API)
// - Geocodificação: Nominatim (https://nominatim.openstreetmap.org)
// - Rotas de carro: OSRM (https://project-osrm.org)
//
// As URLs base podem ser trocadas por uma instância própria via variáveis de ambiente.

export interface LatLng {
  lat: number;
  lng: number;
}

export interface GeocodeResult {
  name: string;
  address: string;
  lat: number;
  lng: number;
}

export interface RouteLeg {
  distanceMeters: number;
  durationSeconds: number;
}

export interface DrivingRoute {
  /** Geometria completa da rota, já em { lat, lng } */
  points: LatLng[];
  distanceMeters: number;
  durationSeconds: number;
  legs: RouteLeg[];
}

const NOMINATIM_BASE =
  process.env.NEXT_PUBLIC_NOMINATIM_BASE_URL || 'https://nominatim.openstreetmap.org';

const OSRM_BASE =
  process.env.NEXT_PUBLIC_OSRM_BASE_URL || 'https://router.project-osrm.org';

const geocodeCache = new Map<string, GeocodeResult[]>();
let lastNominatimCall = 0;

/**
 * Respeita a política de uso do Nominatim (máx. ~1 req/seg).
 */
async function throttleNominatim(): Promise<void> {
  const now = Date.now();
  // Reserve the slot synchronously so concurrent requests cannot run together.
  const wait = Math.max(0, lastNominatimCall - now);
  lastNominatimCall = now + wait + 1000;
  if (wait > 0) await new Promise(resolve => setTimeout(resolve, wait));
}

/**
 * Geocodifica um texto livre (endereço, cidade, ponto de interesse) usando Nominatim.
 */
export async function geocodeAddress(query: string, limit = 5): Promise<GeocodeResult[]> {
  const normalized = query.trim();
  if (!normalized) return [];

  const cacheKey = `${normalized}::${limit}`;
  const cached = geocodeCache.get(cacheKey);
  if (cached) return cached;

  await throttleNominatim();

  const params = new URLSearchParams({
    q: normalized,
    format: 'jsonv2',
    limit: String(limit),
    addressdetails: '1',
    'accept-language': 'pt-BR',
  });

  const response = await fetch(`${NOMINATIM_BASE}/search?${params.toString()}`, {
    headers: {
      Accept: 'application/json',
      'Accept-Language': 'pt-BR',
    },
  });

  if (!response.ok) {
    throw new Error(`Falha na busca de endereço (${response.status})`);
  }

  const data = (await response.json()) as Array<{
    lat: string;
    lon: string;
    name?: string;
    display_name?: string;
  }>;

  const results: GeocodeResult[] = data.map((item) => ({
    name: item.name || (item.display_name ? item.display_name.split(',')[0].trim() : normalized),
    address: item.display_name || normalized,
    lat: parseFloat(item.lat),
    lng: parseFloat(item.lon),
  }));

  geocodeCache.set(cacheKey, results);
  return results;
}

/**
 * Geocodifica e retorna apenas o primeiro resultado (ou null).
 */
export async function geocodeFirst(query: string): Promise<GeocodeResult | null> {
  const results = await geocodeAddress(query, 1);
  return results[0] || null;
}

/**
 * Calcula uma rota de carro entre os pontos informados usando OSRM.
 * Requer ao menos 2 pontos.
 */
export async function computeDrivingRoute(waypoints: LatLng[]): Promise<DrivingRoute> {
  if (!waypoints || waypoints.length < 2) {
    throw new Error('É necessário pelo menos dois pontos para calcular a rota');
  }

  const coords = waypoints.map((p) => `${p.lng},${p.lat}`).join(';');
  const params = new URLSearchParams({
    overview: 'full',
    geometries: 'geojson',
    steps: 'false',
    alternatives: 'false',
  });

  const response = await fetch(`${OSRM_BASE}/route/v1/driving/${coords}?${params.toString()}`, {
    headers: { Accept: 'application/json' },
  });

  if (!response.ok) {
    throw new Error(`Falha ao calcular rota (${response.status})`);
  }

  const data = (await response.json()) as {
    code: string;
    message?: string;
    routes?: Array<{
      distance: number;
      duration: number;
      geometry: { coordinates: [number, number][] };
      legs?: Array<{ distance: number; duration: number }>;
    }>;
  };

  if (data.code !== 'Ok' || !data.routes || data.routes.length === 0) {
    throw new Error(mapOsrmError(data.code, data.message));
  }

  const route = data.routes[0];
  const points: LatLng[] = (route.geometry?.coordinates || []).map(([lng, lat]) => ({ lat, lng }));

  return {
    points,
    distanceMeters: route.distance,
    durationSeconds: route.duration,
    legs: (route.legs || []).map((leg) => ({
      distanceMeters: leg.distance,
      durationSeconds: leg.duration,
    })),
  };
}

function mapOsrmError(code: string, message?: string): string {
  switch (code) {
    case 'NoRoute':
      return 'Nenhuma rota encontrada entre os pontos informados';
    case 'NoSegment':
      return 'Não foi possível localizar um dos pontos na malha viária';
    case 'TooBig':
      return 'Rota muito longa para calcular de uma vez';
    case 'InvalidQuery':
    case 'InvalidValue':
      return 'Dados de rota inválidos';
    default:
      return message || 'Não foi possível calcular a rota';
  }
}
