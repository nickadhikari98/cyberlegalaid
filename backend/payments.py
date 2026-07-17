"""Razorpay payment integration.

If RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET are configured, uses the real
Razorpay client. Otherwise falls back to a DEMO mode where orders are created
locally and payments can be marked successful in-app for testing.
"""
import os
import logging
import uuid
import hmac
import hashlib
from typing import Optional
import razorpay

logger = logging.getLogger(__name__)

KEY_ID = os.environ.get("RAZORPAY_KEY_ID", "").strip()
KEY_SECRET = os.environ.get("RAZORPAY_KEY_SECRET", "").strip()
WEBHOOK_SECRET = os.environ.get("RAZORPAY_WEBHOOK_SECRET", "").strip()

_client: Optional[razorpay.Client] = None


def get_client() -> Optional[razorpay.Client]:
    global _client
    if _client:
        return _client
    if KEY_ID and KEY_SECRET:
        _client = razorpay.Client(auth=(KEY_ID, KEY_SECRET))
        return _client
    return None


def is_live() -> bool:
    return bool(KEY_ID and KEY_SECRET)


def public_key() -> str:
    """Frontend key id (safe to expose)."""
    return KEY_ID or "demo"


def create_order(amount_paise: int, receipt: str, notes: dict | None = None) -> dict:
    """Create a Razorpay order (or a demo order if not configured)."""
    if is_live():
        order = get_client().order.create({
            "amount": amount_paise,
            "currency": "INR",
            "receipt": receipt[:40],
            "notes": notes or {},
            "payment_capture": 1,
        })
        return {"id": order["id"], "amount": order["amount"], "currency": order["currency"], "demo": False}
    # Demo mode
    demo_id = f"order_demo_{uuid.uuid4().hex[:16]}"
    return {"id": demo_id, "amount": amount_paise, "currency": "INR", "demo": True}


def verify_signature(order_id: str, payment_id: str, signature: str) -> bool:
    if not is_live():
        # Demo mode always verifies OK if signature is 'demo-signature'
        return signature == "demo-signature"
    payload = f"{order_id}|{payment_id}".encode()
    expected = hmac.new(KEY_SECRET.encode(), payload, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)


def verify_webhook_signature(body: bytes, signature: str) -> bool:
    if not (is_live() and WEBHOOK_SECRET):
        return False
    expected = hmac.new(WEBHOOK_SECRET.encode(), body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(expected, signature)
