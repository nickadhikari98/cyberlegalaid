"""Pabbly Connect webhook trigger — fire-and-forget helper.

Every important customer action publishes a structured JSON payload to a single
Pabbly Connect webhook URL. Pabbly then fans out to WhatsApp, Email, Google
Sheets, CRM etc.

Design goals:
- Non-blocking: never fail the main API call if Pabbly is down.
- Config-first: URL is empty by default; when admin pastes a URL in env, it works.
"""
import os
import logging
import asyncio
from datetime import datetime, timezone
from typing import Any
import requests

logger = logging.getLogger(__name__)


EVENTS = [
    "new_lead", "new_customer", "complaint_submitted",
    "payment_successful", "payment_failed", "documents_uploaded",
    "complaint_status_updated", "consultation_requested",
    "refund_initiated", "support_ticket_raised",
]


def _post(url: str, payload: dict) -> None:
    try:
        requests.post(url, json=payload, timeout=6)
    except Exception as e:
        logger.warning(f"Pabbly webhook failed: {e}")


async def fire(event: str, data: dict[str, Any]) -> dict:
    """Fire a Pabbly webhook asynchronously. Returns metadata for logging."""
    url = os.environ.get("PABBLY_WEBHOOK_URL", "").strip()
    payload = {
        "event": event,
        "source": "cyberlegalaid",
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "data": data,
    }
    if not url:
        logger.info(f"[PABBLY:no-url] {event} payload staged (webhook URL not configured)")
        return {"delivered": False, "reason": "PABBLY_WEBHOOK_URL not configured", "event": event}
    # Fire in background so we never block API response
    loop = asyncio.get_event_loop()
    loop.run_in_executor(None, _post, url, payload)
    return {"delivered": True, "event": event}
