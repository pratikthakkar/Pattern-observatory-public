# Audit Lab backend v1 — local only, NOT deployed

FastAPI + SQLAlchemy. SQLite by default; Postgres via `DATABASE_URL`. No accounts, no patient data, no secrets in repo.

## Run (SQLite)
```bash
cd backend
python3 -m venv /tmp/po-venv && /tmp/po-venv/bin/pip install -r requirements-dev.txt
/tmp/po-venv/bin/uvicorn app.main:app --host 127.0.0.1 --port 8000
curl -s http://127.0.0.1:8000/health
curl -s http://127.0.0.1:8000/api/evidence | head -c 400
```
Tables auto-create on startup (`create_all`). Migrations: `DATABASE_URL=... alembic upgrade head` (config `alembic.ini`, revisions in `migrations/`).

## Run (Docker Compose, isolated)
```bash
cd backend && cp .env.example .env   # set a real POSTGRES_PASSWORD + API_KEY in .env only
docker compose up --build           # api on 127.0.0.1:8000, Postgres unpublished, resource limits set
```

## API
- `GET /health`, `GET /ready` (DB check)
- `GET /api/evidence|benchmark|modules` (from `../website/lab/api/*.json`, override `PO_STATIC_API_DIR`)
- CRUD: `/api/audits|ledger|paper-audits|experiments|course-progress|expert-requests`
  - `GET ?limit=1..100&offset=&status=&q=` → `{items,total,limit,offset}`
  - `POST` (201), `GET /{id}`, `PATCH /{id}`, `DELETE /{id}` (204)
  - Body: `{title (required), status="open", score 0..100|null, body, payload:{}}` — unknown fields rejected (422).
- OpenAPI: `../website/lab/api/openapi.json` and live `/docs` when running.

## Auth / security
- `API_KEY` unset = open local dev. Set = mutations require `X-API-Key` (constant-time compare); reads stay open. No fake accounts. Never put the key in frontend code.
- Security headers, CORS allowlist (`CORS_ORIGINS`), in-memory per-IP rate limit (`RATE_LIMIT_PER_MINUTE`, default 120; single-process only — gateway/Redis if ever scaled).
- Frontend: set `window.PO_API_BASE="http://127.0.0.1:8000"` before `app.js`; unset = static mode. See `../website/lab/api/README.md`.

## Tests
```bash
cd backend && /tmp/po-venv/bin/python -m pytest tests/ -q
```

## Backup
- SQLite: stop app, copy `data/audit_lab.db`. Postgres: `docker compose exec postgres pg_dump -U auditlab auditlab > backup.sql` (restore with `psql`). Test restores; keep backups encrypted/off-repo.

## Before any deployment (separate approval required)
Real auth/accounts, TLS, secret management, persistent rate limiting, audit log, data-retention/privacy review, licence decision. Research/education only.
