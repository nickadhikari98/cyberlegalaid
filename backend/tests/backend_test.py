"""Backend API tests for Cyber Legal Aid.

Covers: health, auth (phone/OTP mocked), lawyers, leads, evidence upload,
complaints CRUD + AI draft (Claude Sonnet 4.6), consultations, admin flow.
"""
import io
import os
import time
import struct
import zlib
import pytest
import requests

BASE_URL = os.environ.get("REACT_APP_BACKEND_URL", "https://cyber-justice-prep.preview.emergentagent.com").rstrip("/")
API = f"{BASE_URL}/api"
ADMIN_PHONE = "9999900001"
USER_PHONE = "9876543210"

# Shared state across tests
STATE: dict = {}


# ---------- Helpers ----------
def _tiny_png_bytes() -> bytes:
    """Return the bytes of a valid 1x1 PNG image."""
    sig = b"\x89PNG\r\n\x1a\n"
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    ihdr = chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
    idat = chunk(b"IDAT", zlib.compress(b"\x00\xff\x00\x00"))
    iend = chunk(b"IEND", b"")
    return sig + ihdr + idat + iend


@pytest.fixture(scope="module")
def session():
    s = requests.Session()
    return s


# ============================================================
# Health / meta
# ============================================================
def test_root(session):
    r = session.get(f"{API}/")
    assert r.status_code == 200
    data = r.json()
    assert data.get("service") == "Cyber Legal Aid API"
    assert data.get("status") == "ok"


def test_fraud_types(session):
    r = session.get(f"{API}/meta/fraud-types")
    assert r.status_code == 200
    data = r.json()
    assert "fraud_types" in data
    assert len(data["fraud_types"]) == 20


# ============================================================
# Auth (Phone/OTP mocked)
# ============================================================
def test_send_otp_invalid_phone(session):
    r = session.post(f"{API}/auth/send-otp", json={"phone": "12345"})
    assert r.status_code == 400


def test_send_otp_valid(session):
    r = session.post(f"{API}/auth/send-otp", json={"phone": USER_PHONE, "name": "Test User"})
    assert r.status_code == 200
    data = r.json()
    assert data.get("demo_mode") is True
    assert "demo_otp" in data and len(data["demo_otp"]) == 4
    assert "session_id" in data
    STATE["user_session_id"] = data["session_id"]
    STATE["user_otp"] = data["demo_otp"]


def test_verify_otp_wrong(session):
    # need a fresh session because verify consumes attempts
    r = session.post(f"{API}/auth/send-otp", json={"phone": USER_PHONE})
    sid = r.json()["session_id"]
    r2 = session.post(f"{API}/auth/verify-otp", json={"session_id": sid, "otp": "0000"})
    # 0000 might collide with real otp very rarely, but we still expect 401 typically
    if r.json()["demo_otp"] == "0000":
        pytest.skip("Rare OTP collision on 0000")
    assert r2.status_code == 401


def test_verify_otp_correct_and_me(session):
    r = session.post(f"{API}/auth/verify-otp", json={
        "session_id": STATE["user_session_id"], "otp": STATE["user_otp"]
    })
    assert r.status_code == 200, r.text
    data = r.json()
    assert "token" in data and isinstance(data["token"], str)
    assert "user" in data
    assert "_id" not in data["user"]
    assert data["user"]["phone"] == USER_PHONE
    STATE["user_token"] = data["token"]
    STATE["user_id"] = data["user"]["id"]

    # /me
    r2 = session.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {data['token']}"})
    assert r2.status_code == 200
    me = r2.json()
    assert me["id"] == STATE["user_id"]


# ============================================================
# Lawyers
# ============================================================
def test_list_lawyers(session):
    r = session.get(f"{API}/lawyers")
    assert r.status_code == 200
    data = r.json()
    assert data["count"] >= 6
    assert len(data["lawyers"]) >= 6
    for l in data["lawyers"]:
        assert "_id" not in l
        assert "id" in l
    STATE["lawyer_id"] = data["lawyers"][0]["id"]


def test_list_lawyers_state_filter(session):
    r = session.get(f"{API}/lawyers", params={"state": "Delhi"})
    assert r.status_code == 200
    data = r.json()
    for l in data["lawyers"]:
        assert l["state"] == "Delhi"


def test_get_lawyer_by_id(session):
    r = session.get(f"{API}/lawyers/{STATE['lawyer_id']}")
    assert r.status_code == 200
    l = r.json()
    assert l["id"] == STATE["lawyer_id"]


def test_get_lawyer_not_found(session):
    r = session.get(f"{API}/lawyers/does-not-exist")
    assert r.status_code == 404


# ============================================================
# Leads
# ============================================================
def test_create_lead(session):
    payload = {
        "full_name": "TEST_ Lead User",
        "phone": USER_PHONE,
        "email": "lead@test.com",
        "message": "I lost money",
    }
    r = session.post(f"{API}/leads", json=payload)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["full_name"] == payload["full_name"]
    assert data["status"] == "new"
    assert "id" in data
    STATE["lead_id"] = data["id"]


