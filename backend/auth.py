"""Auth helpers: phone/OTP (MOCK) + JWT."""
import os
import jwt
import uuid
import random
from datetime import datetime, timezone, timedelta
from fastapi import Header, HTTPException, Depends
from typing import Optional

JWT_SECRET = os.environ.get("JWT_SECRET", "dev-secret-change-me")
JWT_ALGO = "HS256"
JWT_EXP_DAYS = 30

# In-memory OTP sessions (for demo mode)
_otp_sessions: dict[str, dict] = {}


def normalize_phone(phone: str) -> str:
    p = phone.strip().replace(" ", "").replace("-", "")
    if p.startswith("+91"):
        p = p[3:]
    if p.startswith("91") and len(p) == 12:
        p = p[2:]
    return p


def create_otp_session(phone: str, name: Optional[str] = None) -> dict:
    """MOCK: create an OTP session and return the OTP in the response.
    In production this would send SMS/WhatsApp — we simulate for demo."""
    session_id = str(uuid.uuid4())
    otp = f"{random.randint(1000, 9999)}"
    _otp_sessions[session_id] = {
        "phone": normalize_phone(phone),
        "name": name,
        "otp": otp,
        "attempts": 0,
        "created_at": datetime.now(timezone.utc),
    }
    return {"session_id": session_id, "otp_demo": otp, "phone": normalize_phone(phone)}


def verify_otp_session(session_id: str, otp: str) -> Optional[dict]:
    sess = _otp_sessions.get(session_id)
    if not sess:
        return None
    if sess["attempts"] >= 5:
        _otp_sessions.pop(session_id, None)
        return None
    sess["attempts"] += 1
    # Age check (10 min)
    if datetime.now(timezone.utc) - sess["created_at"] > timedelta(minutes=10):
        _otp_sessions.pop(session_id, None)
        return None
    if sess["otp"] != otp.strip():
        return None
    _otp_sessions.pop(session_id, None)
    return {"phone": sess["phone"], "name": sess["name"]}


def create_jwt(user: dict) -> str:
    payload = {
        "sub": user["id"],
        "phone": user["phone"],
        "role": user.get("role", "user"),
        "exp": datetime.now(timezone.utc) + timedelta(days=JWT_EXP_DAYS),
    }
    return jwt.encode(payload, JWT_SECRET, algorithm=JWT_ALGO)


def decode_jwt(token: str) -> Optional[dict]:
    try:
        return jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALGO])
    except Exception:
        return None


async def get_current_user_optional(authorization: Optional[str] = Header(None)) -> Optional[dict]:
    if not authorization or not authorization.startswith("Bearer "):
        return None
    token = authorization.split(" ", 1)[1]
    payload = decode_jwt(token)
    return payload


async def get_current_user(authorization: Optional[str] = Header(None)) -> dict:
    user = await get_current_user_optional(authorization)
    if not user:
        raise HTTPException(status_code=401, detail="Unauthorized")
    return user


async def require_admin(user: dict = Depends(get_current_user)) -> dict:
    if user.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Admin only")
    return user
