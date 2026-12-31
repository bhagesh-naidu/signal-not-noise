# Signal Not Noise — Java + React

Accessible emergency alert console by Bhagesh Thupakula. **Java backend +
React frontend**: a plain-Java REST API (`backend-java/`, zero dependencies,
layered model → service → controller like Spring Boot) serves alerts, live
weather/AQI with fallback, and responder checklists; the React console is a
thin client with labelled mock fallback when the backend is offline.
It turns noisy weather, air-quality and safety information into one clear
action, inspired by spacecraft control interfaces, emergency communication,
emotion-aware design, neuro-inclusive design and MotoMate.

## Why it's different
Most alert apps shout more information. This one removes noise:
- **One action** per alert, in plain language
- **Panic / calm mode** — breathing circle, 4 slow steps, only the one action on screen
- **Works with no data** — offline SMS-style preview shows exactly what a 2G phone receives, with character/segment count

## Features
- Live public weather + AQI from Open-Meteo, automatic fallback mock data offline
- Resident and Coordinator role views
- English, Telugu and Hindi plain-language alerts
- **Plain-language simplifier** — paste an official alert; local transparent rules (no API key, explainable in an interview) strip jargon, split long sentences, extract the one action and grade reading level
- **Panic / calm mode** with breathing animation (respects reduced-motion), slow voice readout
- **Voice readout** via `speechSynthesis` in English/Telugu/Hindi, graceful fallback message
- **Canvas alert map** — spacecraft-console grid, severity dots, no map tiles, works offline, with keyboard-accessible area buttons and an ARIA description
- **Responder checklist** generated per alert type, with progress bar
- **Incident timeline**, newest first
- **Accessibility score /100** that moves live as you enable calm mode, high contrast, local language, panic mode and voice — inclusion you can measure, not just claim
- **Shareable alert card** via Web Share API, clipboard fallback
- Calm/reduced-motion and high-contrast modes, keyboard focus, skip link, live region
- Severity sorting and search

## Run
```bash
# Terminal 1 — Java backend (JDK 17+, no Maven needed)
cd backend-java && ./run.sh        # http://localhost:8080/api/health
cd backend-java && ./test.sh       # 10 Java tests

# Terminal 2 — React frontend
npm install
npm run dev                        # talks to Java API, mock fallback offline
npm test                           # 9 tests: alerts, innovate, app + fallback
npm run build
```
Frontend API base defaults to `http://localhost:8080`; override with
`VITE_API_URL`. API docs: [backend-java/README.md](backend-java/README.md).

## Structure
```
backend-java/        Java REST API (see backend-java/README.md)
  src/main/java/com/bhagesh/signal/
    Main.java                  server bootstrap
    model/                     Alert, Conditions records
    service/                   AlertService, WeatherService, Json
    controller/ApiController.java
src/
  App.jsx            console UI (panic mode, map, simplifier, SMS, card, checklist, timeline, score)
  lib/alerts.js      mock fallback alerts, severity sorting, AQI labels
  lib/api.js         Java API first, then Open-Meteo, then fallback mock
  lib/innovate.js    simplifier, SMS preview, share text, checklist, timeline, a11y score
  lib/*.test.js      unit tests
docs/PLAN.md         build/interview plan
```

## Stack
**Java 21** (JDK HTTP server, `java.net.http`, records, streams) +
**React**, Vite, Tailwind CSS, Vitest. No API keys, no backend dependencies.
Java layering mirrors Spring Boot for a later migration.

## Honest status
Local MVP/demo, not an official emergency service. Mock alerts are examples; weather/AQI are live when network works. The "AI" simplifier is local rules, labelled as such. Always follow official local alerts.

## Roadmap
Official alert feeds, geolocation, offline cache/PWA, notifications, real coordinator map, usability testing with task-time metrics, WCAG audit.
