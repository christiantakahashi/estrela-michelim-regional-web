// src/api/client.ts
import mockData from './mock.json';
import type {
  ApiValidationError,
  FilterOption,
  SearchFilters,
  SearchOptionsResponse,
  SearchResponse,
} from './types';

export type * from './types';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true';

// ============================================================================
// 1. Adaptação de Opções e Simulação (Mock)
// ============================================================================

type RawSearchOptions = {
  cities: FilterOption[];
  occasions?: FilterOption[];
  vibes?: FilterOption[];
  cuisines?: FilterOption[];
  amenities?: FilterOption[];
  tags?: {
    occasion?: FilterOption[];
    vibe?: FilterOption[];
    cuisine?: FilterOption[];
    amenity?: FilterOption[];
  };
};

/**
 * Garante que tanto o formato do mock.json (tags.occasion, etc.)
 * quanto listas no plural funcionem no SearchFilters.
 */
function normalizeSearchOptions(raw: RawSearchOptions): SearchOptionsResponse {
  return {
    cities: raw.cities ?? [],
    occasions: raw.occasions ?? raw.tags?.occasion ?? [],
    vibes: raw.vibes ?? raw.tags?.vibe ?? [],
    cuisines: raw.cuisines ?? raw.tags?.cuisine ?? [],
    amenities: raw.amenities ?? raw.tags?.amenity ?? [],
  };
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function mockSearchRestaurants(
  filters: SearchFilters
): Promise<SearchResponse> {
  await delay(200);

  const baseSearch = mockData.search as SearchResponse;
  let results = [...baseSearch.results];

  // Filtra por cidade cruzando o city_id com mockData.search_options.cities
  if (filters.city_id) {
    const selectedCity = mockData.search_options.cities.find(
      (city) => city.id === filters.city_id
    );
    results = selectedCity
      ? results.filter((item) => item.city === selectedCity.name)
      : [];
  }

  if (filters.price_range) {
    results = results.filter(
      (item) => item.price_range === filters.price_range
    );
  }

  if (filters.min_rating) {
    results = results.filter(
      (item) => item.average_rating >= filters.min_rating!
    );
  }

  // Simula o Fluxo 5c (nenhum resultado + sugestão) ao combinar comodidades com ocasião ou vibe
  if (
    filters.amenities &&
    filters.amenities.length > 0 &&
    ((filters.occasions && filters.occasions.length > 0) ||
      (filters.vibes && filters.vibes.length > 0))
  ) {
    return {
      ordering: 'compatibility',
      results: [],
      suggestion: {
        remove: 'amenities',
        would_return: baseSearch.results.length,
      },
    };
  }

  const hasContext = Boolean(
    (filters.occasions && filters.occasions.length > 0) ||
      (filters.vibes && filters.vibes.length > 0) ||
      (filters.cuisines && filters.cuisines.length > 0) ||
      filters.price_range
  );

  // Fluxo 1a: sem critérios de contexto, ordena por nota e omite compatibilidade
  if (!hasContext) {
    return {
      ordering: 'rating',
      results: results
        .sort((a, b) => b.average_rating - a.average_rating)
        .map((item) => ({ ...item, compatibility: null })),
      suggestion: null,
    };
  }

  return {
    ordering: baseSearch.ordering,
    results,
    suggestion: baseSearch.suggestion,
  };
}

// ============================================================================
// 2. Tratamento de Erros da API
// ============================================================================

export class ApiError extends Error {
  status: number;
  fields?: string[];

  constructor(message: string, status: number, fields?: string[]) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.fields = fields;
  }
}

async function handleResponse<T>(response: Response): Promise<T> {
  if (response.ok) {
    return response.json() as Promise<T>;
  }

  if (response.status === 422) {
    const errorData = (await response.json()) as ApiValidationError;
    throw new ApiError(
      errorData.error || 'Parâmetros de busca inválidos.',
      422,
      errorData.fields
    );
  }

  throw new ApiError(
    `Erro na comunicação com o servidor (HTTP ${response.status}).`,
    response.status
  );
}

// ============================================================================
// 3. Montagem da Query String (RN-C01 e formato Rails)
// ============================================================================

function buildSearchQueryString(filters: SearchFilters): string {
  const params = new URLSearchParams();

  if (filters.city_id !== undefined && filters.city_id !== null) {
    params.append('city_id', String(filters.city_id));
  }

  if (filters.price_range !== undefined && filters.price_range !== null) {
    params.append('price_range', String(filters.price_range));
  }

  if (filters.min_rating !== undefined && filters.min_rating !== null) {
    params.append('min_rating', String(filters.min_rating));
  }

  const arrayFields: Array<
    keyof Pick<SearchFilters, 'occasions' | 'vibes' | 'cuisines' | 'amenities'>
  > = ['occasions', 'vibes', 'cuisines', 'amenities'];

  for (const field of arrayFields) {
    const values = filters[field];
    if (values && values.length > 0) {
      for (const id of values) {
        params.append(`${field}[]`, String(id));
      }
    }
  }

  return params.toString();
}

// ============================================================================
// 4. Funções de Chamada aos Endpoints (UC-C04)
// ============================================================================

export async function getSearchOptions(): Promise<SearchOptionsResponse> {
  if (USE_MOCK) {
    await delay(150);
    return normalizeSearchOptions(mockData.search_options);
  }

  const response = await fetch(`${API_BASE_URL}/api/v1/search_options`, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  const data = await handleResponse<RawSearchOptions>(response);
  return normalizeSearchOptions(data);
}

export async function searchRestaurants(
  filters: SearchFilters = {}
): Promise<SearchResponse> {
  if (USE_MOCK) {
    return mockSearchRestaurants(filters);
  }

  const queryString = buildSearchQueryString(filters);
  const url = queryString
    ? `${API_BASE_URL}/api/v1/restaurants/search?${queryString}`
    : `${API_BASE_URL}/api/v1/restaurants/search`;

  const response = await fetch(url, {
    method: 'GET',
    headers: {
      Accept: 'application/json',
    },
  });

  return handleResponse<SearchResponse>(response);
}