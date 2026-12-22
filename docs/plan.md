# Implementation Plan & Team Roles (Chapter 24)

## 16-Week Schedule Mapped to Build Phases

| Weeks | Report Work | Deliverable | Build Phase |
|-------|-------------|-------------|-------------|
| 1–2 | Requirements, survey, screen sketches | Requirement document & setup | Phase 0 |
| 3–4 | Data collection, cleaning, analysis | Clean dataset and charts | Phase 2 |
| 5–6 | Price models and shock detection | Metric table & forecast API | Phase 3 |
| 7–8 | Leaf model and soil rules | Tested AI service | Phase 4, 5 |
| 9–10 | Database, authentication, APIs | Working backend | Phase 1 |
| 11–12 | Dashboard, marketplace, profit, storage | Working web app | Phase 6, 7 |
| 13 | Voice, insurance assist, optional IoT | Integrated features | Phase 8, 9 |
| 14 | Security and testing | Test report | Phase 10 |
| 15 | Deployment and user feedback | Live demo | Phase 11 |
| 16 | Report, slides, rehearsal | Final submission | Phase 11 |

## Suggested Team Roles
- **Data & ML Engineer**: AGMARKNET/weather ingestion, cleaning, EDA, price forecasting, shock detection, SHAP.
- **Deep Learning Engineer**: Leaf dataset curation, EfficientNetB0 training/evaluation, Grad-CAM, Soil OCR & rules.
- **Backend & Security Engineer**: MongoDB schemas, Express API, RBAC/ownership, rate limiting, audit logs, IoT ingestion.
- **Frontend & Telugu UI Engineer**: Mobile-first React UI, Recharts visualizations, `te`/`en` i18n, Web Speech voice assist.
