import React from "react";
import { Link } from "react-router-dom";
import { FRAUD_CATEGORIES } from "@/lib/constants";
import {
  ShieldCheck, ArrowRight, WhatsappLogo, CurrencyInr, Bank, CreditCard, ShoppingBag,
  TrendUp, CurrencyBtc, Alarm, Warning, Prohibit, PaperPlaneTilt, InstagramLogo,
  FacebookLogo, IdentificationCard, EnvelopeSimple, PhoneCall, At, GameController,
  ChatCircleText,
} from "@phosphor-icons/react";

const iconMap = { CurrencyInr, Bank, CreditCard, ShoppingBag, TrendUp, CurrencyBtc,
  Alarm, Warning, Prohibit, PaperPlaneTilt, InstagramLogo, FacebookLogo,
  IdentificationCard, EnvelopeSimple, PhoneCall, At, GameController, ChatCircleText };

export default function Services() {
  return (
    <div data-testid="services-page" className="container-x section">
      <div className="max-w-3xl">
        <span className="overline">Our services</span>
        <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-navy-900">
          Complaint filing assistance for 20 kinds of cybercrime
        </h1>
        <p className="mt-4 text-ash-700 leading-relaxed">
          Whichever fraud has affected you, our guided process, AI-drafted complaint and executive review are the same premium standard.
        </p>
      </div>

      <div className="mt-12 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {FRAUD_CATEGORIES.map((c) => {
          const Icon = iconMap[c.icon] || Warning;
          return (
            <Link key={c.key} to={`/report?type=${c.key}`} data-testid={`service-${c.key}`}
              className="card-clean p-6 card-hover group">
              <Icon size={26} weight="duotone" className="text-navy-700 group-hover:text-navy-500" />
              <div className="mt-4 text-base font-bold text-navy-900">{c.label}</div>
              <p className="mt-1 text-sm text-ash-700 leading-relaxed">{c.desc}</p>
              <div className="mt-4 text-sm text-navy-800 font-semibold inline-flex items-center gap-1">
                Start complaint <ArrowRight size={14} />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="mt-16 rounded-xl bg-navy-900 text-white p-8 sm:p-12 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center gap-2 text-white/80"><ShieldCheck size={20} weight="fill" /> Every service is:</div>
          <h3 className="mt-2 text-2xl sm:text-3xl font-extrabold tracking-tight">Confidential · Encrypted · Reviewed by humans</h3>
        </div>
        <div className="flex gap-3">
          <Link to="/pricing" className="btn-outline-white">See pricing <ArrowRight size={14} /></Link>
          <a href="https://wa.me/919812345678" target="_blank" rel="noopener noreferrer" className="btn-whatsapp"><WhatsappLogo size={16} weight="fill" /> WhatsApp</a>
        </div>
      </div>
    </div>
  );
}
