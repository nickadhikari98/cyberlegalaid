"""Cyber Legal Aid — FastAPI backend."""
from fastapi import FastAPI, APIRouter, UploadFile, File, HTTPException, Depends, Query, Header
from fastapi.responses import Response, StreamingResponse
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
)
from auth import (  # noqa: E402
    create_otp_session, verify_otp_session, create_jwt,
    get_current_user, get_current_user_optional, require_admin,
    normalize_phone,
)
from storage import init_storage, put_object, get_object, mime_for, APP_NAME  # noqa: E402
from ai_service import generate_complaint_draft  # noqa: E402
from seed import seed_all  # noqa: E402

# MongoDB connection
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
    try:
        init_storage()
    except Exception as e:
        logger.warning(f"Storage init failed at startup: {e}")
    try:
        await seed_all(db)
        logger.info("Seed complete")
    except Exception as e:
        logger.error(f"Seed error: {e}")


@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()


# ------------------------------------------------------------------
# Health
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
    return {
        "session_id": session["session_id"],
        "phone": phone,
        "demo_mode": True,
        "demo_otp": session["otp_demo"],
        "message": "OTP sent (DEMO MODE — OTP shown in response since SMS gateway is mocked).",
    }


@api_router.post("/auth/verify-otp")
async def verify_otp(payload: OTPVerify):
    result = verify_otp_session(payload.session_id, payload.otp)
    if not result:
        raise HTTPException(status_code=401, detail="Invalid or expired OTP")
    phone = result["phone"]
    # find or create user
    existing = await db.users.find_one({"phone": phone}, {"_id": 0})
    if existing:
        user = existing
    else:
        user = User(phone=phone, name=result.get("name")).model_dump()
        await db.users.insert_one(dict(user))
    user.pop("_id", None)
    token = create_jwt(user)
    return {"token": token, "user": user}


@api_router.get("/auth/me")
async def get_me(auth=Depends(get_current_user)):
    user = await db.users.find_one({"id": auth["sub"]}, {"_id": 0})
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user


# ------------------------------------------------------------------
# Lawyers directory
# ------------------------------------------------------------------
@api_router.get("/lawyers")
async def list_lawyers(
    state: Optional[str] = None,
    specialization: Optional[str] = None,
    language: Optional[str] = None,
):
    q: dict = {}
    if state:
        q["state"] = state
    if specialization:
        q["specializations"] = {"$in": [specialization]}
    if language:
        q["languages"] = {"$in": [language]}
    docs = await db.lawyers.find(q, {"_id": 0}).to_list(200)
    return {"lawyers": docs, "count": len(docs)}


