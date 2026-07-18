import React, { useEffect, useMemo, useState, useRef, useCallback } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Checkbox } from "@/components/ui/checkbox";
import { api } from "@/lib/api";
import { FRAUD_CATEGORIES, INDIAN_STATES } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";
import {
  ArrowLeft, ArrowRight, CheckCircle, UploadSimple, X, FileText, Image as ImageIcon,
  CurrencyInr, Bank, CreditCard, ShoppingBag, TrendUp, CurrencyBtc, Alarm, Warning, Prohibit,
  WhatsappLogo, PaperPlaneTilt, InstagramLogo, FacebookLogo, IdentificationCard,
  EnvelopeSimple, PhoneCall, At, GameController, ChatCircleText, FloppyDisk, Star,
} from "@phosphor-icons/react";

const iconMap = { CurrencyInr, Bank, CreditCard, ShoppingBag, TrendUp, CurrencyBtc, Alarm, Warning, Prohibit,
  WhatsappLogo, PaperPlaneTilt, InstagramLogo, FacebookLogo, IdentificationCard,
  EnvelopeSimple, PhoneCall, At, GameController, ChatCircleText };

const TOTAL_STEPS = 6;
const DRAFT_KEY = "cla_complaint_draft_v2";

const emptyDraft = () => ({
  personal: { full_name: "", phone: "", email: "", address: "", city: "", state: "", pincode: "", id_type: "", id_number: "" },
  incident: {
    fraud_type: "", incident_date: "", incident_time: "", amount_lost: "", currency: "INR",
    description: "", suspect_name: "", suspect_phone: "", suspect_email: "", suspect_upi: "",
    suspect_bank_account: "", suspect_ifsc: "", suspect_website: "", platform_used: "", transaction_id: "",
  },
  financial: { my_bank: "", my_account_last4: "", my_upi: "", reported_to_bank: false, bank_complaint_ref: "", fir_filed: false, fir_number: "", fir_police_station: "" },
  additional: { heard_about_us: "", referral_code: "", preferred_language: "en", consent_marketing: false, additional_notes: "" },
  evidence: [],
  plan: "standard",
});

