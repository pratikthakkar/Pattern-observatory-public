# Audit Lab API v1 (static + local backend)

Research/education only. Aggregate data only — no patient/sample-level data, no diagnosis or
treatment advice. Local only: nothing here is deployed or pushed.

## Static files (no backend needed)
- `evidence.json` — derived from `../data/evidence-snapshot.json`; `provenance` block carries
  source (cBioPortal/TCGA PanCancer Atlas), `retrievedAt`, licence note, `aggregateOnly: true`;
  `schemaVersion`/`dataVersion` version the file. Per-study detail stays in the source snapshot.
- `benchmark.json` — **50 cases**: round 1 A–J from `../app.js` `CASES()` (5 synthetic A–D,J +
  5 real-aggregate E–I, values rendered from the snapshot) and round 2 K–Y (15 synthetic) from
  `../core.js`. `counts`, `provenance` (per-round source files) and `caveats` included.
- `modules.json` — 10 modules reconciled with `../app.js` `MODULES()` + lab README v1:
  **7 live-local** (Atlas, Arena, Notebook, Experiment Designer, Paper Audit, Ageing, Course)
  and **3 gated** (API, Expert Review Marketplace, Diagnostics Research Copilot — local
  preview/research only; invites, payments and diagnostics need approval + governance).
- `openapi.json` — OpenAPI 3.1 for static files + backend endpoints, incl. the `Error` envelope.

```bash
curl -s http://127.0.0.1:8000/lab/api/evidence.json | head -c 500   # if served statically
curl -s ./benchmark.json | head -c 300                              # or read the file directly
```

## Local backend (not deployed)
See `../../../backend/README.md` for the full runbook. Endpoints: `/health`, `/ready`,
`/api/evidence|benchmark|modules`, and CRUD on 7 resources:
`/api/audits|ledger|paper-audits|experiments|course-progress|expert-requests|monetisation-requests`
(list: `?limit=1..100&offset=&status=&q=`, `q` = literal title substring).

```bash
B=http://127.0.0.1:8000
curl -s $B/health
curl -s $B/api/benchmark | head -c 300
curl -s "$B/api/ledger?limit=10&status=open&q=audit"
curl -s -X POST $B/api/audits -H 'Content-Type: application/json' \
  -d '{"title":"MTAP missing-page audit","status":"open","score":42,"body":"Falsification: ...","payload":{"gene":"MTAP"}}'
curl -s -X POST $B/api/paper-audits -H 'Content-Type: application/json' \
  -d '{"title":"Paper claim audit","status":"open","score":65,"payload":{"doi":"10.0000/example"}}'
curl -s -X POST $B/api/expert-requests -H 'Content-Type: application/json' \
  -d '{"title":"Review request: missing-page audit","status":"open","body":"Builder only; no expert contacted."}'
curl -s -X POST $B/api/monetisation-requests -H 'Content-Type: application/json' \
  -d '{"title":"Pro tier interest","status":"open","body":"Pricing question (no payment taken).","payload":{"plan":"pro","seats":5}}'
curl -s -X PATCH $B/api/audits/<id> -H 'Content-Type: application/json' -d '{"status":"done","score":90}'
curl -s -X PATCH $B/api/audits/<id> -H 'Content-Type: application/json' -d '{"score":null}'  # clear score
curl -s -X DELETE $B/api/audits/<id>
# If API_KEY is set on the backend, mutations need: -H 'X-API-Key: <key-from-env>'
```

Limits: title ≤300 non-blank, status ≤80, score 0..100 or null, body ≤20000 chars,
payload ≤65536 serialised bytes / depth ≤8 / ≤500 keys, whole request ≤131072 bytes.
PATCH null clears `score` only; empty `{}` is a no-op.

### Error examples (one envelope; `detail` kept for compatibility)
```json
{"error":{"code":"not_found","message":"Not found","status":404},"detail":"Not found"}
{"error":{"code":"unauthorized","message":"Valid X-API-Key header required for mutations","status":401},"detail":"..."}
{"error":{"code":"validation_error","message":"Validation error","status":422,"details":[{"loc":["body","score"],"msg":"Input should be less than or equal to 100","type":"less_than_equal"}]},"detail":[...]}
{"error":{"code":"payload_too_large","message":"Request body over 131072 bytes","status":413},"detail":"..."}
{"error":{"code":"rate_limited","message":"Rate limit exceeded","status":429},"detail":"Rate limit exceeded"}
```

## Frontend config: `window.PO_API_BASE`
The static lab works with no backend. To point a future frontend build at a backend, set
**before** `app.js` loads (see `../config.js`):

```html
<script>window.PO_API_BASE = "http://127.0.0.1:8000";</script>
<script src="app.js"></script>
```

Default/unset = static mode (`api/*.json` + browser-local ledger). Do not put API keys in
frontend code.

## Licence / caveats
- Repo licence is **undecided** (`LICENCE-STATUS.md`): no reuse rights granted yet beyond viewing.
- Evidence: TCGA via cBioPortal public research data — check cBioPortal/TCGA data-use terms
  before redistribution beyond aggregate counts.
- Pan-cancer pooling mixes cancer types: orientation only. Frequency proves neither selectivity,
  safety, delivery nor benefit. Denominators differ by assay.