@api_router.get("/lawyers/{lawyer_id}")
async def get_lawyer(lawyer_id: str):
    doc = await db.lawyers.find_one({"id": lawyer_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Lawyer not found")
    return doc


# ------------------------------------------------------------------
# Evidence upload / download
# ------------------------------------------------------------------
@api_router.post("/evidence/upload")
async def upload_evidence(
    file: UploadFile = File(...),
    auth: Optional[dict] = Depends(get_current_user_optional),
):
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
    evidence = EvidenceFile(
        filename=file.filename,
        storage_path=result["path"],
        content_type=content_type,
        size=result.get("size", len(data)),
    )
    doc = evidence.model_dump()
    doc["user_id"] = user_id
    doc["is_deleted"] = False
    await db.evidence.insert_one(doc)
    return evidence.model_dump()


@api_router.get("/evidence/{evidence_id}/download")
async def download_evidence(evidence_id: str):
    rec = await db.evidence.find_one({"id": evidence_id, "is_deleted": False}, {"_id": 0})
    if not rec:
        raise HTTPException(status_code=404, detail="Evidence not found")
    try:
        data, ctype = get_object(rec["storage_path"])
    except Exception as e:
        logger.error(f"Storage download failed: {e}")
        raise HTTPException(status_code=502, detail="Download failed")
    return Response(content=data, media_type=rec.get("content_type", ctype))


# ------------------------------------------------------------------
# Complaints
# ------------------------------------------------------------------
@api_router.post("/complaints", response_model=Complaint)
async def create_complaint(
    payload: ComplaintCreate,
    auth: Optional[dict] = Depends(get_current_user_optional),
):
    evidence_docs: List[EvidenceFile] = []
    if payload.evidence_ids:
        cursor = db.evidence.find({"id": {"$in": payload.evidence_ids}, "is_deleted": False}, {"_id": 0})
        async for e in cursor:
            evidence_docs.append(EvidenceFile(**{
                "id": e["id"], "filename": e["filename"], "storage_path": e["storage_path"],
                "content_type": e["content_type"], "size": e["size"], "uploaded_at": e.get("uploaded_at"),
            }))
    complaint = Complaint(
        user_id=(auth or {}).get("sub"),
        personal=payload.personal,
        incident=payload.incident,
        evidence=evidence_docs,
        language=payload.language,
    )
    await db.complaints.insert_one(complaint.model_dump())
    return complaint


@api_router.get("/complaints", response_model=List[Complaint])
async def list_my_complaints(auth: dict = Depends(get_current_user)):
    docs = await db.complaints.find({"user_id": auth["sub"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


@api_router.get("/complaints/{complaint_id}", response_model=Complaint)
async def get_complaint(complaint_id: str, auth: Optional[dict] = Depends(get_current_user_optional)):
    doc = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Complaint not found")
    # Ownership check only if user is logged in and record has user_id
    if auth and doc.get("user_id") and doc["user_id"] != auth["sub"] and auth.get("role") != "admin":
        raise HTTPException(status_code=403, detail="Forbidden")
    return doc


@api_router.post("/complaints/{complaint_id}/generate-draft")
async def generate_draft(complaint_id: str, payload: AIDraftRequest):
    doc = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    if not doc:
        raise HTTPException(status_code=404, detail="Complaint not found")
    try:
        draft = await generate_complaint_draft(doc, language=payload.language)
    except Exception as e:
        logger.error(f"AI draft failed: {e}")
        raise HTTPException(status_code=502, detail="Could not generate draft right now. Please try again.")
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
        {"$set": {"status": "submitted", "updated_at": datetime.now(timezone.utc).isoformat()}},
    )
    if result.matched_count == 0:
        raise HTTPException(status_code=404, detail="Complaint not found")
    doc = await db.complaints.find_one({"id": complaint_id}, {"_id": 0})
    return doc


# ------------------------------------------------------------------
# Consultations
# ------------------------------------------------------------------
@api_router.post("/consultations", response_model=Consultation)
async def create_consultation(
    payload: ConsultationCreate,
    auth: Optional[dict] = Depends(get_current_user_optional),
):
    lawyer = await db.lawyers.find_one({"id": payload.lawyer_id}, {"_id": 0})
    if not lawyer:
        raise HTTPException(status_code=404, detail="Lawyer not found")
    c = Consultation(
        **payload.model_dump(),
        user_id=(auth or {}).get("sub"),
    )
    await db.consultations.insert_one(c.model_dump())
    return c


@api_router.get("/consultations", response_model=List[Consultation])
async def list_my_consultations(auth: dict = Depends(get_current_user)):
    docs = await db.consultations.find({"user_id": auth["sub"]}, {"_id": 0}).sort("created_at", -1).to_list(200)
    return docs


# ------------------------------------------------------------------
# Leads (ad landing)
# ------------------------------------------------------------------
@api_router.post("/leads", response_model=Lead)
async def create_lead(payload: LeadCreate):
    lead = Lead(**payload.model_dump())
    await db.leads.insert_one(lead.model_dump())
    return lead


# ------------------------------------------------------------------
# Admin
# ------------------------------------------------------------------
@api_router.post("/admin/login")
async def admin_login(payload: OTPRequest):
    """Admin-only shortcut login (demo). Requires phone matching seeded admin.
    In production, replace with proper admin auth."""
    phone = normalize_phone(payload.phone)
    admin = await db.users.find_one({"phone": phone, "role": "admin"}, {"_id": 0})
    if not admin:
        raise HTTPException(status_code=403, detail="Not an admin phone")
    session = create_otp_session(payload.phone, admin.get("name"))
    return {
        "session_id": session["session_id"],
        "demo_mode": True,
        "demo_otp": session["otp_demo"],
        "message": "Admin OTP (DEMO)",
    }


@api_router.get("/admin/stats")
async def admin_stats(admin: dict = Depends(require_admin)):
    total_complaints = await db.complaints.count_documents({})
    submitted = await db.complaints.count_documents({"status": "submitted"})
    total_leads = await db.leads.count_documents({})
    new_leads = await db.leads.count_documents({"status": "new"})
    consultations = await db.consultations.count_documents({})
    users = await db.users.count_documents({"role": "user"})
    return {
        "total_complaints": total_complaints,
        "submitted_complaints": submitted,
        "total_leads": total_leads,
        "new_leads": new_leads,
        "consultations": consultations,
        "users": users,
    }


@api_router.get("/admin/complaints")
async def admin_list_complaints(admin: dict = Depends(require_admin), status: Optional[str] = None):
    q = {}
    if status:
        q["status"] = status
    docs = await db.complaints.find(q, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"complaints": docs, "count": len(docs)}


@api_router.get("/admin/leads")
async def admin_list_leads(admin: dict = Depends(require_admin)):
    docs = await db.leads.find({}, {"_id": 0}).sort("created_at", -1).to_list(500)
    return {"leads": docs, "count": len(docs)}


@api_router.patch("/admin/complaints/{complaint_id}")
async def admin_update_complaint(complaint_id: str, patch: dict, admin: dict = Depends(require_admin)):
    allowed = {"status", "priority", "assigned_advocate_id"}
    update = {k: v for k, v in patch.items() if k in allowed}
    if not update:
        raise HTTPException(status_code=400, detail="No valid fields")
    update["updated_at"] = datetime.now(timezone.utc).isoformat()
    await db.complaints.update_one({"id": complaint_id}, {"$set": update})
    return await db.complaints.find_one({"id": complaint_id}, {"_id": 0})


@api_router.patch("/admin/leads/{lead_id}")
async def admin_update_lead(lead_id: str, patch: dict, admin: dict = Depends(require_admin)):
    allowed = {"status"}
    update = {k: v for k, v in patch.items() if k in allowed}
    await db.leads.update_one({"id": lead_id}, {"$set": update})
    return await db.leads.find_one({"id": lead_id}, {"_id": 0})


# ------------------------------------------------------------------
# Include & CORS
# ------------------------------------------------------------------
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)
