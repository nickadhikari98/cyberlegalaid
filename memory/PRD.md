# Cyber Legal Aid — PRD (v2)

## Original Problem Statement
Build a production-ready Legal Technology Platform for India ("Cyber Legal Aid" by LexOrbit Technologies).
NOT a law firm, NOT a government website, NOT affiliated with cybercrime.gov.in. Assists victims in preparing,
organising and submitting cybercrime complaints with optional advocate consultation. Mandatory legal disclaimer
on every page. Google/Meta Ads-ready. Automation via Pabbly Connect + WhatsApp Business.

## User Choices
- Stack: React + FastAPI + MongoDB
- Theme (v2): White + Navy Blue + Light Grey — professional, premium, mobile-first, minimal animations
- Pricing: Basic ₹499 / Standard ₹1,999 / Priority ₹4,999 (GST inclusive)
- AI drafting: Claude Sonnet 4.6 via Emergent LLM Key (EN + HI)
- Auth: Phone/OTP (MOCK — OTP in response)
- Payments: Razorpay integrated with **DEMO** fallback when keys not configured
- Pabbly: Webhook triggers on 10 events; URL env-configurable (empty by default = mocked)
- Ads landing pages: 6 (UPI, Digital Arrest, Sextortion, Investment, Blackmail, generic Cyber Fraud)

## Architecture
### Backend (FastAPI + MongoDB)
- `server.py` — 30+ endpoints under `/api`
- `models.py` — Complaint (new pipeline), Payment, SupportTicket, Lead, Consultation, Lawyer, User, PLANS catalog
- `auth.py` — Phone/OTP mock + JWT
- `payments.py` — Razorpay client + DEMO signature ('demo-signature')
- `pabbly.py` — fire-and-forget webhook (10 events)
- `ai_service.py` — Claude Sonnet 4.6 complaint drafting
- `storage.py` — Emergent object storage for evidence
- `seed.py` — 6 verified lawyers + admin (9999900001)

### Frontend (React + Tailwind + shadcn/ui)
- Navy/white/grey palette · Inter + Fraunces typography
- Pages: Landing, Services, Pricing, FAQs, Blog, BlogPost, Contact, About,
  Report (6-step + auto-save), Preview (AI draft + consult modal), Payment, PaymentSuccess,
  Dashboard (+support tickets), Lawyers, LawyerProfile, Consultation,
  Admin (12 stats, tabs, search, refund, CSV export),
  AdsLanding (6 dynamic /ads/:slug pages),
  LegalPage (Privacy, T&C, Refund, Disclaimer, Grievance, DPDP — 6 pages)

## Complaint Status Pipeline (v2)
new_lead → payment_pending → documents_pending → under_review → drafting → customer_approval → completed → consultation_requested → closed

## Pabbly Webhook Events
new_lead · new_customer · complaint_submitted · payment_successful · payment_failed ·
documents_uploaded · complaint_status_updated · consultation_requested · refund_initiated · support_ticket_raised

## Implemented (v2 — Feb 2026)
- Full re-theme to Navy Blue + White + Light Grey; new copy across the site
- 6-step complaint form with localStorage auto-save
- Razorpay integration with DEMO fallback + payment success flow
- 10 legal + policy pages (Privacy, T&C, Refund, Disclaimer, Grievance, DPDP)
- 6 Google-Ads-optimised landing pages with inline lead forms
- SEO-friendly blog with 4 seed posts + individual post pages
- Contact page with map + form
- Customer dashboard with support tickets
- Admin: revenue, today's leads, Google/Meta breakdown, search, refund, CSV export
- 27/27 backend + 100% frontend flows tested green

## Prioritised Backlog
### P0 (Ship-critical)
- Configure real Razorpay keys (currently DEMO)
- Configure real Pabbly webhook URL for WhatsApp/email/Sheets automation
- Ownership checks on `/api/complaints/{id}/request-consultation` and `/api/payments/verify`
- Real refund via Razorpay refunds API in `/api/admin/complaints/{id}/refund`

### P1
- SEO metadata + `robots.txt` + sitemap + JSON-LD schema per page
- City-wise landing pages (e.g., /delhi/upi-fraud) for local SEO
- Rate-limit OTP endpoint + Google reCAPTCHA on lead forms
- PDF export of complaint (currently plain-text .txt)
- Executive role + assignment UI in admin

### P2
- Real SMS/WhatsApp gateway (Twilio/MSG91 + WhatsApp Cloud API)
- Google Sheets CRM sync via Pabbly (already wired via webhooks)
- Advocate self-serve onboarding
- Rating & review system for advocates
- Guided FAQ chatbot for common queries (LLM)
