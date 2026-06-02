"""Smoke tests for Brand Monitor API."""
import sys
from pathlib import Path
sys.path.insert(0, str(Path(__file__).parent.parent))

from fastapi.testclient import TestClient
from app.main import app
from app.database import init_db

init_db()
client = TestClient(app)


def test_health():
    r = client.get("/health")
    assert r.status_code == 200
    assert r.json()["status"] == "ok"


def test_create_brand():
    import uuid
    name = f"testbrand_{uuid.uuid4().hex[:6]}"
    r = client.post("/api/brands/", json={
        "name": name,
        "name_cn": "测试品牌",
        "primary_color": "#FF0000",
    })
    assert r.status_code == 201
    data = r.json()
    assert data["name"] == name
    return data["brand_id"]


def test_list_brands():
    r = client.get("/api/brands/")
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_get_dashboard():
    r = client.get("/api/dashboard")
    assert r.status_code == 200
    data = r.json()
    assert "total_violations" in data
    assert "active_alerts" in data


def test_list_alerts():
    r = client.get("/api/alerts")
    assert r.status_code == 200
    assert isinstance(r.json(), list)


def test_list_provinces():
    r = client.get("/api/provinces")
    assert r.status_code == 200


def test_create_monitor_task():
    brand_id = test_create_brand()
    r = client.post("/api/monitors/tasks", json={
        "brand_id": brand_id,
        "channel": "social",
        "platform": "douyin",
        "keywords": ["测试", "品牌"],
        "frequency": "daily",
    })
    assert r.status_code == 201
    data = r.json()
    assert data["platform"] == "douyin"


def test_full_flow():
    """Test the complete monitor→violation→alert→report flow."""
    import uuid
    name = f"flowtest_{uuid.uuid4().hex[:6]}"
    # 1. Create brand
    r = client.post("/api/brands/", json={
        "name": name,
        "name_cn": "流程测试",
    })
    assert r.status_code in (201, 409)
    brand = r.json() if r.status_code == 201 else client.get("/api/brands/").json()[0]

    # 2. Create monitor task
    r = client.post("/api/monitors/tasks", json={
        "brand_id": brand["brand_id"],
        "channel": "social",
        "platform": "xiaohongshu",
        "keywords": [brand["name_cn"]],
    })
    assert r.status_code == 201

    # 3. Create violation (use first province from DB)
    provs = client.get("/api/provinces").json()
    province_id = provs[0]["province_id"] if provs else "bj"
    r = client.post("/api/violations/", json={
        "result_id": "test_result",
        "brand_id": brand["brand_id"],
        "province_id": province_id,
        "violation_type": "logo_distortion",
        "title": "测试违规",
        "severity": "medium",
        "channel": "social",
        "platform": "xiaohongshu",
        "evidence_path": "/test/path.png",
    })
    assert r.status_code == 201

    # 4. Generate alerts
    r = client.post("/api/alerts/generate")
    assert r.status_code == 200

    # 5. Generate report
    r = client.post("/api/reports/generate?year=2026&quarter=Q3")
    assert r.status_code == 201
    report = r.json()
    assert report["quarter"] == "2026-Q3"

    # 6. Dashboard
    r = client.get("/api/dashboard")
    assert r.status_code == 200

    print("Full flow test passed!")


if __name__ == "__main__":
    test_health()
    test_create_brand()
    test_list_brands()
    test_get_dashboard()
    test_list_alerts()
    test_list_provinces()
    test_create_monitor_task()
    test_full_flow()
    print("All smoke tests passed!")
