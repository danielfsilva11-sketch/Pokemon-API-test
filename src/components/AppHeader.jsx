import { Link } from 'react-router-dom';

export default function AppHeader({ darkMode, onToggleTheme }) {
  return (
    <header className="site-header">
      <Link to="/pokedex" className="brand" aria-label="Pokédex Explorer home">
        <span className="brand-mark" aria-hidden="true">P</span>
        <span>Pokédex<span className="brand-light"> Explorer</span></span>
      </Link>
      <div className="header-actions">
        <span className="header-caption">A field guide to the Pokémon world</span>
        <button className="theme-toggle" type="button" onClick={onToggleTheme} aria-label={`Switch to ${darkMode ? 'light' : 'dark'} mode`}>
          <span aria-hidden="true">{darkMode ? '☀' : '☾'}</span>
          <span className="theme-label">{darkMode ? 'Light' : 'Dark'} mode</span>
        </button>
      </div>
    </header>
  );
}
