import React from "react";
import { Link } from "react-router-dom";

const CONTENT = {
  privacy: {
    title: "Privacy Policy",
    intro: "LexOrbit Technologies Private Limited ('we', 'us', or 'our') operates the Cyber Legal Aid platform. This Privacy Policy explains how we collect, use, disclose and safeguard your information.",
    sections: [
      { h: "Information We Collect", p: "We collect personal information you voluntarily provide — including name, phone number, email, address, ID details, incident narrative, financial information and any evidence documents you upload." },
      { h: "How We Use Your Information", p: "Solely to provide the complaint preparation and filing assistance services, to communicate updates via WhatsApp/email/SMS, to comply with legal obligations and to improve our platform." },
      { h: "Data Storage & Security", p: "All data is stored in ISO-27001 aligned encrypted object storage. Access is strictly through authenticated accounts. Backups are encrypted at rest." },
      { h: "Data Sharing", p: "We do not sell your data. We share information with (a) verified advocates you explicitly consent to consult; (b) payment processors; (c) government authorities where required by law." },
      { h: "Cookies", p: "We use minimal cookies for authentication and analytics (via PostHog). You may disable cookies in your browser, however some features may not function." },
      { h: "Your Rights", p: "You may request access, correction, portability or deletion of your personal data by writing to privacy@cyberlegalaid.in. We will respond within 30 days as required by DPDP Act 2023." },
      { h: "Retention", p: "We retain complaint data for a minimum of 7 years or as required by applicable law and regulatory guidance." },
      { h: "Contact", p: "For any privacy concern, write to privacy@cyberlegalaid.in or via post to LexOrbit Technologies Pvt. Ltd., Delhi, India." },
    ],
  },
  terms: {
    title: "Terms & Conditions",
    intro: "By using Cyber Legal Aid, you agree to these Terms & Conditions. Please read them carefully.",
    sections: [
      { h: "About the Service", p: "Cyber Legal Aid is a Legal Technology Platform that helps users prepare, organise and submit cybercrime complaints. We are NOT a law firm and do NOT provide legal advice. Legal consultation, if opted, is provided by independent advocates who are solely responsible for the advice given." },
      { h: "Eligibility", p: "You must be 18 years or older to use the paid services. By using our services, you confirm you meet this requirement." },
      { h: "Accuracy of Information", p: "You are responsible for the accuracy of all information you provide. We rely on your inputs while drafting complaints." },
      { h: "Payment", p: "All fees are payable in advance and are inclusive of GST. See Refund Policy for refund conditions." },
      { h: "Prohibited Use", p: "You may not use the platform to submit false or malicious complaints or to defame others. Doing so may result in criminal liability under Indian law." },
      { h: "Limitation of Liability", p: "Our liability is limited to the fees paid by you for the specific service. We do not guarantee registration of FIR, recovery of funds or any specific legal outcome." },
      { h: "Governing Law", p: "These Terms are governed by the laws of India and subject to the exclusive jurisdiction of courts at Delhi." },
      { h: "Changes to Terms", p: "We may update these Terms from time to time. Continued use of the platform after changes constitutes acceptance." },
    ],
  },
  refund: {
    title: "Refund Policy",
    intro: "We stand by our service. If we can't help you effectively, we will refund your money as per the policy below.",
    sections: [
      { h: "Full Refund", p: "You are eligible for a full refund if you request it within 24 hours of payment AND drafting of your complaint has not yet begun." },
      { h: "Partial Refund", p: "If drafting has begun but the complaint has not been delivered to you, a 50% refund is available on written request." },
      { h: "No Refund", p: "Once the completed complaint has been delivered to you, no refund is available. Advocate consultation fees paid directly to advocates are non-refundable." },
      { h: "How to Request a Refund", p: "Write to refunds@cyberlegalaid.in with your complaint reference number and reason. Refunds are processed within 7 business days to the original payment method." },
      { h: "Failed Transactions", p: "Amounts debited from your account but not credited to us due to technical failure are automatically reversed by your bank within 5-7 working days." },
    ],
  },
  disclaimer: {
    title: "Disclaimer",
    intro: "Please read this disclaimer carefully before using our services.",
    sections: [
      { h: "No Government Affiliation", p: "Cyber Legal Aid is an independent Legal Technology Platform operated by LexOrbit Technologies Private Limited. We are NOT affiliated with the Government of India, cybercrime.gov.in, any police department, or any government authority." },
      { h: "Not a Law Firm", p: "We are a technology platform, not a law firm. We do not provide legal advice. When you opt for consultation, the advocate you consult is an independent professional solely responsible for their advice." },
      { h: "No Guarantee of Outcome", p: "Registration of FIR, investigation and recovery of funds are solely at the discretion of the competent authorities. We do not guarantee any specific legal or financial outcome." },
      { h: "Information Only", p: "Content on our blog, guides and FAQ is for general information only and does not constitute legal advice." },
      { h: "External Links", p: "We may reference external websites (e.g., cybercrime.gov.in, RBI portals). We are not responsible for the content or availability of these third-party sites." },
    ],
  },
  grievance: {
    title: "Grievance Redressal",
    intro: "In accordance with the Information Technology Act, 2000 and DPDP Act 2023, we have appointed a Grievance Officer.",
    sections: [
      { h: "Grievance Officer", p: "Name: Grievance Officer, LexOrbit Technologies Pvt. Ltd." },
      { h: "Contact", p: "Email: grievance@cyberlegalaid.in · Phone: +91-98XXX-XXXXX · Address: Delhi, India." },
      { h: "Response Timeline", p: "We acknowledge every grievance within 24 hours and resolve most issues within 15 days. For complex grievances, resolution may take up to 30 days." },
      { h: "Escalation", p: "If your grievance is not resolved satisfactorily, you may escalate to the Data Protection Board of India (once notified) or the Consumer Disputes Redressal Forum." },
    ],
  },
  dpdp: {
    title: "DPDP Privacy Notice",
    intro: "As required under the Digital Personal Data Protection Act, 2023 (DPDP Act), this notice explains our data-processing practices in plain language.",
    sections: [
      { h: "Data Fiduciary", p: "LexOrbit Technologies Pvt. Ltd. is the Data Fiduciary responsible for your personal data." },
      { h: "Purpose of Processing", p: "We process your personal data only to (a) prepare your cybercrime complaint; (b) provide filing assistance; (c) facilitate optional advocate consultation; (d) send you service communications; (e) comply with legal obligations." },
      { h: "Lawful Basis", p: "Consent (which you provide at the time of signup and complaint submission) and legitimate interest for service delivery." },
      { h: "Your Rights under DPDP Act", p: "You have the right to (i) access your personal data; (ii) correct or update it; (iii) request deletion; (iv) grievance redressal; (v) nominate a person to exercise rights in case of death or incapacity." },
      { h: "Data Retention", p: "We retain complaint data for a minimum of 7 years to allow reasonable follow-up on legal matters; longer where required by law." },
      { h: "Cross-Border Transfers", p: "All data is stored on servers within India. We do not currently transfer personal data outside India." },
      { h: "Data Protection Officer", p: "For DPDP-specific queries: dpo@cyberlegalaid.in" },
    ],
  },
};

export default function LegalPage({ kind }) {
  const c = CONTENT[kind];
  if (!c) return null;
  return (
    <div data-testid={`legal-${kind}-page`} className="container-tight section">
      <Link to="/" className="text-sm text-ash-700 hover:text-navy-900">← Back home</Link>
      <h1 className="mt-4 text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">{c.title}</h1>
      <p className="mt-3 text-ash-700 leading-relaxed">{c.intro}</p>
      <div className="mt-8 space-y-6">
        {c.sections.map((s, i) => (
          <div key={i} className="card-clean p-5 sm:p-6">
            <h2 className="text-lg font-bold text-navy-900">{s.h}</h2>
            <p className="mt-2 text-sm text-ash-700 leading-relaxed">{s.p}</p>
          </div>
        ))}
      </div>
      <p className="mt-8 text-xs text-ash-500">Last updated: {new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric" })}</p>
    </div>
  );
}
