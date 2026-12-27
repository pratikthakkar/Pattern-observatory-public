import pytest
from fastapi.testclient import TestClient

from app.main import create_app

RESOURCES = ["audits", "ledger", "paper-audits", "experiments", "course-progress", "expert-requests"]


@pytest.fixture()
def client(tmp_path):
    app = create_app(database_url=f"sqlite:///{tmp_path}/test.db", api_key=None, rate_limit_per_minute=0)
    with TestClient(app) as c:
        yield c


def test_health_ready_and_static(client):
    assert client.get("/health").json()["status"] == "ok"
    assert client.get("/ready").json()["status"] == "ready"
    ev = client.get("/api/evidence")
    assert ev.status_code == 200 and len(ev.json()["genes"]) == 10
    assert len(client.get("/api/benchmark").json()["cases"]) == 10
    mods = client.get("/api/modules").json()["modules"]
    assert len(mods) == 10 and sum(m["status"] == "live" for m in mods) == 3
    assert client.get("/health").headers["x-content-type-options"] == "nosniff"


@pytest.mark.parametrize("slug", RESOURCES)
def test_crud_roundtrip(client, slug):
    r = client.post(f"/api/{slug}", json={"title": f"{slug} one", "status": "open", "score": 42,
                                          "body": "falsification: ...", "payload": {"k": 1}})
    assert r.status_code == 201, r.text
    rec = r.json()
    assert client.get(f"/api/{slug}/{rec['id']}").json()["title"] == f"{slug} one"
    assert client.patch(f"/api/{slug}/{rec['id']}", json={"status": "done", "score": 90}).json()["status"] == "done"
    lst = client.get(f"/api/{slug}", params={"status": "done", "q": slug, "limit": 10}).json()
    assert lst["total"] == 1 and lst["items"][0]["id"] == rec["id"]
    assert client.get(f"/api/{slug}", params={"status": "open"}).json()["total"] == 0
    assert client.delete(f"/api/{slug}/{rec['id']}").status_code == 204
    assert client.get(f"/api/{slug}/{rec['id']}").status_code == 404


def test_validation(client):
    assert client.post("/api/audits", json={}).status_code == 422
    assert client.post("/api/audits", json={"title": "x", "score": 101}).status_code == 422
    assert client.post("/api/audits", json={"title": "x", "bogus": 1}).status_code == 422
    assert client.get("/api/audits", params={"limit": 0}).status_code == 422
    assert client.get("/api/audits/nope").status_code == 404


def test_pagination(client):
    for i in range(5):
        client.post("/api/ledger", json={"title": f"entry {i}"})
    page = client.get("/api/ledger", params={"limit": 2, "offset": 2}).json()
    assert page["total"] == 5 and len(page["items"]) == 2


def test_auth_on(tmp_path):
    app = create_app(database_url=f"sqlite:///{tmp_path}/auth.db", api_key="test-key", rate_limit_per_minute=0)
    with TestClient(app) as c:
        assert c.get("/api/audits").status_code == 200  # reads open
        assert c.post("/api/audits", json={"title": "x"}).status_code == 401
        assert c.post("/api/audits", json={"title": "x"}, headers={"X-API-Key": "wrong"}).status_code == 401
        r = c.post("/api/audits", json={"title": "x"}, headers={"X-API-Key": "test-key"})
        assert r.status_code == 201
        assert c.delete(f"/api/audits/{r.json()['id']}").status_code == 401


def test_rate_limit(tmp_path):
    app = create_app(database_url=f"sqlite:///{tmp_path}/rl.db", api_key=None, rate_limit_per_minute=2)
    with TestClient(app) as c:
        assert c.get("/api/audits").status_code == 200
        assert c.get("/api/audits").status_code == 200
        assert c.get("/api/audits").status_code == 429
        assert c.get("/health").status_code == 200  # exempt
