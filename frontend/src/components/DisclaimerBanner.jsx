import React from "react";

export default function DisclaimerBanner() {
  return (
    <div data-testid="legal-disclaimer-banner" className="w-full bg-navy-900 text-white/90">
      <div className="container-x py-2 text-[11px] sm:text-xs leading-snug text-white/85">
        <span className="text-white font-semibold mr-2 tracking-wider text-[10px] uppercase">Disclaimer</span>
        Cyber Legal Aid is an independent Legal Technology Platform operated by LexOrbit Technologies.
        We are <span className="font-semibold text-white">not affiliated</span> with the Government of India,
        cybercrime.gov.in, or any police / government authority. We provide technology-enabled complaint preparation and filing assistance.
        Registration of FIR, investigation and legal action are solely at the discretion of the competent authorities.
      </div>
    </div>
  );
}
