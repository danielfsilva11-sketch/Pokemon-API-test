import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import AppHeader from './components/AppHeader.jsx';
import PokedexPage from './pages/PokedexPage.jsx';
import PokemonDetailPage from './pages/PokemonDetailPage.jsx';

export default function App() {
  const [darkMode, setDarkMode] = useState(() => {
    try {
      return localStorage.getItem('pokedex-theme') === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light';
    try {
      localStorage.setItem('pokedex-theme', darkMode ? 'dark' : 'light');
    } catch {
      // Theme still works for the current session when storage is unavailable.
    }
  }, [darkMode]);

  return (
    <div className="app-root">
      <AppHeader darkMode={darkMode} onToggleTheme={() => setDarkMode((mode) => !mode)} />
      <Routes>
        <Route path="/" element={<Navigate to="/pokedex" replace />} />
        <Route path="/pokedex" element={<PokedexPage />} />
        <Route path="/pokemon/:identifier" element={<PokemonDetailPage />} />
        <Route path="*" element={<Navigate to="/pokedex" replace />} />
      </Routes>
    </div>
  );
}
