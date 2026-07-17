import React, { useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ShieldCheck, CurrencyInr, Bank, CreditCard, ShoppingBag, TrendUp, CurrencyBtc,
  Alarm, Warning, Prohibit, WhatsappLogo, PaperPlaneTilt, InstagramLogo, FacebookLogo,
  IdentificationCard, EnvelopeSimple, PhoneCall, At, GameController, ChatCircleText,
  ArrowRight, CheckCircle, Clock, Scales, Lock, FileText, UserFocus, Sparkle,
} from "@phosphor-icons/react";
import { FRAUD_CATEGORIES } from "@/lib/constants";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

const iconMap = {
  CurrencyInr, Bank, CreditCard, ShoppingBag, TrendUp, CurrencyBtc, Alarm, Warning,
  Prohibit, WhatsappLogo, PaperPlaneTilt, InstagramLogo, FacebookLogo, IdentificationCard,
  EnvelopeSimple, PhoneCall, At, GameController, ChatCircleText,
};

const STATS = [
  { k: "48,000+", v: "Victims assisted" },
  { k: "₹12.4Cr", v: "Under recovery review" },
  { k: "36 hrs", v: "Avg. complaint prep" },
  { k: "22 states", v: "Advocate network" },
];

const STEPS = [
  { n: "01", title: "Tell us what happened", desc: "Answer a short guided form. We speak plain English & हिंदी.", icon: UserFocus },
  { n: "02", title: "Upload evidence", desc: "Screenshots, bank statements, chat logs — safely stored.", icon: FileText },
  { n: "03", title: "AI drafts your complaint", desc: "A ready-to-submit formal complaint in your language.", icon: Sparkle },
  { n: "04", title: "Review & submit", desc: "File on cybercrime.gov.in yourself, or connect with an advocate.", icon: CheckCircle },
];

const FAQS = [
  {
    q: "Is Cyber Legal Aid a government website?",
    a: "No. We are an independent Legal Technology Platform operated by LexOrbit Technologies. The official Government of India portal for cybercrime is cybercrime.gov.in. We assist you in preparing a high-quality complaint that can be filed there or with your local police."
  },
  {
    q: "How is my data protected?",
    a: "All personal data and evidence uploads are stored in secure, encrypted object storage. Files are never publicly accessible and are only used to help draft your complaint."
  },
  {
    q: "Do you guarantee my money will be recovered?",
    a: "No responsible legal technology platform can guarantee recovery. Registration of FIR, investigation and recovery are solely at the discretion of the competent authorities. We help you prepare the strongest possible complaint and connect you with independent advocates."
  },
  {
    q: "How much does it cost?",
    a: "Complaint preparation and AI drafting is free during our beta. Advocate consultations are charged directly by the independent advocate, starting from ₹999."
  },
  {
    q: "Can you help if I've already lost money?",
    a: "Yes. Time matters — if the transaction happened within the last 24 hours, call the national helpline 1930 immediately. In parallel, we can help you file a formal complaint and preserve evidence."
  },
];

