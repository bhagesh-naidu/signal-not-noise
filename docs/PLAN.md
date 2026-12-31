# Plan
Phase 1 accessible console. Phase 2 official alert feeds, geolocation, notifications, offline cache. Phase 3 coordinator map and verified community reports.

## Java + Frontend rework (31 Dec 2026)
Bhagesh's stack is Java + Frontend, so the proof is now full-stack:
- `backend-java/`: plain Java 21 REST API, zero dependencies, layered
  model/service/controller (Spring Boot-shaped for later migration).
  Endpoints: /api/health, /api/alerts (role/severity filters, sorted),
  /api/alerts/{id}, /api/conditions (live Open-Meteo + labelled fallback),
  /api/checklist?type=.
- React `src/lib/api.js`: Java API first (VITE_API_URL, default
  localhost:8080), then Open-Meteo direct, then fallback mock — demo never breaks.
- Interview line: "I built the API in plain Java first so I understand HTTP,
  routing and JSON before adding Spring Boot."
