import { useEffect, useState } from 'react';
import { getPokemonDetails } from '../services/pokeApi.js';

export function usePokemonDetails(identifier) {
  const [state, setState] = useState({ pokemon: null, species: null, loading: true, error: '' });

  useEffect(() => {
    const controller = new AbortController();
    let active = true;
    setState({ pokemon: null, species: null, loading: true, error: '' });

    getPokemonDetails(identifier, { signal: controller.signal })
      .then(({ pokemon, species }) => {
        if (active) setState({ pokemon, species, loading: false, error: '' });
      })
      .catch((error) => {
        if (active && error.name !== 'AbortError') {
          setState({ pokemon: null, species: null, loading: false, error: error.message || 'Unable to load Pokémon details.' });
        }
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [identifier]);

  return state;
}
