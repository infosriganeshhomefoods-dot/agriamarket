# AgriMarket Intelligence AI — API Reference (`/api`)

All JSON errors follow `{ message, fields? }`. Protected routes require `Authorization: Bearer <jwt>`.

## Auth
- `GET /api/health` — Server health check.
- `POST /api/auth/register` — Public farmer/buyer registration (`admin` rejected `400`, `consent: true` required, duplicate phone `409`).
- `POST /api/auth/login` — Returns `{ token, role, user }`; generic `401` on invalid credentials.
- `GET /api/auth/me` — Current user profile (secrets excluded).
- `PATCH /api/auth/me` — Update `name`, `language`, `district`, `mandal` (role changes ignored).
- `DELETE /api/auth/me` — Password-confirmed account deactivation & personal data removal (`AuditLog`).

## Prices & Analytics
- `GET /api/meta/crops` — Supported crops and markets.
- `GET /api/prices/history?crop=&market=&from=&to=` — Daily modal prices & arrivals (`404` if empty).
- `GET /api/prices/forecast?crop=&market=` — Cached or live 7-day forecast via ML service (`503` if ML down).
- `GET /api/prices/compare?crop=&date=` — Cross-mandi price comparison.
- `GET /api/prices/signals?crop=&market=` — Supply Index (`high > 1.2`, `low < 0.8`) and shock flag.

## Marketplace & Profit
- `POST /api/listings`, `GET /api/listings`, `PATCH /api/listings/:id`, `DELETE /api/listings/:id` — Farmer crop listings.
- `POST /api/buyers`, `GET /api/buyers` — Buyer profile submission & verified buyer list.
- `POST /api/requirements`, `GET /api/requirements` — Verified buyer crop requirements (`403` if unverified).
- `GET /api/listings/:id/matches` — Ranked buyers (`0.4*price + 0.3*distance + 0.2*quantityFit + 0.1*history`).
- `POST /api/offers`, `GET /api/offers`, `PATCH /api/offers/:id`, `GET /api/offers/:id/contact`, `PATCH /api/offers/:id/progress` — Offer negotiation; phone hidden until `accepted` (`403` before).
- `POST /api/profit/compare` — Net income & profit comparison across selling options.

## Storage, Health, Insurance & IoT
- `GET /api/storage/nearby?lat=&lng=&radiusKm=&type=`, `GET /api/guidance/:crop`, `POST /api/storage/decision`
- `POST /api/health/leaf`, `POST /api/health/soil/upload`, `POST /api/health/soil`, `POST /api/health/analyse`, `GET /api/health/history`
- `POST /api/insurance/drafts`, `GET /api/insurance/drafts/:id`, `POST /api/insurance/drafts/:id/redirected` (never marks submitted)
- `POST /api/iot/devices`, `DELETE /api/iot/devices/:id`, `POST /api/iot/readings` (`x-device-key`), `GET /api/iot/devices/:id/readings`

## Admin (`role: admin`)
- `GET /api/admin/buyers/pending`, `PATCH /api/admin/buyers/:id/verify`
- `POST /api/admin/storage`, `PUT /api/admin/guidance/:crop`, `PUT /api/admin/rules/:crop`
- `POST /api/admin/data/import` (CSV upload with rejected-row report)
- `GET /api/admin/monitoring`, `GET /api/admin/audit`
