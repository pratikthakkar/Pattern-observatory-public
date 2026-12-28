import pytest
from fastapi.testclient import TestClient

from app.main import create_app

RESOURCES = ["audits", "ledger", "paper-audits", "experiments", "course-progress",
             "expert-requests", "monetisation-requests"]


@pytest.fixture()
def client(tmp_path):
    app = create_app(database_url=f"sqlite:///{tmp_path}/test.db", api_key=None, rate_limit_per_minute=0)
    with TestClient(app) as c:
        yield c


def make(client, slug, **kw):
    r = client.post(f"/api/{slug}", json={"title": kw.pop("title", f"{slug} one"), **kw})
    assert r.status_code == 201, r.text
    return r.json()


def test_health_ready_and_static_provenance(client):
    h = client.get("/health").json()
    assert h["status"] == "ok" and h["apiVersion"] == "v1"
    assert h["resources"] == sorted(RESOURCES)
    assert client.get("/ready").json() == {"status": "ready", "database": "ok"}
    ev = client.get("/api/evidence").json()
    assert len(ev["genes"]) == 10 and ev["studyCount"] == 32 and ev["totalSamples"] == 10967
    assert ev["provenance"]["aggregateOnly"] is True and ev["provenance"]["retrievedAt"]
    assert "cBioPortal" in ev["provenance"]["sourceName"] and ev["caveats"]
    bench = client.get("/api/benchmark").json()
    assert bench["counts"] == {"total": 100, "round1": 10, "round2": 15, "round3": 25, "round4": 25, "round5": 25,
                                "synthetic": 95, "realAggregate": 5}
    assert len(bench["cases"]) == 100
    assert [c["id"] for c in bench["cases"][:25]] == [chr(c) for c in range(ord("A"), ord("Y") + 1)]
    assert [c["id"] for c in bench["cases"][25:50]] == [f"R3-{i:02d}" for i in range(1, 26)]
    assert [c["id"] for c in bench["cases"][50:75]] == [f"R4-{i:02d}" for i in range(1, 26)]
    assert [c["id"] for c in bench["cases"][75:]] == [f"R5-{i:02d}" for i in range(1, 26)]
    mods = client.get("/api/modules").json()
    assert mods["counts"] == {"total": 10, "live": 7, "gated": 3}
    gated = {m["name"] for m in mods["modules"] if m["status"] == "gated"}
    assert gated == {"API", "Expert Review Marketplace", "Diagnostics Research Copilot"}


@pytest.mark.parametrize("slug", RESOURCES)
def test_crud_roundtrip(client, slug):
    rec = make(client, slug, status="open", score=42, body="falsification: ...", payload={"k": 1})
    assert rec["created_at"] and rec["updated_at"] >= rec["created_at"]
    assert client.get(f"/api/{slug}/{rec['id']}").json()["title"] == f"{slug} one"
    patched = client.patch(f"/api/{slug}/{rec['id']}", json={"status": "done", "score": 90}).json()
    assert patched["status"] == "done" and patched["score"] == 90
    assert patched["updated_at"] >= rec["updated_at"]
    lst = client.get(f"/api/{slug}", params={"status": "done", "q": slug, "limit": 10}).json()
    assert lst["total"] == 1 and lst["items"][0]["id"] == rec["id"]
    assert client.get(f"/api/{slug}", params={"status": "open"}).json()["total"] == 0
    assert client.delete(f"/api/{slug}/{rec['id']}").status_code == 204
    assert client.get(f"/api/{slug}/{rec['id']}").status_code == 404


@pytest.mark.parametrize("slug", RESOURCES)
def test_missing_record_404_envelope(client, slug):
    for resp in (client.get(f"/api/{slug}/nope"),
                 client.patch(f"/api/{slug}/nope", json={"status": "x"}),
                 client.delete(f"/api/{slug}/nope")):
        assert resp.status_code == 404
        assert resp.json()["error"]["code"] == "not_found"
        assert resp.json()["detail"] == "Not found"  # backward-compatible field
    assert client.get("/api/not-a-resource").status_code == 404


def test_validation_boundaries(client):
    post = lambda body: client.post("/api/audits", json=body)  # noqa: E731
    assert post({}).status_code == 422
    assert post({"title": ""}).status_code == 422
    assert post({"title": "   "}).status_code == 422            # blank after strip
    assert post({"title": "x" * 300}).status_code == 201
    assert post({"title": "x" * 301}).status_code == 422
    assert post({"title": "x", "status": "s" * 80}).status_code == 201
    assert post({"title": "x", "status": "s" * 81}).status_code == 422
    assert post({"title": "x", "status": "  "}).status_code == 422
    assert post({"title": "x", "score": 0}).status_code == 201
    assert post({"title": "x", "score": 100}).status_code == 201
    assert post({"title": "x", "score": -0.1}).status_code == 422
    assert post({"title": "x", "score": 100.1}).status_code == 422
    assert post({"title": "x", "score": "high"}).status_code == 422
    assert post({"title": "x", "body": "b" * 20000}).status_code == 201
    assert post({"title": "x", "body": "b" * 20001}).status_code == 422
    assert post({"title": "x", "bogus": 1}).status_code == 422  # unknown field
    assert post({"title": 42}).status_code == 422
    assert post({"title": "  padded  "}).json()["title"] == "padded"
    err = post({}).json()
    assert err["error"]["code"] == "validation_error" and err["error"]["details"]


