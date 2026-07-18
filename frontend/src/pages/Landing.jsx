import React from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import {
  ShieldCheck, WhatsappLogo, CheckCircle, ArrowRight, Lock, Clock, Star, CurrencyInr,
  Bank, CreditCard, IdentificationCard, Warning, Prohibit, TrendUp, ShoppingBag, Alarm,
  PaperPlaneTilt, InstagramLogo, FacebookLogo, PhoneCall, EnvelopeSimple,
  ChatCircleText, GameController, CurrencyBtc, At, FileText, Sparkle, UserFocus,
} from "@phosphor-icons/react";
import { FRAUD_CATEGORIES } from "@/lib/constants";

const iconMap = { CurrencyInr, Bank, CreditCard, ShoppingBag, TrendUp, CurrencyBtc, Alarm, Warning, Prohibit,
  WhatsappLogo, PaperPlaneTilt, InstagramLogo, FacebookLogo, IdentificationCard,
  EnvelopeSimple, PhoneCall, At, GameController, ChatCircleText };

const STATS = [
  { k: "48,000+", v: "Victims assisted" },
  { k: "₹12.4Cr", v: "Under recovery review" },
  { k: "24 hrs", v: "Standard turnaround" },
  { k: "4.8/5", v: "Customer rating" },
];

const STEPS = [
  { n: "01", title: "Select Cybercrime Type", desc: "Pick from 20 fraud categories — we tailor the questions accordingly.", icon: UserFocus },
  { n: "02", title: "Fill Complaint Details", desc: "A short, clear form. Personal, incident, financial and suspect information.", icon: FileText },
  { n: "03", title: "Upload Evidence", desc: "Screenshots, statements, receipts, chat logs — encrypted storage.", icon: Lock },
  { n: "04", title: "Choose Filing Assistance", desc: "Basic self-file, Standard with executive help, or Priority with advocate.", icon: Sparkle },
  { n: "05", title: "Receive Completed Complaint", desc: "AI-drafted professional complaint, ready to submit on cybercrime.gov.in.", icon: CheckCircle },
];

const TRUST = [
  "End-to-end encrypted",
  "ISO-27001 aligned",
  "DPDP-Act compliant",
  "Verified advocate panel",
];

