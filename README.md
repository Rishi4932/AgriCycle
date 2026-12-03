# AgriCycle

![AgriCycle home screen](docs/screenshots/home-desktop.png)

**Turning crop residues from a disposal problem into useful resources through intelligent recommendations.**

AgriCycle is a farmer-first decision-support prototype for comparing practical pathways for agricultural residues. It characterizes a selected residue, applies feasibility and safety filters, ranks eligible routes with explainable TOPSIS scoring, and estimates indicative value and environmental benefit. The interface remains usable when the API is offline through a TypeScript Web Worker.

> All numeric ranges are indicative planning defaults. Farm records are synthetic and processor sites are demo data. Verify every assumption with a local agriculture extension officer or processor before acting.

## Problem to Solution

Crop residues such as straw, husks and stalks are often treated as a disposal issue. Safe reuse choices, local processor links and comparable value estimates are not always easy to find. AgriCycle adds the missing layer: **Residue → Characterize → Compare options → Recommend the best pathway.**

The four-step product flow is Farmer input → AI analysis → Ranked recommendation → Impact view. The implementation contains a typed agricultural knowledge base, deterministic TypeScript and Python ranking engines, a FastAPI API, an offline web worker and an interactive farmer workflow.

## Roadmap Alignment

| Step | Roadmap outcome | AgriCycle route |
|---|---|---|
| 1 | Identify real-world challenges | `/` and `/story` |
| 2 | Define success metrics | `/metrics` |
| 3 | Explore data | `/explore` |
| 4 | Visualize and tell the story | `/story` |
| 5 | Design smart solutions | `/architecture` |
| 6 | Integrate AI | `/advisor` |
| 7 | Assess impact | `/impact` |
| 8 | Plan to scale | `/scale` |

Project-to-portfolio blocks are on `/case-study`: Problem Statement, Data Insights, AI-Enabled Solution, Impact Assessment, Implementation Strategy and Portfolio-Ready Project.

## Features

- Four-step advisor with crop/residue input, moisture, quantity units, processing availability and season timing.
- Deterministic TOPSIS with hard filters, seven criteria, preset weights, contribution bars, ranking explanations and filtered-route reasons.
- Advisor shortlist comparator for up to three pathways, with suitability, circularity, value, emissions, next steps and warnings side by side.
- Live what-if re-ranking; circularity score; impact ranges; saved plans; a structured one-page PDF action plan; browser read-aloud where supported.
- API-first ranking with identical Web Worker fallback and an Offline mode status chip.
- Synthetic dataset explorer with filters, sorting, pagination, computed insights, charts and filtered CSV export.
- Impact calculator with four stakeholder views, editable assumptions, sensitivity chart and scenario comparison.
- OSM processor map with demo data, filters, radius control, tile-failure notice and demo-only contact intent.
- Responsive dark/light themes, English/Hindi language switch, keyboard command palette, reduced-motion support and PWA shell.
- Procedural Three.js living-loop hero, pathway product preview, D3 Sankey, scroll-linked story and interactive architecture diagram.

## Architecture

```mermaid
flowchart LR
  Farmer[Farmer input] --> Web[React 18 web app]
  Web --> API[FastAPI]
  Web --> Worker[TypeScript Web Worker]
  API --> Py[Python TOPSIS engine]
  Worker --> TS[TypeScript TOPSIS engine]
  Py --> Knowledge[Validated JSON knowledge base]
  TS --> Knowledge
  Knowledge --> Rank[Filtered and ranked pathways]
  Rank --> Impact[Indicative impact and action plan]
```

## Technology Choices

| Technology | Why it is here |
|---|---|
| Vite 5, React 18, TypeScript 5 | Fast local iteration, typed UI and pinned React 18-compatible rendering ecosystem. |
| FastAPI, Pydantic v2 | Small typed JSON API with validation and automatic endpoint schema. |
| TypeScript + Python TOPSIS engines | Browser offline fallback and server/API implementation with fixture-level parity checks. |
| Zod | Validate generated knowledge data before it is written or consumed. |
| Three.js, R3F, Drei, postprocessing | Procedural living-loop scene and pathway product preview with guarded WebGL fallback. |
| D3 Sankey, Recharts | Custom material-flow diagram and accessible standard data charts. |
| Leaflet, OpenStreetMap | API-key-free demo processor map, with an explicit unavailable-tiles state. |
| Zustand | Persist saved plans and small UI state without blocking the advisor flow. |
| i18next | English and Hindi resources for core navigation and workflows. |
| Vitest, Testing Library, Playwright, pytest | Ranking rules, UI interactions, route smoke, API behavior and cross-engine parity. |

