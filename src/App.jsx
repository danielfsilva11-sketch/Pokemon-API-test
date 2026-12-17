import { useEffect, useState } from 'react';
import { Link, Navigate, Route, Routes } from 'react-router-dom';
import AppHeader from './components/AppHeader.jsx';
import PokedexPage from './pages/PokedexPage.jsx';
import PokemonDetailPage from './pages/PokemonDetailPage.jsx';

function HomePage() {
  return (
    <main className="mx-auto flex min-h-screen max-w-5xl flex-col items-center justify-center px-6 text-center">
      <p className="mb-3 text-sm font-bold uppercase tracking-[0.25em] text-red-600">Pokédex Explorer</p>
      <h1 className="text-4xl font-black tracking-tight text-slate-900 sm:text-6xl">Your Pokémon research starts here.</h1>
      <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
        The Vite, React, Tailwind CSS, and routing foundation is ready. The next step is building the paginated Pokédex and detailed Pokémon views on top of the API service.
      </p>
      <Link className="mt-8 rounded-xl bg-red-600 px-5 py-3 font-semibold text-white shadow-lg shadow-red-600/20 transition hover:bg-red-700" to="/pokedex">
        Open Pokédex
      </Link>
    </main>
  );
}

function PokedexPlaceholder() {
  return (
    <main className="mx-auto flex min-h-screen max-w-3xl flex-col items-center justify-center px-6 text-center">
      <h1 className="text-3xl font-bold text-slate-900">Pokédex</h1>
      <p className="mt-3 text-slate-600">The dashboard will be added in the next step.</p>
      <Link className="mt-6 font-semibold text-red-600 hover:text-red-700" to="/">Back home</Link>
    </main>
  );
}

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
