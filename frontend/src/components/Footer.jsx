import React from "react";
import { Link } from "react-router-dom";
import { ShieldStar } from "@phosphor-icons/react";

export default function Footer() {
  return (
    <footer data-testid="site-footer" className="bg-forest-900 text-cream mt-24">
      <div className="mx-auto max-w-7xl px-6 md:px-10 py-16 grid md:grid-cols-4 gap-10">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <span className="grid h-9 w-9 place-items-center rounded-sm bg-cream text-forest-900">
              <ShieldStar size={20} weight="duotone" />
            </span>
            <div className="font-serif text-xl font-semibold">Cyber Legal Aid</div>
          </div>
          <p className="text-sm text-cream/70 leading-relaxed">
            India's trusted legal technology partner for cybercrime complaint preparation and independent advocate consultation.
          </p>
          <p className="overline mt-4 text-amber-soft">by LexOrbit Technologies</p>
        </div>

        <div>
          <div className="overline text-amber mb-3">Platform</div>
          <ul className="space-y-2 text-sm text-cream/80">
            <li><Link to="/report" className="hover:text-amber">File a Complaint</Link></li>
            <li><Link to="/lawyers" className="hover:text-amber">Advocate Directory</Link></li>
            <li><Link to="/how-it-works" className="hover:text-amber">How it works</Link></li>
            <li><Link to="/dashboard" className="hover:text-amber">My Dashboard</Link></li>
          </ul>
        </div>

        <div>
          <div className="overline text-amber mb-3">Resources</div>
          <ul className="space-y-2 text-sm text-cream/80">
            <li><a href="https://www.cybercrime.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-amber">National Portal (Govt.)</a></li>
            <li><a href="https://sancharsaathi.gov.in/" target="_blank" rel="noopener noreferrer" className="hover:text-amber">Sanchar Saathi</a></li>
            <li>Helpline: <span className="font-mono">1930</span></li>
          </ul>
        </div>

        <div>
          <div className="overline text-amber mb-3">Company</div>
          <ul className="space-y-2 text-sm text-cream/80">
            <li><Link to="/about" className="hover:text-amber">About Us</Link></li>
            <li>Terms of Service</li>
            <li>Privacy Policy</li>
            <li>Refund Policy</li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto max-w-7xl px-6 md:px-10 py-6 text-xs text-cream/60">
          <p className="mb-2">
            <strong className="text-cream">Legal Disclaimer:</strong> Cyber Legal Aid is an independent Legal Technology
            Platform operated by LexOrbit Technologies. We are not affiliated with the Government of India, cybercrime.gov.in,
            any police department or government authority. Registration of FIR, investigation and legal action are solely at
            the discretion of the competent authorities.
          </p>
          <p>© {new Date().getFullYear()} LexOrbit Technologies Pvt. Ltd. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
