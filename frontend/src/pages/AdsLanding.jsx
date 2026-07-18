import React, { useState } from "react";
import { useParams, Link } from "react-router-dom";
import Seo from "@/components/Seo";
import { toast } from "sonner";
import { api } from "@/lib/api";
import { trackEvent } from "@/lib/analytics";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  ShieldCheck, CheckCircle, WhatsappLogo, ArrowRight, Star, Clock, Lock, Phone,
  Warning, TrendUp, Alarm, CurrencyInr, ShoppingBag,
} from "@phosphor-icons/react";

const CONFIGS = {
  "upi-fraud": {
    title: "Lost money to UPI Fraud?",
    subtitle: "Get a professional complaint drafted for cybercrime.gov.in in 24 hours.",
    fraud_type: "upi_fraud", Icon: CurrencyInr,
    bullets: [
      "Freeze the fraudster's account faster with a properly drafted complaint",
      "AI-drafted formal complaint in English or Hindi",
      "Filing assistance on cybercrime.gov.in",
      "WhatsApp status updates until closure",
    ],
    stats: ["24 hr turnaround", "₹4.7Cr under recovery", "1200+ UPI cases handled"],
  },
  "digital-arrest-scam": {
    title: "Digital Arrest Scam?",
    subtitle: "There is no such thing as a legal 'digital arrest'. You've been scammed. We can help you file a formal complaint today.",
    fraud_type: "digital_arrest_scam", Icon: Alarm,
    bullets: [
      "Discreet, judgement-free handling of your case",
      "AI-drafted complaint referencing correct IPC/BNS sections",
      "Same-day drafting on Priority plan",
      "Dedicated executive for high-value cases",
    ],
    stats: ["Same-day drafting", "₹8.2Cr under recovery", "300+ digital arrest cases"],
  },
  "sextortion": {
    title: "Being blackmailed with intimate content?",
    subtitle: "Sextortion is a crime and you have not done anything wrong. We handle your case with total discretion.",
    fraud_type: "sextortion", Icon: Warning,
    bullets: [
      "Female executive available on request",
      "Complaint framed in neutral legal language — no explicit content quoted",
      "Sections 66E, 67, 67A of IT Act + relevant BNS sections",
      "24-hour turnaround",
    ],
    stats: ["100% discretion", "Female executives available", "24-hour delivery"],
  },
  "investment-scam": {
    title: "Cheated by a fake investment / trading scheme?",
    subtitle: "Fake WhatsApp stock tips, Ponzi schemes, crypto rug pulls — we help you file a complaint that actually gets attention.",
    fraud_type: "investment_scam", Icon: TrendUp,
    bullets: [
      "Detailed transaction trail included in complaint",
      "References to SEBI advisories where applicable",
      "Filing assistance on cybercrime.gov.in and SEBI portal",
      "Priority plan includes free advocate consultation",
    ],
    stats: ["₹3.1Cr under recovery", "500+ investment cases", "24-hour turnaround"],
  },
  "blackmail": {
    title: "Online blackmail or extortion?",
    subtitle: "Do not pay. Report. We help you file a professional complaint under Section 385 IPC and IT Act.",
    fraud_type: "blackmail", Icon: Warning,
    bullets: [
      "Total confidentiality — no data shared with anyone",
      "Evidence preservation guide included",
      "Complaint framed to protect your identity",
      "Female executive available on request",
    ],
    stats: ["100% confidential", "24-hour delivery", "1000+ cases handled"],
  },
  "cyber-fraud": {
    title: "Any type of cyber fraud? We have you covered.",
    subtitle: "One platform for every cybercrime — UPI, banking, social media, phishing, identity theft, and more.",
    fraud_type: "", Icon: ShieldCheck,
    bullets: [
      "20 categories of cybercrime supported",
      "AI-drafted formal complaint in English & Hindi",
      "Filing assistance on cybercrime.gov.in",
      "Verified advocate network across India",
    ],
    stats: ["48,000+ victims assisted", "₹12.4Cr under recovery", "4.8/5 rating"],
  },
};

