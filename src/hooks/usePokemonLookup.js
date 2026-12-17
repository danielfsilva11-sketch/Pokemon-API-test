import { useEffect, useState } from 'react';
import { getPokemon } from '../services/pokeApi.js';

export function usePokemonLookup(query, shouldLookup) {
  const [state, setState] = useState({ pokemon: null, loading: false, error: '' });

  useEffect(() => {
    const identifier = query.trim().toLowerCase().replace(/^#/, '');
    if (!shouldLookup || !/^[a-z0-9-]+$/.test(identifier)) {
      setState({ pokemon: null, loading: false, error: '' });
      return undefined;
    }

    const controller = new AbortController();
    let active = true;
    setState({ pokemon: null, loading: true, error: '' });

    const timeoutId = window.setTimeout(() => {
      getPokemon(identifier, { signal: controller.signal })
        .then((pokemon) => {
          if (active) setState({ pokemon, loading: false, error: '' });
        })
        .catch((error) => {
          if (!active || error.name === 'AbortError') return;
          setState({
            pokemon: null,
            loading: false,
            error: error.status === 404 ? '' : 'Pokémon lookup is temporarily unavailable.',
          });
        });
    }, 350);

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
      controller.abort();
    };
  }, [query, shouldLookup]);

  return state;
}
