"""Pure-stdlib input guards + error envelope. No FastAPI/SQLAlchemy imports,
so these are unit-testable even where the web deps are not installed."""
import json

MAX_TITLE, MAX_STATUS, MAX_BODY = 300, 80, 20_000
MAX_PAYLOAD_BYTES = 65_536        # serialised JSON size of `payload`
MAX_PAYLOAD_DEPTH = 8             # nested dict/list depth inside `payload`
MAX_PAYLOAD_KEYS = 500            # total dict keys inside `payload`
MAX_REQUEST_BYTES = 131_072       # whole request body (Content-Length guard)

_ERROR_CODES = {400: "bad_request", 401: "unauthorized", 403: "forbidden",
                404: "not_found", 405: "method_not_allowed",
                413: "payload_too_large", 422: "validation_error",
                429: "rate_limited", 503: "service_unavailable"}


def error_body(status: int, message: str, details=None) -> dict:
    """Consistent error envelope. `detail` is kept for backward compatibility
    (FastAPI's default shape); new clients should read `error`."""
    body = {"error": {"code": _ERROR_CODES.get(status, "http_error"),
                      "message": message, "status": status},
            "detail": details if details is not None else message}
    if details is not None:
        body["error"]["details"] = details
    return body


def escape_like(q: str) -> str:
    """Escape LIKE/ILIKE wildcards so user search text matches literally."""
    return q.replace("\\", "\\\\").replace("%", "\\%").replace("_", "\\_")


def _depth(value) -> int:
    if isinstance(value, dict):
        return 1 + max((_depth(v) for v in value.values()), default=0)
    if isinstance(value, list):
        return 1 + max((_depth(v) for v in value), default=0)
    return 0


def _key_count(value) -> int:
    if isinstance(value, dict):
        return len(value) + sum(_key_count(v) for v in value.values())
    if isinstance(value, list):
        return sum(_key_count(v) for v in value)
    return 0


def validate_payload(payload) -> dict:
    """Raise ValueError if payload is not a bounded JSON object."""
    if not isinstance(payload, dict):
        raise ValueError("payload must be a JSON object")
    if _depth(payload) > MAX_PAYLOAD_DEPTH:
        raise ValueError(f"payload nested deeper than {MAX_PAYLOAD_DEPTH} levels")
    if _key_count(payload) > MAX_PAYLOAD_KEYS:
        raise ValueError(f"payload has more than {MAX_PAYLOAD_KEYS} keys")
    try:
        size = len(json.dumps(payload, ensure_ascii=False).encode("utf-8"))
    except (TypeError, ValueError) as exc:
        raise ValueError("payload is not JSON-serialisable") from exc
    if size > MAX_PAYLOAD_BYTES:
        raise ValueError(f"payload serialises to {size} bytes; limit is {MAX_PAYLOAD_BYTES}")
    return payload
