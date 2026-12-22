# Security & Testing Verification (Chapters 21 & 22)

## 1. Security Controls Implemented (Section 10 & Ch 21)
- **Authentication & Passwords**: `bcrypt` cost 12, JWT (`HS256` pinned, 1h expiry) stored in memory only (never `localStorage`), generic `401` login error.
- **Authorization & Privacy**: `authenticate`, `allow(...roles)`, `requireOwner`, post-acceptance phone reveal, no Aadhaar/bank details collected, consent timestamp recorded, `DELETE /api/auth/me` account deactivation & PII removal (DPDP Act 2023).
- **Injection & XSS**: `mongoose.set('sanitizeFilter', true)` + `zod` validation on all routes, Helmet CSP headers, React escaping, CORS restricted to `CLIENT_ORIGIN`.
- **Uploads & Rate Limits**: `multer` 5 MB limit (`413`) + MIME/Pillow checks, `express-rate-limit` on `/api/auth` and `/api/iot/readings`.
- **AI Service Isolation**: FastAPI requires `x-api-key` and is called only by Express, never directly by the browser.
- **Audit Logging**: `AuditLog` records buyer verifications, content/rule updates, CSV imports, offer responses, and daily data jobs.

## 2. OWASP ZAP & Backup/Restore Drill Procedures
### OWASP ZAP Scan (Test Deployment)
```bash
docker run -t ghcr.io/zaproxy/zaproxy:stable zap-baseline.py -t https://<your-staging-url>
```
Verify: no exposed `.env`, CSP headers present, IDOR tests (`farmer1` -> `farmer2` returns `403`), buyer -> `/api/admin/*` returns `403`, oversized upload returns `413`.

### MongoDB Atlas Backup & Restore Test
1. Export snapshot: `mongodump --uri="$MONGO_URI" --out=./backup_test`
2. Restore to a staging DB: `mongorestore --uri="$STAGING_MONGO_URI" ./backup_test`
3. Verify document counts across `users`, `prices`, `listings`, `offers`, and `auditlogs`.

## 3. Farmer Usability Testing Checklist (Ch 22)
Test with 5 or more farmers in Telugu (`te` default) on a 360 px mobile screen:
- [ ] Register & log in
- [ ] Check 7-day price forecast on `/market`
- [ ] Compare net profit on `/profit`
- [ ] Create listing / check offers on `/sell` and `/offers`
- [ ] Upload leaf image on `/health/leaf` and confirm soil report on `/health/soil`
- [ ] Prepare PMFBY summary on `/insurance` (confirm "not yet submitted" notice is understood)
