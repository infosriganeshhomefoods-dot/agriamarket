# Deployment & Monitoring Guide (Chapter 23)

## 1. Architecture Summary
- **Frontend (`client/`)**: Netlify (or Vercel) using `client/netlify.toml`.
- **Backend (`server/`)**: Render Node.js web service (`render.yaml`).
- **AI Service (`ml-service/`)**: Render Python web service (`render.yaml`), protected by `x-api-key` and called only by Express.
- **Database**: MongoDB Atlas with IP allowlist and least-privilege DB user.
- **Private Uploads**: Store uploaded leaf/soil files in private object storage (e.g., S3/R2 private bucket) and never expose public URLs without owner verification.

## 2. Step-by-Step Deployment
1. **GitHub CI**: Push to `main`/`master`; `.github/workflows/ci.yml` runs `server`, `client`, and `ml-service` lint & tests automatically.
2. **MongoDB Atlas**: Create cluster, restrict network access, create app user, copy `MONGO_URI`. Run `npm run seed:admin` once with `ADMIN_*` env vars to create the initial admin.
3. **Render ML Service**: Deploy `ml-service/` with `ML_API_KEY`. Check memory usage (`leaf.keras` + `joblib` models must fit the instance RAM limit, e.g. 512 MB–1 GB).
4. **Render Express API**: Deploy `server/` with `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `ML_URL`, `ML_API_KEY`, `CLIENT_ORIGIN`.
5. **Netlify React App**: Deploy `client/` with `VITE_API_URL` pointing to the Render Express URL.
6. **Scheduled Jobs**: Configure a daily cron job to run `server/src/jobs/dailyDataJob.js` (appending new mandi prices/weather and logging to `AuditLog`) and weekly model retraining (retaining old models if new MAE is worse).
7. **Before a Live Demo**: Free tiers sleep when idle; open `/api/health` and `/health` 1–2 minutes before presenting.
