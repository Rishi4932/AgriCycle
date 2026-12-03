# AgriCycle Architecture

## Runtime

The web app is a Vite 5 / React 18 / TypeScript 5 workspace. The recommendation engine and validated knowledge records are shared workspaces. The browser attempts the FastAPI API first; on any network/API failure it silently falls back to an equivalent TypeScript engine running in a Web Worker and exposes a small Offline mode indicator.

```mermaid
flowchart LR
  Farmer[Farmer input] --> Web[React web app]
  Web --> API[FastAPI]
  Web --> Worker[Engine Web Worker]
  API --> Py[Python TOPSIS engine]
  Worker --> TS[TypeScript TOPSIS engine]
  Py --> Data[Validated JSON knowledge base]
  TS --> Data
  Py --> Decision[Ranked pathways and impact]
  TS --> Decision
```

## Engine

TOPSIS uses seven criteria: suitability fit, estimated value, avoided emissions, effort/capital, time-to-product, processor distance, and safety risk. Non-benefit costs are transformed to benefit-oriented values before vector normalization. Hard filters run first and keep a reason for every excluded route. The engine is deterministic; ten shared fixtures assert that Python and TypeScript return identical pathway orderings.

All value and emissions figures are indicative planning defaults. The seeded dataset and processor network are synthetic/demo records. They must be replaced with verified local agronomy, market, logistics, emissions and processor-capacity data before real-world use.

## Compatibility decisions

- React 18.3.1 is paired with React Three Fiber 8 and Drei 9.
- Three.js is pinned to 0.160.x to match the R3F 8 ecosystem.
- Recharts 2 is used for compact standard charts; D3 Sankey is reserved for the flow visualization.
- MobileNet is optional and dynamically imported; photos remain in the browser and never reach the API.
- If WebGL is missing or reduced motion is requested, the hero and alchemy panels render static accessible descriptions.
- The development server proxies `/api` to port 8000. Set `VITE_API_URL` when web and API are hosted separately.
- Map tiles use OpenStreetMap's public tile service; if tiles fail, the page keeps the demo processor markers and shows a status message.

## Security and privacy

There is no analytics or tracking. Photo classification is local. Saved plans and editable targets are stored in browser local storage when available, with guarded fallbacks when storage is disabled. Contact intent is a demo-only local confirmation and sends no message.