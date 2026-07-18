import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Seo from "@/components/Seo";
import { api } from "@/lib/api";
import { CheckCircle, ArrowRight, ShieldCheck, Star } from "@phosphor-icons/react";

const HIGHLIGHT = "standard";

export default function Pricing() {
  const [plans, setPlans] = useState([]);
  useEffect(() => { api.get("/meta/plans").then((r) => setPlans(r.data.plans)); }, []);

  return (
    <div data-testid="pricing-page" className="container-x section">
      <Seo
        title="Pricing — Basic ₹499 · Standard ₹1,999 · Priority ₹4,999"
        description="Simple, transparent pricing for professional cybercrime complaint filing assistance in India. GST included."
        canonical="/pricing"
      />
      <div className="max-w-3xl">
        <span className="overline">Pricing</span>
        <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-navy-900">Simple pricing. GST included.</h1>
        <p className="mt-4 text-ash-700 leading-relaxed">Pay only when you're ready to receive your drafted complaint. Every plan includes AI drafting in English & Hindi and encrypted evidence storage.</p>
      </div>

      <div className="mt-12 grid md:grid-cols-3 gap-5">
        {plans.map((p) => (
          <div key={p.key} data-testid={`plan-${p.key}`}
            className={`card-clean p-7 relative flex flex-col ${p.key === HIGHLIGHT ? "border-navy-800 border-2 shadow-lg" : ""}`}>
            {p.key === HIGHLIGHT && (
              <div className="absolute -top-3 left-1/2 -translate-x-1/2 badge-navy bg-navy-800 text-white">
                <Star size={12} weight="fill" /> Most Popular
              </div>
            )}
            <div className="text-navy-500 text-sm font-semibold uppercase tracking-wider">{p.name}</div>
            <div className="mt-3 flex items-baseline gap-1">
              <span className="text-4xl font-extrabold text-navy-900 num">₹{(p.amount_paise / 100).toLocaleString("en-IN")}</span>
              <span className="text-sm text-ash-500">/complaint</span>
            </div>
            <div className="text-xs text-ash-500 mt-1">Inclusive of GST</div>

            <ul className="mt-6 space-y-2.5 text-sm text-navy-900 flex-1">
              {p.features.map((f) => (
                <li key={f} className="flex items-start gap-2"><CheckCircle size={17} weight="fill" className="text-navy-700 mt-0.5" /> {f}</li>
              ))}
            </ul>

            <Link data-testid={`plan-cta-${p.key}`} to={`/report?plan=${p.key}`}
              className={`mt-7 ${p.key === HIGHLIGHT ? "btn-primary" : "btn-secondary"} w-full`}>
              Choose {p.name} <ArrowRight size={14} />
            </Link>
          </div>
        ))}
      </div>

      <div className="mt-14 grid md:grid-cols-3 gap-4">
        {[
          { title: "No hidden fees", body: "The price you see is the price you pay. GST invoice generated automatically.", Icon: CheckCircle },
          { title: "Refund available", body: "Refund available if we can't help within 48 hours. See Refund Policy.", Icon: ShieldCheck },
          { title: "GST invoice", body: "Downloadable GST invoice sent to your email after payment.", Icon: CheckCircle },
        ].map((b) => (
          <div key={b.title} className="card-clean p-5">
            <b.Icon size={20} weight="fill" className="text-navy-700" />
            <div className="mt-2 font-bold text-navy-900">{b.title}</div>
            <p className="text-sm text-ash-700 mt-1 leading-relaxed">{b.body}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
