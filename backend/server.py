"""Cyber Legal Aid — FastAPI backend."""
from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException, Depends, Request, Header
from fastapi.responses import Response
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
import uuid
from pathlib import Path
from datetime import datetime, timezone
from typing import Optional, List

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

from models import (  # noqa: E402
    OTPRequest, OTPVerify, User,
    Complaint, ComplaintCreate,
    Lawyer, Consultation, ConsultationCreate,
    Lead, LeadCreate,
    AIDraftRequest, EvidenceFile, FRAUD_TYPES,
    SupportTicket, SupportTicketCreate,
    PaymentOrderCreate, PaymentVerify, Payment, PLANS,
)
from auth import (  # noqa: E402
    create_otp_session, verify_otp_session, create_jwt,
    get_current_user, get_current_user_optional, require_admin,
    normalize_phone,
)
from storage import init_storage, put_object, get_object, mime_for, APP_NAME  # noqa: E402
from ai_service import generate_complaint_draft  # noqa: E402
from pdf_service import render_complaint_pdf  # noqa: E402
from seed import seed_all  # noqa: E402
import pabbly  # noqa: E402
import payments  # noqa: E402

# MongoDB
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

app = FastAPI(title="Cyber Legal Aid API")
api_router = APIRouter(prefix="/api")

logger = logging.getLogger(__name__)
logging.basicConfig(level=logging.INFO, format='%(asctime)s - %(name)s - %(levelname)s - %(message)s')


