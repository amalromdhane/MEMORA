# HUMANITY 2046 — React frontend

The same museum frontend as the Angular version, ported to React 18, TypeScript and Vite. Runs fully on mock data; connects to a backend when configured.

## Run
```bash
npm install
npm run dev          # http://localhost:5173
npm run build        # output in dist/
```
Node.js 18.18+ (20 LTS recommended).

## Design: two eras
Both eras use white surfaces. **2026** uses warm accents and **2046** uses cool accents. The header switch follows the system setting until you choose, remembers the choice, and reveals the new theme as a circle growing from the switch (View Transitions API, skipped under reduced motion). Colours are CSS variables in `src/styles.css` under `:root[data-theme]`. Font: Bricolage Grotesque (variable width and weight) from Google Fonts, with a system fallback.

Performance: theme set before first paint (no flash), every page lazy-loaded, game loop kept outside React renders and paused when the tab is hidden, `content-visibility` on card lists, no runtime dependencies beyond React and React Router.

## Structure
```
src/
├── main.tsx, App.tsx      entry and lazy routes
├── styles.css             design tokens and all styles
├── core/                  no UI: env, api (fetch + mock fallback), services, passport, theme, mock data, models, nav
├── components/            Layout, ThemeToggle, PageHeader, StatePanel, StampEarned
└── pages/                 Home, Timeline, Exhibitions, Copilot, Detective, Game, ProductList, ProductDetail, Passport, NotFound
```

## Backend connection
Copy `.env.example` to `.env.local`. `VITE_USE_MOCK=false` calls `VITE_API_URL`; `VITE_FALLBACK_TO_MOCK=true` falls back to mock data if a request fails or times out. The footer badge shows **Demo data** or **Live backend**. Endpoints and JSON shapes are unchanged from the Angular version: `GET /timeline`, `/exhibitions`, `/products`, `/products/:id`, `POST /copilot/chat`, `GET /detective/questions`, `POST /detective/result`.

## Extension points
`core/api.ts` (retries, caching, auth headers), `core/services.ts` (copilot streaming or a real AI), `core/passport.ts` (account sync), `pages/Game.tsx` (levels, power-ups, leaderboard). New feature: add `pages/<Name>.tsx`, a lazy route in `App.tsx` and a `NAV_ITEMS` entry.
