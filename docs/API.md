# AgriMarket Intelligence AI — API Reference (Section 6)

Base path: `/api`. Errors return `{ message, fields? }`. Paginated lists accept `page` and `limit` (max 50).

## Health & Auth
- `GET /api/health` — Public service health check.
- `POST /api/auth/register` — Public (`farmer` | `buyer`, `consent: true` required; rejects `admin`).
- `POST /api/auth/login` — Public (`{ phone, password }` → `{ token, role }`, generic `401`).
- `GET /api/auth/me` — Auth required; returns profile without secrets.
- `PATCH /api/auth/me` — Auth required; updates `name`, `language`, `district`, `mandal` (role ignored).
- `DELETE /api/auth/me` — Auth required (`{ password }`); deactivates and removes PII.

## Market & Forecasting
- `GET /api/meta/crops` — Supported crops & markets.
- `GET /api/prices/history?crop=&market=&from=&to=` — Daily prices & arrivals (`404` unknown crop).
- `GET /api/prices/forecast?crop=&market=` — Cached or new 7-day forecast (`404` missing model, `503` ML down).
- `GET /api/prices/compare?crop=&date=` — Cross-market comparison.
- `GET /api/prices/signals?crop=&market=` — Supply index, demand-supply signal, shock flag, seasonal info-only trends.

## Marketplace & Profit
- `POST /api/listings` (`farmer`) | `GET /api/listings` (auth) | `PATCH /api/listings/:id` (owner) | `DELETE /api/listings/:id` (owner) | `GET /api/listings/:id/matches` (owner).
- `POST /api/buyers` (`buyer`) | `GET /api/buyers/me` (`buyer`) | `GET /api/buyers` (public verified only).
- `POST /api/requirements` (`verified buyer`) | `GET /api/requirements` (public open unexpired).
- `POST /api/offers` (`verified buyer`) | `GET /api/offers` (`farmer`/`buyer`) | `PATCH /api/offers/:id` (participant: `accept`/`reject`/`counter`) | `GET /api/offers/:id/contact` (participant, accepted only) | `PATCH /api/offers/:id/progress` (participant).
- `POST /api/reports` (participant) — Report issue on an offer.
- `POST /api/profit/compare` (`farmer`) — Side-by-side `netIncome` & `profit` comparison.

## Preservation, Storage, Health, Insurance & IoT
- `GET /api/storage/nearby?lat=&lng=&radiusKm=&type=&district=` — `2dsphere` nearby verified storage.
- `GET /api/guidance/:crop?language=te|en` — Published crop guidance with source.
- `POST /api/storage/decision` (`farmer`) — Store-or-sell comparison (`days > 7` warning).
- `POST /api/health/leaf` (`farmer`, JPG/PNG <= 5 MB) | `GET /api/health/history` (`farmer`).
- `POST /api/health/soil/upload` (`farmer`) | `POST /api/health/soil` (`farmer`) | `POST /api/health/analyse` (`farmer`).
- `POST /api/insurance/drafts` (`farmer`) | `GET /api/insurance/drafts/:id` (owner) | `POST /api/insurance/drafts/:id/redirected` (owner).
- `POST /api/iot/devices` (`farmer`, returns key once) | `GET /api/iot/devices` (`farmer`) | `DELETE /api/iot/devices/:id` (owner) | `POST /api/iot/readings` (device key) | `GET /api/iot/devices/:id/readings` (owner).

## Admin
- `GET /api/admin/buyers/pending` | `PATCH /api/admin/buyers/:id/verify` (`approve`/`reject` with reason).
- `POST /api/admin/storage` (`sourceUrl` required) | `PUT /api/admin/guidance/:crop` (`source` required) | `PUT /api/admin/rules/:crop` (`source` required, `low <= high`).
- `POST /api/admin/data/import` (CSV import with rejected-row report).
- `GET /api/admin/monitoring` | `GET /api/admin/audit`.
