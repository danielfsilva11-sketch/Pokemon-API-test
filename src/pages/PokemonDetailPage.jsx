import { Link, useParams } from 'react-router-dom';
import { TypeBadge } from '../components/PokemonCard.jsx';
import { usePokemonDetails } from '../hooks/usePokemonDetails.js';

const statLabels = { hp: 'HP', attack: 'Attack', defense: 'Defense', 'special-attack': 'Sp. Attack', 'special-defense': 'Sp. Defense', speed: 'Speed' };
const statColors = { hp: 'stat-green', attack: 'stat-red', defense: 'stat-orange', 'special-attack': 'stat-blue', 'special-defense': 'stat-purple', speed: 'stat-yellow' };
const pretty = (value = '') => value.replaceAll('-', ' ');

function DetailSkeleton() {
  return <main className="page-shell detail-loading"><div className="detail-skeleton-art" /><div className="detail-skeleton-lines"><span /><span /><span /><span /></div></main>;
}

function DetailError({ message }) {
  return <main className="page-shell"><div className="error-panel detail-error" role="alert"><div><strong>This Pokémon is off the map.</strong><p>{message}</p></div><Link className="button button-primary" to="/pokedex">Back to Pokédex</Link></div></main>;
}

function getFlavorText(species) {
  const entries = species?.flavor_text_entries || [];
  return (entries.find((entry) => entry.language.name === 'en') || entries[0])?.flavor_text?.replace(/[\f\n]/g, ' ') || 'No field notes have been recorded for this Pokémon yet.';
}

function getSprites(pokemon) {
  const sprites = pokemon.sprites;
  const possible = [
    ['Official artwork', sprites.other?.['official-artwork']?.front_default],
    ['Dream World', sprites.other?.dream_world?.front_default],
    ['Front · normal', sprites.front_default],
    ['Back · normal', sprites.back_default],
    ['Front · shiny', sprites.front_shiny],
    ['Back · shiny', sprites.back_shiny],
    ['Animated · front', sprites.other?.showdown?.front_default],
    ['Animated · back', sprites.other?.showdown?.back_default],
    ['Animated · shiny', sprites.other?.showdown?.front_shiny],
  ];
  return possible.filter(([, url], index) => url && possible.findIndex((entry) => entry[1] === url) === index);
}

