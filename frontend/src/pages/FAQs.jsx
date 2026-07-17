import React from "react";
import { Link } from "react-router-dom";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { ArrowRight } from "@phosphor-icons/react";

const FAQS = [
  { q: "Is Cyber Legal Aid a government website?",
    a: "No. Cyber Legal Aid is an independent Legal Technology Platform operated by LexOrbit Technologies. The official Government of India portal for cybercrime is cybercrime.gov.in. We help you prepare a professional complaint that can be filed there or with your local cyber cell." },
  { q: "What is the difference between Basic, Standard and Priority plans?",
    a: "Basic (₹499) gives you the AI-drafted complaint and email copy. Standard (₹1,999) adds executive review, filing assistance on cybercrime.gov.in and WhatsApp status updates. Priority (₹4,999) adds same-day drafting, a dedicated executive and a free 30-minute advocate consultation." },
  { q: "How quickly will I get my complaint?",
    a: "Basic — up to 48 hours. Standard — 24 hours. Priority — same day (within 6 working hours)." },
  { q: "Is my data safe?",
    a: "Yes. Every uploaded document is stored in ISO-27001 aligned encrypted object storage. We are DPDP-Act aligned. Files are never publicly accessible and are only used for complaint drafting." },
  { q: "Do you file the complaint on my behalf?",
    a: "We provide filing assistance. On the Standard and Priority plans, our executive walks you through the filing on cybercrime.gov.in — but the final submission is done by you (or your appointed advocate) to preserve legal authenticity." },
  { q: "Do you guarantee recovery of my money?",
    a: "No — and any platform that promises recovery is being dishonest. Registration of FIR, investigation and recovery are solely at the discretion of the competent authorities. We help you prepare the strongest possible complaint and connect you with independent advocates." },
  { q: "How does payment work?",
    a: "We use Razorpay — UPI, cards, netbanking supported. A GST invoice is emailed to you immediately after successful payment. Refund policy applies as per our Refund Policy page." },
  { q: "Do I get an invoice?",
    a: "Yes. A GST invoice with your billing details is generated and emailed to you after payment success. You can also download it from your dashboard." },
  { q: "Can I get a refund?",
    a: "Yes, as per our published Refund Policy. Broadly: full refund before drafting begins; partial refund if drafting has started but not completed. Please see the Refund Policy page for full details." },
  { q: "Is there a way to talk to a real person?",
    a: "Yes. WhatsApp Support is available 9 AM – 9 PM IST. Priority customers get a dedicated executive." },
  { q: "How is the AI-drafted complaint reviewed?",
    a: "On Standard and Priority plans, every AI draft is reviewed by a human executive for accuracy of names, dates, amounts and legal references before it is delivered to you." },
  { q: "Which cybercrimes do you handle?",
    a: "20 categories including UPI fraud, sextortion, digital arrest scam, loan app harassment, investment/crypto scams, identity theft, social media fraud, phishing, and more. See the Services page for the full list." },
];

export default function FAQs() {
  return (
    <div data-testid="faqs-page" className="container-x section">
      <div className="max-w-3xl">
        <span className="overline">FAQs</span>
        <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-navy-900">Frequently asked questions</h1>
        <p className="mt-4 text-ash-700">Everything you need to know before you start.</p>
      </div>

      <div className="mt-10 max-w-3xl">
        <Accordion type="single" collapsible>
          {FAQS.map((f, i) => (
            <AccordionItem key={i} value={`f-${i}`} data-testid={`faq-${i}`}>
              <AccordionTrigger className="text-left font-semibold text-navy-900">{f.q}</AccordionTrigger>
              <AccordionContent className="text-ash-700 leading-relaxed">{f.a}</AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </div>

      <div className="mt-14 max-w-3xl card-clean p-6 bg-navy-50">
        <div className="font-bold text-navy-900">Still have questions?</div>
        <p className="text-sm text-ash-700 mt-1">Talk to our team on WhatsApp — 9 AM to 9 PM IST.</p>
        <Link to="/contact" className="btn-primary mt-4 inline-flex">Contact us <ArrowRight size={14} /></Link>
      </div>
    </div>
  );
}
