import React from "react";
import { Link } from "react-router-dom";
import { UserFocus, FileText, Sparkle, CheckCircle, ArrowRight, ShieldCheck, Clock, Warning } from "@phosphor-icons/react";

const STEPS = [
  {
    n: "01", title: "Tell us what happened", icon: UserFocus,
    body: "Choose the type of cybercrime you're facing and answer a short guided form. Everything is in plain English or हिंदी.",
    tips: ["Multi-step form saves progress automatically", "Skip anything you don't remember — you can add later", "Choose from 20 categories of cybercrime"],
  },
  {
    n: "02", title: "Upload evidence", icon: FileText,
    body: "Attach screenshots, bank statements, chat logs, receipts. Uploads are stored in encrypted object storage; never publicly accessible.",
    tips: ["Up to 25MB per file", "Supported: PNG, JPG, PDF, MP4, DOC", "Evidence is linked to your complaint reference number"],
  },
  {
    n: "03", title: "AI drafts your complaint", icon: Sparkle,
    body: "We use Claude Sonnet (Anthropic) to draft a formal, professional complaint letter in your chosen language — ready to be filed.",
    tips: ["Referencing relevant IT Act & BNS sections where applicable", "Editable, downloadable and printable", "Available in English and Hindi"],
  },
  {
    n: "04", title: "Review & submit", icon: CheckCircle,
    body: "Review the draft, download it, and file it on cybercrime.gov.in or with your local cyber cell. Optionally connect with an independent advocate.",
    tips: ["You always remain in control", "No auto-submission on your behalf", "Talk to an advocate from ₹999"],
  },
];

export default function HowItWorks() {
  return (
    <div data-testid="how-page" className="mx-auto max-w-5xl px-6 py-10">
      <span className="overline text-forest-700">Our process</span>
      <h1 className="font-serif text-4xl md:text-6xl mt-2 leading-tight">
        A calm, four-step path — from panic to a filed complaint.
      </h1>

      <div className="mt-12 space-y-8">
        {STEPS.map((s, i) => (
          <div key={s.n} className="card-flat p-6 md:p-8 grid md:grid-cols-5 gap-6">
            <div className="md:col-span-1">
              <div className="flex items-center gap-3">
                <span className="overline text-amber num">{s.n}</span>
                <s.icon size={26} weight="duotone" className="text-forest-700" />
              </div>
            </div>
            <div className="md:col-span-4">
              <h2 className="font-serif text-3xl">{s.title}</h2>
              <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{s.body}</p>
              <ul className="mt-4 grid md:grid-cols-3 gap-2 text-sm">
                {s.tips.map((t) => (
                  <li key={t} className="flex items-start gap-2"><CheckCircle size={16} weight="fill" className="text-forest-700 mt-0.5" /> {t}</li>
                ))}
              </ul>
            </div>
          </div>
        ))}
      </div>

      <div className="mt-12 grid md:grid-cols-3 gap-4">
        <Info icon={ShieldCheck} title="Your data, protected" body="Object storage is encrypted at rest. Access strictly through your account." />
        <Info icon={Clock} title="Time matters" body="If your loss is under 24 hours old, call the national helpline 1930 immediately in parallel." />
        <Info icon={Warning} title="What we don't do" body="We are not affiliated with any government portal, police department or law firm." />
      </div>

      <div className="mt-14 text-center">
        <Link to="/report" className="btn-accent">Start my complaint <ArrowRight size={16} weight="bold" /></Link>
      </div>
    </div>
  );
}

function Info({ icon: Icon, title, body }) {
  return (
    <div className="card-flat p-5">
      <Icon size={22} weight="duotone" className="text-forest-700" />
      <div className="font-serif text-xl mt-3">{title}</div>
      <p className="text-sm text-muted-foreground mt-1 leading-relaxed">{body}</p>
    </div>
  );
}
