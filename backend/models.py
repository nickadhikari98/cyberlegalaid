"""Pydantic models for Cyber Legal Aid backend."""
from datetime import datetime, timezone
from typing import List, Optional, Literal
from pydantic import BaseModel, Field, ConfigDict
import uuid


def _uuid() -> str:
    return str(uuid.uuid4())


def _now() -> str:
    return datetime.now(timezone.utc).isoformat()


# ---------- Auth ----------
class OTPRequest(BaseModel):
    phone: str = Field(..., description="10-digit Indian mobile with or without +91")
    name: Optional[str] = None


class OTPVerify(BaseModel):
    session_id: str
    otp: str


class User(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    phone: str
    name: Optional[str] = None
    email: Optional[str] = None
    role: Literal["user", "admin"] = "user"
    created_at: str = Field(default_factory=_now)


# ---------- Complaint ----------
FRAUD_TYPES = [
    "upi_fraud", "bank_fraud", "credit_card_fraud", "debit_card_fraud",
    "online_shopping_fraud", "investment_scam", "crypto_scam",
    "digital_arrest_scam", "sextortion", "blackmail",
    "whatsapp_scam", "telegram_scam", "instagram_scam", "facebook_fraud",
    "identity_theft", "phishing", "loan_app_harassment", "email_hacking",
    "online_gaming_fraud", "cyber_bullying",
]


class IncidentDetails(BaseModel):
    fraud_type: str
    incident_date: Optional[str] = None
    incident_time: Optional[str] = None
    amount_lost: Optional[float] = 0
    currency: str = "INR"
    description: str = ""
    suspect_name: Optional[str] = None
    suspect_phone: Optional[str] = None
    suspect_email: Optional[str] = None
    suspect_upi: Optional[str] = None
    suspect_bank_account: Optional[str] = None
    suspect_ifsc: Optional[str] = None
    suspect_website: Optional[str] = None
    platform_used: Optional[str] = None  # phone/website/app/social
    transaction_id: Optional[str] = None


class PersonalInfo(BaseModel):
    full_name: str
    phone: str
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    id_type: Optional[str] = None  # Aadhaar/PAN/DL
    id_number: Optional[str] = None


class EvidenceFile(BaseModel):
    id: str = Field(default_factory=_uuid)
    filename: str
    storage_path: str
    content_type: str
    size: int
    uploaded_at: str = Field(default_factory=_now)


class ComplaintCreate(BaseModel):
    personal: PersonalInfo
    incident: IncidentDetails
    evidence_ids: List[str] = []
    language: Literal["en", "hi"] = "en"


class Complaint(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    reference_no: str = Field(default_factory=lambda: f"CLA-{uuid.uuid4().hex[:8].upper()}")
    user_id: Optional[str] = None
    personal: PersonalInfo
    incident: IncidentDetails
    evidence: List[EvidenceFile] = []
    ai_draft_en: Optional[str] = None
    ai_draft_hi: Optional[str] = None
    status: Literal["draft", "submitted", "in_review", "filed", "closed"] = "draft"
    assigned_advocate_id: Optional[str] = None
    priority: Literal["low", "normal", "high", "urgent"] = "normal"
    language: str = "en"
    created_at: str = Field(default_factory=_now)
    updated_at: str = Field(default_factory=_now)


# ---------- Lawyer / Advocate ----------
class Lawyer(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    name: str
    photo_url: Optional[str] = None
    bar_council_no: Optional[str] = None
    specializations: List[str] = []
    languages: List[str] = []
    state: str
    city: str
    experience_years: int = 0
    rating: float = 4.5
    review_count: int = 0
    consultation_fee: int = 0  # in INR
    bio: str = ""
    verified: bool = True


# ---------- Consultation ----------
class ConsultationCreate(BaseModel):
    lawyer_id: str
    complaint_id: Optional[str] = None
    full_name: str
    phone: str
    email: Optional[str] = None
    preferred_date: str  # YYYY-MM-DD
    preferred_time: str  # HH:MM
    mode: Literal["phone", "video", "in_person"] = "phone"
    notes: Optional[str] = None


class Consultation(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    lawyer_id: str
    user_id: Optional[str] = None
    complaint_id: Optional[str] = None
    full_name: str
    phone: str
    email: Optional[str] = None
    preferred_date: str
    preferred_time: str
    mode: str = "phone"
    notes: Optional[str] = None
    status: Literal["pending", "confirmed", "completed", "cancelled"] = "pending"
    created_at: str = Field(default_factory=_now)


# ---------- Lead (Ad landing) ----------
class LeadCreate(BaseModel):
    full_name: str
    phone: str
    email: Optional[str] = None
    fraud_type: Optional[str] = None
    amount_lost: Optional[float] = None
    message: Optional[str] = None
    source: Optional[str] = "website"  # google_ads, meta_ads, organic


class Lead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    full_name: str
    phone: str
    email: Optional[str] = None
    fraud_type: Optional[str] = None
    amount_lost: Optional[float] = None
    message: Optional[str] = None
    source: str = "website"
    status: Literal["new", "contacted", "qualified", "converted", "closed"] = "new"
    created_at: str = Field(default_factory=_now)


# ---------- AI Draft ----------
class AIDraftRequest(BaseModel):
    complaint_id: str
    language: Literal["en", "hi"] = "en"
