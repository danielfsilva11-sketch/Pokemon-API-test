import { Link } from 'react-router-dom';

const TYPE_EMOJI = { fire: '✦', water: '◉', grass: '❋', electric: 'ϟ', psychic: '✧', ice: '❄', dragon: '◇', dark: '◈', fairy: '✿', normal: '●', fighting: '✊', flying: '◌', poison: '☠', ground: '◒', rock: '⬟', bug: '❖', ghost: '☾', steel: '⚙' };

export function TypeBadge({ type }) {
  return <span className={`type-badge type-${type}`}>{TYPE_EMOJI[type] || '•'} {type}</span>;
}

export default function PokemonCard({ pokemon }) {
  const image = pokemon.sprites.other?.['official-artwork']?.front_default || pokemon.sprites.front_default;
  return (
    <Link to={`/pokemon/${pokemon.id}`} className={`pokemon-card type-wash-${pokemon.types[0]?.type.name || 'normal'}`} aria-label={`View ${pokemon.name}`}>
      <div className="card-topline"><span className="card-index">No. {String(pokemon.id).padStart(4, '0')}</span><span className="card-arrow" aria-hidden="true">↗</span></div>
      <div className="card-art-wrap">
        <div className="card-art-glow" />
        {image ? <img className="card-art" src={image} alt={pokemon.name} loading="lazy" /> : <div className="missing-art" aria-hidden="true">?</div>}
      </div>
      <div className="card-info">
        <h2>{pokemon.name.replaceAll('-', ' ')}</h2>
        <div className="type-list">{pokemon.types.map(({ type }) => <TypeBadge key={type.name} type={type.name} />)}</div>
      </div>
    </Link>
  );
}
