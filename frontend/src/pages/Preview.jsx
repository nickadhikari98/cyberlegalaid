import React, { useEffect, useState } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { motion } from "framer-motion";
import { Sparkle, DownloadSimple, CheckCircle, Clock, ArrowRight, Copy, Scales } from "@phosphor-icons/react";

export default function Preview() {
  const { id } = useParams();
  const nav = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [generating, setGenerating] = useState(false);
  const [language, setLanguage] = useState("en");

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get(`/complaints/${id}`);
      setComplaint(r.data);
      // Auto-generate if none exists
      if (!r.data.ai_draft_en) {
        await generate("en", r.data);
      }
    } catch (e) {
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
    } catch (e) {
      toast.error("Could not generate draft. Please retry.");
    } finally { setGenerating(false); }
  };

  useEffect(() => { load(); /* eslint-disable-next-line */ }, [id]);

  const currentDraft = complaint ? (language === "hi" ? complaint.ai_draft_hi : complaint.ai_draft_en) : null;

  const copyDraft = () => {
    if (!currentDraft) return;
    navigator.clipboard.writeText(currentDraft);
    toast.success("Copied to clipboard");
  };

  const downloadDraft = () => {
    if (!currentDraft) return;
    const blob = new Blob([currentDraft], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `complaint-${complaint.reference_no}-${language}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const submit = async () => {
    try {
      await api.post(`/complaints/${id}/submit`);
      toast.success("Complaint marked as submitted");
      setComplaint({ ...complaint, status: "submitted" });
    } catch { toast.error("Could not submit"); }
  };

  if (loading) return <div className="mx-auto max-w-4xl p-10 text-muted-foreground">Loading…</div>;
  if (!complaint) return null;

  return (
    <div data-testid="preview-page" className="mx-auto max-w-5xl px-6 py-10">
      <div className="mb-6 flex items-start justify-between flex-wrap gap-4">
        <div>
          <span className="overline text-forest-700">Complaint ready</span>
          <h1 className="font-serif text-4xl md:text-5xl mt-2 leading-tight">Your formal complaint</h1>
          <div className="mt-3 flex items-center gap-3 text-sm text-muted-foreground">
            <span className="pill">Ref: <span className="font-mono ml-1">{complaint.reference_no}</span></span>
            <span className="pill">
              {complaint.status === "submitted" ? <><CheckCircle size={14} weight="fill" className="text-forest-700" /> Submitted</> : <><Clock size={14} /> Draft</>}
            </span>
          </div>
        </div>
        <div className="flex gap-2">
          <button data-testid="lang-en-btn" onClick={() => { setLanguage("en"); if (!complaint.ai_draft_en) generate("en"); }} className={`text-sm py-2 px-4 rounded-full border ${language === "en" ? "bg-forest-900 text-cream border-forest-900" : "bg-white border-border"}`}>English</button>
          <button data-testid="lang-hi-btn" onClick={() => { setLanguage("hi"); if (!complaint.ai_draft_hi) generate("hi"); }} className={`text-sm py-2 px-4 rounded-full border ${language === "hi" ? "bg-forest-900 text-cream border-forest-900" : "bg-white border-border"}`}>हिंदी</button>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <motion.div initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="lg:col-span-2 card-flat overflow-hidden">
          <div className="border-b border-border p-4 flex items-center justify-between bg-cream/50">
            <div className="flex items-center gap-2">
              <Sparkle size={18} weight="duotone" className="text-amber" />
              <span className="font-semibold text-forest-900 text-sm">AI-drafted Formal Complaint</span>
            </div>
            <div className="flex gap-2">
              <button data-testid="copy-draft-btn" onClick={copyDraft} className="text-xs flex items-center gap-1 text-muted-foreground hover:text-forest-900"><Copy size={14} /> Copy</button>
              <button data-testid="download-draft-btn" onClick={downloadDraft} className="text-xs flex items-center gap-1 text-muted-foreground hover:text-forest-900"><DownloadSimple size={14} /> Download</button>
            </div>
          </div>
          <div className="p-6 md:p-10 min-h-[500px] font-serif whitespace-pre-wrap leading-relaxed text-forest-900">
            {generating ? (
              <div className="text-muted-foreground animate-pulse text-sm">Drafting a professional complaint using AI…</div>
            ) : currentDraft ? (
              currentDraft
            ) : (
              <button onClick={() => generate(language)} className="btn-primary" data-testid="regenerate-btn">Generate draft</button>
            )}
          </div>
        </motion.div>

        <aside className="space-y-4">
          <div className="card-flat p-5">
            <div className="overline text-forest-700 mb-3">Next steps</div>
            <ol className="space-y-3 text-sm">
              <li className="flex gap-2"><span className="num font-serif text-lg leading-none text-amber">1.</span> Review and edit the draft as needed.</li>
              <li className="flex gap-2"><span className="num font-serif text-lg leading-none text-amber">2.</span> Download it as a text file.</li>
              <li className="flex gap-2"><span className="num font-serif text-lg leading-none text-amber">3.</span> File it on <a href="https://cybercrime.gov.in" target="_blank" rel="noopener noreferrer" className="underline">cybercrime.gov.in</a> or your local cyber cell.</li>
              <li className="flex gap-2"><span className="num font-serif text-lg leading-none text-amber">4.</span> Optionally connect with an advocate.</li>
            </ol>
          </div>

          <div className="card-flat p-5">
            <div className="overline text-forest-700 mb-3">Talk to an advocate</div>
            <p className="text-sm text-muted-foreground mb-4">Independent, verified advocates with cybercrime experience. Starting ₹999.</p>
            <Link to="/lawyers" data-testid="find-lawyer-btn" className="btn-accent w-full text-sm py-2">
              <Scales size={16} weight="duotone" /> Find an advocate <ArrowRight size={14} />
            </Link>
          </div>

          {complaint.status !== "submitted" && (
            <button data-testid="mark-submitted-btn" onClick={submit} className="btn-primary w-full">
              <CheckCircle size={16} weight="bold" /> Mark as submitted
            </button>
          )}
        </aside>
      </div>

      <div className="mt-8 rounded-md border border-border bg-white/60 p-5 text-xs text-muted-foreground leading-relaxed">
        <strong className="text-forest-900">AI Disclaimer:</strong> This draft is generated using AI based on details you provided.
        Please review carefully for accuracy before submission. Cyber Legal Aid does not guarantee any legal outcome.
        Registration of FIR, investigation and recovery are solely at the discretion of the competent authorities.
      </div>
    </div>
  );
}
