import { useEffect, useState } from 'react';
import { getPokemon, getPokemonPage, getPokemonPageFromUrl } from '../services/pokeApi.js';

const PAGE_SIZE = 24;
const DETAIL_CONCURRENCY = 4;

function getPokemonId(url, fallbackIndex) {
  const match = url.match(/\/pokemon\/(\d+)\/?$/);
  return match ? Number(match[1]) : fallbackIndex + 1;
}

function createListFallback(entry, index) {
  const id = getPokemonId(entry.url, index);
  return {
    id,
    name: entry.name,
    types: [],
    sprites: {
      front_default: `https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/${id}.png`,
    },
  };
}

async function loadPokemonDetails(entries, signal) {
  const results = new Array(entries.length);
  let nextIndex = 0;
  let failedDetails = 0;

  async function worker() {
    while (nextIndex < entries.length) {
      if (signal.aborted) throw new DOMException('The operation was aborted.', 'AbortError');
      const index = nextIndex;
      nextIndex += 1;
      const entry = entries[index];

      try {
        results[index] = await getPokemon(entry.name, { signal });
      } catch (error) {
        if (error.name === 'AbortError' || signal.aborted) throw error;
        failedDetails += 1;
        results[index] = createListFallback(entry, index);
      }
    }
  }

  await Promise.all(Array.from(
    { length: Math.min(DETAIL_CONCURRENCY, entries.length) },
    () => worker(),
  ));

  return { pokemon: results, failedDetails };
}

export function usePokemonPage(pageUrl = null) {
  const [state, setState] = useState({ results: [], count: 0, next: null, previous: null, loading: true, error: '', failedDetails: 0 });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState((current) => ({ ...current, loading: true, error: '' }));

    async function loadPage() {
      try {
        const page = pageUrl
          ? await getPokemonPageFromUrl(pageUrl, { signal: controller.signal })
          : await getPokemonPage({ limit: PAGE_SIZE, offset: 0, signal: controller.signal });
        const { pokemon, failedDetails } = await loadPokemonDetails(page.results, controller.signal);
        if (active) setState({ results: pokemon, count: page.count, next: page.next, previous: page.previous, loading: false, error: '', failedDetails });
      } catch (error) {
        if (active && error.name !== 'AbortError') {
          setState((current) => ({ ...current, loading: false, error: error.message || 'Unable to load Pokémon. Please try again.' }));
        }
      }
    }

    loadPage();
    return () => {
      active = false;
      controller.abort();
    };
  }, [pageUrl, attempt]);

  return { ...state, retry: () => setAttempt((value) => value + 1) };
}
