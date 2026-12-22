# System Architecture (Chapter 6)

## 1. High-Level Design

```mermaid
flowchart TD
    Browser["Farmer / Buyer / Admin (React Web App)"] -->|"HTTPS + JWT (in memory)"| Express["Node.js / Express API"]
    Express -->|"Mongoose (sanitizeFilter)"| Mongo["MongoDB Atlas"]
    Express -->|"x-api-key (private network)"| FastAPI["FastAPI AI Service"]
    IoT["ESP32 Field Node"] -->|"HTTPS + Device Key (15 min)"| Express
    Jobs["Scheduled Daily Data Jobs"] -->|"Mandi prices, arrivals, weather"| Express
```

The browser **never** calls the FastAPI AI service directly. Express validates input (Zod), checks JWT identity, role, and record ownership first, and forwards only required payloads.

## 2. Core Modules
1. **Authentication**: Phone + password login, JWT (1h, HS256), role & ownership middleware.
2. **Market Intelligence**: Mandi price history, 7-day forecast with range, supply/demand signals, shock alerts + SHAP.
3. **Marketplace**: Farmer listings, verified buyer requirements, matching score, offers, post-acceptance contact reveal.
4. **Profit Calculator**: Side-by-side net income & profit comparison (intermediary vs direct).
5. **Storage & Preservation**: Crop-specific harvest/preservation guidance + `2dsphere` nearby storage search + store-or-sell calculator.
6. **Crop Health**: Leaf CNN screening + Soil Health Card OCR & manual confirmation + rule-based cause analysis + optional IoT readings.
7. **Insurance Assist**: PMFBY form preparation with Telugu voice help, summary, and redirect to `pmfby.gov.in`.
8. **Admin & Monitoring**: Buyer verification, content/rules management, data import, monitoring, and audit logs.

## 3. Level-1 Data Flow

```mermaid
flowchart LR
    Sources["Mandi / Weather Sources"] --> Ingest["1. Ingest & Clean"] --> PriceStore["Price Store"] --> Forecast["2. Forecast & Signals"] --> Farmer
    Listing["Farmer Listing"] --> Match["3. Match"]
    Req["Buyer Requirement"] --> Match
    Match --> Offers["Offers"]
    Leaf["Leaf Image"] --> Classify["4. Classify"] --> Combine["5. Combine with Soil & IoT"] --> Advice
    Details["Farmer Details"] --> Validate["6. Validate & Summary"] --> PMFBY["Official PMFBY Portal"]
```

## 4. Price Forecast Sequence

```mermaid
sequenceDiagram
    actor Farmer
    participant React
    participant Express
    participant MongoDB
    participant FastAPI
    Farmer->>React: Choose crop and mandi
    React->>Express: GET /api/prices/forecast
    Express->>MongoDB: Check cached forecast for today
    alt Cached forecast exists
        MongoDB-->>Express: Return cached forecast
    else Not cached
        Express->>FastAPI: POST /forecast (x-api-key)
        FastAPI-->>Express: 7-day low, mid, high + reasons
        Express->>MongoDB: Save forecast
    end
    Express-->>React: Return forecast JSON
    React-->>Farmer: Render history, forecast line, and range band
```
