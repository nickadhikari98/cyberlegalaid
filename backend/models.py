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
    phone: str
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
    role: Literal["user", "admin", "executive"] = "user"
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
    platform_used: Optional[str] = None
    transaction_id: Optional[str] = None


class FinancialDetails(BaseModel):
    my_bank: Optional[str] = None
    my_account_last4: Optional[str] = None
    my_upi: Optional[str] = None
    reported_to_bank: bool = False
    bank_complaint_ref: Optional[str] = None
    fir_filed: bool = False
    fir_number: Optional[str] = None
    fir_police_station: Optional[str] = None


class AdditionalInfo(BaseModel):
    heard_about_us: Optional[str] = None
    referral_code: Optional[str] = None
    preferred_language: str = "en"
    consent_marketing: bool = False
    additional_notes: Optional[str] = None


class PersonalInfo(BaseModel):
    full_name: str
    phone: str
    email: Optional[str] = None
    address: Optional[str] = None
    city: Optional[str] = None
    state: Optional[str] = None
    pincode: Optional[str] = None
    id_type: Optional[str] = None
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
    financial: Optional[FinancialDetails] = None
    additional: Optional[AdditionalInfo] = None
    evidence_ids: List[str] = []
    language: Literal["en", "hi"] = "en"
    plan: Literal["basic", "standard", "priority"] = "basic"
    consult_advocate: Optional[bool] = None
    source: Optional[str] = "website"  # website / google_ads / meta_ads


ComplaintStatus = Literal[
    "new_lead", "payment_pending", "documents_pending",
    "under_review", "drafting", "customer_approval",
    "completed", "consultation_requested", "closed",
    # legacy
    "draft", "submitted", "in_review", "filed",
]


class Complaint(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    reference_no: str = Field(default_factory=lambda: f"CLA-{uuid.uuid4().hex[:8].upper()}")
    user_id: Optional[str] = None
    personal: PersonalInfo
    incident: IncidentDetails
    financial: Optional[FinancialDetails] = None
    additional: Optional[AdditionalInfo] = None
    evidence: List[EvidenceFile] = []
    ai_draft_en: Optional[str] = None
    ai_draft_hi: Optional[str] = None
    status: ComplaintStatus = "new_lead"
    plan: Literal["basic", "standard", "priority"] = "basic"
    consult_advocate: Optional[bool] = None
    assigned_executive_id: Optional[str] = None
    assigned_advocate_id: Optional[str] = None
    internal_notes: Optional[str] = None
    priority: Literal["low", "normal", "high", "urgent"] = "normal"
    language: str = "en"
    source: str = "website"
    payment_id: Optional[str] = None
    payment_status: Literal["unpaid", "pending", "paid", "refunded", "failed"] = "unpaid"
    amount_paise: int = 0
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
    consultation_fee: int = 0
    bio: str = ""
    verified: bool = True


# ---------- Consultation ----------
class ConsultationCreate(BaseModel):
    lawyer_id: str
    complaint_id: Optional[str] = None
    full_name: str
    phone: str
    email: Optional[str] = None
    preferred_date: str
    preferred_time: str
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


# ---------- Lead (Ad landing / Contact page) ----------
class LeadCreate(BaseModel):
    full_name: str
    phone: str
    email: Optional[str] = None
    fraud_type: Optional[str] = None
    amount_lost: Optional[float] = None
    message: Optional[str] = None
    source: Optional[str] = "website"  # google_ads, meta_ads, organic, contact_page, landing_upi_fraud etc.
    city: Optional[str] = None


class Lead(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    full_name: str
    phone: str
    email: Optional[str] = None
    fraud_type: Optional[str] = None
    amount_lost: Optional[float] = None
    message: Optional[str] = None
    city: Optional[str] = None
    source: str = "website"
    status: Literal["new", "contacted", "qualified", "converted", "closed"] = "new"
    assigned_executive_id: Optional[str] = None
    created_at: str = Field(default_factory=_now)


# ---------- Support ticket ----------
class SupportTicketCreate(BaseModel):
    subject: str
    message: str
    complaint_id: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None


class SupportTicket(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    ticket_no: str = Field(default_factory=lambda: f"TCK-{uuid.uuid4().hex[:6].upper()}")
    user_id: Optional[str] = None
    subject: str
    message: str
    complaint_id: Optional[str] = None
    email: Optional[str] = None
    phone: Optional[str] = None
    status: Literal["open", "in_progress", "resolved", "closed"] = "open"
    created_at: str = Field(default_factory=_now)


# ---------- Payment ----------
class PaymentOrderCreate(BaseModel):
    complaint_id: str
    plan: Literal["basic", "standard", "priority"] = "basic"


class PaymentVerify(BaseModel):
    complaint_id: str
    razorpay_order_id: str
    razorpay_payment_id: str
    razorpay_signature: str


class Payment(BaseModel):
    model_config = ConfigDict(extra="ignore")
    id: str = Field(default_factory=_uuid)
    user_id: Optional[str] = None
    complaint_id: str
    plan: str
    amount_paise: int
    razorpay_order_id: str
    razorpay_payment_id: Optional[str] = None
    status: Literal["created", "captured", "failed", "refunded"] = "created"
    demo: bool = False
    invoice_no: str = Field(default_factory=lambda: f"INV-{uuid.uuid4().hex[:8].upper()}")
    created_at: str = Field(default_factory=_now)


# ---------- AI Draft ----------
class AIDraftRequest(BaseModel):
    complaint_id: str
    language: Literal["en", "hi"] = "en"


# ---------- Plans catalog ----------
PLANS = {
    "basic":    {"key": "basic",    "name": "Basic",    "amount_paise":  49900, "gst_included": True,
                 "features": ["Guided complaint form", "AI-drafted complaint (EN/HI)", "Email copy of complaint",
                              "48-hour turnaround", "Standard support"]},
    "standard": {"key": "standard", "name": "Standard", "amount_paise": 199900, "gst_included": True,
                 "features": ["Everything in Basic", "Priority review by senior executive", "Filing assistance on cybercrime.gov.in",
                              "WhatsApp status updates", "24-hour turnaround", "1 free minor revision"]},
    "priority": {"key": "priority", "name": "Priority", "amount_paise": 499900, "gst_included": True,
                 "features": ["Everything in Standard", "Same-day drafting", "Dedicated case executive",
                              "30-min free consultation with an advocate", "Follow-up bank / RBI escalations", "3 revisions"]},
}
