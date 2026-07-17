# Cyber Legal Aid — PRD

## Original Problem Statement
Build a production-ready Legal Technology Platform for India ("Cyber Legal Aid" by LexOrbit Technologies).
It is NOT a law firm, NOT a government website, NOT affiliated with cybercrime.gov.in. The platform assists
victims in preparing, organising and submitting cybercrime complaints, and optionally connects them with
independent advocates. Mandatory legal disclaimer on every page. Automation-ready via Pabbly Connect and
WhatsApp Business.

## User Choices (v1)
- Stack: React + FastAPI + MongoDB
- Scope: Full end-to-end (Landing + Multi-step complaint form + Evidence upload + Admin + Lawyer directory)
- AI: Emergent LLM Key → Claude Sonnet 4.6 for complaint drafting (EN + HI)
- Auth: Phone/OTP (MOCK — OTP returned in API response for demo)
- Integrations mocked: Pabbly Connect, WhatsApp Business API

## Architecture
- Backend (FastAPI, MongoDB via motor):
  - `server.py` — router with `/api` prefix, CORS, startup seed
  - `models.py` — Complaint, Lawyer, Consultation, Lead, User (Pydantic)
  - `auth.py` — Phone/OTP mock + JWT (30-day exp)
  - `ai_service.py` — Claude Sonnet 4.6 via emergentintegrations
  - `storage.py` — Emergent object storage for evidence
  - `seed.py` — 6 verified lawyers + admin user (`9999900001`)
- Frontend (React + Tailwind + shadcn):
  - Deep forest green + warm cream aesthetic; Cormorant Garamond headings, Manrope body
  - Pages: Landing, Report (5-step), Preview (AI draft + EN/HI toggle), Dashboard,
    Lawyers, LawyerProfile, Consultation, Admin, HowItWorks, About
  - Persistent DisclaimerBanner (top of every page), WhatsApp float button, glass header

## Implemented (v1 — Feb 2026)
- Landing page with hero, 20 fraud categories, 4-step how-it-works, stats, lead-capture form, 3 testimonials, FAQ, final CTA
- 5-step complaint intake with evidence drag-drop upload (Emergent object storage)
- AI-drafted formal complaint (Claude Sonnet 4.6) in English AND Hindi with copy/download
- User dashboard: complaints + consultations, statistics
- Lawyer directory with state/specialization/language filters; profile page; consultation booking
- Admin panel with OTP login, stats, complaints table with inline status editing, leads table
- Mandatory legal disclaimer banner on every page; About + HowItWorks pages
- 21/21 backend tests passing; full frontend E2E validated

## Prioritised Backlog
### P0 (Ship-critical for production)
- Real SMS gateway (Twilio / MSG91) to replace mock OTP
- Real WhatsApp Business Cloud API + Pabbly Connect webhook wiring for lead auto-routing
- Payment integration (Razorpay) for consultation fees + platform fees
- File preview for uploaded evidence (image thumbnails, PDF viewer)

### P1
- Complaint PDF export (currently plain-text .txt); e-signature block
- Guest-view token in complaint URL to prevent complaint-ID enumeration
- Multi-language for whole UI (currently only complaint draft supports Hindi)
- Google reCAPTCHA on lead form; rate-limiting on OTP endpoint
- Advocate onboarding self-serve portal (currently seeded)
- Review + rating system for advocates
- Ad campaign UTM tracking + analytics dashboard

### P2
- Guided FAQ chatbot (LLM) for common cybercrime scenarios
- Case-timeline / status tracker with auto WhatsApp updates
- Regional advocate matching by pincode
- Blog/CMS for SEO (guides per fraud type)
- Refund workflow, terms of service, privacy policy pages