export default function AdsLanding() {
  const { slug } = useParams();
  const cfg = CONFIGS[slug] || CONFIGS["cyber-fraud"];
  const [form, setForm] = useState({ full_name: "", phone: "", amount_lost: "", message: "" });
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.phone) { toast.error("Name and phone are required"); return; }
    setLoading(true);
    try {
      await api.post("/leads", {
        ...form,
        amount_lost: form.amount_lost ? Number(form.amount_lost) : null,
        fraud_type: cfg.fraud_type || null,
        source: `google_ads_${slug}`,
      });
      trackEvent("lead_submitted", {
        source: `google_ads_${slug}`,
        value: Number(form.amount_lost) || 0,
        currency: "INR",
        fraud_type: cfg.fraud_type,
      });
      setDone(true);
      toast.success("Received. We'll call you within 30 minutes.");
    } catch { toast.error("Could not submit"); }
    finally { setLoading(false); }
  };

  return (
    <div data-testid={`ads-landing-${slug}`} className="min-h-screen bg-white">
      <Seo
        title={cfg.title}
        description={cfg.subtitle}
        canonical={`/ads/${slug}`}
      />
      {/* HERO */}
      <section className="relative bg-gradient-to-b from-navy-50 to-white border-b border-border">
        <div className="container-x py-14 sm:py-20 grid lg:grid-cols-12 gap-8 items-start">
          <div className="lg:col-span-7">
            <span className="badge-navy"><cfg.Icon size={12} weight="fill" /> Priority Assistance Available</span>
            <h1 className="mt-4 text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-navy-900 leading-tight">
              {cfg.title}
            </h1>
            <p className="mt-5 text-base sm:text-lg text-ash-700 leading-relaxed max-w-xl">{cfg.subtitle}</p>

            <ul className="mt-6 space-y-2.5 max-w-lg">
              {cfg.bullets.map((b) => (
                <li key={b} className="flex items-start gap-2 text-sm text-navy-900">
                  <CheckCircle size={18} weight="fill" className="text-navy-700 mt-0.5" /> {b}
                </li>
              ))}
            </ul>

            <div className="mt-8 flex flex-wrap gap-3">
              <Link to={`/report${cfg.fraud_type ? `?type=${cfg.fraud_type}` : ""}`} data-testid="ads-start-btn" className="btn-primary text-sm px-6 py-3">
                Start Complaint <ArrowRight size={14} />
              </Link>
              <a href="https://wa.me/919812345678" target="_blank" rel="noopener noreferrer" className="btn-whatsapp text-sm px-6 py-3">
                <WhatsappLogo size={16} weight="fill" /> WhatsApp Now
              </a>
            </div>

            <div className="mt-8 grid grid-cols-3 gap-3 max-w-lg">
              {cfg.stats.map((s) => (
                <div key={s} className="card-clean p-3 text-center">
                  <div className="text-xs text-navy-700 font-semibold">{s}</div>
                </div>
              ))}
            </div>
          </div>

          {/* LEAD FORM */}
          <div className="lg:col-span-5">
            <div className="card-clean p-6 sm:p-7 bg-white shadow-[0_1px_3px_rgba(15,23,42,0.04),0_20px_50px_-20px_rgba(15,23,42,0.15)]">
              {!done ? (
                <>
                  <div className="text-navy-500 text-xs font-semibold uppercase tracking-wider">Free callback in 30 min</div>
                  <h3 className="mt-1 text-xl font-bold text-navy-900">Talk to a senior advisor</h3>
                  <form onSubmit={submit} className="mt-5 space-y-3">
                    <Input data-testid="ads-name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} placeholder="Your full name" />
                    <Input data-testid="ads-phone" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} placeholder="10-digit mobile" inputMode="numeric" />
                    <Input data-testid="ads-amount" value={form.amount_lost} onChange={(e) => setForm({ ...form, amount_lost: e.target.value })} placeholder="Amount lost (₹) - optional" inputMode="numeric" />
                    <Textarea data-testid="ads-message" rows={2} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="Brief description (optional)" />
                    <button data-testid="ads-submit" disabled={loading} className="btn-primary w-full">
                      {loading ? "Sending…" : "Get free callback"}
                    </button>
                    <p className="text-[11px] text-ash-500 text-center flex items-center justify-center gap-1"><Lock size={12} /> Your info is confidential.</p>
                  </form>
                </>
              ) : (
                <div className="text-center py-6">
                  <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-navy-800 text-white"><CheckCircle size={24} weight="fill" /></div>
                  <div className="mt-4 text-lg font-bold text-navy-900">We've got your details.</div>
                  <p className="mt-2 text-sm text-ash-700">A senior advisor will call within 30 minutes.</p>
                  <Link to={`/report${cfg.fraud_type ? `?type=${cfg.fraud_type}` : ""}`} className="btn-primary mt-6 inline-flex">Start complaint now <ArrowRight size={14} /></Link>
                </div>
              )}
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-[11px] text-ash-700">
              <div className="flex items-center gap-1"><Lock size={12} /> Encrypted</div>
              <div className="flex items-center gap-1"><Clock size={12} /> 24-hr TAT</div>
              <div className="flex items-center gap-1"><Star size={12} weight="fill" className="text-amber-500" /> 4.8/5</div>
            </div>
          </div>
        </div>
      </section>

      {/* SOCIAL PROOF */}
      <section className="section">
        <div className="container-x max-w-5xl">
          <div className="grid md:grid-cols-3 gap-5">
            {[
              "Made me feel like someone finally understood what happened. Filed the complaint the same day.",
              "The AI complaint was ready in 3 hours. My local cyber cell accepted it without any changes.",
              "I called at 11 PM in panic. Someone actually answered on WhatsApp and calmed me down.",
            ].map((q, i) => (
              <div key={i} className="card-clean p-6">
                <div className="flex gap-1 text-amber-500">{Array.from({ length: 5 }).map((_, k) => <Star key={k} size={14} weight="fill" />)}</div>
                <p className="mt-3 text-sm text-navy-900 leading-relaxed">"{q}"</p>
                <div className="mt-4 pt-4 border-t border-border text-xs text-ash-500">Verified customer</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* STICKY CTA on mobile */}
      <div className="fixed bottom-0 inset-x-0 lg:hidden bg-white border-t border-border p-3 flex gap-2 z-40">
        <Link to="/report" className="btn-primary flex-1 text-sm py-2.5">Start Complaint</Link>
        <a href="https://wa.me/919812345678" target="_blank" rel="noopener noreferrer" className="btn-whatsapp flex-1 text-sm py-2.5">WhatsApp</a>
      </div>
    </div>
  );
}
