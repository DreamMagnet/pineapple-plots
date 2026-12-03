def test_requires_login(client):
    assert client.get("/api/plots").status_code == 401
    bad = client.post("/api/auth/login", data={"username": "appa@example.com", "password": "nope"})
    assert bad.status_code == 401


def test_me(client, auth):
    assert client.get("/api/auth/me", headers=auth).json()["name"] == "Appa"


def test_plot_crud_and_detail(client, auth, plot):
    assert plot["lease_status"] == "running"
    assert plot["stage"] == "spray"  # spray due 26 Nov, today is 3 Dec
    assert any(j["key"] == "harvest-0" for j in plot["jobs"])

    listed = client.get("/api/plots", headers=auth).json()
    assert [p["name"] for p in listed] == ["Kalloorkad"]

    body = {**{k: plot[k] for k in ("name", "lease_start", "lease_end", "planting_date", "plant_count")},
            "village": "Kalloorkad"}
    updated = client.put(f"/api/plots/{plot['id']}", json=body, headers=auth).json()
    assert updated["village"] == "Kalloorkad"

    assert client.delete(f"/api/plots/{plot['id']}", headers=auth).status_code == 204
    assert client.get(f"/api/plots/{plot['id']}", headers=auth).status_code == 404


def test_lease_end_must_follow_start(client, auth):
    r = client.post("/api/plots", json={"name": "X", "lease_start": "2026-04-01", "lease_end": "2026-01-01"},
                    headers=auth)
    assert r.status_code == 422


def test_mark_job_done_moves_harvest(client, auth, plot):
    pid = plot["id"]
    r = client.post("/api/jobs/done", json={"plot_id": pid, "job_key": "spray-0", "done_on": "2026-12-10"},
                    headers=auth)
    assert r.status_code == 204
    jobs = {j["key"]: j for j in client.get(f"/api/plots/{pid}", headers=auth).json()["jobs"]}
    assert jobs["spray-0"]["done"] and jobs["harvest-0"]["date"] == "2027-04-21"

    client.delete("/api/jobs/done", params={"plot_id": pid, "job_key": "spray-0"}, headers=auth)
    jobs = {j["key"]: j for j in client.get(f"/api/plots/{pid}", headers=auth).json()["jobs"]}
    assert not jobs["spray-0"]["done"]


def test_money_summary(client, auth, plot):
    pid = plot["id"]
    sale = client.post("/api/sales", json={"plot_id": pid, "sold_on": "2026-11-01", "kg": 1000, "rate_per_kg": 40},
                       headers=auth)
    assert sale.json()["amount"] == "40000"
    client.post("/api/expenses", json={"plot_id": pid, "spent_on": "2026-11-02", "kind": "labour", "amount": 15000},
                headers=auth)
    s = client.get("/api/money/summary", params={"year": 2026}, headers=auth).json()
    assert s["profit"] == "25000.00" or float(s["profit"]) == 25000
    assert float(s["plots"][0]["per_acre"]) == 10000
    assert s["by_kind"] == {"labour": "15000.00"} or float(s["by_kind"]["labour"]) == 15000


def test_dashboard(client, auth, plot):
    client.post("/api/prices", json={"priced_on": "2026-12-03", "rate_per_kg": 46}, headers=auth)
    d = client.get("/api/dashboard", headers=auth).json()
    assert d["totals"]["plots"] == 1
    assert d["latest_price"]["rate_per_kg"] in ("46", "46.00")
    assert d["weather_at"]["plot_name"] == "Kalloorkad"
    assert any(j["key"] == "spray-0" for j in d["this_week"])
    assert d["tip"]["en"]


def test_photo_upload(client, auth, plot):
    from io import BytesIO

    from PIL import Image

    buf = BytesIO()
    Image.new("RGB", (3000, 2000), "green").save(buf, "PNG")
    r = client.post(f"/api/plots/{plot['id']}/photos", files={"file": ("land.png", buf.getvalue(), "image/png")},
                    headers=auth)
    assert r.status_code == 201
    img = client.get(f"/api/photos/{r.json()['id']}", headers=auth)
    assert img.headers["content-type"] == "image/jpeg"
    assert Image.open(BytesIO(img.content)).size == (1600, 1067)
