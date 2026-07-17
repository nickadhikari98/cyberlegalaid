"""Backend API tests for Cyber Legal Aid (v2 redesign).

Covers:
- health / meta (fraud-types, plans)
- auth (phone/OTP mocked)
- lawyers directory
- leads (with google_ads source)
- evidence upload
- complaints v2 (new pipeline: payment_pending)
- AI drafting (Claude Sonnet 4.6) - EN + HI
- payments DEMO mode (order + verify)
- support tickets
- consultation request from complaint
- admin extended stats, search, refund
"""
import io
import os
import time
import struct
import zlib
import pytest
import requests

# Read REACT_APP_BACKEND_URL from frontend/.env if not exported
def _load_backend_url():
    if os.environ.get("REACT_APP_BACKEND_URL"):
        return os.environ["REACT_APP_BACKEND_URL"]
    try:
        with open("/app/frontend/.env") as f:
            for line in f:
                if line.startswith("REACT_APP_BACKEND_URL="):
                    return line.split("=", 1)[1].strip().strip('"').strip("'")
    except Exception:
        pass
    raise RuntimeError("REACT_APP_BACKEND_URL not found")

BASE_URL = _load_backend_url().rstrip("/")
API = f"{BASE_URL}/api"
ADMIN_PHONE = "9999900001"
USER_PHONE = "9876543210"

STATE: dict = {}


# ---------- Helpers ----------
def _tiny_png_bytes() -> bytes:
    sig = b"\x89PNG\r\n\x1a\n"
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xffffffff)
    ihdr = chunk(b"IHDR", struct.pack(">IIBBBBB", 1, 1, 8, 2, 0, 0, 0))
    idat = chunk(b"IDAT", zlib.compress(b"\x00\xff\x00\x00"))
    iend = chunk(b"IEND", b"")
    return sig + ihdr + idat + iend


@pytest.fixture(scope="module")
def session():
    return requests.Session()


# ============================================================
# Health / Meta
# ============================================================
def test_root(session):
    r = session.get(f"{API}/")
    assert r.status_code == 200
    assert r.json().get("service") == "Cyber Legal Aid API"


def test_fraud_types(session):
    r = session.get(f"{API}/meta/fraud-types")
    assert r.status_code == 200
    assert len(r.json()["fraud_types"]) == 20


def test_plans(session):
    r = session.get(f"{API}/meta/plans")
    assert r.status_code == 200
    body = r.json()
    assert body["razorpay_live"] is False
    plans = {p["key"]: p for p in body["plans"]}
    assert plans["basic"]["amount_paise"] == 49900
    assert plans["standard"]["amount_paise"] == 199900
    assert plans["priority"]["amount_paise"] == 499900
    for p in body["plans"]:
        assert isinstance(p["features"], list) and len(p["features"]) > 0


# ============================================================
# Auth (Phone/OTP mocked)
# ============================================================
def test_send_otp_invalid_phone(session):
    r = session.post(f"{API}/auth/send-otp", json={"phone": "12345"})
    assert r.status_code == 400


def test_send_otp_and_verify(session):
    r = session.post(f"{API}/auth/send-otp", json={"phone": USER_PHONE, "name": "Test User"})
    assert r.status_code == 200
    data = r.json()
    assert data.get("demo_mode") is True
    assert len(data["demo_otp"]) == 4
    STATE["user_session_id"] = data["session_id"]
    STATE["user_otp"] = data["demo_otp"]

    v = session.post(f"{API}/auth/verify-otp", json={
        "session_id": STATE["user_session_id"], "otp": STATE["user_otp"]
    })
    assert v.status_code == 200, v.text
    body = v.json()
    assert "token" in body
    assert body["user"]["phone"] == USER_PHONE
    assert "_id" not in body["user"]
    STATE["user_token"] = body["token"]
    STATE["user_id"] = body["user"]["id"]


def test_me(session):
    r = session.get(f"{API}/auth/me", headers={"Authorization": f"Bearer {STATE['user_token']}"})
    assert r.status_code == 200
    assert r.json()["id"] == STATE["user_id"]


# ============================================================
# Lawyers
# ============================================================
def test_list_lawyers(session):
    r = session.get(f"{API}/lawyers")
    assert r.status_code == 200
    data = r.json()
    assert data["count"] >= 6
    for l in data["lawyers"]:
        assert "_id" not in l
    STATE["lawyer_id"] = data["lawyers"][0]["id"]


def test_get_lawyer(session):
    r = session.get(f"{API}/lawyers/{STATE['lawyer_id']}")
    assert r.status_code == 200
    assert r.json()["id"] == STATE["lawyer_id"]


def test_get_lawyer_not_found(session):
    r = session.get(f"{API}/lawyers/does-not-exist")
    assert r.status_code == 404


