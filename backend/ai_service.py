"""AI complaint drafting service using Emergent LLM Key."""
import os
import logging
from emergentintegrations.llm.chat import LlmChat, UserMessage

logger = logging.getLogger(__name__)

EMERGENT_LLM_KEY = os.environ.get("EMERGENT_LLM_KEY")


FRAUD_TYPE_LABELS = {
    "upi_fraud": "UPI Fraud",
    "bank_fraud": "Bank Fraud",
    "credit_card_fraud": "Credit Card Fraud",
    "debit_card_fraud": "Debit Card Fraud",
    "online_shopping_fraud": "Online Shopping Fraud",
    "investment_scam": "Fake Investment Scam",
    "crypto_scam": "Cryptocurrency Scam",
    "digital_arrest_scam": "Digital Arrest Scam",
    "sextortion": "Sextortion",
    "blackmail": "Online Blackmail",
    "whatsapp_scam": "WhatsApp Scam",
    "telegram_scam": "Telegram Scam",
    "instagram_scam": "Instagram Scam",
    "facebook_fraud": "Facebook Fraud",
    "identity_theft": "Identity Theft",
    "phishing": "Phishing Attack",
    "loan_app_harassment": "Loan App Harassment",
    "email_hacking": "Email Account Hacking",
    "online_gaming_fraud": "Online Gaming Fraud",
    "cyber_bullying": "Cyber Bullying",
}


SYSTEM_MESSAGE_EN = """You are a professional legal complaint drafting assistant for Indian cybercrime victims.
You draft formal, professional cybercrime complaint applications addressed to "The Station House Officer, Cyber Crime Cell" that are ready to be submitted to police authorities or on the National Cyber Crime Reporting Portal (cybercrime.gov.in).

Rules:
- Use formal, respectful Indian legal English.
- Follow standard Indian complaint letter format: date, address, subject, salutation, body, prayer, signature block.
- Include all facts provided by the victim in chronological order.
- Reference relevant sections of the Information Technology Act, 2000 (Sections 43, 66, 66C, 66D, 66E, 67, 67A) and Bharatiya Nyaya Sanhita (BNS) / Indian Penal Code where clearly applicable — DO NOT invent facts.
- Never promise legal outcomes.
- End with a prayer requesting registration of FIR, investigation, and recovery of funds where applicable.
- Output ONLY the complaint letter text. No preamble, no markdown headers, no notes."""


SYSTEM_MESSAGE_HI = """आप भारतीय साइबर अपराध पीड़ितों के लिए एक पेशेवर कानूनी शिकायत मसौदा सहायक हैं।
आप "स्टेशन हाउस अधिकारी, साइबर क्राइम सेल" को संबोधित औपचारिक शिकायत आवेदन तैयार करते हैं जो पुलिस अधिकारियों को प्रस्तुत करने के लिए तैयार हों।

नियम:
- औपचारिक, सम्मानजनक हिंदी का उपयोग करें (देवनागरी लिपि)।
- मानक भारतीय शिकायत पत्र प्रारूप का पालन करें।
- पीड़ित द्वारा दिए गए सभी तथ्यों को कालक्रम में शामिल करें।
- सूचना प्रौद्योगिकी अधिनियम, 2000 (धारा 43, 66, 66C, 66D, 66E, 67) और भारतीय न्याय संहिता की प्रासंगिक धाराओं का उल्लेख करें जहाँ स्पष्ट रूप से लागू हो।
- कभी भी तथ्य न बनाएं।
- केवल शिकायत पत्र का पाठ आउटपुट करें। कोई प्रस्तावना नहीं, कोई मार्कडाउन हेडर नहीं।"""


def _build_prompt(complaint: dict) -> str:
    p = complaint.get("personal", {}) or {}
    i = complaint.get("incident", {}) or {}
    fraud = FRAUD_TYPE_LABELS.get(i.get("fraud_type", ""), i.get("fraud_type", "Cyber Crime"))
    evidence_count = len(complaint.get("evidence", []) or [])

    lines = [
        f"Reference No: {complaint.get('reference_no', 'PENDING')}",
        f"Fraud Type: {fraud}",
        "",
        "COMPLAINANT DETAILS:",
        f"- Name: {p.get('full_name', '')}",
        f"- Phone: {p.get('phone', '')}",
        f"- Email: {p.get('email', '') or 'N/A'}",
        f"- Address: {p.get('address', '') or ''}, {p.get('city', '') or ''}, {p.get('state', '') or ''} - {p.get('pincode', '') or ''}",
        f"- ID: {p.get('id_type', '') or 'N/A'} {p.get('id_number', '') or ''}",
        "",
        "INCIDENT DETAILS:",
        f"- Date of Incident: {i.get('incident_date', 'Unknown')}",
        f"- Time of Incident: {i.get('incident_time', 'Unknown')}",
        f"- Amount Lost: {i.get('currency', 'INR')} {i.get('amount_lost', 0)}",
        f"- Platform / Medium: {i.get('platform_used', 'N/A')}",
        f"- Transaction ID / Reference: {i.get('transaction_id', 'N/A')}",
        "",
        "SUSPECT DETAILS:",
        f"- Name: {i.get('suspect_name', '') or 'Unknown'}",
        f"- Phone: {i.get('suspect_phone', '') or 'Unknown'}",
        f"- Email: {i.get('suspect_email', '') or 'Unknown'}",
        f"- UPI ID: {i.get('suspect_upi', '') or 'Unknown'}",
        f"- Bank Account: {i.get('suspect_bank_account', '') or 'Unknown'}",
        f"- IFSC: {i.get('suspect_ifsc', '') or 'Unknown'}",
        f"- Website / Link: {i.get('suspect_website', '') or 'Unknown'}",
        "",
        "NARRATIVE (in victim's words):",
        i.get("description", "") or "",
        "",
        f"EVIDENCE ATTACHED: {evidence_count} file(s) (screenshots / bank statements / chat logs / receipts)",
        "",
        "Please draft the complete formal complaint letter now.",
    ]
    return "\n".join(lines)


async def generate_complaint_draft(complaint: dict, language: str = "en") -> str:
    """Generate an AI-drafted formal complaint. Returns the letter text."""
    if not EMERGENT_LLM_KEY:
        raise RuntimeError("EMERGENT_LLM_KEY not configured")

    system_message = SYSTEM_MESSAGE_HI if language == "hi" else SYSTEM_MESSAGE_EN
    session_id = f"complaint-{complaint.get('id', 'x')}-{language}"

    chat = LlmChat(
        api_key=EMERGENT_LLM_KEY,
        session_id=session_id,
        system_message=system_message,
    ).with_model("anthropic", "claude-sonnet-4-6")

    user_msg = UserMessage(text=_build_prompt(complaint))
    response = await chat.send_message(user_msg)
    return response if isinstance(response, str) else str(response)
