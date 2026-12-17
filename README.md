# Pokédex Explorer

A React + Vite application foundation for an interactive Pokédex powered by PokéAPI.

## Start the project

Run `npm install`, then run `npm run dev` to start the local development server.

## Available scripts

- `npm run dev` — start the local development server
- `npm run build` — create a production build
- `npm run preview` — preview the production build

## Foundation

- React with Vite
- Tailwind CSS via the official Vite plugin
- React Router
- Reusable PokéAPI service in `src/services/pokeApi.js`

The paginated dashboard and Pokémon detail experience will be built on this foundation.

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the Oxlint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and Oxlint's TypeScript related rules in your project.