# ============================================================
# Leads (regular + google_ads source)
# ============================================================
def test_create_lead(session):
    r = session.post(f"{API}/leads", json={
        "full_name": "TEST_ Lead", "phone": USER_PHONE, "message": "Help!",
    })
    assert r.status_code == 200
    data = r.json()
    assert data["status"] == "new"
    assert data["full_name"] == "TEST_ Lead"
    STATE["lead_id"] = data["id"]


def test_create_lead_google_ads(session):
    r = session.post(f"{API}/leads", json={
        "full_name": "TEST_ Google Lead", "phone": "9876500123",
        "source": "google_ads_upi-fraud", "fraud_type": "upi_fraud",
    })
    assert r.status_code == 200
    assert r.json()["source"] == "google_ads_upi-fraud"


# ============================================================
# Evidence upload
# ============================================================
def test_evidence_upload(session):
    r = session.post(f"{API}/evidence/upload",
                     files={"file": ("evidence.png", _tiny_png_bytes(), "image/png")})
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["filename"] == "evidence.png"
    STATE["evidence_id"] = data["id"]


# ============================================================
# Complaints v2 (new pipeline: payment_pending)
# ============================================================
def test_create_complaint_v2(session):
    payload = {
        "personal": {
            "full_name": "TEST_ Complainant", "phone": USER_PHONE,
            "email": "victim@test.com", "city": "Mumbai", "state": "Maharashtra",
        },
        "incident": {
            "fraud_type": "upi_fraud",
            "incident_date": "2026-01-01",
            "amount_lost": 15000,
            "description": "Scammer called from bank, took OTP and drained account.",
            "suspect_phone": "9000000000",
        },
        "financial": {"my_bank": "SBI", "fir_filed": False},
        "additional": {"preferred_language": "en"},
        "evidence_ids": [STATE["evidence_id"]],
        "language": "en",
        "plan": "standard",
        "source": "website",
    }
    r = session.post(f"{API}/complaints", json=payload)
    assert r.status_code == 200, r.text
    c = r.json()
    # New pipeline: status is payment_pending and amount is from plan
    assert c["status"] == "payment_pending"
    assert c["plan"] == "standard"
    assert c["amount_paise"] == 199900
    assert c["reference_no"].startswith("CLA-")
    assert len(c["evidence"]) == 1
    STATE["complaint_id"] = c["id"]


def test_get_complaint(session):
    r = session.get(f"{API}/complaints/{STATE['complaint_id']}")
    assert r.status_code == 200
    assert r.json()["id"] == STATE["complaint_id"]


# ============================================================
# Payments (DEMO mode)
# ============================================================
def test_create_payment_order_demo(session):
    r = session.post(f"{API}/payments/order", json={
        "complaint_id": STATE["complaint_id"], "plan": "standard",
    })
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["demo"] is True
    assert body["razorpay_order_id"].startswith("order_demo_")
    assert body["amount_paise"] == 199900
    assert body["invoice_no"].startswith("INV-")
    STATE["order_id"] = body["razorpay_order_id"]
    STATE["payment_id_local"] = body["payment_id"]


def test_verify_payment_demo(session):
    r = session.post(f"{API}/payments/verify", json={
        "complaint_id": STATE["complaint_id"],
        "razorpay_order_id": STATE["order_id"],
        "razorpay_payment_id": "pay_demo_123",
        "razorpay_signature": "demo-signature",
    })
    assert r.status_code == 200, r.text
    body = r.json()
    assert body["ok"] is True
    assert body["payment"]["status"] == "captured"

    # Verify complaint updated to under_review + paid
    g = session.get(f"{API}/complaints/{STATE['complaint_id']}")
    assert g.status_code == 200
    c = g.json()
    assert c["payment_status"] == "paid"
    assert c["status"] == "under_review"


def test_verify_payment_bad_signature(session):
    # New order to fail on
    ord_r = session.post(f"{API}/payments/order", json={
        "complaint_id": STATE["complaint_id"], "plan": "basic",
    })
    order_id = ord_r.json()["razorpay_order_id"]
    r = session.post(f"{API}/payments/verify", json={
        "complaint_id": STATE["complaint_id"],
        "razorpay_order_id": order_id,
        "razorpay_payment_id": "pay_x",
        "razorpay_signature": "bad-sig",
    })
    assert r.status_code == 400


# ============================================================
# AI drafting
# ============================================================
def test_generate_draft_en(session):
    r = session.post(
        f"{API}/complaints/{STATE['complaint_id']}/generate-draft",
        json={"complaint_id": STATE["complaint_id"], "language": "en"},
        timeout=60,
    )
    assert r.status_code == 200, r.text
    data = r.json()
    assert data["language"] == "en"
    assert len(data["draft"]) > 100