export default function Report() {
  const [sp] = useSearchParams();
  const nav = useNavigate();
  const initialFraud = sp.get("type") || "";
  const initialPlan = sp.get("plan") || null;

  const [step, setStep] = useState(initialFraud ? 2 : 1);
  const [draft, setDraft] = useState(() => {
    const stored = localStorage.getItem(DRAFT_KEY);
    if (stored) {
      try {
        const d = JSON.parse(stored);
        if (initialFraud) d.incident.fraud_type = initialFraud;
        if (initialPlan) d.plan = initialPlan;
        return { ...emptyDraft(), ...d };
      } catch {}
    }
    const d = emptyDraft();
    if (initialFraud) d.incident.fraud_type = initialFraud;
    if (initialPlan) d.plan = initialPlan;
    return d;
  });
  const [plans, setPlans] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [lastSaved, setLastSaved] = useState(null);
  const fileInputRef = useRef();

  useEffect(() => { api.get("/meta/plans").then((r) => setPlans(r.data.plans)); }, []);

  // Auto-save to localStorage
  useEffect(() => {
    const t = setTimeout(() => {
      localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
      setLastSaved(new Date());
    }, 400);
    return () => clearTimeout(t);
  }, [draft]);

  useEffect(() => { window.scrollTo({ top: 0, behavior: "smooth" }); }, [step]);

  const progress = useMemo(() => ((step - 1) / (TOTAL_STEPS - 1)) * 100, [step]);
  const selectedFraud = FRAUD_CATEGORIES.find((c) => c.key === draft.incident.fraud_type);

  const canProceed = () => {
    if (step === 1) return !!draft.incident.fraud_type;
    if (step === 2) return !!draft.personal.full_name && /^\d{10}$/.test(draft.personal.phone.replace(/\D/g, "").slice(-10));
    if (step === 3) return !!draft.incident.description && draft.incident.description.length > 20;
    return true;
  };

  const updField = (group) => (key, value) => setDraft((d) => ({ ...d, [group]: { ...d[group], [key]: value } }));

  const onUpload = async (files) => {
    if (!files || !files.length) return;
    setUploading(true);
    try {
      const newOnes = [];
      for (const f of files) {
        if (f.size > 25 * 1024 * 1024) { toast.error(`${f.name} exceeds 25MB`); continue; }
        const fd = new FormData();
        fd.append("file", f);
        const r = await api.post("/evidence/upload", fd, { headers: { "Content-Type": "multipart/form-data" } });
        newOnes.push(r.data);
      }
      setDraft((d) => ({ ...d, evidence: [...d.evidence, ...newOnes] }));
      toast.success(`${newOnes.length} file(s) uploaded`);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Upload failed");
    } finally { setUploading(false); }
  };

  const removeEvidence = (id) => setDraft((d) => ({ ...d, evidence: d.evidence.filter((e) => e.id !== id) }));

  const submit = async () => {
    setSubmitting(true);
    try {
      const payload = {
        personal: draft.personal,
        incident: { ...draft.incident, amount_lost: draft.incident.amount_lost ? Number(draft.incident.amount_lost) : 0 },
        financial: draft.financial,
        additional: draft.additional,
        evidence_ids: draft.evidence.map((e) => e.id),
        language: draft.additional.preferred_language,
        plan: draft.plan,
        source: sp.get("utm_source") || "website",
      };
      const r = await api.post("/complaints", payload);
      trackEvent("complaint_submitted", {
        complaint_id: r.data.id, reference_no: r.data.reference_no,
        plan: r.data.plan, value: (r.data.amount_paise || 0) / 100, currency: "INR",
        fraud_type: r.data.incident?.fraud_type,
      });
      localStorage.removeItem(DRAFT_KEY);
      toast.success("Complaint saved. Redirecting to payment…");
      nav(`/payment/${r.data.id}`);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not submit");
    } finally { setSubmitting(false); }
  };

  return (
    <div data-testid="report-page" className="container-tight section">
      <div className="mb-6 flex items-end justify-between gap-4 flex-wrap">
        <div>
          <span className="overline">Guided complaint form</span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">
            Step <span className="num text-navy-500">{step}</span> of <span className="num text-navy-500">{TOTAL_STEPS}</span>
          </h1>
        </div>
        <div className="flex items-center gap-2 text-xs text-ash-500">
          {lastSaved && <><FloppyDisk size={14} className="text-navy-700" /> Auto-saved {lastSaved.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</>}
        </div>
      </div>
      <Progress value={progress} className="h-1 bg-ash-100" data-testid="report-progress" />

      <div className="card-clean p-6 sm:p-8 mt-6 animate-fade-in">
        {step === 1 && <Step1 draft={draft} setDraft={setDraft} />}
        {step === 2 && <Step2 draft={draft} upd={updField("personal")} />}
        {step === 3 && <Step3 draft={draft} upd={updField("incident")} selectedFraud={selectedFraud} />}
        {step === 4 && <Step4 draft={draft} upd={updField("financial")} />}
        {step === 5 && <Step5 draft={draft} onUpload={onUpload} onRemove={removeEvidence} uploading={uploading} fileInputRef={fileInputRef} />}
        {step === 6 && <Step6 draft={draft} upd={updField("additional")} setDraft={setDraft} plans={plans} selectedFraud={selectedFraud} />}

        <div className="mt-10 flex items-center justify-between border-t border-border pt-6">
          <button data-testid="report-back-btn" onClick={() => setStep((s) => Math.max(1, s - 1))} disabled={step === 1}
            className="btn-secondary text-sm px-4 py-2 disabled:opacity-40">
            <ArrowLeft size={14} /> Back
          </button>
          {step < TOTAL_STEPS ? (
            <button data-testid="report-next-btn" disabled={!canProceed()} onClick={() => setStep((s) => s + 1)}
              className="btn-primary text-sm px-5 py-2">
              Continue <ArrowRight size={14} />
            </button>
          ) : (
            <button data-testid="report-submit-btn" disabled={submitting} onClick={submit}
              className="btn-primary text-sm px-5 py-2">
              <CheckCircle size={14} weight="bold" /> {submitting ? "Saving…" : "Save & continue to payment"}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Field({ label, children, hint, required }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-ash-700 uppercase tracking-wider mb-1.5">{label}{required && <span className="text-destructive"> *</span>}</label>
      {children}
      {hint && <div className="text-[11px] text-ash-500 mt-1">{hint}</div>}
    </div>
  );
}

function Step1({ draft, setDraft }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-navy-900">What type of fraud happened?</h2>
      <p className="text-sm text-ash-700 mt-1 mb-6">Pick the closest match. You can add more context later.</p>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
        {FRAUD_CATEGORIES.map((c) => {
          const Icon = iconMap[c.icon] || Warning;
          const active = draft.incident.fraud_type === c.key;
          return (
            <button key={c.key} type="button" data-testid={`select-fraud-${c.key}`}
              onClick={() => setDraft((d) => ({ ...d, incident: { ...d.incident, fraud_type: c.key } }))}
              className={`text-left p-4 rounded-lg border transition-colors ${active ? "border-navy-800 bg-navy-50" : "border-border bg-white hover:border-navy-500"}`}>
              <Icon size={22} weight="duotone" className={active ? "text-navy-800" : "text-navy-700"} />
              <div className="mt-3 text-sm font-semibold text-navy-900">{c.label}</div>
              <div className="text-[11px] text-ash-500 mt-1 line-clamp-2">{c.desc}</div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Step2({ draft, upd }) {
  const p = draft.personal;
  return (
    <div>
      <h2 className="text-2xl font-bold text-navy-900">Your details</h2>
      <p className="text-sm text-ash-700 mt-1 mb-6">Complaints must be filed under your legal name. All fields are stored securely.</p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Full Name" required><Input data-testid="personal-name" value={p.full_name} onChange={(e) => upd("full_name", e.target.value)} /></Field>
        <Field label="Mobile Number" required><Input data-testid="personal-phone" value={p.phone} onChange={(e) => upd("phone", e.target.value)} inputMode="numeric" /></Field>
        <Field label="Email"><Input data-testid="personal-email" type="email" value={p.email} onChange={(e) => upd("email", e.target.value)} /></Field>
        <Field label="City"><Input data-testid="personal-city" value={p.city} onChange={(e) => upd("city", e.target.value)} /></Field>
        <Field label="State">
          <Select value={p.state} onValueChange={(v) => upd("state", v)}>
            <SelectTrigger data-testid="personal-state"><SelectValue placeholder="Select state" /></SelectTrigger>
            <SelectContent className="max-h-64">{INDIAN_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </Field>
        <Field label="PIN Code"><Input data-testid="personal-pincode" value={p.pincode} onChange={(e) => upd("pincode", e.target.value)} inputMode="numeric" /></Field>
        <div className="sm:col-span-2"><Field label="Address"><Textarea data-testid="personal-address" rows={2} value={p.address} onChange={(e) => upd("address", e.target.value)} /></Field></div>
        <Field label="ID Proof Type">
          <Select value={p.id_type} onValueChange={(v) => upd("id_type", v)}>
            <SelectTrigger data-testid="personal-id-type"><SelectValue placeholder="Aadhaar / PAN / Voter / DL" /></SelectTrigger>
            <SelectContent>
              {["Aadhaar","PAN","Voter ID","Driving License","Passport"].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="ID Number" hint="Last 4 digits acceptable for privacy">
          <Input data-testid="personal-id-number" value={p.id_number} onChange={(e) => upd("id_number", e.target.value)} />
        </Field>
      </div>
    </div>
  );
}

function Step3({ draft, upd, selectedFraud }) {
  const i = draft.incident;
  return (
    <div>
      <h2 className="text-2xl font-bold text-navy-900">Incident details</h2>
      <p className="text-sm text-ash-700 mt-1 mb-6">
        {selectedFraud ? `Tell us what happened in your ${selectedFraud.label} case.` : "Tell us what happened."} Be as specific as possible — dates, amounts, names.
      </p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Date of Incident"><Input data-testid="incident-date" type="date" value={i.incident_date} onChange={(e) => upd("incident_date", e.target.value)} /></Field>
        <Field label="Approx. Time"><Input data-testid="incident-time" type="time" value={i.incident_time} onChange={(e) => upd("incident_time", e.target.value)} /></Field>
        <Field label="Amount Lost (₹)"><Input data-testid="incident-amount" value={i.amount_lost} onChange={(e) => upd("amount_lost", e.target.value)} inputMode="numeric" /></Field>
        <Field label="Platform / Medium"><Input data-testid="incident-platform" value={i.platform_used} onChange={(e) => upd("platform_used", e.target.value)} placeholder="e.g. WhatsApp, Google Pay, Instagram" /></Field>
        <div className="sm:col-span-2">
          <Field label="What happened?" required hint="Minimum 20 characters. Include chronology.">
            <Textarea data-testid="incident-description" rows={6} value={i.description} onChange={(e) => upd("description", e.target.value)}
              placeholder="On 12 April at around 10:30 AM I received a call from someone claiming to be from my bank…" />
          </Field>
        </div>
        <div className="sm:col-span-2 border-t border-border pt-5 mt-3">
          <div className="overline">Suspect details (fill whatever you have)</div>
        </div>
        <Field label="Suspect Name"><Input data-testid="suspect-name" value={i.suspect_name} onChange={(e) => upd("suspect_name", e.target.value)} /></Field>
        <Field label="Suspect Phone"><Input data-testid="suspect-phone" value={i.suspect_phone} onChange={(e) => upd("suspect_phone", e.target.value)} /></Field>
        <Field label="Suspect Email"><Input data-testid="suspect-email" value={i.suspect_email} onChange={(e) => upd("suspect_email", e.target.value)} /></Field>
        <Field label="Suspect UPI ID"><Input data-testid="suspect-upi" value={i.suspect_upi} onChange={(e) => upd("suspect_upi", e.target.value)} /></Field>
        <Field label="Suspect Bank Account"><Input data-testid="suspect-bank" value={i.suspect_bank_account} onChange={(e) => upd("suspect_bank_account", e.target.value)} /></Field>
        <Field label="IFSC"><Input data-testid="suspect-ifsc" value={i.suspect_ifsc} onChange={(e) => upd("suspect_ifsc", e.target.value)} /></Field>
        <Field label="Website / URL"><Input data-testid="suspect-website" value={i.suspect_website} onChange={(e) => upd("suspect_website", e.target.value)} /></Field>
        <Field label="Transaction ID"><Input data-testid="incident-txnid" value={i.transaction_id} onChange={(e) => upd("transaction_id", e.target.value)} /></Field>
      </div>
    </div>
  );
}

function Step4({ draft, upd }) {
  const f = draft.financial;
  return (
    <div>
      <h2 className="text-2xl font-bold text-navy-900">Financial details</h2>
      <p className="text-sm text-ash-700 mt-1 mb-6">Any prior reports to your bank or police? Share what you have.</p>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Your Bank"><Input data-testid="fin-mybank" value={f.my_bank} onChange={(e) => upd("my_bank", e.target.value)} placeholder="e.g. HDFC Bank" /></Field>
        <Field label="Account (last 4 digits)"><Input data-testid="fin-acclast4" value={f.my_account_last4} onChange={(e) => upd("my_account_last4", e.target.value)} inputMode="numeric" /></Field>
        <Field label="Your UPI ID"><Input data-testid="fin-myupi" value={f.my_upi} onChange={(e) => upd("my_upi", e.target.value)} placeholder="e.g. yourname@paytm" /></Field>
        <div />
        <div className="sm:col-span-2 flex items-center gap-2">
          <Checkbox data-testid="fin-reported-bank" id="reported-bank" checked={f.reported_to_bank} onCheckedChange={(v) => upd("reported_to_bank", !!v)} />
          <label htmlFor="reported-bank" className="text-sm text-navy-900">I've already reported this to my bank</label>
        </div>
        {f.reported_to_bank && (
          <Field label="Bank Complaint Reference"><Input data-testid="fin-bankref" value={f.bank_complaint_ref} onChange={(e) => upd("bank_complaint_ref", e.target.value)} /></Field>
        )}
        <div className="sm:col-span-2 flex items-center gap-2">
          <Checkbox data-testid="fin-fir-filed" id="fir-filed" checked={f.fir_filed} onCheckedChange={(v) => upd("fir_filed", !!v)} />
          <label htmlFor="fir-filed" className="text-sm text-navy-900">FIR already filed</label>
        </div>
        {f.fir_filed && (
          <>
            <Field label="FIR Number"><Input data-testid="fin-fir-no" value={f.fir_number} onChange={(e) => upd("fir_number", e.target.value)} /></Field>
            <Field label="Police Station"><Input data-testid="fin-fir-station" value={f.fir_police_station} onChange={(e) => upd("fir_police_station", e.target.value)} /></Field>
          </>
        )}
      </div>
    </div>
  );
}

function Step5({ draft, onUpload, onRemove, uploading, fileInputRef }) {
  const onDrop = (e) => { e.preventDefault(); onUpload(Array.from(e.dataTransfer.files || [])); };
  return (
    <div>
      <h2 className="text-2xl font-bold text-navy-900">Attach evidence</h2>
      <p className="text-sm text-ash-700 mt-1 mb-6">PDF, PNG, JPG, MP4, Audio, ZIP · max 25MB per file. Encrypted storage.</p>

      <div data-testid="evidence-dropzone" onDrop={onDrop} onDragOver={(e) => e.preventDefault()}
        className="rounded-lg border-2 border-dashed border-navy-500/40 bg-navy-50 p-10 text-center">
        <UploadSimple size={36} weight="duotone" className="mx-auto text-navy-700" />
        <div className="mt-4 font-bold text-navy-900">Drag & drop or click to upload</div>
        <div className="text-xs text-ash-500 mt-1">PDF, PNG, JPG, MP4, MP3, ZIP · up to 25MB each</div>
        <input ref={fileInputRef} type="file" multiple hidden
          accept="image/*,application/pdf,video/*,audio/*,.zip,.doc,.docx"
          onChange={(e) => onUpload(Array.from(e.target.files || []))}
          data-testid="evidence-file-input" />
        <button type="button" data-testid="evidence-choose-btn"
          onClick={() => fileInputRef.current?.click()} disabled={uploading}
          className="btn-primary mt-5 text-sm px-5 py-2">
          {uploading ? "Uploading…" : "Choose files"}
        </button>
      </div>

      {draft.evidence.length > 0 && (
        <div className="mt-5 grid sm:grid-cols-2 gap-3">
          {draft.evidence.map((e) => {
            const isImg = e.content_type?.startsWith("image/");
            return (
              <div key={e.id} data-testid={`evidence-item-${e.id}`} className="card-clean p-3 flex items-center gap-3">
                <div className="h-10 w-10 rounded-md bg-navy-50 grid place-items-center text-navy-700">
                  {isImg ? <ImageIcon size={18} weight="duotone" /> : <FileText size={18} weight="duotone" />}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-sm font-medium text-navy-900 truncate">{e.filename}</div>
                  <div className="text-[11px] text-ash-500">{(e.size / 1024).toFixed(1)} KB · {e.content_type}</div>
                </div>
                <button data-testid={`remove-evidence-${e.id}`} onClick={() => onRemove(e.id)} className="text-ash-500 hover:text-destructive">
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

function Step6({ draft, upd, setDraft, plans, selectedFraud }) {
  return (
    <div>
      <h2 className="text-2xl font-bold text-navy-900">Choose a plan & submit</h2>
      <p className="text-sm text-ash-700 mt-1 mb-6">Review the summary and pick the plan that fits your case.</p>

      {/* Summary */}
      <div className="grid md:grid-cols-2 gap-4 mb-8">
        <div className="card-clean p-4">
          <div className="overline">Fraud type</div>
          <div className="mt-1 text-sm font-semibold text-navy-900">{selectedFraud?.label || "—"}</div>
          <div className="text-xs text-ash-500 mt-1">{selectedFraud?.desc || ""}</div>
        </div>
        <div className="card-clean p-4">
          <div className="overline">Complainant</div>
          <div className="mt-1 text-sm text-navy-900 font-semibold">{draft.personal.full_name || "—"}</div>
          <div className="text-xs text-ash-500 mt-1">{draft.personal.phone || "—"} · {draft.personal.city || "—"}</div>
        </div>
        <div className="card-clean p-4">
          <div className="overline">Amount lost</div>
          <div className="mt-1 text-sm text-navy-900 font-semibold num">₹{draft.incident.amount_lost || 0}</div>
        </div>
        <div className="card-clean p-4">
          <div className="overline">Evidence</div>
          <div className="mt-1 text-sm text-navy-900 font-semibold num">{draft.evidence.length} file(s)</div>
        </div>
      </div>

      <div className="overline mb-3">Additional info</div>
      <div className="grid sm:grid-cols-2 gap-4">
        <Field label="Complaint language">
          <Select value={draft.additional.preferred_language} onValueChange={(v) => upd("preferred_language", v)}>
            <SelectTrigger data-testid="additional-language"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem value="en">English</SelectItem>
              <SelectItem value="hi">Hindi (हिंदी)</SelectItem>
            </SelectContent>
          </Select>
        </Field>
        <Field label="How did you hear about us?">
          <Select value={draft.additional.heard_about_us} onValueChange={(v) => upd("heard_about_us", v)}>
            <SelectTrigger data-testid="additional-heard"><SelectValue placeholder="Select" /></SelectTrigger>
            <SelectContent>
              {["Google Search","Google Ads","Instagram","Facebook","YouTube","Friend / Family","News","Other"].map((x) => <SelectItem key={x} value={x}>{x}</SelectItem>)}
            </SelectContent>
          </Select>
        </Field>
        <Field label="Referral code"><Input data-testid="additional-referral" value={draft.additional.referral_code} onChange={(e) => upd("referral_code", e.target.value)} placeholder="Optional" /></Field>
        <div />
        <div className="sm:col-span-2"><Field label="Anything else you'd like us to know?">
          <Textarea data-testid="additional-notes" rows={3} value={draft.additional.additional_notes} onChange={(e) => upd("additional_notes", e.target.value)} />
        </Field></div>
        <div className="sm:col-span-2 flex items-start gap-2">
          <Checkbox data-testid="additional-consent" id="consent" checked={draft.additional.consent_marketing} onCheckedChange={(v) => upd("consent_marketing", !!v)} />
          <label htmlFor="consent" className="text-xs text-ash-700">I consent to receive service and marketing communications via WhatsApp, SMS and email.</label>
        </div>
      </div>

      <div className="overline mt-8 mb-3">Select a plan</div>
      <div className="grid md:grid-cols-3 gap-4">
        {plans.map((p) => {
          const active = draft.plan === p.key;
          return (
            <button key={p.key} type="button" data-testid={`select-plan-${p.key}`}
              onClick={() => setDraft((d) => ({ ...d, plan: p.key }))}
              className={`text-left p-5 rounded-lg border-2 transition-colors ${active ? "border-navy-800 bg-navy-50" : "border-border bg-white hover:border-navy-500"}`}>
              <div className="flex items-center justify-between">
                <div className="text-sm font-bold text-navy-900">{p.name}</div>
                {active && <CheckCircle size={18} weight="fill" className="text-navy-800" />}
              </div>
              <div className="mt-2 text-2xl font-extrabold text-navy-900 num">₹{(p.amount_paise / 100).toLocaleString("en-IN")}</div>
              <div className="text-[11px] text-ash-500">inclusive of GST</div>
              <ul className="mt-3 space-y-1 text-[11px] text-ash-700">
                {p.features.slice(0, 3).map((f) => (
                  <li key={f} className="flex items-start gap-1"><CheckCircle size={12} weight="fill" className="text-navy-700 mt-0.5" /> {f}</li>
                ))}
              </ul>
            </button>
          );
        })}
      </div>

      <div className="mt-6 text-[11px] text-ash-500 leading-relaxed">
        By clicking "Save & continue to payment" you agree to our Terms & Conditions, Privacy Policy, Refund Policy and the mandatory legal Disclaimer.
      </div>
    </div>
  );
}
