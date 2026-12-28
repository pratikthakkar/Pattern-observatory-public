"""Pattern Observatory Audit Lab API v1 — local backend, NOT deployed.

Env: DATABASE_URL (default SQLite), API_KEY (optional; if set, mutations
require X-API-Key), CORS_ORIGINS (comma list), RATE_LIMIT_PER_MINUTE
(default 120, 0=off), PO_STATIC_API_DIR (dir with evidence/benchmark/modules.json).
Research/education only; aggregate data only; no patient data.

Errors use one envelope: {"error": {"code", "message", "status"[, "details"]},
"detail": <same message, or validation list>} — `detail` kept for compatibility.
"""
import hmac
import json
import os
import time
from collections import defaultdict, deque
from pathlib import Path

from fastapi import Depends, FastAPI, HTTPException, Query, Request, Response
from fastapi.exceptions import RequestValidationError
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy import func, select, text
from sqlalchemy.orm import Session
from starlette.exceptions import HTTPException as StarletteHTTPException
from starlette.middleware.base import BaseHTTPMiddleware
from starlette.responses import JSONResponse

from .db import init_db, make_engine, make_session_factory
from .guards import MAX_REQUEST_BYTES, error_body, escape_like
from .models import RESOURCES, utcnow
from .schemas import RecordCreate, RecordList, RecordOut, RecordPatch

STATIC_NAMES = {"evidence": "evidence.json", "benchmark": "benchmark.json", "modules": "modules.json"}
SECURITY_HEADERS = {"X-Content-Type-Options": "nosniff", "X-Frame-Options": "DENY",
                    "Referrer-Policy": "no-referrer", "Cache-Control": "no-store"}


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
    try:
        return json.loads((d / STATIC_NAMES[name]).read_text(encoding="utf-8"))
    except (OSError, json.JSONDecodeError):
        raise HTTPException(503, f"Static API data {STATIC_NAMES[name]} unreadable")


class SecurityHeadersMiddleware(BaseHTTPMiddleware):
    async def dispatch(self, request, call_next):
        resp = await call_next(request)
        for k, v in SECURITY_HEADERS.items():
            resp.headers.setdefault(k, v)
        return resp


class BodySizeMiddleware(BaseHTTPMiddleware):
    """Reject oversized bodies by Content-Length before parsing. Chunked
    bodies without a length still hit the per-field limits in schemas.py;
    a gateway limit is required before any deployment."""

    async def dispatch(self, request, call_next):
        length = request.headers.get("content-length")
        if length and length.isdigit() and int(length) > MAX_REQUEST_BYTES:
            return JSONResponse(error_body(413, f"Request body over {MAX_REQUEST_BYTES} bytes"),
                                status_code=413, headers=SECURITY_HEADERS)
        return await call_next(request)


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
                return JSONResponse(error_body(429, "Rate limit exceeded"), status_code=429,
                                    headers={**SECURITY_HEADERS, "Retry-After": "60"})
            q.append(now)
        return await call_next(request)


def create_app(database_url: str | None = None, api_key: str | None = "",
               rate_limit_per_minute: int | None = None) -> FastAPI:
    """api_key: "" (default) = read API_KEY env; None = explicitly open local
    dev (ignores env, for tests); any other string = require that key."""
    engine = make_engine(database_url)
    init_db(engine)
    SessionLocal = make_session_factory(engine)
    key = (os.environ.get("API_KEY") or None) if api_key == "" else api_key
    limit = rate_limit_per_minute if rate_limit_per_minute is not None else int(
        os.environ.get("RATE_LIMIT_PER_MINUTE", "120"))

    app = FastAPI(title="Pattern Observatory Audit Lab API", version="1.0.0",
                  description="Research/education only. Aggregate data only.")
    app.state.engine = engine
    origins = [o.strip() for o in os.environ.get(
        "CORS_ORIGINS", "http://127.0.0.1:8000,http://localhost:8000").split(",") if o.strip()]
    # Last added = outermost: CORS outside so error responses still carry CORS
    # headers for allowed origins; 413/429 add security headers themselves.
    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(RateLimitMiddleware, per_minute=limit)
    app.add_middleware(BodySizeMiddleware)
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST", "PATCH", "DELETE"],
                       allow_headers=["Content-Type", "X-API-Key"])

    @app.exception_handler(StarletteHTTPException)
    async def http_error(request: Request, exc: StarletteHTTPException):
        return JSONResponse(error_body(exc.status_code, str(exc.detail)),
                            status_code=exc.status_code, headers=getattr(exc, "headers", None) or {})

    @app.exception_handler(RequestValidationError)
    async def validation_error(request: Request, exc: RequestValidationError):
        details = [{"loc": list(e["loc"]), "msg": e["msg"], "type": e["type"]} for e in exc.errors()]
        return JSONResponse(error_body(422, "Validation error", details), status_code=422)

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
        return {"status": "ok", "service": "pattern-observatory-audit-lab", "version": "1.0.0",
                "apiVersion": "v1", "resources": sorted(RESOURCES), "static": sorted(STATIC_NAMES)}

    @app.get("/ready")
    def ready(db: Session = Depends(get_db)):
        try:
            db.execute(text("SELECT 1"))
        except Exception:
            raise HTTPException(503, "Database not ready")
        return {"status": "ready", "database": "ok"}

    for name in STATIC_NAMES:
        app.add_api_route(f"/api/{name}", (lambda n=name: _load_static(n)), methods=["GET"],
                          summary=f"{name} (static snapshot)")

    def register(slug: str, model):
        @app.get(f"/api/{slug}", response_model=RecordList, summary=f"List {slug}")
        def list_records(db: Session = Depends(get_db), limit: int = Query(50, ge=1, le=100),
                         offset: int = Query(0, ge=0), status: str | None = Query(None, max_length=80),
                         q: str | None = Query(None, max_length=300)):
            stmt = select(model)
            if status:
                stmt = stmt.where(model.status == status)
            if q:
                # Literal substring search: % and _ in q are not wildcards.
                stmt = stmt.where(model.title.ilike(f"%{escape_like(q)}%", escape="\\"))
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
            data = payload.model_dump(exclude_unset=True)
            if data:  # empty patch {} is a no-op: updated_at must not move
                for field, value in data.items():
                    setattr(obj, field, value)  # score=None clears; other nulls are 422 upstream
                obj.updated_at = utcnow()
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
