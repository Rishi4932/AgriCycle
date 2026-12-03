# Requirements Traceability

| Requirement area | Implementation |
|---|---|
| Identity, problem and solution | `apps/web/src/pages/Home.tsx`, `Story.tsx`, `README.md` |
| Living Loop vision | `apps/web/src/components/three/LivingLoop.tsx`, shared footer |
| 8-step roadmap | Shared rail in `apps/web/src/components/layout/SiteLayout.tsx`; routes in `apps/web/src/App.tsx`; `/case-study` roadmap |
| KPI tree and targets | `apps/web/src/pages/Metrics.tsx` |
| Dataset explorer | `apps/web/src/pages/Explore.tsx`; generator `packages/data/scripts/seed.ts` |
| Data story and Sankey | `apps/web/src/pages/Story.tsx`, `apps/web/src/components/charts/SankeyDiagram.tsx` |
| Solution architecture | `apps/web/src/pages/Architecture.tsx` |
| Advisor and explainability | `apps/web/src/pages/Advisor.tsx`, `apps/web/src/components/advisor/PathwayCard.tsx`, `packages/engine/src/index.ts` |
| Impact, stakeholders and scenarios | `apps/web/src/pages/Impact.tsx`, `packages/engine/src/index.ts` |
| Plan to scale and processors | `apps/web/src/pages/Scale.tsx`, `apps/web/src/components/map/ProcessorMap.tsx` |
| Six portfolio blocks | `apps/web/src/pages/CaseStudy.tsx` |
| Knowledge schemas and generated data | `packages/data/src/schemas.ts`, `packages/data/src/index.ts`, `packages/data/generated/` |
| API and health | `apps/api/main.py`, `apps/api/engine.py`, `apps/api/schemas.py` |
| Engine parity | `packages/engine/scripts/parity.ts`, `apps/api/tests/test_parity.py`, `packages/data/generated/parity-fixtures.json` |
| Offline and PWA | `apps/web/src/lib/api.ts`, `apps/web/src/workers/engine.worker.ts`, `apps/web/vite.config.ts` |
| Unit, API and browser tests | `packages/engine/src/index.test.ts`, `apps/web/src/components/ui/PathwayCard.test.tsx`, `apps/api/tests/`, `e2e/` |
| Assumptions and demo script | `docs/assumptions.md`, `docs/data-dictionary.md`, `docs/demo-script.md` |
| Containers and deployment | `docker-compose.yml`, `apps/api/Dockerfile`, `apps/web/Dockerfile`, `apps/web/nginx.conf`, `vercel.json` |

Known deviations are recorded in `docs/decisions.md`: the full UI translation pass, locally hosted photo model, physically accurate residue morph, OSM offline tiles and external Lighthouse thresholds remain follow-up validation/work.