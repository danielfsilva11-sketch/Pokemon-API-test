# Pokédex Explorer

A responsive Pokémon catalog powered by PokéAPI, built with React, Vite, Tailwind CSS, and React Router.

## Run locally

1. Install dependencies with `npm install`.
2. Start the development server with `npm run dev`.
3. Open the local URL printed by Vite.

## Scripts

- `npm run dev` — start the development server
- `npm run build` — create a production build
- `npm run preview` — preview the production build

## Features

- Paginated Pokémon catalog with type badges and responsive cards
- Current-page filtering by name or Pokédex number, plus exact API lookup
- Type filters based on the loaded page
- Pokémon detail pages with artwork, sprites, stats, abilities, cries, moves, and species data
- Loading and error states, abortable API requests, and light/dark theme preference
- Bounded dashboard detail requests with fallback cards when an individual request fails

## Project layout

- `src/components` — shared header, cards, and loading UI
- `src/hooks` — page, lookup, and detail data hooks
- `src/pages` — Pokédex and Pokémon detail routes
- `src/services/pokeApi.js` — shared PokéAPI fetch layer
- `src/styles.css` — responsive styles and themes
