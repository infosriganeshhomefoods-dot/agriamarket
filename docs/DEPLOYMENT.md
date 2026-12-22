# Deployment Guide (MongoDB Atlas + Render + Netlify)

## 1. MongoDB Atlas
1. Create a cluster and database user in MongoDB Atlas.
2. Allow network access for Render outbound IPs (or `0.0.0.0/0` with strong credentials).
3. Copy the connection string into `server/.env` locally (never commit `.env`):
   ```env
   MONGODB_URI=mongodb+srv://<user>:<password>@<cluster>.mongodb.net/agrimarket?retryWrites=true&w=majority
   ```
4. Seed initial admin: `cd server && npm run seed`.

## 2. Render (`render.yaml`)
1. Push this repository to GitHub.
2. In Render, click **New → Blueprint** and select `render.yaml`.
3. Set `MONGODB_URI` and `CLIENT_ORIGIN` (`https://your-site.netlify.app`) in Render Environment Variables.
4. `agrimarket-server` (Node) and `agrimarket-ml` (Python private service) will build and connect via `ML_SERVICE_URL` and `ML_API_KEY`.

## 3. Frontend (`agriamarket/`) on Netlify
1. Base directory: `agriamarket`
2. Build command: `npm run build` (or `pnpm build`)
3. Environment variable: `VITE_API_URL=https://<your-agrimarket-server>.onrender.com/api`

## 4. Backup & Restore Verification
- Use Atlas automated snapshots or `mongodump --uri="$MONGODB_URI" --archive=backup.gz --gzip`.
- Test restore to a staging database with `mongorestore --uri="$STAGING_URI" --archive=backup.gz --gzip`.