def test_generate_draft_hi(session):
    r = session.post(
        f"{API}/complaints/{STATE['complaint_id']}/generate-draft",
        json={"complaint_id": STATE["complaint_id"], "language": "hi"},
        timeout=60,
    )
    assert r.status_code == 200, r.text
    draft = r.json()["draft"]
    assert any('\u0900' <= ch <= '\u097F' for ch in draft), "Hindi draft lacks Devanagari"


# ============================================================
# Consultation request from complaint (new endpoint)
# ============================================================
def test_request_consultation_from_complaint(session):
    r = session.post(f"{API}/complaints/{STATE['complaint_id']}/request-consultation")
    assert r.status_code == 200
    # Verify persistence
    g = session.get(f"{API}/complaints/{STATE['complaint_id']}").json()
    assert g["consult_advocate"] is True
    assert g["status"] == "consultation_requested"


# ============================================================
# Consultations (lawyer bookings)
# ============================================================
def test_create_consultation(session):
    r = session.post(f"{API}/consultations", json={
        "lawyer_id": STATE["lawyer_id"],
        "full_name": "TEST_ Client", "phone": USER_PHONE, "email": "c@test.com",
        "preferred_date": "2026-02-01", "preferred_time": "10:00", "mode": "phone",
    })
    assert r.status_code == 200
    assert r.json()["status"] == "pending"


# ============================================================
# Support tickets
# ============================================================
def test_support_ticket_create_and_list(session):
    hdr = {"Authorization": f"Bearer {STATE['user_token']}"}
    r = session.post(f"{API}/support/tickets", json={
        "subject": "TEST_ Cannot login", "message": "OTP not received", "phone": USER_PHONE,
    }, headers=hdr)
    assert r.status_code == 200, r.text
    t = r.json()
    assert t["ticket_no"].startswith("TCK-")
    assert t["status"] == "open"
    STATE["ticket_id"] = t["id"]

    lr = session.get(f"{API}/support/tickets", headers=hdr)
    assert lr.status_code == 200
    tickets = lr.json()["tickets"]
    assert any(x["id"] == STATE["ticket_id"] for x in tickets)


def test_support_ticket_requires_auth(session):
    r = session.get(f"{API}/support/tickets")
    assert r.status_code in (401, 403)


# ============================================================
# Admin extended
# ============================================================
def test_admin_login_and_stats_extended(session):
    r = session.post(f"{API}/admin/login", json={"phone": ADMIN_PHONE})
    assert r.status_code == 200
    demo = r.json()
    v = session.post(f"{API}/auth/verify-otp", json={
        "session_id": demo["session_id"], "otp": demo["demo_otp"]
    })
    assert v.status_code == 200
    assert v.json()["user"]["role"] == "admin"
    STATE["admin_token"] = v.json()["token"]

    hdr = {"Authorization": f"Bearer {STATE['admin_token']}"}
    s = session.get(f"{API}/admin/stats", headers=hdr)
    assert s.status_code == 200
    body = s.json()
    for k in [
        "total_complaints", "pending_complaints", "completed_complaints",
        "revenue_inr", "todays_leads", "google_leads", "meta_leads",
        "consultation_requests", "support_tickets", "total_leads", "users",
    ]:
        assert k in body, f"Missing admin stat: {k}"
    # We paid one standard plan
    assert body["revenue_inr"] >= 1999.0
    # google_ads lead was created
    assert body["google_leads"] >= 1
    # A support ticket + consultation_request exist
    assert body["support_tickets"] >= 1
    assert body["consultation_requests"] >= 1


def test_admin_complaints_search(session):
    hdr = {"Authorization": f"Bearer {STATE['admin_token']}"}
    # search by phone
    r = session.get(f"{API}/admin/complaints", params={"q": USER_PHONE}, headers=hdr)
    assert r.status_code == 200
    assert r.json()["count"] >= 1
    # search by reference_no
    ref = None
    for c in r.json()["complaints"]:
        if c["id"] == STATE["complaint_id"]:
            ref = c["reference_no"]
    assert ref
    r2 = session.get(f"{API}/admin/complaints", params={"q": ref}, headers=hdr)
    assert r2.status_code == 200
    assert any(c["reference_no"] == ref for c in r2.json()["complaints"])


def test_admin_stats_non_admin_forbidden(session):
    r = session.get(f"{API}/admin/stats",
                    headers={"Authorization": f"Bearer {STATE['user_token']}"})
    assert r.status_code == 403


def test_admin_refund(session):
    hdr = {"Authorization": f"Bearer {STATE['admin_token']}"}
    r = session.post(f"{API}/admin/complaints/{STATE['complaint_id']}/refund", headers=hdr)
    assert r.status_code == 200
    g = session.get(f"{API}/complaints/{STATE['complaint_id']}").json()
    assert g["payment_status"] == "refunded"
    assert g["status"] == "closed"
