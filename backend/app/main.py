"""Pattern Observatory Audit Lab API v1 — local backend, NOT deployed.

Env: DATABASE_URL (default SQLite), API_KEY (optional; if set, mutations
require X-API-Key), CORS_ORIGINS (comma list), RATE_LIMIT_PER_MINUTE
(default 120, 0=off), PO_STATIC_API_DIR (dir with evidence/benchmark/modules.json).
Research/education only; aggregate data only; no patient data.
"""
import hmac
import json
import os
import time
from collections import defaultdict, deque
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

from .db import init_db, make_engine, make_session_factory
from .models import RESOURCES
from .schemas import RecordCreate, RecordList, RecordOut, RecordPatch

STATIC_NAMES = {"evidence": "evidence.json", "benchmark": "benchmark.json", "modules": "modules.json"}


def _static_dir() -> Path | None:
    env = os.environ.get("PO_STATIC_API_DIR")
    candidates = [Path(env)] if env else []
    here = Path(__file__).resolve()
    candidates += [here.parents[2] / "website" / "lab" / "api", Path("/app/static-api"), Path.cwd() / "static-api"]
    for c in candidates:
        if c and (c / "evidence.json").exists():
            return c
    return None


def _load_static(name: str) -> dict:
    d = _static_dir()
    if d is None:
        raise HTTPException(503, "Static API data not found; set PO_STATIC_API_DIR")
    return json.loads((d / STATIC_NAMES[name]).read_text(encoding="utf-8"))


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        resp = await call_next(request)
        resp.headers.setdefault("X-Content-Type-Options", "nosniff")
        resp.headers.setdefault("X-Frame-Options", "DENY")
        resp.headers.setdefault("Referrer-Policy", "no-referrer")
        resp.headers.setdefault("Cache-Control", "no-store")
        return resp


class RateLimitMiddleware(BaseHTTPMiddleware):
    """In-memory per-IP sliding window. Single-process only; use a gateway/Redis if scaled."""

    def __init__(self, app, per_minute: int):
        super().__init__(app)
        self.per_minute = per_minute
        self.hits: dict[str, deque] = defaultdict(deque)

    async def dispatch(self, request, call_next):
        if self.per_minute > 0 and request.url.path not in ("/health", "/ready"):
            ip = request.client.host if request.client else "unknown"
            now = time.monotonic()
            q = self.hits[ip]
            while q and q[0] < now - 60:
                q.popleft()
            if len(q) >= self.per_minute:
                return JSONResponse({"detail": "Rate limit exceeded"}, status_code=429,
                                    headers={"Retry-After": "60"})
            q.append(now)
        return await call_next(request)


def create_app(database_url: str | None = None, api_key: str | None = None,
               rate_limit_per_minute: int | None = None) -> FastAPI:
    engine = make_engine(database_url)
    init_db(engine)
    SessionLocal = make_session_factory(engine)
    key = api_key if api_key is not None else os.environ.get("API_KEY") or None
    limit = rate_limit_per_minute if rate_limit_per_minute is not None else int(
        os.environ.get("RATE_LIMIT_PER_MINUTE", "120"))

    app = FastAPI(title="Pattern Observatory Audit Lab API", version="1.0.0",
                  description="Research/education only. Aggregate data only.")
    app.state.engine = engine
    origins = [o.strip() for o in os.environ.get(
        "CORS_ORIGINS", "http://127.0.0.1:8000,http://localhost:8000").split(",") if o.strip()]
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST", "PATCH", "DELETE"],
                       allow_headers=["Content-Type", "X-API-Key"])
    app.add_middleware(RateLimitMiddleware, per_minute=limit)
    app.add_middleware(SecurityHeadersMiddleware)

    def get_db():
        with SessionLocal() as s:
            yield s

    def require_key(request: Request):
        if key is None:
            return
        supplied = request.headers.get("x-api-key", "")
        if not hmac.compare_digest(supplied, key):
            raise HTTPException(401, "Valid X-API-Key header required for mutations")

    @app.get("/health")
    def health():
        return {"status": "ok", "service": "pattern-observatory-audit-lab", "version": "1.0.0"}

    @app.get("/ready")
    def ready(db: Session = Depends(get_db)):
        try:
            db.execute(text("SELECT 1"))
        except Exception:
            raise HTTPException(503, "Database not ready")
        return {"status": "ready"}

    for name in STATIC_NAMES:
        app.add_api_route(f"/api/{name}", (lambda n=name: _load_static(n)), methods=["GET"],
                          summary=f"{name} (static snapshot)")

    def register(slug: str, model):
        @app.get(f"/api/{slug}", response_model=RecordList, summary=f"List {slug}")
        def list_records(db: Session = Depends(get_db), limit: int = Query(50, ge=1, le=100),
                         offset: int = Query(0, ge=0), status: str | None = None, q: str | None = None):
            stmt = select(model)
            if status:
                stmt = stmt.where(model.status == status)
            if q:
                stmt = stmt.where(model.title.ilike(f"%{q}%"))
            total = db.scalar(select(func.count()).select_from(stmt.subquery())) or 0
            items = db.scalars(stmt.order_by(model.created_at.desc(), model.id)
                               .limit(limit).offset(offset)).all()
            return {"items": items, "total": total, "limit": limit, "offset": offset}

        @app.post(f"/api/{slug}", response_model=RecordOut, status_code=201, summary=f"Create {slug}")
        def create_record(payload: RecordCreate, db: Session = Depends(get_db),
                          _=Depends(require_key)):
            obj = model(**payload.model_dump())
            db.add(obj)
            db.commit()
            db.refresh(obj)
            return obj

        @app.get(f"/api/{slug}/{{record_id}}", response_model=RecordOut, summary=f"Get {slug} record")
        def get_record(record_id: str, db: Session = Depends(get_db)):
            obj = db.get(model, record_id)
            if obj is None:
                raise HTTPException(404, "Not found")
            return obj

        @app.patch(f"/api/{slug}/{{record_id}}", response_model=RecordOut, summary=f"Update {slug} record")
        def patch_record(record_id: str, payload: RecordPatch, db: Session = Depends(get_db),
                         _=Depends(require_key)):
            obj = db.get(model, record_id)
            if obj is None:
                raise HTTPException(404, "Not found")
            for field, value in payload.model_dump(exclude_unset=True).items():
                if value is not None or field == "score":
                    setattr(obj, field, value)
            db.commit()
            db.refresh(obj)
            return obj

        @app.delete(f"/api/{slug}/{{record_id}}", status_code=204, summary=f"Delete {slug} record")
        def delete_record(record_id: str, db: Session = Depends(get_db), _=Depends(require_key)):
            obj = db.get(model, record_id)
            if obj is None:
                raise HTTPException(404, "Not found")
            db.delete(obj)
            db.commit()
            return Response(status_code=204)

    for slug, model in RESOURCES.items():
        register(slug, model)
    return app


app = create_app()
