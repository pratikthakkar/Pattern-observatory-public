# Audit Lab backend v1 — local only, NOT deployed

FastAPI + SQLAlchemy. SQLite by default; Postgres via `DATABASE_URL`. No accounts, no patient
data, no secrets in repo. Deployment (VPS/Docker/subdomain/payments) needs separate approval.

## Run (SQLite)
```bash
cd backend
python3 -m venv /tmp/po-venv && /tmp/po-venv/bin/pip install -r requirements-dev.txt
/tmp/po-venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
curl -s http://127.0.0.1:8000/health
curl -s http://127.0.0.1:8000/ready
curl -s http://127.0.0.1:8000/api/evidence | head -c 400
```
Tables auto-create on startup (`create_all`). Alembic migrations live in `migrations/`
(`DATABASE_URL=... /tmp/po-venv/bin/alembic upgrade head`) for schema evolution.

## Run (Docker Compose, isolated)
```bash
cd backend && cp .env.example .env   # set a real POSTGRES_PASSWORD + API_KEY in .env only
docker compose up --build           # api on 127.0.0.1:8000, Postgres unpublished, resource limits set
```

## Configuration (env)
| Var | Default | Meaning |
|---|---|---|
| `DATABASE_URL` | `sqlite:///./data/audit_lab.db` | SQLite file or `postgresql+psycopg://...` |
| `API_KEY` | unset = open local dev | If set, mutations require `X-API-Key`; reads stay open |
| `CORS_ORIGINS` | `http://127.0.0.1:8000,http://localhost:8000` | Comma list of allowed origins |
| `RATE_LIMIT_PER_MINUTE` | `120` (`0` = off) | Per-IP sliding window; `/health`,`/ready` exempt |
| `PO_STATIC_API_DIR` | `../website/lab/api` | Dir holding evidence/benchmark/modules.json |

## API
- `GET /health` → status, version, resource + static lists. `GET /ready` → DB check (`503` if down).
- `GET /api/evidence|benchmark|modules` — static snapshots with `provenance`/`counts` fields
  (benchmark: 25 cases, round 1 A–J + round 2 K–Y; modules: 7 live-local, 3 gated).
- CRUD resources (7): `/api/audits|ledger|paper-audits|experiments|course-progress|expert-requests|monetisation-requests`
  - `GET ?limit=1..100&offset=&status=&q=` → `{items,total,limit,offset}`; `q` is a literal
    case-insensitive substring on title (`%`/`_` are not wildcards).
  - `POST` (201), `GET /{id}`, `PATCH /{id}`, `DELETE /{id}` (204).
  - Body: `{title (required, ≤300, non-blank), status="open" (≤80), score 0..100|null,
    body (≤20000), payload:{}}` — unknown fields rejected (422).
  - `payload` limits: ≤65536 serialised bytes, depth ≤8, ≤500 keys. Whole request ≤131072 bytes (413).
  - `PATCH`: omit a field to leave it; explicit `null` clears `score` only (null elsewhere = 422);
    empty `{}` is a no-op and does not move `updated_at`.
- OpenAPI: `../website/lab/api/openapi.json` and live `/docs` when running.

### Curl examples
```bash
B=http://127.0.0.1:8000
curl -s $B/api/audits?limit=10\&status=open\&q=mtap
curl -s -X POST $B/api/audits -H 'Content-Type: application/json' \
  -d '{"title":"MTAP missing-page audit","status":"open","score":42,"body":"Falsification: ...","payload":{"gene":"MTAP"}}'
curl -s -X POST $B/api/monetisation-requests -H 'Content-Type: application/json' \
  -d '{"title":"Pro tier interest","status":"open","body":"Team workspace pricing question (no payment taken).","payload":{"plan":"pro","seats":5}}'
curl -s -X PATCH $B/api/audits/<id> -H 'Content-Type: application/json' -d '{"score":null}'   # clear score
curl -s -X DELETE $B/api/audits/<id>
# If API_KEY is set, add to every mutation:  -H 'X-API-Key: <key-from-env>'
```

### Errors (one envelope; `detail` kept for compatibility)
```json
{"error":{"code":"not_found","message":"Not found","status":404},"detail":"Not found"}
{"error":{"code":"unauthorized","message":"Valid X-API-Key header required for mutations","status":401},"detail":"..."}
{"error":{"code":"validation_error","message":"Validation error","status":422,"details":[{"loc":["body","title"],"msg":"Field required","type":"missing"}]},"detail":[...]}
{"error":{"code":"payload_too_large","message":"Request body over 131072 bytes","status":413},"detail":"..."}
{"error":{"code":"rate_limited","message":"Rate limit exceeded","status":429},"detail":"Rate limit exceeded"}
```

## Auth / security
- `API_KEY` unset = open local dev. Set = mutations require `X-API-Key` (constant-time compare);
  reads stay open. No fake accounts. Never put the key in frontend code or the repo.
- Security headers on every response, CORS allowlist, in-memory per-IP rate limit
  (single-process only — gateway/Redis if ever scaled), request/payload size+depth guards.
- Frontend: `window.PO_API_BASE` unset = static mode. See `../website/lab/api/README.md`.

## Tests
```bash
cd backend && /tmp/po-venv/bin/python -m pytest tests/ -q
```
`tests/test_static_contract.py` is stdlib-only (static JSON/OpenAPI/docs/guards) and also runs
without FastAPI installed; `tests/test_api.py` needs the venv above.

## Backup / restore
- SQLite: stop the app, copy `data/audit_lab.db` (plus `-wal`/`-shm` if present). Restore: stop
  app, put the copy back, start, check `/ready` and a list endpoint.
- Postgres: `docker compose exec postgres pg_dump -U auditlab auditlab > backup.sql`;
  restore into an empty DB with `psql -U auditlab auditlab < backup.sql`, then check `/ready`.
- Test restores on a throwaway copy; keep backups encrypted and off-repo. Static `api/*.json`
  is versioned in the repo — no backup needed beyond git.

## Health checks
`curl -s $B/health` (process up, lists resources) and `curl -s $B/ready` (DB reachable).
Static sanity: `curl -s $B/api/benchmark | head -c 300` should show `"total": 25` in counts.

## Troubleshooting
| Symptom | Likely cause / fix |
|---|---|
| `503 Static API data not found` | Run from repo layout or set `PO_STATIC_API_DIR` to `website/lab/api` |
| `401 unauthorized` on POST/PATCH/DELETE | `API_KEY` is set; send matching `X-API-Key` header |
| `429 rate_limited` | Over `RATE_LIMIT_PER_MINUTE`; wait 60s or raise it for local testing |
| `413 payload_too_large` | Body >131072 bytes; shrink `body`/`payload` (payload cap 65536) |
| `422 validation_error` | Read `error.details[].loc/msg`; common: blank/overlong title, score outside 0..100, unknown field, null in PATCH (except score) |
| Browser CORS error | Origin not in `CORS_ORIGINS`; add the exact scheme://host:port |
| `ModuleNotFoundError: fastapi` | Venv not created/activated; see Run above (needs network once to install) |
| Port 8000 in use | Pick another `--port` and update `CORS_ORIGINS`/`PO_API_BASE` to match |
| SQLite `database is locked` | Another process holds the DB; stop it, avoid concurrent writers |

## Before any deployment (separate approval required)
Real auth/accounts, TLS, secret management, persistent rate limiting, audit log,
data-retention/privacy review, licence decision, gateway body-size limit. Research/education only.
