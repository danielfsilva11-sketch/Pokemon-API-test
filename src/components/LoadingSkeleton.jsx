export default function LoadingSkeleton({ count = 12 }) {
  return (
    <div className="pokemon-grid" aria-label="Loading Pokémon" aria-busy="true">
      {Array.from({ length: count }, (_, index) => (
        <div className="skeleton-card" key={index}>
          <div className="skeleton-line short" />
          <div className="skeleton-orb" />
          <div className="skeleton-line" />
          <div className="skeleton-line tiny" />
        </div>
      ))}
    </div>
  );
}
