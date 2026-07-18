# API Reference — Cyber Legal Aid

Base URL: `${REACT_APP_BACKEND_URL}/api`
Interactive docs (Swagger UI): `${BACKEND_URL}/docs`
Auth: `Authorization: Bearer <JWT>` (required where marked 🔒).

---

## Meta

| Method | Path | Description |
| --- | --- | --- |
| GET | `/` | Service metadata |
| GET | `/health` | Liveness probe |
| GET | `/meta/fraud-types` | Returns 20 supported fraud type keys |
| GET | `/meta/plans` | Returns pricing plans + Razorpay public key + `razorpay_live` flag |

## Auth (Phone / OTP)

| Method | Path | Body | Description |
| --- | --- | --- | --- |
| POST | `/auth/send-otp` | `{phone, name?}` | Returns `{session_id, demo_otp}` — SMS is MOCKED |
| POST | `/auth/verify-otp` | `{session_id, otp}` | Returns `{token, user}` |
| GET  | `/auth/me` 🔒 | — | Current user |

## Leads

| Method | Path | Body | Description |
| --- | --- | --- | --- |
| POST | `/leads` | `{full_name, phone, email?, fraud_type?, amount_lost?, source?}` | Public — used by landing / ads / contact page |

## Complaints

| Method | Path | Description |
| --- | --- | --- |
| POST | `/complaints` | Create (guest allowed). Body includes `personal`, `incident`, `financial`, `additional`, `evidence_ids`, `plan`, `source`. Sets status to `payment_pending` |
| GET  | `/complaints` 🔒 | My complaints |
| GET  | `/complaints/{id}` | Get a single complaint |
| POST | `/complaints/{id}/generate-draft` | AI-draft (Claude Sonnet 4.6) `{complaint_id, language: 'en'\|'hi'}` |
| POST | `/complaints/{id}/submit` | Marks status `completed` |
| POST | `/complaints/{id}/request-consultation` | Sets `consult_advocate=true` and status `consultation_requested` |

## Evidence

| Method | Path | Description |
| --- | --- | --- |
| POST | `/evidence/upload` | multipart `file` — up to 25MB. Stored in encrypted object storage |
| GET  | `/evidence/{id}/download` | Streams the file |

## Payments (Razorpay + DEMO)

| Method | Path | Description |
| --- | --- | --- |
| POST | `/payments/order` | Creates a Razorpay order (or DEMO order when keys not set). Body: `{complaint_id, plan}` |
| POST | `/payments/verify` | Verifies signature. Body: `{complaint_id, razorpay_order_id, razorpay_payment_id, razorpay_signature}`. In DEMO mode, `signature='demo-signature'` is accepted |
| GET  | `/payments/{id}` 🔒 | Payment record |

## Consultations

| Method | Path | Description |
| --- | --- | --- |
| POST | `/consultations` | Book with a lawyer |
| GET  | `/consultations` 🔒 | My consultations |
| GET  | `/lawyers?state&specialization&language` | Public directory |
| GET  | `/lawyers/{id}` | Single advocate profile |

## Support Tickets

| Method | Path | Description |
| --- | --- | --- |
| POST | `/support/tickets` | Create ticket |
| GET  | `/support/tickets` 🔒 | My tickets |

## Admin 🔒 (role=admin)

| Method | Path | Description |
| --- | --- | --- |
| POST | `/admin/login` | Request OTP for admin phone |
| GET  | `/admin/stats` | 12 counters incl. `revenue_inr`, `todays_leads`, `google_leads`, `meta_leads` |
| GET  | `/admin/complaints?status&q` | List with search |
| GET  | `/admin/leads?source` | List leads (filterable by source, e.g. `google`) |
| GET  | `/admin/support-tickets` | List tickets |
| PATCH | `/admin/complaints/{id}` | Update status / priority / executive / advocate / internal_notes |
| PATCH | `/admin/leads/{id}` | Update lead status / executive |
| POST | `/admin/complaints/{id}/refund` | Initiate refund (fires `refund_initiated` webhook) |

---

## Complaint Status Pipeline

```
new_lead → payment_pending → documents_pending →
under_review → drafting → customer_approval →
completed → consultation_requested → closed
```

---

## Pabbly Connect — Event Payload

```json
{
  "event": "payment_successful",
  "source": "cyberlegalaid",
  "timestamp": "2026-02-15T10:22:33.000Z",
  "data": {
    "complaint_id": "…",
    "reference_no": "CLA-AB12CD34",
    "invoice_no": "INV-ABCD1234",
    "amount": 1999,
    "plan": "standard",
    "payment_id": "pay_XXXXX"
  }
}
```

Set `PABBLY_WEBHOOK_URL` in `/app/backend/.env` and restart backend. Empty by default (webhook is skipped).
