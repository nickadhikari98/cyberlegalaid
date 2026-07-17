import React, { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { FRAUD_CATEGORIES, INDIAN_STATES } from "@/lib/constants";
import {
  ArrowLeft, ArrowRight, CheckCircle, UploadSimple, X, FileText, Image as ImageIcon,
  CurrencyInr, Bank, CreditCard, ShoppingBag, TrendUp, CurrencyBtc, Alarm, Warning, Prohibit,
  WhatsappLogo, PaperPlaneTilt, InstagramLogo, FacebookLogo, IdentificationCard,
  EnvelopeSimple, PhoneCall, At, GameController, ChatCircleText,
} from "@phosphor-icons/react";

const iconMap = { CurrencyInr, Bank, CreditCard, ShoppingBag, TrendUp, CurrencyBtc, Alarm, Warning, Prohibit,
  WhatsappLogo, PaperPlaneTilt, InstagramLogo, FacebookLogo, IdentificationCard,
  EnvelopeSimple, PhoneCall, At, GameController, ChatCircleText };

const TOTAL_STEPS = 5;

export default function Report() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const initialFraud = sp.get("type") || "";
  const [step, setStep] = useState(initialFraud ? 2 : 1);
  const [personal, setPersonal] = useState({
    full_name: "", phone: "", email: "", address: "", city: "", state: "", pincode: "", id_type: "", id_number: "",
  });
  const [incident, setIncident] = useState({
    fraud_type: initialFraud, incident_date: "", incident_time: "", amount_lost: "", currency: "INR",
    description: "", suspect_name: "", suspect_phone: "", suspect_email: "", suspect_upi: "",
    suspect_bank_account: "", suspect_ifsc: "", suspect_website: "", platform_used: "", transaction_id: "",
  });
  const [evidence, setEvidence] = useState([]); // {id, filename, ...}
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const fileInputRef = useRef();

  const progress = useMemo(() => ((step - 1) / (TOTAL_STEPS - 1)) * 100, [step]);
  const selectedFraud = FRAUD_CATEGORIES.find((c) => c.key === incident.fraud_type);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);

  const canProceed = () => {
    if (step === 1) return !!incident.fraud_type;
    if (step === 2) return !!personal.full_name && /^\d{10}$/.test(personal.phone.replace(/\D/g, "").slice(-10));
    if (step === 3) return !!incident.description && incident.description.length > 20;
    return true;
  };

  const onUpload = async (files) => {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      for (const f of files) {
        if (f.size > 25 * 1024 * 1024) { toast.error(`${f.name} exceeds 25MB`); continue; }
        const fd = new FormData();
        fd.append("file", f);
        const r = await api.post("/evidence/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
        setEvidence((prev) => [...prev, r.data]);
      }
      toast.success("Evidence uploaded");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Upload failed");
    } finally { setUploading(false); }
  };

  const removeEvidence = (id) => setEvidence((prev) => prev.filter((e) => e.id !== id));

  const submit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        personal,
        incident: { ...incident, amount_lost: incident.amount_lost ? Number(incident.amount_lost) : 0 },
        evidence_ids: evidence.map((e) => e.id),
        language: "en",
      };
      const r = await api.post("/complaints", payload);
      toast.success("Complaint saved. Generating AI draft…");
      nav(`/preview/${r.data.id}`);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not submit");
    } finally { setSubmitting(false); }
  };

  return (
    <div data-testid="report-page" className="mx-auto max-w-4xl px-6 py-10">
      <div className="mb-6">
        <span className="overline text-forest-700">Guided complaint form</span>
        <h1 className="font-serif text-4xl md:text-5xl mt-2 leading-tight">
          Step <span className="num">{step}</span> of <span className="num">{TOTAL_STEPS}</span>
        </h1>
        <Progress value={progress} className="mt-4 h-1 bg-secondary" data-testid="report-progress" />
      </div>

      <div className="card-flat p-6 md:p-10">
        <AnimatePresence mode="wait">
          <motion.div key={step} initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -20 }} transition={{ duration: 0.25 }}>
            {step === 1 && <Step1 incident={incident} setIncident={setIncident} />}
            {step === 2 && <Step2 personal={personal} setPersonal={setPersonal} />}
            {step === 3 && <Step3 incident={incident} setIncident={setIncident} selectedFraud={selectedFraud} />}
            {step === 4 && (
              <Step4
                evidence={evidence} onUpload={onUpload} onRemove={removeEvidence}
                uploading={uploading} fileInputRef={fileInputRef}
              />
            )}
            {step === 5 && <Step5 personal={personal} incident={incident} evidence={evidence} selectedFraud={selectedFraud} />}
          </motion.div>
        </AnimatePresence>

        <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
          <button
            data-testid="report-back-btn"
            onClick={() => setStep((s) => Math.max(1, s - 1))}
            disabled={step === 1}
            className="btn-ghost text-sm py-2 px-4 disabled:opacity-40"
          >
            <ArrowLeft size={16} /> Back
          </button>
          {step < TOTAL_STEPS ? (
            <button
              data-testid="report-next-btn"
              disabled={!canProceed()}
              onClick={() => setStep((s) => s + 1)}
              className="btn-primary text-sm py-2 px-5"
            >
              Continue <ArrowRight size={16} />
            </button>
          ) : (
            <button
              data-testid="report-submit-btn"
              disabled={submitting}
              onClick={submit}
              className="btn-accent text-sm py-2 px-5"
            >
              {submitting ? "Saving…" : (<><CheckCircle size={16} weight="bold" /> Save & Generate Draft</>)}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

// ---------------------- Step Components ----------------------

function Step1({ incident, setIncident }) {
  return (
    <div>
      <h2 className="font-serif text-3xl mb-2">What type of fraud happened?</h2>
      <p className="text-sm text-muted-foreground mb-8">Select the closest match. You can add more context later.</p>
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {FRAUD_CATEGORIES.map((c) => {
          const Icon = iconMap[c.icon] || Warning;
          const active = incident.fraud_type === c.key;
          return (
            <button
              key={c.key}
              type="button"
              data-testid={`select-fraud-${c.key}`}
              onClick={() => setIncident({ ...incident, fraud_type: c.key })}
              className={`text-left p-4 rounded-md border transition-[border-color,background-color] ${active ? "border-forest-700 bg-forest-50" : "border-border bg-white hover:border-forest-700"}`}
            >
              <Icon size={22} weight="duotone" className={active ? "text-amber" : "text-forest-700"} />
              <div className="mt-3 text-sm font-semibold text-forest-900">{c.label}</div>
              <div className="text-[11px] text-muted-foreground leading-relaxed mt-1 line-clamp-2">{c.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Field({ label, children, hint }) {
  return (
    <div>
      <label className="overline text-muted-foreground">{label}</label>
      {children}
      {hint && <div className="text-[11px] text-muted-foreground mt-1">{hint}</div>}
    </div>
  );
}

function Step2({ personal, setPersonal }) {
  const upd = (k) => (e) => setPersonal({ ...personal, [k]: e.target.value });
  return (
    <div>
      <h2 className="font-serif text-3xl mb-2">Your details</h2>
      <p className="text-sm text-muted-foreground mb-8">Complaints must be filed under your legal name. All fields are stored securely.</p>
      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Full Name *"><Input data-testid="personal-name" value={personal.full_name} onChange={upd("full_name")} /></Field>
        <Field label="Mobile Number *"><Input data-testid="personal-phone" value={personal.phone} onChange={upd("phone")} inputMode="numeric" /></Field>
        <Field label="Email"><Input data-testid="personal-email" value={personal.email} onChange={upd("email")} type="email" /></Field>
        <Field label="City"><Input data-testid="personal-city" value={personal.city} onChange={upd("city")} /></Field>
        <Field label="State">
          <Select value={personal.state} onValueChange={(v) => setPersonal({ ...personal, state: v })}>
            <SelectTrigger data-testid="personal-state"><SelectValue placeholder="Select state" /></SelectTrigger>
            <SelectContent>{INDIAN_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="PIN Code"><Input data-testid="personal-pincode" value={personal.pincode} onChange={upd("pincode")} inputMode="numeric" /></Field>
        <div className="md:col-span-2"><Field label="Address"><Textarea data-testid="personal-address" rows={2} value={personal.address} onChange={upd("address")} /></Field></div>
        <Field label="ID Proof Type">
          <Select value={personal.id_type} onValueChange={(v) => setPersonal({ ...personal, id_type: v })}>
            <SelectTrigger data-testid="personal-id-type"><SelectValue placeholder="Aadhaar / PAN / Voter / DL" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="Aadhaar">Aadhaar</SelectItem>
              <SelectItem value="PAN">PAN</SelectItem>
              <SelectItem value="Voter ID">Voter ID</SelectItem>
              <SelectItem value="Driving License">Driving License</SelectItem>
              <SelectItem value="Passport">Passport</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="ID Number" hint="Last 4 digits acceptable for privacy">
          <Input data-testid="personal-id-number" value={personal.id_number} onChange={upd("id_number")} />
        </Field>
      </div>
    </div>
  );
}

function Step3({ incident, setIncident, selectedFraud }) {
  const upd = (k) => (e) => setIncident({ ...incident, [k]: e.target.value });
  return (
    <div>
      <h2 className="font-serif text-3xl mb-2">Incident details</h2>
      <p className="text-sm text-muted-foreground mb-8">
        {selectedFraud ? `Tell us what happened in your ${selectedFraud.label} case.` : "Tell us what happened."} Be as specific as possible — dates, amounts, names.
      </p>
      <div className="grid md:grid-cols-2 gap-4">
        <Field label="Date of Incident"><Input data-testid="incident-date" type="date" value={incident.incident_date} onChange={upd("incident_date")} /></Field>
        <Field label="Approx. Time"><Input data-testid="incident-time" type="time" value={incident.incident_time} onChange={upd("incident_time")} /></Field>
        <Field label="Amount Lost (₹)"><Input data-testid="incident-amount" value={incident.amount_lost} onChange={upd("amount_lost")} inputMode="numeric" /></Field>
        <Field label="Platform / Medium"><Input data-testid="incident-platform" value={incident.platform_used} onChange={upd("platform_used")} placeholder="e.g. WhatsApp, Google Pay, Instagram" /></Field>
        <div className="md:col-span-2">
          <Field label="What happened? *" hint="Minimum 20 characters. Include chronological details.">
            <Textarea data-testid="incident-description" rows={6} value={incident.description} onChange={upd("description")}
              placeholder="On 12 April at around 10:30 AM I received a call from someone claiming to be from my bank…" />
          </Field>
        </div>

        <div className="md:col-span-2 pt-4 mt-2 border-t border-border">
          <div className="overline text-forest-700 mb-3">Suspect / Fraudster details (fill whatever you have)</div>
        </div>
        <Field label="Suspect Name"><Input data-testid="suspect-name" value={incident.suspect_name} onChange={upd("suspect_name")} /></Field>
        <Field label="Suspect Phone"><Input data-testid="suspect-phone" value={incident.suspect_phone} onChange={upd("suspect_phone")} /></Field>
        <Field label="Suspect Email"><Input data-testid="suspect-email" value={incident.suspect_email} onChange={upd("suspect_email")} /></Field>
        <Field label="Suspect UPI ID"><Input data-testid="suspect-upi" value={incident.suspect_upi} onChange={upd("suspect_upi")} placeholder="e.g. fraudster@paytm" /></Field>
        <Field label="Suspect Bank Account"><Input data-testid="suspect-bank" value={incident.suspect_bank_account} onChange={upd("suspect_bank_account")} /></Field>
        <Field label="IFSC"><Input data-testid="suspect-ifsc" value={incident.suspect_ifsc} onChange={upd("suspect_ifsc")} /></Field>
        <Field label="Website / URL"><Input data-testid="suspect-website" value={incident.suspect_website} onChange={upd("suspect_website")} placeholder="https://…" /></Field>
        <Field label="Transaction ID / Reference"><Input data-testid="incident-txnid" value={incident.transaction_id} onChange={upd("transaction_id")} /></Field>
      </div>
    </div>
  );
}

function Step4({ evidence, onUpload, onRemove, uploading, fileInputRef }) {
  const onDrop = (e) => { e.preventDefault(); onUpload(Array.from(e.dataTransfer.files || [])); };
  const onDrag = (e) => e.preventDefault();
  return (
    <div>
      <h2 className="font-serif text-3xl mb-2">Attach evidence</h2>
      <p className="text-sm text-muted-foreground mb-8">Screenshots, bank statements, chat logs, receipts. Max 25MB per file.</p>

      <div
        data-testid="evidence-dropzone"
        onDrop={onDrop} onDragOver={onDrag}
        className="rounded-md border-2 border-dashed border-forest-700/40 bg-cream/50 p-10 text-center hover:bg-cream"
      >
        <UploadSimple size={36} weight="duotone" className="mx-auto text-forest-700" />
        <div className="mt-4 font-serif text-xl">Drag & drop or click to upload</div>
        <div className="text-xs text-muted-foreground mt-1">PDF, PNG, JPG, MP4 · up to 25MB each</div>
        <input
          ref={fileInputRef} type="file" multiple hidden
          accept="image/*,application/pdf,video/mp4,.doc,.docx"
          onChange={(e) => onUpload(Array.from(e.target.files || []))}
          data-testid="evidence-file-input"
        />
        <button
          type="button"
          data-testid="evidence-choose-btn"
          onClick={() => fileInputRef.current?.click()}
          disabled={uploading}
          className="btn-primary mt-6"
        >
          {uploading ? "Uploading…" : "Choose files"}
        </button>
      </div>

      {evidence.length > 0 && (
        <div className="mt-6 grid md:grid-cols-2 gap-3">
          {evidence.map((e) => {
            const isImg = e.content_type?.startsWith("image/");
            return (
              <div key={e.id} data-testid={`evidence-item-${e.id}`} className="card-flat p-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded-sm bg-forest-50 grid place-items-center text-forest-700">
                  {isImg ? <ImageIcon size={20} weight="duotone" /> : <FileText size={20} weight="duotone" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium truncate">{e.filename}</div>
                  <div className="text-[11px] text-muted-foreground">{(e.size / 1024).toFixed(1)} KB · {e.content_type}</div>
                </div>
                <button data-testid={`remove-evidence-${e.id}`} onClick={() => onRemove(e.id)} className="text-muted-foreground hover:text-destructive">
                  <X size={18} />
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function Step5({ personal, incident, evidence, selectedFraud }) {
  const row = (k, v) => (
    <div className="grid grid-cols-3 gap-3 py-2 border-b border-border last:border-0 text-sm">
      <div className="text-muted-foreground">{k}</div>
      <div className="col-span-2 font-medium text-forest-900 break-words">{v || "—"}</div>
    </div>
  );
  return (
    <div>
      <h2 className="font-serif text-3xl mb-2">Review & confirm</h2>
      <p className="text-sm text-muted-foreground mb-8">Make sure everything is accurate. In the next step our AI drafts a formal complaint you can review.</p>
      <div className="grid md:grid-cols-2 gap-6">
        <div>
          <div className="overline text-forest-700 mb-2">Fraud</div>
          <div className="card-flat p-4">
            <div className="font-serif text-xl">{selectedFraud?.label || "—"}</div>
            <div className="text-sm text-muted-foreground mt-1">{selectedFraud?.desc}</div>
          </div>
          <div className="overline text-forest-700 mb-2 mt-6">Complainant</div>
          <div className="card-flat p-4">
            {row("Name", personal.full_name)}
            {row("Phone", personal.phone)}
            {row("Email", personal.email)}
            {row("Location", `${personal.city || ""}${personal.city && personal.state ? ", " : ""}${personal.state || ""}`)}
            {row("ID", `${personal.id_type || ""} ${personal.id_number || ""}`.trim())}
          </div>
        </div>
        <div>
          <div className="overline text-forest-700 mb-2">Incident</div>
          <div className="card-flat p-4">
            {row("Date & Time", `${incident.incident_date || "—"} ${incident.incident_time || ""}`)}
            {row("Amount Lost", incident.amount_lost ? `₹${incident.amount_lost}` : "—")}
            {row("Platform", incident.platform_used)}
            {row("Txn ID", incident.transaction_id)}
          </div>
          <div className="overline text-forest-700 mb-2 mt-6">Suspect</div>
          <div className="card-flat p-4">
            {row("Name", incident.suspect_name)}
            {row("Phone / UPI", `${incident.suspect_phone || ""} ${incident.suspect_upi || ""}`.trim())}
            {row("Bank", `${incident.suspect_bank_account || ""} ${incident.suspect_ifsc || ""}`.trim())}
            {row("Website", incident.suspect_website)}
          </div>
          <div className="overline text-forest-700 mb-2 mt-6">Evidence</div>
          <div className="card-flat p-4">
            {evidence.length === 0 && <div className="text-sm text-muted-foreground">No files attached.</div>}
            {evidence.map((e) => (
              <div key={e.id} className="text-sm flex items-center gap-2 py-1">
                <FileText size={14} className="text-forest-700" /> {e.filename}
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="mt-6 rounded-md border border-amber/40 bg-amber/5 p-4 text-sm text-forest-900">
        <strong>Note:</strong> Cyber Legal Aid does not file the complaint on your behalf with any government portal.
        We prepare the formal draft and provide filing guidance. You (or your appointed advocate) must submit it on cybercrime.gov.in
        or at the appropriate cyber cell.
      </div>
    </div>
  );
}
