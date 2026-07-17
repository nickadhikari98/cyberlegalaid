import React from "react";
import { Link } from "react-router-dom";
import { ShieldCheck, WhatsappLogo, PhoneCall, EnvelopeSimple, MapPin } from "@phosphor-icons/react";

const COL = [
  {
    title: "Services",
    links: [
      { to: "/services", label: "All Services" },
      { to: "/ads/upi-fraud", label: "UPI Fraud" },
      { to: "/ads/digital-arrest-scam", label: "Digital Arrest" },
      { to: "/ads/sextortion", label: "Sextortion" },
      { to: "/ads/investment-scam", label: "Investment Scam" },
      { to: "/ads/blackmail", label: "Blackmail" },
      { to: "/ads/cyber-fraud", label: "Cyber Fraud" },
    ],
  },
  {
    title: "Company",
    links: [
      { to: "/about", label: "About Us" },
      { to: "/blog", label: "Blog" },
      { to: "/pricing", label: "Pricing" },
      { to: "/faqs", label: "FAQs" },
      { to: "/contact", label: "Contact" },
    ],
  },
  {
    title: "Legal",
    links: [
      { to: "/privacy-policy", label: "Privacy Policy" },
      { to: "/terms", label: "Terms & Conditions" },
      { to: "/refund-policy", label: "Refund Policy" },
      { to: "/disclaimer", label: "Disclaimer" },
      { to: "/grievance-redressal", label: "Grievance Redressal" },
      { to: "/dpdp-privacy-notice", label: "DPDP Privacy Notice" },
    ],
  },
];

export default function Footer() {
  return (
    <footer data-testid="site-footer" className="bg-navy-900 text-white/85 mt-20">
      <div className="container-x py-14 grid md:grid-cols-2 lg:grid-cols-5 gap-10">
        <div className="lg:col-span-2">
          <div className="flex items-center gap-2.5 mb-4">
            <span className="grid h-9 w-9 place-items-center rounded-md bg-white text-navy-800">
              <ShieldCheck size={20} weight="fill" />
            </span>
            <div>
              <div className="text-base font-bold text-white">Cyber Legal Aid</div>
              <div className="text-[10px] text-white/60 tracking-wider">BY LEXORBIT TECHNOLOGIES</div>
            </div>
          </div>
          <p className="text-sm text-white/70 leading-relaxed max-w-md">
            India's trusted legal technology platform for cybercrime complaint preparation, filing assistance, and independent advocate consultation.
          </p>
          <div className="mt-6 space-y-2 text-sm">
            <div className="flex items-center gap-2 text-white/80"><PhoneCall size={16} /> <a href="tel:+919812345678" className="hover:text-white">+91-98XXX-XXXXX</a></div>
            <div className="flex items-center gap-2 text-white/80"><WhatsappLogo size={16} /> <a href="https://wa.me/919812345678" target="_blank" rel="noopener noreferrer" className="hover:text-white">WhatsApp support</a></div>
            <div className="flex items-center gap-2 text-white/80"><EnvelopeSimple size={16} /> <a href="mailto:support@cyberlegalaid.in" className="hover:text-white">support@cyberlegalaid.in</a></div>
            <div className="flex items-center gap-2 text-white/80"><MapPin size={16} /> Delhi, India</div>
          </div>
        </div>

        {COL.map((c) => (
          <div key={c.title}>
            <div className="text-white text-sm font-semibold mb-4">{c.title}</div>
            <ul className="space-y-2 text-sm">
              {c.links.map((l) => (
                <li key={l.to}><Link to={l.to} className="text-white/70 hover:text-white">{l.label}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      <div className="border-t border-white/10">
        <div className="container-x py-6 text-xs text-white/60 flex flex-col md:flex-row items-start md:items-center justify-between gap-3">
          <div className="max-w-3xl leading-relaxed">
            <strong className="text-white">Legal Disclaimer:</strong> Cyber Legal Aid is an independent Legal Technology Platform operated by LexOrbit Technologies. We are not affiliated with the Government of India, cybercrime.gov.in, or any government authority.
          </div>
          <div>© {new Date().getFullYear()} LexOrbit Technologies Pvt. Ltd.</div>
        </div>
      </div>
    </footer>
  );
}
