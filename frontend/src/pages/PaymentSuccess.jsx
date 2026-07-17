import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { CheckCircle, ArrowRight, Sparkle, DownloadSimple, WhatsappLogo } from "@phosphor-icons/react";

export default function PaymentSuccess() {
  const { complaintId } = useParams();
  const [complaint, setComplaint] = useState(null);

  useEffect(() => {
    api.get(`/complaints/${complaintId}`).then((r) => setComplaint(r.data));
  }, [complaintId]);

  return (
    <div data-testid="payment-success-page" className="container-tight section">
      <div className="card-clean p-8 sm:p-12 text-center">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-full bg-navy-800 text-white">
          <CheckCircle size={28} weight="fill" />
        </div>
        <h1 className="mt-6 text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">Payment successful</h1>
        <p className="mt-3 text-ash-700">Thank you. Our team has started preparing your formal complaint.</p>

        {complaint && (
          <div className="mt-6 inline-block card-clean px-4 py-2 bg-navy-50">
            <span className="text-xs text-navy-700 font-semibold uppercase tracking-wider">Reference No.</span>
            <span className="ml-2 font-mono text-navy-900 font-bold">{complaint.reference_no}</span>
          </div>
        )}

        <div className="mt-8 grid sm:grid-cols-3 gap-3 max-w-xl mx-auto">
          {[
            { title: "What happens next", body: "Our executive reviews your complaint within 4 hours." },
            { title: "WhatsApp updates", body: "You'll receive status updates on WhatsApp." },
            { title: "Delivery", body: "Final complaint delivered as PDF + email." },
          ].map((s) => (
            <div key={s.title} className="card-clean p-4 text-left">
              <div className="text-sm font-semibold text-navy-900">{s.title}</div>
              <div className="text-xs text-ash-700 mt-1 leading-relaxed">{s.body}</div>
            </div>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap justify-center gap-3">
          <Link data-testid="view-complaint-btn" to={`/preview/${complaintId}`} className="btn-primary">
            <Sparkle size={16} weight="fill" /> View AI draft <ArrowRight size={14} />
          </Link>
          <Link to="/dashboard" className="btn-secondary">
            <DownloadSimple size={16} /> Go to dashboard
          </Link>
          <a href="https://wa.me/919812345678" target="_blank" rel="noopener noreferrer" className="btn-whatsapp">
            <WhatsappLogo size={16} weight="fill" /> WhatsApp us
          </a>
        </div>
      </div>
    </div>
  );
}