## Quick Start

Prerequisites: Node.js 20+ and Python 3.11 for the API environment. The current workspace has been verified with Node 24 and Python 3.10; the API container targets Python 3.11.

```powershell
npm install
npm run seed
python -m pip install -r apps/api/requirements.txt
npm run dev
```

Open `http://localhost:5173`. The API health route is `http://localhost:8000/api/health`. To run only one service, use `npm run dev:web` or `npm run dev:api`. Copy `.env.example` to `.env` and set `VITE_API_URL` if the API is hosted separately; the Vite dev server already proxies `/api` to port 8000 by default.

## Quality Gates

```powershell
npm run typecheck
npm run lint
npm test
npm run test:api
npm run test:e2e
npm run build
npm run verify
```

`npm run verify` runs TypeScript, lint, Vitest, pytest, Playwright and the production Vite build. The cross-engine test uses ten deterministic fixtures; the engine suite covers all 41 residue profiles and edge cases.

Lighthouse 12.8.2 against the optimized production preview scored **94 Performance**, **100 Accessibility**, **96 Best Practices** and **91 SEO**. The JSON report is saved at [docs/lighthouse-production-report.json](docs/lighthouse-production-report.json). This local desktop run is a baseline, not a guarantee for other devices or networks.

## Deployment

- Vercel: import the repository; `vercel.json` builds `apps/web/dist` and rewrites SPA routes. Configure `VITE_API_URL` to a separately deployed API URL. The offline engine continues to work if the API is unavailable.
- Docker: run `npm run seed`, then `docker compose up --build`. The API listens on port 8000; Nginx serves the production web build on `http://localhost:5173` and proxies `/api` to the API service.
- API alone: `python -m uvicorn apps.api.main:app --reload --port 8000` from the workspace root after installing `apps/api/requirements.txt`.

## Data and Assumptions

The seeded knowledge base contains 16 crops, 41 residue profiles, 10 pathways and 48 clearly labelled synthetic demo processors. The generated farm-level dataset contains 400 synthetic rows from a deterministic script. Every record carries a source/provenance and confidence value. See [docs/data-dictionary.md](docs/data-dictionary.md) and [docs/assumptions.md](docs/assumptions.md).

Indicative INR values, avoided-emission factors, capacity, prices, minimum batches, moisture limits, classifications and processing times are not measured or guaranteed. Safety decisions (especially feed) must be confirmed locally. Demo processor contact intent does not send a real message. Photos are optional and remain in the browser.

## Limitations and Next Work

- Hindi resources cover the shared shell and core workflows; some detailed analysis and documentation copy remains English.
- The residue photo hint is optional and non-blocking; this demo does not ship a locally hosted model checkpoint.
- The pathway alchemy panel uses procedural product forms rather than physically accurate residue-to-product morph simulations.
- The map uses approximate seeded locations and public OSM tiles; offline tiles are not bundled.
- Production-scale performance, real-device frame rates, contact integrations and live agronomy/market assumptions require separate validation.
- `npm audit --omit=dev` currently reports 13 dependency advisories (6 moderate, 6 high, 1 critical). Automatic remediation would cross pinned major versions; review and plan upgrades before public deployment.
- No field study has measured recommendation acceptance, additional income, emissions reduction or farmer satisfaction.

## Portfolio Talking Points (STAR)

- **Situation:** Residue reuse involves material properties, local feasibility, safety and processor access.
- **Task:** Make options legible and comparable for a farmer’s specific residue.
- **Action:** Create validated indicative data, deterministic cross-runtime TOPSIS ranking, a transparent impact model and an offline-capable user workflow.
- **Result / learning:** A tested end-to-end prototype with explicit limits. Real value depends on locally verified data, farmer trust, seasonality and processor logistics.