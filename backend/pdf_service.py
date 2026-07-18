"""PDF generation for complaint drafts.

Uses reportlab to produce an A4 PDF with the complaint reference number,
date, complainant details, incident summary and the full AI-drafted letter.
"""
from io import BytesIO
from datetime import datetime, timezone
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import getSampleStyleSheet, ParagraphStyle
from reportlab.lib.enums import TA_LEFT, TA_JUSTIFY, TA_CENTER
from reportlab.lib.units import cm
from reportlab.lib.colors import HexColor
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, HRFlowable, PageBreak


NAVY = HexColor("#152a55")
ASH = HexColor("#4a5262")


def _styles():
    ss = getSampleStyleSheet()
    return {
        "title": ParagraphStyle("t", parent=ss["Title"], fontName="Helvetica-Bold", fontSize=18, textColor=NAVY, spaceAfter=6),
        "meta":  ParagraphStyle("m", parent=ss["Normal"], fontSize=8.5, textColor=ASH, spaceAfter=2),
        "h2":    ParagraphStyle("h2", parent=ss["Heading2"], fontName="Helvetica-Bold", fontSize=12, textColor=NAVY, spaceBefore=10, spaceAfter=4),
        "body":  ParagraphStyle("b", parent=ss["BodyText"], fontSize=10.5, leading=15, alignment=TA_JUSTIFY, spaceAfter=4),
        "small": ParagraphStyle("s", parent=ss["Normal"], fontSize=8.5, textColor=ASH, leading=11),
        "disclaimer": ParagraphStyle("d", parent=ss["Normal"], fontSize=7.5, textColor=ASH, leading=10, alignment=TA_JUSTIFY),
    }


def _safe(s):
    if s is None: return ""
    return str(s).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;").replace("\n", "<br/>")


def render_complaint_pdf(complaint: dict, language: str = "en") -> bytes:
    p = complaint.get("personal") or {}
    i = complaint.get("incident") or {}
    draft = (complaint.get("ai_draft_hi") if language == "hi" else complaint.get("ai_draft_en")) or ""

    buf = BytesIO()
    doc = SimpleDocTemplate(buf, pagesize=A4, leftMargin=2 * cm, rightMargin=2 * cm, topMargin=2 * cm, bottomMargin=2 * cm,
                            title=f"Complaint {complaint.get('reference_no', '')}")
    st = _styles()
    story = []

    # Header
    story.append(Paragraph("Cyber Legal Aid — Formal Cybercrime Complaint", st["title"]))
    story.append(Paragraph(f"Reference No: <b>{_safe(complaint.get('reference_no'))}</b> · Generated: {datetime.now(timezone.utc).strftime('%d %B %Y')}", st["meta"]))
    story.append(HRFlowable(width="100%", thickness=0.4, color=NAVY, spaceBefore=6, spaceAfter=10))

    # Complainant
    story.append(Paragraph("Complainant Details", st["h2"]))
    lines = [
        f"<b>Name:</b> {_safe(p.get('full_name'))}",
        f"<b>Phone:</b> {_safe(p.get('phone'))}",
        f"<b>Email:</b> {_safe(p.get('email') or '—')}",
        f"<b>Address:</b> {_safe(', '.join(x for x in [p.get('address'), p.get('city'), p.get('state'), p.get('pincode')] if x))}",
        f"<b>ID Proof:</b> {_safe(p.get('id_type') or '—')} {_safe(p.get('id_number') or '')}",
    ]
    for l in lines: story.append(Paragraph(l, st["body"]))

    # Incident summary
    story.append(Paragraph("Incident Summary", st["h2"]))
    inc = [
        f"<b>Fraud type:</b> {_safe((i.get('fraud_type') or '').replace('_', ' ').title())}",
        f"<b>Date &amp; time:</b> {_safe(i.get('incident_date') or '—')} {_safe(i.get('incident_time') or '')}",
        f"<b>Amount lost:</b> {_safe(i.get('currency', 'INR'))} {_safe(i.get('amount_lost') or 0)}",
        f"<b>Platform:</b> {_safe(i.get('platform_used') or '—')}",
        f"<b>Transaction ID:</b> {_safe(i.get('transaction_id') or '—')}",
    ]
    for l in inc: story.append(Paragraph(l, st["body"]))

    # Suspect
    suspect = " ".join(x for x in [i.get("suspect_name"), i.get("suspect_phone"), i.get("suspect_email"),
                                    i.get("suspect_upi"), i.get("suspect_bank_account"), i.get("suspect_website")] if x)
    if suspect.strip():
        story.append(Paragraph("Suspect Details", st["h2"]))
        for label, val in [("Name", i.get("suspect_name")), ("Phone", i.get("suspect_phone")),
                           ("Email", i.get("suspect_email")), ("UPI", i.get("suspect_upi")),
                           ("Bank / IFSC", f"{i.get('suspect_bank_account') or ''} {i.get('suspect_ifsc') or ''}".strip()),
                           ("Website", i.get("suspect_website"))]:
            if val: story.append(Paragraph(f"<b>{label}:</b> {_safe(val)}", st["body"]))

    # Formal letter
    story.append(PageBreak())
    story.append(Paragraph("Formal Complaint Letter", st["h2"]))
    for para in draft.split("\n\n"):
        story.append(Paragraph(_safe(para.strip()), st["body"]))
        story.append(Spacer(1, 4))

    # Disclaimer
    story.append(HRFlowable(width="100%", thickness=0.4, color=NAVY, spaceBefore=16, spaceAfter=6))
    story.append(Paragraph(
        "Disclaimer: Cyber Legal Aid is an independent Legal Technology Platform operated by LexOrbit Technologies. "
        "We are not affiliated with the Government of India, cybercrime.gov.in, or any government authority. Registration of FIR, "
        "investigation and legal action are solely at the discretion of the competent authorities. This document is generated to "
        "assist the complainant in filing on cybercrime.gov.in or with the appropriate cyber cell.",
        st["disclaimer"],
    ))

    doc.build(story)
    return buf.getvalue()
