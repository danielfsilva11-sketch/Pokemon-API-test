const API_BASE_URL = 'https://pokeapi.co/api/v2';
const API_ORIGIN = new URL(API_BASE_URL).origin;

/**
 * Error raised for unsuccessful PokéAPI responses.
 */
export class PokeApiError extends Error {
  constructor(message, { status, url, cause } = {}) {
    super(message, { cause });
    this.name = 'PokeApiError';
    this.status = status;
    this.url = url;
  }
}

/**
 * Resolve relative API paths and validate absolute pagination URLs.
 * This allows the API-provided next/previous links without fetching arbitrary hosts.
 */
function resolveApiUrl(pathOrUrl) {
  const rawPath = String(pathOrUrl);
  const url = /^https?:\/\//i.test(rawPath)
    ? new URL(rawPath)
    : new URL(rawPath.replace(/^\/+/, ''), `${API_BASE_URL}/`);
  if (url.origin !== API_ORIGIN || !url.pathname.startsWith('/api/v2/')) {
    throw new PokeApiError('Refusing to request a URL outside the PokéAPI v2 API.', {
      url: url.href,
    });
  }
  return url;
}

/**
 * Fetch JSON from PokéAPI with consistent network and HTTP error handling.
 * @param {string | URL} pathOrUrl API-relative path or a PokéAPI pagination URL.
 * @param {{ signal?: AbortSignal }} [options]
 */
async function requestJson(pathOrUrl, { signal } = {}) {
  const url = resolveApiUrl(pathOrUrl);
  let response;

  try {
    response = await fetch(url, {
      signal,
      headers: { Accept: 'application/json' },
    });
  } catch (error) {
    if (error?.name === 'AbortError') throw error;
    throw new PokeApiError('Could not connect to PokéAPI. Check your connection and try again.', {
      url: url.href,
      cause: error,
    });
  }

  if (!response.ok) {
    const detail = response.status === 404
      ? 'The requested Pokémon or resource could not be found.'
      : `PokéAPI returned an error (${response.status} ${response.statusText}).`;
    throw new PokeApiError(detail, { status: response.status, url: url.href });
  }

  try {
    return await response.json();
  } catch (error) {
    throw new PokeApiError('PokéAPI returned an invalid JSON response.', {
      status: response.status,
      url: url.href,
      cause: error,
    });
  }
}

/**
 * Fetch one page of Pokémon names and resource URLs.
 * @param {{ limit?: number, offset?: number, signal?: AbortSignal }} [options]
 */
export function getPokemonPage({ limit = 24, offset = 0, signal } = {}) {
  const safeLimit = Math.max(1, Math.min(100, Math.trunc(Number(limit) || 24)));
  const safeOffset = Math.max(0, Math.trunc(Number(offset) || 0));
  const query = new URLSearchParams({ limit: String(safeLimit), offset: String(safeOffset) });
  return requestJson(`/pokemon?${query}`, { signal });
}

/**
 * Fetch a page directly from PokéAPI's `next` or `previous` URL.
 * Pass null to represent a disabled pagination direction.
 * @param {string | null} url
 * @param {{ signal?: AbortSignal }} [options]
 */
export function getPokemonPageFromUrl(url, { signal } = {}) {
  if (!url) return Promise.resolve(null);
  return requestJson(url, { signal });
}

/**
 * Fetch the full Pokémon resource by numeric ID or name.
 * @param {string | number} nameOrId
 * @param {{ signal?: AbortSignal }} [options]
 */
export function getPokemon(nameOrId, { signal } = {}) {
  const identifier = String(nameOrId).trim().toLowerCase();
  if (!identifier || !/^[a-z0-9-]+$/.test(identifier)) {
    throw new PokeApiError('Enter a valid Pokémon name or ID.');
  }
  return requestJson(`/pokemon/${encodeURIComponent(identifier)}`, { signal });
}

/**
 * Fetch species metadata, including habitat and flavor text, for a Pokémon.
 * Accepts a species name or ID from `pokemon.species`.
 * @param {string | number} nameOrId
 * @param {{ signal?: AbortSignal }} [options]
 */
export function getPokemonSpecies(nameOrId, { signal } = {}) {
  const identifier = String(nameOrId).trim().toLowerCase();
  if (!identifier || !/^[a-z0-9-]+$/.test(identifier)) {
    throw new PokeApiError('Enter a valid Pokémon species name or ID.');
  }
  return requestJson(`/pokemon-species/${encodeURIComponent(identifier)}`, { signal });
}

/**
 * Fetch Pokémon detail and species metadata together for a complete detail view.
 * @param {string | number} nameOrId
 * @param {{ signal?: AbortSignal }} [options]
 */
export async function getPokemonDetails(nameOrId, { signal } = {}) {
  const pokemon = await getPokemon(nameOrId, { signal });
  let species = null;
  try {
    species = await getPokemonSpecies(pokemon.species.name, { signal });
  } catch (error) {
    if (error?.name === 'AbortError' || signal?.aborted) throw error;
    // The core Pokémon payload is still useful if optional species metadata is unavailable.
  }
  return { pokemon, species };
}
