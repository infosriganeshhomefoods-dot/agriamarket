# AGENTS.md

AgriMarket Intelligence AI: a bilingual (Telugu and English) web app that helps farmers in Andhra Pradesh decide when and where to sell. **Read `PLAN.md` first**: it lists the milestones, and work continues from the next unfinished one.

## Architecture

TanStack Start (React 19, TypeScript, Tailwind 4) on Netlify. Milestone 1 has no backend: every screen reads `src/data/fixtures.ts`.

| Path                                     | Role                                                                    |
| ---------------------------------------- | ----------------------------------------------------------------------- |
| `src/routes/index.tsx`                   | Landing page                                                            |
| `src/routes/market.tsx`                  | Prices: advice, forecast, supply, mandi comparison                      |
| `src/routes/sell.tsx`                    | Sell: ranked offers, profit ledger, offer acceptance                    |
| `src/data/fixtures.ts`                   | All sample data, generated from fixed seeds so server and browser match |
| `src/lib/decisions.ts`                   | Decision rules as pure functions, tested in `decisions.test.ts`         |
| `src/lib/strings.ts`                     | Interface text in both languages                                        |
| `src/lib/i18n.tsx`                       | Language choice, saved in `localStorage`                                |
| `src/lib/format.ts`, `src/lib/speech.ts` | Rupees and dates; reading aloud                                         |
| `src/components/site/`                   | Header, form controls, SVG charts, ledger                               |
| `src/components/ui/`                     | shadcn/ui components from the starter                                   |
| `public/img/`                            | Generated photos, always served through `/.netlify/images`              |

## Product rules

- Never present sample data as real. Keep `SampleNotice` on screens that use fixtures. The report forbids invented companies, so buyers are named "Sample buyer A".
- Do not state model accuracy until it has been measured.
- Always show a range with a forecast. Never promise a price or income.
- Unverified buyers are listed separately, are never ranked and cannot be accepted.
- Every visible string needs both `en` and `te`. Sentences with numbers are built beside their component as a `Text` object.
- Thresholds and formulas come from the report: supply index 1.2 / 0.8, match weights 0.4 / 0.3 / 0.2 / 0.1. The 8% alert threshold and the transport formula are starting choices to tune.

## Design rules

- Colors: brinjal purple (`brinjal`, `primary`), marigold for main actions, `chart-1` for past prices and `chart-2` for forecasts. That chart pair passed a color-blindness check; re-check if you change it. Light theme only.
- Use `title-xl`, `title-lg` and `title-md` for headings. Tailwind's large `text-*` classes reset the line height and clip Telugu marks.
- Touch targets are about 48px high. Charts work with a pointer and with arrow keys, and the forecast also has a table.
- Crop and mandi live in the URL (`?crop=onion&mandi=kurnool`), so links between screens keep the choice.
- Dates are formatted by hand in `format.ts` to avoid server and browser differences.

`src/examples/validated-form.tsx` and `docs/` are starter patterns for later forms and server data. They are not mounted.

## Key Concepts

### File-Based Routing

Route files in `src/routes/` define pages and endpoints:

- `__root.tsx` wraps every page.
- `index.tsx` is `/`.
- `about.tsx` would be `/about`.
- `api.*.ts` files are server API endpoints. See the `tanstack-start-api-routes` skill.

### Routing and Server Data

Router types are registered in `src/router.tsx`, so use typed `Link` destinations and route parameters. The root route supplies the themed 404 page; the router's default error component supplies the safe retry/home page, including child-route SSR failures. Use `throw notFound()` for absent records; keep unexpected failures on the error path. See [routing conventions](src/routes/README.md).

Start with route loaders and server functions for server data. Validate server-function input with `.validator(...)`, keep secrets on the server, and handle HTTP failures before returning data. See [the data-fetching pattern](docs/data-fetching.md). Add TanStack Query only when client-side caching, mutations, or background refresh are needed.

### Browser Storage

Pages are rendered on the server first, where `window` and `localStorage` don't exist. Read `localStorage` inside `useEffect`, not during render or in a `useState` initializer, or the first render will differ from the server HTML and React will log a hydration error.

## Configuration Files

| File             | Purpose                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------ |
| `vite.config.ts` | Vite path aliases and Tailwind, Netlify, TanStack Start, React plugins                           |
| `tsconfig.json`  | Strict TypeScript, with the `@/*` alias for `src/*`                                              |
| `netlify.toml`   | Builds with `vite build`, publishes `dist/client`, dev server on port 8888 proxying Vite on 3000 |

## Development Commands

Use Node 22.13+ on the Node 22 line, Node 24, or Node 26+. The installed lint and test tools set this minimum alongside the framework.

```bash
npm run dev        # Start the Vite dev server on port 3000
npm run build      # Production build
npm run typecheck  # Type-check with tsc; the build doesn't
npm run lint       # Check TypeScript and React Hooks rules
npm run format:check # Check formatting
npm run format     # Format project files
npm test           # Run local form, control, and error page tests
npm run preview    # Preview the production build
```

## Conventions

- Components: PascalCase. Utilities and hooks: camelCase. Route files: kebab-case.
- Import from `src` with the `@/` alias.
- TypeScript fails on unused locals and parameters, so remove what you don't use.
- Use React hooks for state.
- Run the dev server or build once to generate route types before type-checking a fresh copy.
- Run build, typecheck, lint, format:check, and tests before reporting completion. Verify changed user flows locally; a passing build doesn't prove an interaction works.
