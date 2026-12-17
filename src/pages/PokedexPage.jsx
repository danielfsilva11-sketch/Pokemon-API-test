import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import LoadingSkeleton from '../components/LoadingSkeleton.jsx';
import PokemonCard from '../components/PokemonCard.jsx';
import { usePokemonLookup } from '../hooks/usePokemonLookup.js';
import { usePokemonPage } from '../hooks/usePokemonPage.js';

function getPageNumber(url) {
  if (!url) return 1;
  const offset = Number(new URL(url).searchParams.get('offset')) || 0;
  const limit = Number(new URL(url).searchParams.get('limit')) || 24;
  return Math.floor(offset / limit) + 1;
}

export default function PokedexPage() {
  const [pageUrl, setPageUrl] = useState(null);
  const [search, setSearch] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const { results, count, next, previous, loading, error, failedDetails, retry } = usePokemonPage(pageUrl);
  const searchMatches = useMemo(() => {
    const query = search.trim().toLowerCase().replace(/^#/, '');
    if (!query) return results;
    return results.filter((pokemon) => pokemon.name.includes(query) || String(pokemon.id) === query || String(pokemon.id).padStart(4, '0') === query);
  }, [results, search]);
  const filteredPokemon = useMemo(() => selectedType === 'all'
    ? searchMatches
    : searchMatches.filter((pokemon) => pokemon.types.some(({ type }) => type.name === selectedType)), [searchMatches, selectedType]);
  const shouldLookup = Boolean(search.trim()) && !loading && !error && searchMatches.length === 0;
  const lookup = usePokemonLookup(search, shouldLookup);
  const availableTypes = useMemo(() => [...new Set(results.flatMap((pokemon) => pokemon.types.map(({ type }) => type.name)))].sort(), [results]);
  const currentPage = pageUrl ? getPageNumber(pageUrl) : 1;
  const totalPages = Math.ceil(count / 24);
  const exactMatch = lookup.pokemon && (selectedType === 'all' || lookup.pokemon.types.some(({ type }) => type.name === selectedType)) ? lookup.pokemon : null;

  function changePage(url) {
    setPageUrl(url);
    setSelectedType('all');
  }

  return (
    <main className="page-shell">
      <section className="dashboard-hero">
        <div className="hero-copy">
          <span className="eyebrow"><span className="eyebrow-dot" /> THE NATIONAL DEX</span>
          <h1>Discover your<br /><span>next favorite.</span></h1>
          <p>Every Pokémon has a story. Explore the roster, find a familiar face, or meet someone new.</p>
          <div className="hero-stat"><strong>{count ? count.toLocaleString() : '…'}</strong><span>Pokémon to discover</span><span className="hero-stat-divider" /><span>One world, endless wonder</span></div>
        </div>
        <div className="hero-orbit" aria-hidden="true"><div className="orbit orbit-one" /><div className="orbit orbit-two" /><div className="hero-pokeball"><span /></div><div className="orbit-spark spark-one">✦</div><div className="orbit-spark spark-two">✧</div></div>
      </section>

      <section className="dex-section" aria-labelledby="dex-heading">
        <div className="section-heading">
          <div><p className="eyebrow">YOUR FIELD GUIDE</p><h2 id="dex-heading">Pokémon <span>catalog</span></h2></div>
          <p className="result-caption">{loading ? 'Gathering the field guide…' : `${filteredPokemon.length} shown on this page`}</p>
        </div>

        <label className="search-box">
          <span className="search-icon" aria-hidden="true">⌕</span>
          <input type="search" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search by name or Pokédex number…" aria-label="Search Pokémon by name or ID" />
          {search && <button className="clear-search" type="button" onClick={() => setSearch('')} aria-label="Clear search">×</button>}
          <span className="search-hint">↵</span>
        </label>
        <p className="search-note">Searches this page first, then looks up an exact name or ID across the Pokédex.</p>

        <div className="type-filter" role="group" aria-label="Filter Pokémon by type">
          <span className="filter-label">TYPE</span>
          <button type="button" className={`filter-chip ${selectedType === 'all' ? 'selected' : ''}`} aria-pressed={selectedType === 'all'} onClick={() => setSelectedType('all')}>All types</button>
          {availableTypes.map((type) => <button key={type} type="button" className={`filter-chip ${selectedType === type ? 'selected' : ''}`} aria-pressed={selectedType === type} onClick={() => setSelectedType((current) => current === type ? 'all' : type)}>{type}</button>)}
        </div>

        {error && <div className="error-panel" role="alert"><div><strong>We lost the trail.</strong><p>{error}</p></div><button className="button button-primary" type="button" onClick={retry}>Try again</button></div>}
        {!loading && !error && failedDetails > 0 && <p className="partial-data-note" role="status">A few Pokémon details couldn’t load. Their basic cards are still shown; try refreshing to load the missing details.</p>}
        {loading && <LoadingSkeleton />}
        {!loading && !error && filteredPokemon.length > 0 && <div className="pokemon-grid">{filteredPokemon.map((pokemon) => <PokemonCard key={pokemon.id} pokemon={pokemon} />)}</div>}
        {!loading && !error && filteredPokemon.length === 0 && lookup.loading && <div className="lookup-status" role="status"><span className="lookup-spinner" /> Looking across the Pokédex for “{search}”…</div>}
        {!loading && !error && filteredPokemon.length === 0 && !lookup.loading && exactMatch && <div className="exact-match"><p className="eyebrow">EXACT POKÉDEX MATCH</p><div className="pokemon-grid"><PokemonCard pokemon={exactMatch} /></div></div>}
        {!loading && !error && filteredPokemon.length === 0 && !lookup.loading && (lookup.error || !exactMatch) && <div className="empty-state"><span className="empty-icon">⌕</span><h3>{search ? 'No matching Pokémon found' : selectedType !== 'all' ? `No ${selectedType}-type Pokémon on this page` : 'No Pokémon found'}</h3><p>{lookup.error || (search ? 'Check the spelling or try a Pokédex number.' : selectedType !== 'all' ? 'Try another type or browse to another page.' : 'Try again in a little while.')}</p>{(search || selectedType !== 'all') && <button className="button button-secondary" type="button" onClick={() => { setSearch(''); setSelectedType('all'); }}>Clear filters</button>}</div>}

        <nav className="pagination" aria-label="Pokémon pages">
          <button className="button button-secondary page-button" type="button" disabled={!previous || loading} onClick={() => changePage(previous)}><span aria-hidden="true">←</span> Previous</button>
          <span className="page-counter">Page <strong>{currentPage}</strong><span> of </span>{totalPages || '…'}</span>
          <button className="button button-primary page-button" type="button" disabled={!next || loading} onClick={() => changePage(next)}>Next <span aria-hidden="true">→</span></button>
        </nav>
        <div className="dex-footer"><span>Made for curious trainers</span><Link to="/pokedex">Pokédex Explorer <span aria-hidden="true">↗</span></Link></div>
      </section>
    </main>
  );
}
