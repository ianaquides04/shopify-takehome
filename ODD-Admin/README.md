# React + Vite

This template provides a minimal setup to get React working in Vite with HMR and some ESLint rules.

Currently, two official plugins are available:

- [@vitejs/plugin-react](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react) uses [Oxc](https://oxc.rs)
- [@vitejs/plugin-react-swc](https://github.com/vitejs/vite-plugin-react/blob/main/packages/plugin-react-swc) uses [SWC](https://swc.rs/)

## React Compiler

The React Compiler is not enabled on this template because of its impact on dev & build performances. To add it, see [this documentation](https://react.dev/learn/react-compiler/installation).

## Expanding the ESLint configuration

If you are developing a production application, we recommend using TypeScript with type-aware lint rules enabled. Check out the [TS template](https://github.com/vitejs/vite/tree/main/packages/create-vite/template-react-ts) for information on how to integrate TypeScript and [`typescript-eslint`](https://typescript-eslint.io) in your project.

## ODD Drop Manager frontend (interface preview)

Run the UI with `npm run dev` (and `npm run server` for the API health check).

- **Pages:** Dashboard, Drops, Drop details, Products, Recommendations, Activity, Settings (hash routes, e.g. `#/drops/1?tab=products`).
- **Sample data:** all content comes from `src/data/mockData.js`. It mirrors the Drizzle schema field names but is **not** read from MySQL or Shopify, and changes made in the UI are kept in memory only (they reset on reload).
- **Only live call:** `GET /api/db-health`, shown in the sidebar and Settings. Set `VITE_API_URL` to change the API origin (default `http://localhost:3001`).
- **Drop score** (`src/lib/scoring.js`) is a frontend-only readiness heuristic, not sales data.
- **Theme:** `odd-theme` in localStorage (`dark` | `light` | `system`), applied by an inline script in `index.html` before first paint.
- **Next phase:** replace `src/context/AppProviders.jsx` data actions with API calls; swap `src/lib/router.js` for react-router + Shopify App Bridge.