def test_payload_guards(client):
    post = lambda p: client.post("/api/audits", json={"title": "x", "payload": p})  # noqa: E731
    assert post({"a": {"b": {"c": 1}}}).status_code == 201
    deep = cur = {}
    for _ in range(12):
        cur["n"] = {}; cur = cur["n"]
    assert post(deep).status_code == 422                        # depth > 8
    assert post({f"k{i}": i for i in range(501)}).status_code == 422   # keys > 500
    assert post({"blob": "y" * 70000}).status_code == 422       # serialised > 64 KiB
    assert post([1, 2]).status_code == 422                      # payload must be object
    assert client.post("/api/audits", json={"title": "x", "body": "b" * 200000}).status_code == 413


def test_patch_semantics(client):
    rec = make(client, "audits", score=55)
    same = client.patch(f"/api/audits/{rec['id']}", json={}).json()
    assert same["updated_at"] == rec["updated_at"]              # empty patch = no-op
    cleared = client.patch(f"/api/audits/{rec['id']}", json={"score": None}).json()
    assert cleared["score"] is None                             # null clears score only
    for field in ("title", "status", "body", "payload"):
        assert client.patch(f"/api/audits/{rec['id']}", json={field: None}).status_code == 422
    assert client.patch(f"/api/audits/{rec['id']}", json={"bogus": 1}).status_code == 422
    assert client.patch(f"/api/audits/{rec['id']}", json={"score": 101}).status_code == 422


def test_pagination_filter_search(client):
    for i in range(5):
        make(client, "ledger", title=f"Entry {i}", status="open" if i % 2 else "done")
    page = client.get("/api/ledger", params={"limit": 2, "offset": 2}).json()
    assert page["total"] == 5 and len(page["items"]) == 2 and page["limit"] == 2
    assert client.get("/api/ledger", params={"limit": 100}).json()["total"] == 5
    assert client.get("/api/ledger", params={"offset": 99}).json()["items"] == []
    for bad in ({"limit": 0}, {"limit": 101}, {"offset": -1}, {"limit": "x"}):
        assert client.get("/api/ledger", params=bad).status_code == 422
    assert client.get("/api/ledger", params={"status": "done"}).json()["total"] == 3
    assert client.get("/api/ledger", params={"q": "entry 3"}).json()["total"] == 1  # case-insensitive
    assert client.get("/api/ledger", params={"q": "missing"}).json()["total"] == 0


def test_search_wildcards_are_literal(client):
    make(client, "audits", title="100% coverage_plan")
    make(client, "audits", title="1000 coverageXplan")
    assert client.get("/api/audits", params={"q": "100%"}).json()["total"] == 1
    assert client.get("/api/audits", params={"q": "coverage_plan"}).json()["total"] == 1
    assert client.get("/api/audits", params={"q": "%"}).json()["total"] == 1


def test_auth_all_mutations_all_resources(tmp_path):
    app = create_app(database_url=f"sqlite:///{tmp_path}/auth.db", api_key="test-key",
                     rate_limit_per_minute=0)
    with TestClient(app) as c:
        for slug in RESOURCES:
            assert c.get(f"/api/{slug}").status_code == 200      # reads stay open
            assert c.post(f"/api/{slug}", json={"title": "x"}).status_code == 401
            assert c.post(f"/api/{slug}", json={"title": "x"},
                          headers={"X-API-Key": "wrong"}).status_code == 401
            r = c.post(f"/api/{slug}", json={"title": "x"}, headers={"X-API-Key": "test-key"})
            assert r.status_code == 201, r.text
            rid = r.json()["id"]
            assert c.patch(f"/api/{slug}/{rid}", json={"status": "y"}).status_code == 401
            assert c.patch(f"/api/{slug}/{rid}", json={"status": "y"},
                           headers={"X-API-Key": "test-key"}).status_code == 200
            assert c.delete(f"/api/{slug}/{rid}").status_code == 401
            assert c.delete(f"/api/{slug}/{rid}",
                            headers={"X-API-Key": "test-key"}).status_code == 204
        err = c.post("/api/audits", json={"title": "x"}).json()
        assert err["error"]["code"] == "unauthorized"


def test_rate_limit(tmp_path):
    app = create_app(database_url=f"sqlite:///{tmp_path}/rl.db", api_key=None, rate_limit_per_minute=2)
    with TestClient(app) as c:
        assert c.get("/api/audits").status_code == 200
        assert c.get("/api/audits").status_code == 200
        r = c.get("/api/audits")
        assert r.status_code == 429 and r.headers["retry-after"] == "60"
        assert r.json()["error"]["code"] == "rate_limited"
        assert c.get("/health").status_code == 200  # exempt
        assert c.get("/ready").status_code == 200   # exempt


def test_security_headers_everywhere(client):
    for resp in (client.get("/health"), client.get("/api/audits"),
                 client.get("/api/audits/nope"), client.post("/api/audits", json={})):
        assert resp.headers["x-content-type-options"] == "nosniff"
        assert resp.headers["x-frame-options"] == "DENY"
        assert resp.headers["referrer-policy"] == "no-referrer"
        assert resp.headers["cache-control"] == "no-store"


def test_cors_allowed_and_denied(client):
    ok = client.get("/api/audits", headers={"Origin": "http://127.0.0.1:8000"})
    assert ok.headers.get("access-control-allow-origin") == "http://127.0.0.1:8000"
    denied = client.get("/api/audits", headers={"Origin": "https://evil.example"})
    assert "access-control-allow-origin" not in denied.headers
    pre = client.options("/api/audits", headers={
        "Origin": "http://127.0.0.1:8000", "Access-Control-Request-Method": "POST"})
    assert pre.status_code == 200 and "POST" in pre.headers["access-control-allow-methods"]
    pre_denied = client.options("/api/audits", headers={
        "Origin": "https://evil.example", "Access-Control-Request-Method": "POST"})
    assert "access-control-allow-origin" not in pre_denied.headers
