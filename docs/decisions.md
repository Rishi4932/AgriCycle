# Decisions and Deviations

- **TOPSIS:** Use vector-normalized, weighted TOPSIS over seven benefit-oriented criteria. Hard safety, moisture, batch, logistics and season filters run before scoring.
- **Synthetic data:** Generate a repeatable 400-row dataset from deterministic integer arithmetic; label all rows synthetic and attach provenance/confidence.
- **Offline operation:** Try the FastAPI endpoint; on failure, run the same TypeScript engine in a Web Worker. The local UI marks Offline mode.
- **PDF export:** Generate a one-page text/vector action plan directly with jsPDF rather than rasterizing the DOM; use the browser print dialog only if PDF generation fails.
- **Development reload:** Limit Uvicorn reload watch roots to `apps/api` and `packages/data/generated`, and write generated files atomically only when their contents change. This avoids reload loops from `node_modules` and makes repeat seeding safe while the app is running.
- **Photo support:** The app remains fully usable without a model. A locally hosted checkpoint is not included; no photo is uploaded or sent to a third-party inference endpoint.
- **3D fallback:** Use procedural R3F scenes when WebGL is available; show accessible static alternatives for reduced motion, WebGL failure or error-boundary recovery.
- **Map:** Seed approximate synthetic locations and use public OSM tiles. Tile failures retain the demo network and display a message.
- **Runtime:** The API image uses Python 3.11 as requested. The available interactive terminal is Python 3.10; API tests were run there successfully, but a Python 3.11 local run remains unverified.
- **Lighthouse:** Local production preview scored 94 Performance, 100 Accessibility, 96 Best Practices and 91 SEO with Lighthouse 12.8.2. These desktop results do not certify lower-end devices or slower networks.
- **Dependency audit:** `npm audit --omit=dev` reports 13 advisories (6 moderate, 6 high, 1 critical). Suggested automatic fixes cross the requested Vite 5, React Router 6 and Tailwind 3 version boundaries or replace the pinned PDF stack; no forced major upgrades were applied. Reassess before deployment.
- **Translations:** English and Hindi resources support the shell, navigation and primary advisor/home/data/impact labels. Detailed copy is not fully translated yet.
- **Portfolio assets:** Playwright captures real home/advisor/impact screenshots under `docs/screenshots` during the e2e run.