# ============================================================
# Evidence upload
# ============================================================
def test_evidence_upload(session):
    files = {"file": ("evidence.png", _tiny_png_bytes(), "image/png")}
    r = session.post(f"{API}/evidence/upload", files=files)
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["filename"] == "evidence.png"
    assert data["content_type"] == "image/png"
    assert data["size"] > 0
    assert "id" in data and "storage_path" in data
    STATE["evidence_id"] = data["id"]


# ============================================================
# Complaints
# ============================================================
def test_create_complaint_anonymous(session):
    payload = {
        "personal": {
            "full_name": "TEST_ Complainant",
            "phone": USER_PHONE,
            "email": "victim@test.com",
            "city": "Mumbai",
            "state": "Maharashtra",
        },
        "incident": {
            "fraud_type": "upi_fraud",
            "incident_date": "2026-01-01",
            "amount_lost": 15000,
            "description": "Scammer called from bank, took OTP and drained account.",
            "suspect_phone": "9000000000",
            "platform_used": "phone",
        },
        "evidence_ids": [STATE.get("evidence_id")] if STATE.get("evidence_id") else [],
        "language": "en",
    }
    r = session.post(f"{API}/complaints", json=payload)
    assert r.status_code == 200, r.text
    c = r.json()
    assert c["reference_no"].startswith("CLA-") and len(c["reference_no"]) == 12
    assert c["status"] == "draft"
    assert c["personal"]["full_name"] == payload["personal"]["full_name"]
    if STATE.get("evidence_id"):
        assert len(c["evidence"]) == 1
        assert c["evidence"][0]["id"] == STATE["evidence_id"]
    STATE["complaint_id"] = c["id"]


def test_get_complaint(session):
    r = session.get(f"{API}/complaints/{STATE['complaint_id']}")
    assert r.status_code == 200
    c = r.json()
    assert c["id"] == STATE["complaint_id"]


def test_generate_draft_en(session):
    r = session.post(
        f"{API}/complaints/{STATE['complaint_id']}/generate-draft",
        json={"complaint_id": STATE["complaint_id"], "language": "en"},
        timeout=60,
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["language"] == "en"
    assert isinstance(data["draft"], str) and len(data["draft"]) > 100

    # Verify persistence
    r2 = session.get(f"{API}/complaints/{STATE['complaint_id']}")
    assert r2.status_code == 200
    assert r2.json().get("ai_draft_en"), "ai_draft_en not persisted"


def test_generate_draft_hi(session):
    r = session.post(
        f"{API}/complaints/{STATE['complaint_id']}/generate-draft",
        json={"complaint_id": STATE["complaint_id"], "language": "hi"},
        timeout=60,
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["language"] == "hi"
    draft = data["draft"]
    assert isinstance(draft, str) and len(draft) > 100
    # Should contain some Devanagari characters
    assert any('\u0900' <= ch <= '\u097F' for ch in draft), "Hindi draft lacks Devanagari script"


def test_submit_complaint(session):
    r = session.post(f"{API}/complaints/{STATE['complaint_id']}/submit")
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "submitted"


# ============================================================
# Consultations
# ============================================================
def test_create_consultation(session):
    payload = {
        "lawyer_id": STATE["lawyer_id"],
        "full_name": "TEST_ Client",
        "phone": USER_PHONE,
        "email": "c@test.com",
        "preferred_date": "2026-02-01",
        "preferred_time": "10:00",
        "mode": "phone",
        "notes": "Please call after 10 AM",
    }
    r = session.post(f"{API}/consultations", json=payload)
    assert r.status_code == 200, r.text
    c = r.json()
    assert c["status"] == "pending"
    assert c["lawyer_id"] == STATE["lawyer_id"]


# ============================================================
# Admin
# ============================================================
def test_admin_login_and_stats(session):
    r = session.post(f"{API}/admin/login", json={"phone": ADMIN_PHONE})
    assert r.status_code == 200, r.text
    data = r.json()
    assert "demo_otp" in data and "session_id" in data

    v = session.post(f"{API}/auth/verify-otp", json={
        "session_id": data["session_id"], "otp": data["demo_otp"]
    })
    assert v.status_code == 200
    admin_token = v.json()["token"]
    assert v.json()["user"]["role"] == "admin"
    STATE["admin_token"] = admin_token

    stats = session.get(f"{API}/admin/stats", headers={"Authorization": f"Bearer {admin_token}"})
    assert stats.status_code == 200
    body = stats.json()
    for k in ["total_complaints", "submitted_complaints", "total_leads", "new_leads", "consultations", "users"]:
        assert k in body
    assert body["total_complaints"] >= 1
    assert body["total_leads"] >= 1


def test_admin_stats_non_admin_forbidden(session):
    r = session.get(
        f"{API}/admin/stats",
        headers={"Authorization": f"Bearer {STATE['user_token']}"},
    )
    assert r.status_code == 403


def test_admin_list_and_update_complaints(session):
    hdr = {"Authorization": f"Bearer {STATE['admin_token']}"}
    r = session.get(f"{API}/admin/complaints", headers=hdr)
    assert r.status_code == 200
    body = r.json()
    assert body["count"] >= 1

    r2 = session.patch(
        f"{API}/admin/complaints/{STATE['complaint_id']}",
        json={"status": "in_review"},
        headers=hdr,
    )
    assert r2.status_code == 200
    assert r2.json()["status"] == "in_review"