export default function PokemonDetailPage() {
  const { identifier } = useParams();
  const { pokemon, species, loading, error } = usePokemonDetails(identifier);
  if (loading) return <DetailSkeleton />;
  if (error || !pokemon) return <DetailError message={error || 'No Pokémon data was returned.'} />;

  const types = pokemon.types.map(({ type }) => type.name);
  const artwork = pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default;
  const flavor = getFlavorText(species);
  const habitat = species?.habitat?.name ? pretty(species.habitat.name) : 'Unknown';
  const cries = pokemon.cries;

  return (
    <main className="page-shell detail-page">
      <Link to="/pokedex" className="back-link"><span aria-hidden="true">←</span> Back to the Pokédex</Link>
      <section className={`detail-hero type-wash-${types[0] || 'normal'}`}>
        <div className="detail-hero-copy">
          <div className="detail-number">NATIONAL DEX <strong>#{String(pokemon.id).padStart(4, '0')}</strong></div>
          <h1>{pretty(pokemon.name)}</h1>
          <div className="type-list detail-types">{types.map((type) => <TypeBadge type={type} key={type} />)}</div>
          <p className="detail-flavor">“{flavor}”</p>
          <div className="quick-facts">
            <div><span>Height</span><strong>{(pokemon.height / 10).toFixed(1)} <small>m</small></strong></div>
            <div><span>Weight</span><strong>{(pokemon.weight / 10).toFixed(1)} <small>kg</small></strong></div>
            <div><span>Base EXP</span><strong>{pokemon.base_experience ?? '—'}</strong></div>
          </div>
        </div>
        <div className="detail-art-area">
          <div className="detail-art-halo" />
          {artwork ? <img className="detail-art" src={artwork} alt={`Official artwork of ${pokemon.name}`} /> : <div className="missing-art detail-missing">No artwork</div>}
          <span className="art-caption">FIELD NOTES · SPECIES NO. {String(species?.id || pokemon.id).padStart(3, '0')}</span>
        </div>
      </section>

      <section className="detail-columns">
        <div className="detail-column">
          <article className="info-panel stats-panel">
            <div className="panel-heading"><div><span className="panel-kicker">AT A GLANCE</span><h2>Base stats</h2></div><span className="panel-total">{pokemon.stats.reduce((total, item) => total + item.base_stat, 0)}<small> total</small></span></div>
            <div className="stat-list">{pokemon.stats.map(({ base_stat: value, stat }) => <div className="stat-row" key={stat.name}><span className="stat-name">{statLabels[stat.name] || pretty(stat.name)}</span><strong>{value}</strong><div className="stat-track"><span className={statColors[stat.name] || 'stat-blue'} style={{ width: `${Math.min(100, value / 255 * 100)}%` }} /></div></div>)}</div>
          </article>

          <article className="info-panel abilities-panel">
            <div className="panel-heading"><div><span className="panel-kicker">WHAT IT CAN DO</span><h2>Abilities</h2></div><span className="panel-icon">✧</span></div>
            <div className="ability-list">{pokemon.abilities.map(({ ability, is_hidden, slot }) => <div className="ability-item" key={ability.name}><span className="ability-slot">{String(slot).padStart(2, '0')}</span><div><strong>{pretty(ability.name)}</strong><span>{is_hidden ? 'Hidden ability' : 'Standard ability'}</span></div>{is_hidden && <span className="hidden-pill">HIDDEN</span>}</div>)}</div>
          </article>

          <article className="info-panel cry-panel">
            <div className="panel-heading"><div><span className="panel-kicker">HEAR THE CALL</span><h2>Pokémon cry</h2></div><span className="panel-icon">♫</span></div>
            {cries?.latest ? <audio controls preload="none" src={cries.latest} aria-label={`${pokemon.name} latest cry`} /> : <p className="muted-copy">No cry recording is available.</p>}
            {cries?.legacy && <details className="legacy-cry"><summary>Play classic cry</summary><audio controls preload="none" src={cries.legacy} aria-label={`${pokemon.name} legacy cry`} /> </details>}
          </article>

          <article className="info-panel species-panel">
            <div className="panel-heading"><div><span className="panel-kicker">SPECIES PROFILE</span><h2>In the wild</h2></div><span className="panel-icon">⌖</span></div>
            <div className="species-facts"><div><span>Habitat</span><strong>{habitat}</strong></div><div><span>Color</span><strong>{species?.color?.name ? pretty(species.color.name) : 'Unknown'}</strong></div><div><span>Shape</span><strong>{species?.shape?.name ? pretty(species.shape.name) : 'Unknown'}</strong></div><div><span>Capture rate</span><strong>{species?.capture_rate ?? '—'}</strong></div><div><span>Growth rate</span><strong>{species?.growth_rate?.name ? pretty(species.growth_rate.name) : 'Unknown'}</strong></div><div><span>Egg groups</span><strong>{species?.egg_groups?.map(({ name }) => pretty(name)).join(', ') || 'Unknown'}</strong></div></div>
          </article>
        </div>

        <div className="detail-column">
          <article className="info-panel sprite-panel">
            <div className="panel-heading"><div><span className="panel-kicker">A CLOSER LOOK</span><h2>Sprites & artwork</h2></div><span className="sprite-count">{getSprites(pokemon).length} images</span></div>
            <div className="sprite-grid">{getSprites(pokemon).map(([label, url]) => <figure className="sprite-tile" key={label}><div><img src={url} alt={`${pokemon.name} ${label.toLowerCase()} sprite`} loading="lazy" /></div><figcaption>{label}</figcaption></figure>)}</div>
          </article>

          <article className="info-panel moves-panel">
            <div className="panel-heading"><div><span className="panel-kicker">TRAINING JOURNAL</span><h2>Moves</h2></div><span className="panel-total">{pokemon.moves.length}<small> moves</small></span></div>
            <div className="moves-list">{pokemon.moves.map(({ move }, index) => <span className="move-chip" key={move.name}><small>{String(index + 1).padStart(2, '0')}</small>{pretty(move.name)}</span>)}</div>
            <p className="list-footnote">All moves listed by the PokéAPI for this Pokémon.</p>
          </article>

          <article className="info-panel games-panel">
            <div className="panel-heading"><div><span className="panel-kicker">COLLECTOR’S INDEX</span><h2>Game appearances</h2></div><span className="panel-total">{pokemon.game_indices.length}<small> entries</small></span></div>
            {pokemon.game_indices.length ? <div className="game-list">{pokemon.game_indices.map(({ version, game_index }) => <div className="game-row" key={`${version.name}-${game_index}`}><span className="game-dot" /><span>{pretty(version.name)}</span><strong>#{game_index}</strong></div>)}</div> : <p className="muted-copy">No game index entries found.</p>}
          </article>
        </div>
      </section>

      <div className="detail-bottom"><Link className="button button-secondary" to="/pokedex">← Browse all Pokémon</Link><span>More field notes await.</span></div>
    </main>
  );
}