export default function Landing() {
  const [lead, setLead] = useState({ full_name: "", phone: "", fraud_type: "", amount_lost: "", message: "" });
  const [loading, setLoading] = useState(false);

  const submitLead = async (e) => {
    e.preventDefault();
    if (!lead.full_name || !lead.phone) {
      toast.error("Please enter your name and phone");
      return;
    }
    setLoading(true);
    try {
      await api.post("/leads", {
        ...lead,
        amount_lost: lead.amount_lost ? Number(lead.amount_lost) : null,
        source: "landing_page",
      });
      toast.success("We've received your details. An advisor will call you within 30 minutes.");
      setLead({ full_name: "", phone: "", fraud_type: "", amount_lost: "", message: "" });
    } catch (e) {
      toast.error("Could not submit right now");
    } finally { setLoading(false); }
  };

  return (
    <div data-testid="landing-page">
      {/* HERO */}
      <section className="section-pad relative overflow-hidden">
        <div className="mx-auto max-w-7xl grid lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}>
              <span className="pill">
                <Scales size={14} weight="duotone" /> Legal Technology · India
              </span>
              <h1 className="mt-6 font-serif text-5xl md:text-6xl lg:text-7xl font-medium leading-[1.05] tracking-tight text-forest-900">
                Cyber crime cost you money.<br />
                <span className="italic text-amber">Justice shouldn't cost you a lawyer.</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg text-muted-foreground leading-relaxed">
                We prepare a formal, court-ready complaint in your language, help you file it with the right authority, and — if you wish — connect you with an independent advocate who has handled cases like yours.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link data-testid="hero-cta-report" to="/report" className="btn-accent">
                  File your complaint <ArrowRight size={16} weight="bold" />
                </Link>
                <a href="#lead-form" className="btn-ghost">Get a callback</a>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-sm text-muted-foreground">
                <span className="flex items-center gap-1"><Lock size={16} weight="duotone" className="text-forest-700" /> End-to-end encrypted</span>
                <span className="flex items-center gap-1"><ShieldCheck size={16} weight="duotone" className="text-forest-700" /> ISO-27001 aligned</span>
                <span className="flex items-center gap-1"><Clock size={16} weight="duotone" className="text-forest-700" /> Callback in 30 min</span>
              </div>
            </motion.div>
          </div>

          {/* Right: image + stats bento */}
          <div className="lg:col-span-5 grid grid-cols-6 grid-rows-6 gap-3 h-[540px]">
            <div className="col-span-6 row-span-4 rounded-md overflow-hidden border border-border relative">
              <img
                src="https://images.unsplash.com/photo-1765371515218-0a4c992ba8e2?crop=entropy&cs=srgb&fm=jpg&ixid=M3w3NTY2NzR8MHwxfHNlYXJjaHwyfHxjYWxtJTIwcHJvZmVzc2lvbmFsJTIwb2ZmaWNlJTIwbWluaW1hbHxlbnwwfHx8fDE3ODQyNzE3NjJ8MA&ixlib=rb-4.1.0&q=85"
                alt="Calm office" className="h-full w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-forest-900/70 via-transparent to-transparent" />
              <div className="absolute bottom-4 left-4 right-4 text-cream">
                <div className="overline text-amber">Trusted process</div>
                <div className="font-serif text-2xl leading-tight">A calm, professional path forward.</div>
              </div>
            </div>
            <div className="col-span-3 row-span-2 rounded-md bg-forest-900 text-cream p-4 flex flex-col justify-between">
              <div className="overline text-amber">This week</div>
              <div className="font-serif text-4xl tracking-tight">342</div>
              <div className="text-xs text-cream/70">complaints prepared</div>
            </div>
            <div className="col-span-3 row-span-2 rounded-md bg-cream border border-border p-4 flex flex-col justify-between">
              <div className="overline text-forest-700">Helpline</div>
              <div className="font-serif text-4xl tracking-tight text-forest-900 num">1930</div>
              <div className="text-xs text-muted-foreground">Nat'l cybercrime helpline</div>
            </div>
          </div>
        </div>
      </section>

      {/* STATS STRIP */}
      <section className="border-y border-border bg-white/60">
        <div className="mx-auto max-w-7xl px-6 md:px-10 py-6 grid grid-cols-2 md:grid-cols-4 gap-6">
          {STATS.map((s) => (
            <div key={s.v} data-testid={`stat-${s.v.toLowerCase().replace(/\s+/g,'-')}`} className="text-center md:text-left">
              <div className="font-serif text-3xl md:text-4xl text-forest-900 num">{s.k}</div>
              <div className="text-xs text-muted-foreground mt-1">{s.v}</div>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORIES */}
      <section className="section-pad">
        <div className="mx-auto max-w-7xl">
          <div className="flex items-end justify-between mb-10 flex-wrap gap-4">
            <div>
              <span className="overline text-forest-700">What we handle</span>
              <h2 className="font-serif text-4xl md:text-5xl mt-2 max-w-2xl leading-tight">
                20 types of cybercrime, one <em className="text-amber">unified</em> playbook.
              </h2>
            </div>
            <Link to="/report" className="text-sm text-forest-900 font-semibold hover:underline" data-testid="see-all-categories">
              Start now →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {FRAUD_CATEGORIES.map((c) => {
              const Icon = iconMap[c.icon] || Warning;
              return (
                <motion.div
                  key={c.key}
                  data-testid={`category-${c.key}`}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.35 }}
                  className="card-flat p-5 hover:shadow-sm hover:border-forest-700 transition-[border-color,box-shadow] cursor-pointer group"
                >
                  <Link to={`/report?type=${c.key}`}>
                    <Icon size={26} weight="duotone" className="text-forest-700 group-hover:text-amber" />
                    <div className="mt-4 font-semibold text-forest-900">{c.label}</div>
                    <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{c.desc}</p>
                  </Link>
                </motion.div>
              );
            })}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="section-pad bg-forest-900 text-cream">
        <div className="mx-auto max-w-7xl">
          <span className="overline text-amber">Four steps</span>
          <h2 className="font-serif text-4xl md:text-5xl mt-2 max-w-3xl">
            From confusion to a filed complaint in under an hour.
          </h2>
          <div className="mt-12 grid md:grid-cols-4 gap-6">
            {STEPS.map((s) => (
              <div key={s.n} data-testid={`step-${s.n}`} className="rounded-md border border-white/10 p-6 bg-white/5">
                <div className="flex items-center gap-3 mb-4">
                  <span className="overline text-amber num">{s.n}</span>
                  <s.icon size={22} weight="duotone" className="text-amber" />
                </div>
                <div className="font-serif text-2xl leading-tight">{s.title}</div>
                <p className="text-sm text-cream/70 mt-2 leading-relaxed">{s.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* LEAD CAPTURE */}
      <section id="lead-form" className="section-pad">
        <div className="mx-auto max-w-6xl grid md:grid-cols-2 gap-10 items-start">
          <div>
            <span className="overline text-forest-700">Free callback</span>
            <h2 className="font-serif text-4xl md:text-5xl mt-2 leading-tight">
              Don't know where to start? <em className="text-amber">We'll call you.</em>
            </h2>
            <p className="mt-4 text-muted-foreground max-w-md leading-relaxed">
              Share a few details. A senior advisor will call within 30 minutes to guide you through your options — no obligation, no pressure.
            </p>
            <ul className="mt-6 space-y-3 text-sm">
              <li className="flex items-start gap-2"><CheckCircle size={18} weight="fill" className="text-forest-700 mt-0.5" /> No account or login needed to start</li>
              <li className="flex items-start gap-2"><CheckCircle size={18} weight="fill" className="text-forest-700 mt-0.5" /> Multilingual advisors (EN / HI / TA / TE)</li>
              <li className="flex items-start gap-2"><CheckCircle size={18} weight="fill" className="text-forest-700 mt-0.5" /> Your details are never shared with third parties</li>
            </ul>
          </div>

          <form data-testid="lead-form" onSubmit={submitLead} className="card-flat p-6 md:p-8 space-y-4">
            <div>
              <label className="overline text-muted-foreground">Full Name</label>
              <Input data-testid="lead-name" value={lead.full_name} onChange={(e) => setLead({ ...lead, full_name: e.target.value })} placeholder="e.g. Rohit Agarwal" />
            </div>
            <div>
              <label className="overline text-muted-foreground">Mobile Number</label>
              <Input data-testid="lead-phone" value={lead.phone} onChange={(e) => setLead({ ...lead, phone: e.target.value })} placeholder="10-digit mobile" inputMode="numeric" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="overline text-muted-foreground">Fraud Type</label>
                <Select value={lead.fraud_type} onValueChange={(v) => setLead({ ...lead, fraud_type: v })}>
                  <SelectTrigger data-testid="lead-fraud-type"><SelectValue placeholder="Select" /></SelectTrigger>
                  <SelectContent>
                    {FRAUD_CATEGORIES.map((c) => (
                      <SelectItem key={c.key} value={c.key}>{c.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="overline text-muted-foreground">Amount Lost (₹)</label>
                <Input data-testid="lead-amount" value={lead.amount_lost} onChange={(e) => setLead({ ...lead, amount_lost: e.target.value })} placeholder="Optional" inputMode="numeric" />
              </div>
            </div>
            <div>
              <label className="overline text-muted-foreground">Briefly describe</label>
              <Textarea data-testid="lead-message" rows={3} value={lead.message} onChange={(e) => setLead({ ...lead, message: e.target.value })} placeholder="What happened? (2-3 sentences)" />
            </div>
            <button data-testid="lead-submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Submitting…" : "Request free callback"}
            </button>
            <p className="text-[11px] text-muted-foreground text-center">
              By submitting you agree to be contacted about your query. Read our Privacy Policy.
            </p>
          </form>
        </div>
      </section>

      {/* TESTIMONIALS */}
      <section className="section-pad bg-white/50 border-y border-border">
        <div className="mx-auto max-w-7xl">
          <span className="overline text-forest-700">Voices</span>
          <h2 className="font-serif text-4xl md:text-5xl mt-2 max-w-3xl">
            Real people. Real fear. A real path forward.
          </h2>
          <div className="mt-10 grid md:grid-cols-3 gap-6">
            {[
              { name: "Ananya S., Bengaluru", loss: "UPI Fraud · ₹47,000", quote: "The AI-drafted complaint was more professional than what I could have written in a week. The advocate they connected me to already knew Section 66D by heart." },
              { name: "Vikram P., Jaipur", loss: "Loan App Harassment", quote: "I was getting 60 calls a day and abusive photos sent to my contacts. Their guide told me exactly what to save and where to file. The calls stopped within 10 days." },
              { name: "Meera K., Kochi", loss: "Sextortion", quote: "I couldn't tell my family. The female advisor made me feel safe. The complaint format they gave me was accepted at the cyber cell without any changes." },
            ].map((t, i) => (
              <div key={i} data-testid={`testimonial-${i}`} className="card-flat p-6 flex flex-col">
                <div className="text-4xl font-serif text-amber leading-none">"</div>
                <p className="mt-2 text-sm leading-relaxed text-forest-900">{t.quote}</p>
                <div className="mt-6 pt-4 border-t border-border">
                  <div className="text-sm font-semibold">{t.name}</div>
                  <div className="overline text-muted-foreground mt-1">{t.loss}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ */}
      <section className="section-pad">
        <div className="mx-auto max-w-4xl">
          <span className="overline text-forest-700">Common questions</span>
          <h2 className="font-serif text-4xl md:text-5xl mt-2 leading-tight">Everything you're wondering.</h2>
          <Accordion type="single" collapsible className="mt-10">
            {FAQS.map((f, i) => (
              <AccordionItem key={i} value={`f-${i}`} data-testid={`faq-${i}`}>
                <AccordionTrigger className="text-left font-serif text-xl">{f.q}</AccordionTrigger>
                <AccordionContent className="text-muted-foreground leading-relaxed">{f.a}</AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="section-pad">
        <div className="mx-auto max-w-6xl rounded-md bg-forest-900 text-cream p-10 md:p-16 relative overflow-hidden">
          <div className="relative z-10 grid md:grid-cols-2 gap-8 items-center">
            <div>
              <span className="overline text-amber">Take back control</span>
              <h2 className="mt-2 font-serif text-4xl md:text-5xl leading-tight">
                Your complaint is waiting to be written.
              </h2>
              <p className="mt-4 text-cream/80 max-w-lg">
                Every hour matters. Start the guided form now — you can save progress and continue any time.
              </p>
            </div>
            <div className="flex md:justify-end">
              <Link to="/report" data-testid="final-cta-report" className="btn-accent text-base py-4 px-7">
                Start my complaint <ArrowRight size={16} weight="bold" />
              </Link>
            </div>
          </div>
          <div className="absolute -right-20 -bottom-20 h-80 w-80 rounded-full bg-amber/10 blur-3xl" />
        </div>
      </section>
    </div>
  );
}
