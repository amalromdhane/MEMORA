# HUMANITY 2046 — Frontend MVP

Angular 18 (standalone components, signals), TypeScript and SCSS. Runs fully on mock data; connects to a backend when configured.

## Requirements
Node.js 18.19+ (20 LTS recommended) and npm.

## Install and run
```bash
npm install
npm start            # http://localhost:4200
npm run build:prod   # output in dist/humanity2046-frontend/browser
```

## Features
Home, Timeline (category filter), Exhibitions (level filter), Copilot chat, Detective questionnaire, Brick breaker (pointer, keyboard, on-screen buttons), Catalogue with search and product details, Visitor passport (stamps saved in localStorage). Opening features and completing the game or questionnaire earns passport stamps.

## Project structure
```
src/
├── environments/           environment.ts (dev), environment.prod.ts
├── styles.scss, styles/    global styles and design tokens (CSS variables)
└── app/
    ├── app.config.ts       providers: router, HttpClient, interceptor
    ├── app.routes.ts       lazy routes — add new features here
    ├── core/               singletons, no UI
    │   ├── config/nav.ts   navigation items (header + home)
    │   ├── interceptors/   api.interceptor.ts (auth/headers extension point)
    │   ├── mock/           mock-data.ts (all fallback data and mock logic)
    │   ├── models/         TypeScript interfaces
    │   └── services/       api, content, copilot, detective, passport
    ├── shared/components/  page-header, state-panel, stamp-earned
    ├── layouts/            main-layout (header, skip link, footer)
    └── features/           home, timeline, exhibitions, copilot, detective, game, products, passport
```

## Backend connection
Edit `src/environments/environment.ts` (dev) or `environment.prod.ts` (production build):

| Option | Meaning |
|---|---|
| `apiUrl` | Backend base URL, e.g. `http://localhost:8080/api` |
| `useMock` | `true`: never call the backend, always use mock data |
| `fallbackToMock` | `true`: if a request fails or times out, use mock data instead |
| `requestTimeoutMs` | Request timeout |

To use a real backend set `useMock: false`. The footer badge shows **Demo data** or **Live backend**. The backend must allow CORS from `http://localhost:4200`, or put `/api` behind a reverse proxy.

Expected endpoints (JSON, shapes in `src/app/core/models/index.ts`):

| Method | Path | Response |
|---|---|---|
| GET | `/timeline` | `TimelineEvent[]` |
| GET | `/exhibitions` | `Exhibition[]` |
| GET | `/products`, `/products/:id` | `Product[]`, `Product` (404 shows "not found") |
| POST | `/copilot/chat` body `{message, history}` | `{reply, suggestions?}` |
| GET | `/detective/questions` | `DetectiveQuestion[]` |
| POST | `/detective/result` body `{answers}` | `DetectiveResult` |

The passport is local only for now.

## Extension points
- `ApiService`: single place for HTTP behaviour (retries, caching, error reporting).
- `apiInterceptor`: add auth tokens or language headers.
- `CopilotService`: swap the keyword mock for a real AI backend or streaming.
- `PassportService`: sync stamps with a backend account.
- `GameComponent`: levels, power-ups, leaderboard.
- New feature: create `features/<name>/`, add a lazy route and a `NAV_ITEMS` entry.

## Accessibility
Skip link, landmarks, keyboard-operable controls, visible focus, `aria-live` for chat and results, labelled progress bars, `prefers-reduced-motion` support, and a keyboard/touch alternative for the game.

## Notes
No automated tests are included in this MVP. Mock data is fictional.
