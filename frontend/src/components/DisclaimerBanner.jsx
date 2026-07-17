import React from "react";

// Sticky mandatory legal disclaimer banner.
export default function DisclaimerBanner() {
  return (
    <div
      data-testid="legal-disclaimer-banner"
      className="w-full bg-forest-900 text-cream border-b border-black/10"
    >
      <div className="mx-auto max-w-7xl px-4 md:px-8 py-2 text-[11px] md:text-xs leading-relaxed text-cream/85">
        <span className="overline mr-2 text-amber">Disclaimer</span>
        Cyber Legal Aid is an independent Legal Technology Platform operated by LexOrbit Technologies.
        We are <span className="font-semibold text-cream">not affiliated</span> with the Government of India,
        cybercrime.gov.in, any police department or any government authority. We provide technology-enabled
        complaint preparation and filing assistance. Registration of FIR, investigation and legal action are
        solely at the discretion of the competent authorities.
      </div>
    </div>
  );
}
