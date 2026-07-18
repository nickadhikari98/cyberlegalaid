import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { trackEvent } from "@/lib/analytics";
import { Sparkle, DownloadSimple, CheckCircle, Clock, ArrowRight, Copy, Scales, WhatsappLogo, X } from "@phosphor-icons/react";

export default function Preview() {
  const { id } = useParams();
  const nav = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [language, setLanguage] = useState("en");
  const [askConsult, setAskConsult] = useState(false);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get(`/complaints/${id}`);
      setComplaint(r.data);
      setLanguage(r.data.language || "en");
      if (!r.data.ai_draft_en && !r.data.ai_draft_hi) {
        await generate(r.data.language || "en", r.data);
      }
      // If not already decided about consultation, prompt after a moment
      if (r.data.consult_advocate === null || r.data.consult_advocate === undefined) {
        setTimeout(() => setAskConsult(true), 800);
      }
    } catch {
      toast.error("Complaint not found");
      nav("/");
    } finally { setLoading(false); }
  };

  const generate = async (lang, current = complaint) => {
    setGenerating(true);
    try {
      const r = await api.post(`/complaints/${id}/generate-draft`, { complaint_id: id, language: lang });
      const field = lang === "hi" ? "ai_draft_hi" : "ai_draft_en";
      setComplaint({ ...(current || {}), [field]: r.data.draft });
      toast.success("Draft ready");
    } catch {
      toast.error("Could not generate draft. Please retry.");
    } finally { setGenerating(false); }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const currentDraft = complaint ? (language === "hi" ? complaint.ai_draft_hi : complaint.ai_draft_en) : null;

  const copyDraft = () => { if (currentDraft) { navigator.clipboard.writeText(currentDraft); toast.success("Copied to clipboard"); } };
  const downloadDraft = () => {
    if (!currentDraft) return;
    const blob = new Blob([currentDraft], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url;
    a.download = `complaint-${complaint.reference_no}-${language}.txt`;
    a.click(); URL.revokeObjectURL(url);
  };

  const downloadPdf = async () => {
    try {
      const r = await api.get(`/complaints/${id}/pdf`, { params: { language }, responseType: "blob" });
      const url = URL.createObjectURL(r.data);
      const a = document.createElement("a"); a.href = url;
      a.download = `complaint-${complaint.reference_no}-${language}.pdf`;
      a.click(); URL.revokeObjectURL(url);
      trackEvent("download_pdf", { complaint_id: id, language });
    } catch {
      toast.error("Could not generate PDF");
    }
  };

  const markDelivered = async () => {
    try { await api.post(`/complaints/${id}/submit`); setComplaint({ ...complaint, status: "completed" }); toast.success("Marked as delivered"); }
    catch { toast.error("Could not update"); }
  };

  const answerConsultation = async (yes) => {
    setAskConsult(false);
    if (yes) {
      try {
        await api.post(`/complaints/${id}/request-consultation`);
        trackEvent("consultation_request", { complaint_id: id, reference_no: complaint?.reference_no });
        toast.success("Consultation requested. Our team will call within 30 minutes.");
        setComplaint({ ...complaint, consult_advocate: true, status: "consultation_requested" });
      } catch { toast.error("Could not request consultation"); }
    } else {
      setComplaint({ ...complaint, consult_advocate: false });
    }
  };

  if (loading) return <div className="container-tight section text-ash-500">Loading…</div>;
  if (!complaint) return null;

  return (
    <div data-testid="preview-page" className="container-x section">
      <div className="flex items-start justify-between flex-wrap gap-4 mb-8">
        <div>
          <span className="overline">Complaint draft</span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">Your formal complaint</h1>
          <div className="mt-3 flex items-center gap-2 text-sm flex-wrap">
            <span className="pill">Ref: <span className="font-mono ml-1 text-navy-900 font-bold">{complaint.reference_no}</span></span>
            <span className="pill">
              {complaint.status === "completed" ? <><CheckCircle size={12} weight="fill" className="text-navy-700" /> Delivered</> : <><Clock size={12} /> {complaint.status?.replace(/_/g," ")}</>}
            </span>
            <span className="pill">{(complaint.plan || "basic").toUpperCase()} plan</span>
          </div>
        </div>
        <div className="flex gap-2">
          <button data-testid="lang-en-btn" onClick={() => { setLanguage("en"); if (!complaint.ai_draft_en) generate("en"); }}
            className={`text-sm px-4 py-2 rounded-md border ${language === "en" ? "bg-navy-800 text-white border-navy-800" : "bg-white border-border"}`}>English</button>
          <button data-testid="lang-hi-btn" onClick={() => { setLanguage("hi"); if (!complaint.ai_draft_hi) generate("hi"); }}
            className={`text-sm px-4 py-2 rounded-md border ${language === "hi" ? "bg-navy-800 text-white border-navy-800" : "bg-white border-border"}`}>हिंदी</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-clean overflow-hidden">
          <div className="border-b border-border p-4 flex items-center justify-between bg-ash-50">
            <div className="flex items-center gap-2">
              <Sparkle size={16} weight="fill" className="text-navy-800" />
              <span className="font-semibold text-navy-900 text-sm">AI-drafted formal complaint</span>
            </div>
            <div className="flex gap-4 text-xs">
              <button data-testid="copy-draft-btn" onClick={copyDraft} className="flex items-center gap-1 text-ash-700 hover:text-navy-900"><Copy size={14} /> Copy</button>
              <button data-testid="download-draft-btn" onClick={downloadDraft} className="flex items-center gap-1 text-ash-700 hover:text-navy-900"><DownloadSimple size={14} /> TXT</button>
              <button data-testid="download-pdf-btn" onClick={downloadPdf} className="flex items-center gap-1 text-ash-700 hover:text-navy-900"><DownloadSimple size={14} /> PDF</button>
            </div>
          </div>
          <div className="p-6 sm:p-8 min-h-[500px] whitespace-pre-wrap leading-relaxed text-navy-900 text-[15px]">
            {generating ? (
              <div className="text-ash-500 animate-pulse text-sm">Drafting a professional complaint using AI…</div>
            ) : currentDraft ? currentDraft : (
              <button data-testid="regenerate-btn" onClick={() => generate(language)} className="btn-primary">Generate draft</button>
            )}
          </div>
        </div>

        <aside className="space-y-4">
          <div className="card-clean p-5">
            <div className="overline mb-3">Next steps</div>
            <ol className="space-y-2.5 text-sm text-navy-900">
              <li className="flex gap-2"><span className="num font-bold text-navy-500">1.</span> Review and edit the draft as needed.</li>
              <li className="flex gap-2"><span className="num font-bold text-navy-500">2.</span> Download it as a text file.</li>
              <li className="flex gap-2"><span className="num font-bold text-navy-500">3.</span> File on <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="underline text-navy-700">cybercrime.gov.in</a> or local cyber cell.</li>
              <li className="flex gap-2"><span className="num font-bold text-navy-500">4.</span> Track progress via WhatsApp updates.</li>
            </ol>
          </div>

          <div className="card-clean p-5">
            <div className="overline mb-3">Talk to an advocate</div>
            <p className="text-sm text-ash-700 mb-4">Independent verified advocates with cybercrime experience. Starting ₹999.</p>
            <Link to="/lawyers" data-testid="find-lawyer-btn" className="btn-secondary w-full text-sm">
              <Scales size={16} weight="duotone" /> Find an advocate <ArrowRight size={14} />
            </Link>
          </div>

          {complaint.status !== "completed" && (
            <button data-testid="mark-delivered-btn" onClick={markDelivered} className="btn-primary w-full">
              <CheckCircle size={16} weight="bold" /> Mark as delivered
            </button>
          )}

          <a href="https://wa.me/919812345678" target="_blank" rel="noopener noreferrer" className="btn-whatsapp w-full text-sm">
            <WhatsappLogo size={16} weight="fill" /> WhatsApp support
          </a>
        </aside>
      </div>

      <div className="mt-8 rounded-md border border-border bg-white p-5 text-xs text-ash-700 leading-relaxed">
        <strong className="text-navy-900">AI Disclaimer:</strong> This draft is generated using AI based on details you provided.
        Please review carefully before submission. Cyber Legal Aid does not guarantee any legal outcome. Registration of FIR, investigation and recovery are solely at the discretion of the competent authorities.
      </div>

      {/* Consultation modal */}
      {askConsult && (
        <div data-testid="consult-modal" className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4 animate-fade-in">
          <div className="card-clean bg-white max-w-md w-full p-6 relative">
            <button onClick={() => setAskConsult(false)} className="absolute top-3 right-3 p-1 text-ash-500 hover:text-navy-900"><X size={18} /></button>
            <Scales size={28} weight="duotone" className="text-navy-800" />
            <h3 className="mt-3 text-xl font-bold text-navy-900">Would you like to consult a verified advocate?</h3>
            <p className="mt-2 text-sm text-ash-700 leading-relaxed">Priority customers include a free 30-minute consultation. Otherwise, advocate fees start from ₹999.</p>
            <div className="mt-6 flex gap-3">
              <button data-testid="consult-yes" onClick={() => answerConsultation(true)} className="btn-primary flex-1">Yes, connect me</button>
              <button data-testid="consult-no" onClick={() => answerConsultation(false)} className="btn-secondary flex-1">No, thanks</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
