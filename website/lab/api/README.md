# Audit Lab API v1 (static + local backend)

Research/education only. Aggregate data only — no patient/sample-level data, no diagnosis or treatment advice.

## Static files (no backend needed)
- `evidence.json` — derived from `../data/evidence-snapshot.json` (provenance, definitions, licence note preserved; per-study detail stays in the source snapshot).
- `benchmark.json` — 10 cases extracted from `../app.js` `CASES()`, aggregate values rendered from the snapshot. 5 synthetic (A–D, J), 5 real-aggregate (E–I).
- `modules.json` — 10 modules from `../app.js` `MODULES()`; `status: live` (3, Live in v0) or `gated` (7, Next/Later), original `v0Label` preserved.
- `openapi.json` — OpenAPI 3.1 for static files + backend endpoints.

```bash
curl -s http://127.0.0.1:8000/lab/api/evidence.json | head -c 500
# or, once deployed (not yet): curl -s https://<site>/lab/api/benchmark.json
```

## Local backend (not deployed)
See `../../../backend/README.md`. Endpoints: `/health`, `/ready`, `/api/evidence|benchmark|modules`, CRUD `/api/audits|ledger|paper-audits|experiments|course-progress|expert-requests` (list: `?limit=&offset=&status=&q=`).

```bash
curl -s http://127.0.0.1:8000/health
curl -s http://127.0.0.1:8000/api/evidence
curl -s -X POST http://127.0.0.1:8000/api/audits -H 'Content-Type: application/json' \
  -d '{"title":"MTAP missing-page audit","status":"open","score":42,"body":"Falsification: ..."}'
# If API_KEY is set on the backend, mutations need: -H 'X-API-Key: <key>'
```

## Frontend config: `window.PO_API_BASE`
The static lab works with no backend. To point a future frontend build at a backend, set **before** `app.js` loads:

```html
<script>window.PO_API_BASE = "http://127.0.0.1:8000";</script>
<script src="app.js"></script>
```

Default/unset = static mode (use `api/*.json` + browser-local ledger). No code in v0 depends on the backend; do not put API keys in frontend code.

## Licence / caveats
- Repo licence is **undecided** (`LICENCE-STATUS.md`): no reuse rights granted yet beyond viewing.
- Evidence: TCGA via cBioPortal public research data — check cBioPortal/TCGA data-use terms before redistribution beyond aggregate counts.
- Pan-cancer pooling mixes cancer types: orientation only. Frequency proves neither selectivity, safety, delivery nor benefit. Denominators differ by assay.