export default function Landing() {
  const orgSchema = {
    "@context": "https://schema.org",
    "@type": "LegalService",
    name: "Cyber Legal Aid",
    alternateName: "LexOrbit Technologies",
    description: "Independent Legal Technology Platform helping victims of cybercrime in India prepare and file professional complaints.",
    url: process.env.REACT_APP_SITE_URL,
    telephone: "+91-98XXX-XXXXX",
    email: "support@cyberlegalaid.in",
    address: { "@type": "PostalAddress", addressCountry: "IN", addressRegion: "Delhi", addressLocality: "Delhi" },
    areaServed: "IN",
    priceRange: "₹499-₹4999",
    aggregateRating: { "@type": "AggregateRating", ratingValue: "4.8", reviewCount: "1200" },
  };
  return (
    <div data-testid="landing-page">
      <Seo
        title="Victim of Cyber Fraud? Professional Complaint Filing Assistance"
        description="Prepare your cybercrime complaint, organise evidence, receive filing assistance and optionally consult a verified advocate — all in one place. Starting ₹499."
        canonical="/"
        schema={orgSchema}
      />
      {/* HERO */}
      <section className="relative overflow-hidden border-b border-border">
        <div className="absolute inset-0 pointer-events-none bg-gradient-to-b from-navy-50 to-white" />
        <div className="container-x relative py-16 sm:py-20 lg:py-24 grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <span className="badge-navy" data-testid="hero-badge">Legal Technology · India · Trusted since 2024</span>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl leading-[1.05] tracking-tight text-navy-900 font-extrabold">
              Victim of Cyber Fraud?
              <br />
              <span className="text-navy-800">Get professional</span>
              <br />
              <span className="display italic text-navy-700">complaint filing assistance.</span>
            </h1>
            <p className="mt-6 max-w-2xl text-base sm:text-lg text-ash-700 leading-relaxed">
              Prepare your cybercrime complaint, organise evidence, receive filing assistance, and optionally consult a verified advocate — all in one place.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link data-testid="hero-cta-report" to="/report" className="btn-primary text-sm px-6 py-3">
                Start Complaint <ArrowRight size={16} weight="bold" />
              </Link>
              <a data-testid="hero-cta-whatsapp" href="https://wa.me/919812345678" target="_blank" rel="noopener noreferrer" className="btn-whatsapp text-sm px-6 py-3">
                <WhatsappLogo size={18} weight="fill" /> WhatsApp Support
              </a>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-ash-700">
              {TRUST.map((t) => (
                <span key={t} className="flex items-center gap-1.5"><CheckCircle size={16} weight="fill" className="text-navy-700" /> {t}</span>
              ))}
            </div>
          </div>

          <div className="lg:col-span-5">
            <div className="card-clean bg-white p-6 sm:p-7 shadow-[0_1px_3px_rgba(15,23,42,0.04),0_20px_50px_-20px_rgba(15,23,42,0.15)]">
              <div className="flex items-center gap-3">
                <div className="grid h-11 w-11 place-items-center rounded-md bg-navy-800 text-white">
                  <ShieldCheck size={22} weight="fill" />
                </div>
                <div>
                  <div className="text-xs text-ash-500">Trusted Legal-Tech Partner</div>
                  <div className="text-base font-bold text-navy-900">India's #1 cybercrime complaint desk</div>
                </div>
              </div>

              <ul className="mt-6 space-y-3 text-sm text-navy-900">
                {[
                  "AI-drafted formal complaint in English & हिंदी",
                  "Filing assistance on cybercrime.gov.in",
                  "Consultation with independent verified advocates",
                  "Full WhatsApp status tracking",
                ].map((t) => (
                  <li key={t} className="flex items-start gap-2">
                    <CheckCircle size={18} weight="fill" className="text-navy-700 mt-0.5" /> {t}
                  </li>
                ))}
              </ul>

              <Link to="/pricing" className="btn-secondary w-full mt-6 text-sm">
                See pricing <ArrowRight size={14} />
              </Link>

              <div className="mt-5 pt-5 border-t border-border flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <Star size={14} weight="fill" className="text-amber-500" />
                  <span className="text-navy-900 font-semibold">4.8/5</span>
                  <span className="text-ash-500">· 1,200+ reviews</span>
                </div>
                <div className="flex items-center gap-1 text-ash-500"><Clock size={14} /> 24-hr turnaround</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="bg-white border-b border-border">
        <div className="container-x py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s) => (
            <div key={s.v} data-testid={`stat-${s.v.toLowerCase().replace(/\s+/g,'-')}`} className="text-center md:text-left">
              <div className="text-2xl md:text-3xl font-bold text-navy-900 num">{s.k}</div>
              <div className="text-xs text-ash-500 mt-1">{s.v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section bg-ash-50">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="overline">Our Process</span>
            <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-navy-900">How it works</h2>
            <p className="mt-3 text-ash-700">Five clear steps — from panic to a filed complaint. Track everything on WhatsApp.</p>
          </div>

          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {STEPS.map((s) => (
              <div key={s.n} data-testid={`step-${s.n}`} className="card-clean bg-white p-5 card-hover">
                <div className="flex items-center gap-2">
                  <span className="text-navy-500 font-bold text-xs num">STEP {s.n}</span>
                  <s.icon size={18} weight="duotone" className="text-navy-700" />
                </div>
                <div className="mt-3 text-base font-bold text-navy-900">{s.title}</div>
                <p className="mt-1 text-sm text-ash-700 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
          <p className="mt-6 text-xs text-ash-500">Optional: after step 5, connect with a verified advocate for legal consultation.</p>
        </div>
      </section>

      {/* SERVICES / CATEGORIES */}
      <section className="section">
        <div className="container-x">
          <div className="flex items-end justify-between flex-wrap gap-4">
            <div className="max-w-2xl">
              <span className="overline">Services</span>
              <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-navy-900">Complaint filing assistance for every cybercrime</h2>
            </div>
            <Link to="/services" className="text-sm font-semibold text-navy-800 hover:text-navy-700 inline-flex items-center gap-1">All services <ArrowRight size={14} /></Link>
          </div>

          <div className="mt-10 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {FRAUD_CATEGORIES.slice(0, 12).map((c) => {
              const Icon = iconMap[c.icon] || Warning;
              return (
                <Link key={c.key} to={`/report?type=${c.key}`} data-testid={`category-${c.key}`}
                  className="card-clean p-5 card-hover group">
                  <Icon size={22} weight="duotone" className="text-navy-700 group-hover:text-navy-500" />
                  <div className="mt-3 font-semibold text-navy-900 text-sm">{c.label}</div>
                  <p className="text-xs text-ash-500 mt-1 line-clamp-2">{c.desc}</p>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="section bg-navy-900 text-white">
        <div className="container-x grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <span className="overline text-white/70">Why Cyber Legal Aid</span>
            <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight">Serious tech. Human hand-holding.</h2>
            <p className="mt-4 text-white/75 leading-relaxed max-w-lg">
              We combine a guided intake, AI-drafted formal complaints, encrypted evidence storage and full WhatsApp automation — with real Indian executives who guide you at every step.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link to="/pricing" className="btn-outline-white text-sm">View pricing <ArrowRight size={14} /></Link>
              <Link to="/report" className="btn-primary text-sm bg-white text-navy-900 hover:bg-white/90">Start now <ArrowRight size={14} /></Link>
            </div>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {[
              { title: "24-hour delivery", body: "Standard complaints delivered in 24 hours; Priority same day.", Icon: Clock },
              { title: "Encrypted evidence", body: "Every upload stored in ISO-27001 aligned object storage.", Icon: Lock },
              { title: "AI + human review", body: "Every AI draft is reviewed by an executive before delivery.", Icon: Sparkle },
              { title: "Verified advocates", body: "Bar Council–verified advocates for optional consultation.", Icon: ShieldCheck },
            ].map((b) => (
              <div key={b.title} className="rounded-lg bg-white/5 border border-white/10 p-5">
                <b.Icon size={22} weight="duotone" className="text-white" />
                <div className="mt-3 font-bold text-white">{b.title}</div>
                <p className="mt-1 text-sm text-white/70 leading-relaxed">{b.body}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section">
        <div className="container-x">
          <div className="max-w-2xl">
            <span className="overline">Real Voices</span>
            <h2 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-navy-900">People who took back control</h2>
          </div>
          <div className="mt-10 grid md:grid-cols-3 gap-5">
            {[
              { name: "Ananya S., Bengaluru", loss: "UPI Fraud · ₹47,000", quote: "The complaint was more professional than what my own lawyer would have drafted. Filed it the same evening on cybercrime.gov.in." },
              { name: "Vikram P., Jaipur", loss: "Loan App Harassment", quote: "The daily WhatsApp status updates were reassuring. Executive followed up with the RBI grievance cell too. Calls stopped in 10 days." },
              { name: "Meera K., Kochi", loss: "Sextortion", quote: "The female executive was very supportive. The complaint format was accepted at the cyber cell without a single change." },
            ].map((t, i) => (
              <div key={i} data-testid={`testimonial-${i}`} className="card-clean p-6 card-hover">
                <div className="flex gap-1 text-amber-500">
                  {Array.from({ length: 5 }).map((_, k) => <Star key={k} size={14} weight="fill" />)}
                </div>
                <p className="mt-4 text-sm leading-relaxed text-navy-900">"{t.quote}"</p>
                <div className="mt-5 pt-4 border-t border-border">
                  <div className="text-sm font-semibold text-navy-900">{t.name}</div>
                  <div className="text-[11px] text-ash-500 mt-0.5">{t.loss}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA STRIP */}
      <section className="section bg-ash-50 border-y border-border">
        <div className="container-x flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="max-w-xl">
            <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-navy-900">Ready to take the first step?</h2>
            <p className="mt-2 text-ash-700">Start your complaint in under 10 minutes. Pay only when you're ready.</p>
          </div>
          <div className="flex gap-3">
            <Link to="/report" data-testid="cta-strip-report" className="btn-primary">Start Complaint <ArrowRight size={14} /></Link>
            <a href="https://wa.me/919812345678" target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsappLogo size={16} weight="fill" /> WhatsApp</a>
          </div>
        </div>
      </section>
    </div>
  );
}
