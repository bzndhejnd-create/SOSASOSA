# OpportunityAI (`v0.2 Beta`)

**Geospatial Market Intelligence & Location Scoring for Small Businesses in Almaty**

* **Live Demo:** [https://bzndhejnd-create.github.io/SOSASOSA/](https://bzndhejnd-create.github.io/SOSASOSA/) *(or your Cloudflare Pages URL)*
* **Repository:** [https://github.com/bzndhejnd-create/SOSASOSA](https://github.com/bzndhejnd-create/SOSASOSA)

> **Screenshots:**
> - `[Placeholder: Hero & Interactive Map of 8 Almaty Districts]`
> - `[Placeholder: Niche Potential Calculator with Pros/Cons & Recommendations]`
> - `[Placeholder: Gemini AI Assistant & Methodology Proof]`

---

## 1. Problem & Target Audience
Opening a small business in Almaty often relies on intuition rather than local market data. First-time founders lack an accessible tool that combines official district demographics, purchasing power, and real competitor density in one place—leading to poor site selection, underestimated rent pressure, and early closures.

**Target Audience:**
- First-time SMB entrepreneurs in Almaty choosing a location across 9 core verticals (food & coffee, education, retail, healthcare, IT/coworking, services, auto/repair, tourism, finance).
- Commercial real-estate brokers and franchise operators evaluating district saturation.

---

## 2. Solution & Key Features
OpportunityAI is a zero-signup, client-side geospatial analytics platform:
- **Interactive 8-District Map:** Official OpenStreetMap (WGS84 RFC 7946) district polygons paired with **4,232 verified Google Places businesses** deduplicated within a 35 m radius.
- **60-Second Demo Presets:** Instant one-click scenarios (`Try in 60 seconds`) on the landing screen so visitors can test location scoring without registration.
- **Deterministic Niche Scoring (`0–100`):** Transparent Weighted Sum Model combining population demand, market headroom, average district salary, and founder budget/experience risk, plus localized **Pros, Cons, and Actionable Recommendations**.
- **Trilingual UI & Theme Support:** Full **RU / KZ / EN** localization and monotonic **Dark / Light** themes.
- **Context-Aware AI Assistant:** Floating chatbot powered by **Google Gemini 3.5 Flash Lite** (with a built-in local analytics fallback when no API key is provided).
- **Growth & Feedback Loops:** One-click `Share Result` (with `?utm_source=share` tracking) and a 3-question `Leave Feedback` modal with local persistence and JSON export.

---

## 3. Architecture & Tech Stack
- **Frontend:** Vanilla HTML5, CSS3 (CSS Custom Properties for Dark/Light themes), Vanilla JavaScript (ES6+, IIFE/UMD modules — zero build step).
- **Mapping & Geospatial Math:** Leaflet.js (`1.9.4`), Google Maps tile layer + CartoDB fallback, Ray-Casting Point-in-Polygon, and WGS84 Haversine distance (`analytics_engine.js`).
- **Data Sources:**
  - District boundaries: OpenStreetMap Relations (`3072216`, `3072807`, `3072808`, `3390291`, `3072130`, `3072217`, `5460063`, `3072001`).
  - Demographics & salaries: Bureau of National Statistics of Kazakhstan (`stat.gov.kz`, 2024–2025).
  - Business POIs: Google Places Platform (`4,232` verified `gmaps_*` records in `geo_data.js`) + live Overpass/Places hooks (`api_provider.js`).
- **AI Layer:** Google Gemini API (`gemini-3.5-flash-lite` via `worker.js` / `ai_chat.js`) with server-side Cloudflare secret or deterministic local fallback.
- **Testing & Deployment:** Automated audit suite (`tests/test_audit.js`), GitHub Actions (`.github/workflows/deploy.yml`) for GitHub Pages, and Cloudflare Pages compatibility.

---

## 4. Current Metrics & User Validation
*Replace the placeholders below with your real numbers after user testing:*
- **Verified Businesses Mapped:** `4,232` across `8` Almaty districts (`1,399` in Medeu, `755` in Almaly, `672` in Bostandyk, etc.).
- **Unique Visitors (Cloudflare Web Analytics):** `[Placeholder: e.g., 120+ unique visitors]`
- **Feedback Responses Collected:** `[Placeholder: e.g., 18 responses]`
- **Willingness to Pay (`$3–5` or `$10+/mo`):** `[Placeholder: e.g., 35% of respondents]`
- **Top Requested Feature:** `[Placeholder: e.g., street-level rent & foot-traffic layer]`

---

## 5. Unit Economics & Monetization Hypothesis
- **Cost per Location Evaluation (Map + Scoring):** `~$0.0001` `[estimate]` (static CDN hosting + client-side calculation).
- **Cost per AI Chat Turn (`gemini-3.5-flash-lite`):** `~$0.0004 – $0.001` `[estimate]` per conversation.
- **Monetization Model (Freemium + B2B):**
  - **Free (`$0/mo`):** Interactive map, 8-district comparison, and basic niche scoring.
  - **Pro (`$5–10/mo` `[estimate]`):** PDF/CSV location briefs, unlimited AI advisor queries, and saved project comparisons.
  - **B2B (`$29/mo` `[estimate]`):** Agency seats for commercial real-estate brokers and franchise teams.

---

## 6. Limitations & What's Next (Roadmap)
**Current Limitations:**
- District-level averages (population density, salary, rent) do not yet capture street-by-street micro-variations.
- Google Places API free-tier quotas limit live on-demand fetching; the static dataset (`4,232` POIs) is periodically refreshed.

**Roadmap:**
- `v0.3`: One-click PDF location brief export for landlords and investors.
- `v0.4`: Foot-traffic, transit stops, and street-level rent heatmap layer.
- `v0.5`: Lightweight serverless backend (Cloudflare Workers + D1) for shared reports and centralized feedback analytics.