# ------------------------------------------------------------------
# Startup
# ------------------------------------------------------------------
@app.on_event("startup")
async def startup():
    try: init_storage()
    except Exception as e: logger.warning(f"Storage init failed: {e}")
    try:
        await seed_all(db)
        logger.info("Seed complete")
    except Exception as e:
        logger.error(f"Seed error: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


# ------------------------------------------------------------------
# Meta
# ------------------------------------------------------------------
@api_router.get("/")
async def root():
    return {"service": "Cyber Legal Aid API", "status": "ok"}


@api_router.get("/health")
async def health():
    return {"ok": True, "ts": datetime.now(timezone.utc).isoformat()}


@api_router.get("/meta/fraud-types")
async def get_fraud_types():
    return {"fraud_types": FRAUD_TYPES}


@api_router.get("/meta/plans")
async def get_plans():
    return {"plans": list(PLANS.values()), "razorpay_public_key": payments.public_key(),
            "razorpay_live": payments.is_live()}


# ------------------------------------------------------------------
# Auth (Phone + OTP — MOCK)
# ------------------------------------------------------------------
@api_router.post("/auth/send-otp")
async def send_otp(payload: OTPRequest):
    phone = normalize_phone(payload.phone)
    if not (phone.isdigit() and len(phone) == 10):
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit Indian mobile number")
    session = create_otp_session(payload.phone, payload.name)
    logger.info(f"[DEMO OTP] phone={phone} otp={session['otp_demo']}")
    return {"session_id": session["session_id"], "phone": phone, "demo_mode": True,
            "demo_otp": session["otp_demo"],
            "message": "OTP sent (DEMO — SMS gateway not connected)."}


@api_router.post("/auth/verify-otp")
async def verify_otp(payload: OTPVerify):
    result = verify_otp_session(payload.session_id, payload.otp)
    if not result:
        raise HTTPException(status_code=401, detail="Invalid or expired OTP")
    phone = result["phone"]
    existing = await db.users.find_one({"phone": phone}, {"_id": 0})
    is_new = existing is None
    if existing:
        user = existing
    else:
        user = User(phone=phone, name=result.get("name")).model_dump()
        await db.users.insert_one(dict(user))
    user.pop("_id", None)
    token = create_jwt(user)
    if is_new:
        await pabbly.fire("new_customer", {"user_id": user["id"], "phone": user["phone"], "name": user.get("name")})
    return {"token": token, "user": user}


@api_router.get("/auth/me")
async def get_me(auth=Depends(get_current_user)):
    user = await db.users.find_one({"id": auth["sub"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# ------------------------------------------------------------------
# Lawyers
# ------------------------------------------------------------------
@api_router.get("/lawyers")
async def list_lawyers(state: Optional[str] = None, specialization: Optional[str] = None, language: Optional[str] = None):
    q: dict = {}
    if state: q["state"] = state
    if specialization: q["specializations"] = {"$in": [specialization]}
    if language: q["languages"] = {"$in": [language]}
    docs = await db.lawyers.find(q, {"_id": 0}).to_list(200)
    return {"lawyers": docs, "count": len(docs)}


@api_router.get("/lawyers/{lawyer_id}")
async def get_lawyer(lawyer_id: str):
    doc = await db.lawyers.find_one({"id": lawyer_id}, {"_id": 0})
    if not doc: raise HTTPException(status_code=404, detail="Lawyer not found")
    return doc


# ------------------------------------------------------------------
# Evidence
# ------------------------------------------------------------------
@api_router.post("/evidence/upload")
async def upload_evidence(file: UploadFile = File(...), auth: Optional[dict] = Depends(get_current_user_optional)):
    if not file.filename:
        raise HTTPException(status_code=400, detail="Filename required")
    data = await file.read()
    if len(data) > 25 * 1024 * 1024:
        raise HTTPException(status_code=413, detail="File exceeds 25MB limit")
    ext = file.filename.rsplit(".", 1)[-1].lower() if "." in file.filename else "bin"
    user_id = (auth or {}).get("sub", "anon")
    path = f"{APP_NAME}/uploads/{user_id}/{uuid.uuid4()}.{ext}"
    content_type = file.content_type or mime_for(file.filename)
    try:
        result = put_object(path, data, content_type)
    except Exception as e:
        logger.error(f"Storage upload failed: {e}")
        raise HTTPException(status_code=502, detail="Upload failed. Please try again.")
    evidence = EvidenceFile(filename=file.filename, storage_path=result["path"],
                            content_type=content_type, size=result.get("size", len(data)))
    doc = evidence.model_dump()
    doc["user_id"] = user_id
    doc["is_deleted"] = False
    await db.evidence.insert_one(doc)
    await pabbly.fire("documents_uploaded", {"evidence_id": evidence.id, "filename": file.filename, "user_id": user_id})
    return evidence.model_dump()


@api_router.get("/evidence/{evidence_id}/download")
async def download_evidence(evidence_id: str):
    rec = await db.evidence.find_one({"id": evidence_id, "is_deleted": False}, {"_id": 0})
    if not rec: raise HTTPException(status_code=404, detail="Evidence not found")
    try:
        data, ctype = get_object(rec["storage_path"])
    except Exception:
        raise HTTPException(status_code=502, detail="Download failed")
    return Response(content=data, media_type=rec.get("content_type", ctype))


# ------------------------------------------------------------------
# Complaints
# ------------------------------------------------------------------
@api_router.post("/complaints", response_model=Complaint)
async def create_complaint(payload: ComplaintCreate, auth: Optional[dict] = Depends(get_current_user_optional)):
    evidence_docs: List[EvidenceFile] = []
    if payload.evidence_ids:
        cursor = db.evidence.find({"id": {"$in": payload.evidence_ids}, "is_deleted": False}, {"_id": 0})
        async for e in cursor:
            evidence_docs.append(EvidenceFile(**{
                "id": e["id"], "filename": e["filename"], "storage_path": e["storage_path"],
                "content_type": e["content_type"], "size": e["size"], "uploaded_at": e.get("uploaded_at"),
            }))
    plan_info = PLANS.get(payload.plan, PLANS["basic"])
    complaint = Complaint(
        user_id=(auth or {}).get("sub"),
        personal=payload.personal,
        incident=payload.incident,
        financial=payload.financial,
        additional=payload.additional,
        evidence=evidence_docs,
        language=payload.language,
        plan=payload.plan,
        consult_advocate=payload.consult_advocate,
        source=payload.source or "website",
        status="payment_pending",
        amount_paise=plan_info["amount_paise"],
    )
    await db.complaints.insert_one(complaint.model_dump())
    await pabbly.fire("complaint_submitted", {
        "complaint_id": complaint.id, "reference_no": complaint.reference_no,
        "plan": complaint.plan, "amount": complaint.amount_paise / 100,
        "customer": {"name": payload.personal.full_name, "phone": payload.personal.phone,
                     "email": payload.personal.email},
        "fraud_type": payload.incident.fraud_type, "source": complaint.source,
    })
    return complaint


@api_router.get("/complaints", response_model=List[Complaint])
async def list_my_complaints(auth: dict = Depends(get_current_user)):
    docs = await db.complaints.find({"user_id": auth["sub"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


@api_router.get("/complaints/{complaint_id}", response_model=Complaint)
async def get_complaint(complaint_id: str, auth: Optional[dict] = Depends(get_current_user_optional)):
    doc = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not doc: raise HTTPException(status_code=404, detail="Complaint not found")
    if auth and doc.get("user_id") and doc["user_id"] != auth["sub"] and auth.get("role") not in ("admin", "executive"):
        raise HTTPException(status_code=403, detail="Forbidden")
    return doc


@api_router.post("/complaints/{complaint_id}/generate-draft")
async def generate_draft(complaint_id: str, payload: AIDraftRequest):
    doc = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not doc: raise HTTPException(status_code=404, detail="Complaint not found")
    try:
        draft = await generate_complaint_draft(doc, language=payload.language)
    except Exception as e:
        logger.error(f"AI draft failed: {e}")
        raise HTTPException(status_code=502, detail="Could not generate draft right now.")
    field = "ai_draft_hi" if payload.language == "hi" else "ai_draft_en"
    await db.complaints.update_one(
        {"id": complaint_id},
        {"$set": {field: draft, "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    return {"language": payload.language, "draft": draft}


@api_router.post("/complaints/{complaint_id}/submit")
async def submit_complaint(complaint_id: str):
    result = await db.complaints.update_one(
        {"id": complaint_id},
        {"$set": {"status": "completed", "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    if result.matched_count == 0: raise HTTPException(status_code=404, detail="Complaint not found")
    doc = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    await pabbly.fire("complaint_status_updated", {"complaint_id": complaint_id, "status": "completed",
                                                   "reference_no": doc.get("reference_no")})
    return doc


@api_router.post("/complaints/{complaint_id}/request-consultation")
async def request_consultation(complaint_id: str, auth: Optional[dict] = Depends(get_current_user_optional)):
    doc = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not doc: raise HTTPException(status_code=404, detail="Complaint not found")
    if doc.get("user_id") and (not auth or (doc["user_id"] != auth.get("sub") and auth.get("role") not in ("admin", "executive"))):
        raise HTTPException(status_code=403, detail="Forbidden")
    await db.complaints.update_one(
        {"id": complaint_id},
        {"$set": {"consult_advocate": True, "status": "consultation_requested",
                  "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    await pabbly.fire("consultation_requested", {
        "complaint_id": complaint_id, "reference_no": doc.get("reference_no"),
        "customer": {"name": doc["personal"]["full_name"], "phone": doc["personal"]["phone"]},
    })
    return {"ok": True, "complaint_id": complaint_id}


@api_router.get("/complaints/{complaint_id}/pdf")
async def complaint_pdf(complaint_id: str, language: str = "en", auth: Optional[dict] = Depends(get_current_user_optional)):
    doc = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Complaint not found")
    if doc.get("user_id") and auth and doc["user_id"] != auth.get("sub") and auth.get("role") not in ("admin", "executive"):
        raise HTTPException(status_code=403, detail="Forbidden")
    if doc.get("user_id") and not auth:
        raise HTTPException(status_code=403, detail="Forbidden")
    field = "ai_draft_hi" if language == "hi" else "ai_draft_en"
    if not doc.get(field):
        try:
            draft = await generate_complaint_draft(doc, language=language)
            await db.complaints.update_one({"id": complaint_id}, {"$set": {field: draft}})
            doc[field] = draft
        except Exception as e:
            logger.error(f"AI draft-on-pdf failed: {e}")
            raise HTTPException(status_code=502, detail="Could not draft complaint")
    pdf = render_complaint_pdf(doc, language=language)
    filename = f"complaint-{doc.get('reference_no', complaint_id[:8])}-{language}.pdf"
    return Response(content=pdf, media_type="application/pdf",
                    headers={"Content-Disposition": f'attachment; filename="{filename}"'})


# ------------------------------------------------------------------
# Consultations
# ------------------------------------------------------------------
@api_router.post("/consultations", response_model=Consultation)
async def create_consultation(payload: ConsultationCreate, auth: Optional[dict] = Depends(get_current_user_optional)):
    lawyer = await db.lawyers.find_one({"id": payload.lawyer_id}, {"_id": 0})
    if not lawyer: raise HTTPException(status_code=404, detail="Lawyer not found")
    c = Consultation(**payload.model_dump(), user_id=(auth or {}).get("sub"))
    await db.consultations.insert_one(c.model_dump())
    await pabbly.fire("consultation_requested", {"consultation_id": c.id, "lawyer": lawyer["name"],
                                                 "customer": {"name": c.full_name, "phone": c.phone, "email": c.email}})
    return c


@api_router.get("/consultations", response_model=List[Consultation])
async def list_my_consultations(auth: dict = Depends(get_current_user)):
    docs = await db.consultations.find({"user_id": auth["sub"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


# ------------------------------------------------------------------
# Leads
# ------------------------------------------------------------------
@api_router.post("/leads", response_model=Lead)
async def create_lead(payload: LeadCreate):
    lead = Lead(**payload.model_dump())
    await db.leads.insert_one(lead.model_dump())
    await pabbly.fire("new_lead", lead.model_dump())
    return lead


# ------------------------------------------------------------------
# Support tickets
# ------------------------------------------------------------------
@api_router.post("/support/tickets", response_model=SupportTicket)
async def create_ticket(payload: SupportTicketCreate, auth: Optional[dict] = Depends(get_current_user_optional)):
    t = SupportTicket(**payload.model_dump(), user_id=(auth or {}).get("sub"))
    await db.support_tickets.insert_one(t.model_dump())
    await pabbly.fire("support_ticket_raised", t.model_dump())
    return t


@api_router.get("/support/tickets")
async def list_my_tickets(auth: dict = Depends(get_current_user)):
    docs = await db.support_tickets.find({"user_id": auth["sub"]}, {"_id": 0}).sort("created_at", -1).to_list(100)
    return {"tickets": docs}


# ------------------------------------------------------------------
# Payments (Razorpay + DEMO)
# ------------------------------------------------------------------
@api_router.post("/payments/order")
async def create_payment_order(payload: PaymentOrderCreate, auth: Optional[dict] = Depends(get_current_user_optional)):
    complaint = await db.complaints.find_one({"id": payload.complaint_id}, {"_id": 0})
    if not complaint: raise HTTPException(status_code=404, detail="Complaint not found")
    plan = PLANS.get(payload.plan)
    if not plan: raise HTTPException(status_code=400, detail="Invalid plan")
    order = payments.create_order(
        amount_paise=plan["amount_paise"],
        receipt=f"CLA-{payload.complaint_id[:8]}",
        notes={"complaint_id": payload.complaint_id, "plan": payload.plan},
    )
    p = Payment(
        user_id=(auth or {}).get("sub"),
        complaint_id=payload.complaint_id,
        plan=payload.plan,
        amount_paise=plan["amount_paise"],
        razorpay_order_id=order["id"],
        status="created",
        demo=order.get("demo", False),
    )
    await db.payments.insert_one(p.model_dump())
    await db.complaints.update_one(
        {"id": payload.complaint_id},
        {"$set": {"payment_status": "pending", "plan": payload.plan,
                  "amount_paise": plan["amount_paise"], "payment_id": p.id}},
    )
    return {
        "payment_id": p.id, "invoice_no": p.invoice_no,
        "razorpay_order_id": order["id"], "amount_paise": plan["amount_paise"],
        "currency": "INR", "razorpay_key": payments.public_key(),
        "demo": order.get("demo", False),
        "plan": plan,
    }


@api_router.post("/payments/verify")
async def verify_payment(payload: PaymentVerify):
    # Ensure the order actually exists in our DB and is tied to the given complaint.
    payment = await db.payments.find_one({"razorpay_order_id": payload.razorpay_order_id}, {"_id": 0})
    if not payment:
        raise HTTPException(status_code=404, detail="Order not found")
    if payment.get("complaint_id") != payload.complaint_id:
        raise HTTPException(status_code=400, detail="Order does not match complaint")
    if payment.get("status") == "captured":
        # Idempotent — return existing state
        complaint = await db.complaints.find_one({"id": payload.complaint_id}, {"_id": 0})
        return {"ok": True, "payment": payment, "complaint": complaint}
    ok = payments.verify_signature(payload.razorpay_order_id, payload.razorpay_payment_id, payload.razorpay_signature)
    if not ok:
        await db.payments.update_one({"razorpay_order_id": payload.razorpay_order_id}, {"$set": {"status": "failed"}})
        await db.complaints.update_one({"id": payload.complaint_id}, {"$set": {"payment_status": "failed"}})
        await pabbly.fire("payment_failed", {"complaint_id": payload.complaint_id,
                                             "order_id": payload.razorpay_order_id})
        raise HTTPException(status_code=400, detail="Payment verification failed")
    await db.payments.update_one(
        {"razorpay_order_id": payload.razorpay_order_id},
        {"$set": {"status": "captured", "razorpay_payment_id": payload.razorpay_payment_id}},
    )
    await db.complaints.update_one(
        {"id": payload.complaint_id},
        {"$set": {"payment_status": "paid", "status": "under_review",
                  "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    complaint = await db.complaints.find_one({"id": payload.complaint_id}, {"_id": 0})
    payment = await db.payments.find_one({"razorpay_order_id": payload.razorpay_order_id}, {"_id": 0})
    await pabbly.fire("payment_successful", {
        "complaint_id": payload.complaint_id,
        "reference_no": complaint.get("reference_no") if complaint else None,
        "invoice_no": payment.get("invoice_no") if payment else None,
        "amount": (payment or {}).get("amount_paise", 0) / 100,
        "plan": (payment or {}).get("plan"),
        "payment_id": payload.razorpay_payment_id,
    })
    return {"ok": True, "payment": payment}


@api_router.get("/payments/{payment_id}")
async def get_payment(payment_id: str, auth: dict = Depends(get_current_user)):
    p = await db.payments.find_one({"id": payment_id}, {"_id": 0})
    if not p: raise HTTPException(status_code=404, detail="Payment not found")
    return p


# ------------------------------------------------------------------
# Admin
# ------------------------------------------------------------------
@api_router.post("/admin/login")
async def admin_login(payload: OTPRequest):
    phone = normalize_phone(payload.phone)
    admin = await db.users.find_one({"phone": phone, "role": "admin"}, {"_id": 0})
    if not admin: raise HTTPException(status_code=403, detail="Not an admin phone")
    session = create_otp_session(payload.phone, admin.get("name"))
    return {"session_id": session["session_id"], "demo_mode": True,
            "demo_otp": session["otp_demo"], "message": "Admin OTP (DEMO)"}


@api_router.get("/admin/stats")
async def admin_stats(admin: dict = Depends(require_admin)):
    today = datetime.now(timezone.utc).date().isoformat()
    total_complaints = await db.complaints.count_documents({})
    pending = await db.complaints.count_documents({"status": {"$in": ["new_lead", "payment_pending", "documents_pending", "under_review", "drafting", "customer_approval"]}})
    completed = await db.complaints.count_documents({"status": "completed"})
    total_leads = await db.leads.count_documents({})
    todays_leads = await db.leads.count_documents({"created_at": {"$regex": f"^{today}"}})
    google_leads = await db.leads.count_documents({"source": {"$regex": "google", "$options": "i"}})
    meta_leads = await db.leads.count_documents({"source": {"$regex": "meta|facebook", "$options": "i"}})
    consultations = await db.consultations.count_documents({})
    consult_requests = await db.complaints.count_documents({"consult_advocate": True})
    tickets = await db.support_tickets.count_documents({"status": {"$in": ["open", "in_progress"]}})
    users = await db.users.count_documents({"role": "user"})
    # Revenue: sum of captured payments
    revenue_paise = 0
    async for p in db.payments.find({"status": "captured"}, {"_id": 0, "amount_paise": 1}):
        revenue_paise += p.get("amount_paise", 0)
    return {
        "total_complaints": total_complaints,
        "pending_complaints": pending,
        "completed_complaints": completed,
        "total_leads": total_leads,
        "todays_leads": todays_leads,
        "google_leads": google_leads,
        "meta_leads": meta_leads,
        "consultations": consultations,
        "consultation_requests": consult_requests,
        "support_tickets": tickets,
        "users": users,
        "revenue_inr": round(revenue_paise / 100, 2),
    }


@api_router.get("/admin/complaints")
async def admin_list_complaints(admin: dict = Depends(require_admin), status: Optional[str] = None, q: Optional[str] = None):
    query: dict = {}
    if status: query["status"] = status
    if q:
        import re as _re
        q_safe = _re.escape(q)
        query["$or"] = [
            {"reference_no": {"$regex": q_safe, "$options": "i"}},
            {"personal.full_name": {"$regex": q_safe, "$options": "i"}},
            {"personal.phone": {"$regex": q_safe}},
        ]
    docs = await db.complaints.find(query, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"complaints": docs, "count": len(docs)}


@api_router.get("/admin/leads")
async def admin_list_leads(admin: dict = Depends(require_admin), source: Optional[str] = None):
    q: dict = {}
    if source: q["source"] = {"$regex": source, "$options": "i"}
    docs = await db.leads.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"leads": docs, "count": len(docs)}


@api_router.get("/admin/support-tickets")
async def admin_list_tickets(admin: dict = Depends(require_admin)):
    docs = await db.support_tickets.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"tickets": docs}


@api_router.patch("/admin/complaints/{complaint_id}")
async def admin_update_complaint(complaint_id: str, patch: dict, admin: dict = Depends(require_admin)):
    allowed = {"status", "priority", "assigned_advocate_id", "assigned_executive_id", "internal_notes"}
    update = {k: v for k, v in patch.items() if k in allowed}
    if not update: raise HTTPException(status_code=400, detail="No valid fields")
    update["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.complaints.update_one({"id": complaint_id}, {"$set": update})
    if "status" in update:
        c = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
        await pabbly.fire("complaint_status_updated", {"complaint_id": complaint_id, "status": update["status"],
                                                       "reference_no": c.get("reference_no") if c else None})
    return await db.complaints.find_one({"id": complaint_id}, {"_id": 0})


@api_router.patch("/admin/leads/{lead_id}")
async def admin_update_lead(lead_id: str, patch: dict, admin: dict = Depends(require_admin)):
    allowed = {"status", "assigned_executive_id"}
    update = {k: v for k, v in patch.items() if k in allowed}
    await db.leads.update_one({"id": lead_id}, {"$set": update})
    return await db.leads.find_one({"id": lead_id}, {"_id": 0})


@api_router.post("/admin/complaints/{complaint_id}/refund")
async def admin_refund(complaint_id: str, admin: dict = Depends(require_admin)):
    complaint = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not complaint: raise HTTPException(status_code=404, detail="Complaint not found")
    await db.complaints.update_one({"id": complaint_id}, {"$set": {"payment_status": "refunded", "status": "closed"}})
    await db.payments.update_many({"complaint_id": complaint_id}, {"$set": {"status": "refunded"}})
    await pabbly.fire("refund_initiated", {"complaint_id": complaint_id,
                                           "reference_no": complaint.get("reference_no"),
                                           "amount": complaint.get("amount_paise", 0) / 100})
    return {"ok": True}


# ------------------------------------------------------------------
# CORS + include
# ------------------------------------------------------------------
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
