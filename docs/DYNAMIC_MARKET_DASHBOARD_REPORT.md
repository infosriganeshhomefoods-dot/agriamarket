# Dynamic Market Dashboard Report

**Project:** AgriMarket Intelligence AI 2.0  
**Frontend Stack:** React 19 + Vite + TypeScript + TanStack Router  

---

## 1. Frontend Architecture & Components

The React frontend communicates exclusively with the Express backend (`/api/mandi/*`) and never makes direct calls to `https://api.dharun.dev` or handles `INDIA_API_KEY`.

| File Path | Role |
| :--- | :--- |
| `frontend/src/components/site/LiveMandiBoard.tsx` | Live Andhra Pradesh mandi dashboard component integrated into `/market`. |
| `frontend/src/routes/market.tsx` | Mounts `<LiveMandiBoard crop={crop.id} />` alongside crop selection and existing analytics charts. |
| `frontend/src/routes/admin.tsx` | Displays India Mandi API 3-hour sync status, `authConfigured` indicator, last fetch timestamp, and an admin-only `Sync India Mandi Now (Admin)` action (`POST /api/mandi/sync`). |

---

## 2. Dynamic Multi-State Dashboard Capabilities

1. **State Selection Dropdown:** Supports `All States (AP & Telangana)`, `Andhra Pradesh`, and `Telangana`, dynamically updating summary metrics, district dropdowns, comparison charts, and price tables.
2. **Market Overview Cards:** Displays total available mandis and districts across both states, district count by state (`AP / TG`), latest market observation date (`sourceDate`), and last backend synchronization timestamp.
3. **State-Wise Crop Price Comparison:** Renders separate color-coded series for **Andhra Pradesh** and **Telangana** modal prices (`₹/quintal`) across available commodities.
4. **Geographic & Crop Filtering:** Supports dynamic district filtering populated from `GET /api/mandi/districts?commodity=<crop>&state=<state>` and crop switching across Tomato, Onion, Dry Chillies, Paddy, and Maize.
5. **Price Table with Provenance Badges:** Renders state, district, mandi name, variety, minimum/modal/maximum prices (`Rs/quintal`), market date, and `sourceClassification` badge (`SECONDARY_API`, `OFFICIAL_CSV`, etc.).
6. **Refresh & Resilience:**
   - Automatic UI polling every **5 minutes** (`5 * 60 * 1000` ms) against the backend cache/MongoDB store.
   - Manual **Refresh** button for immediate reload.
   - Loading state, empty state, and non-blocking error banner when the backend is unreachable.
   - Clear distinction between **UI refresh time**, **backend sync time**, and **market observation date** (note: 5-minute UI polling refreshes from MongoDB, while upstream market sync runs every 3 hours by default).

---

## 3. Verification Results

- `npx tsc --noEmit`: `0` errors.
- `npx eslint .`: `0` errors, `0` warnings (after fixing `react-hooks/set-state-in-effect` in `LiveMandiBoard.tsx`).
- `npx vitest run`: `6` test files passed, `17` tests passed.
