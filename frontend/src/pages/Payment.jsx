import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { trackEvent } from "@/lib/analytics";
import { CheckCircle, CreditCard, ShieldCheck, Lock } from "@phosphor-icons/react";

function loadRazorpayScript() {
  return new Promise((resolve) => {
    if (window.Razorpay) return resolve(true);
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve(true);
    s.onerror = () => resolve(false);
    document.body.appendChild(s);
  });
}

export default function Payment() {
  const { complaintId } = useParams();
  const nav = useNavigate();
  const [complaint, setComplaint] = useState(null);
  const [loading, setLoading] = useState(true);
  const [processing, setProcessing] = useState(false);

  useEffect(() => {
    api.get(`/complaints/${complaintId}`).then((r) => setComplaint(r.data)).catch(() => toast.error("Complaint not found")).finally(() => setLoading(false));
  }, [complaintId]);

  const pay = async () => {
    if (!complaint) return;
    setProcessing(true);
    try {
      const orderResp = await api.post("/payments/order", { complaint_id: complaintId, plan: complaint.plan || "basic" });
      const order = orderResp.data;

      if (order.demo) {
        // DEMO mode: simulate a successful payment
        toast.info("DEMO mode — simulating payment success");
        const verify = await api.post("/payments/verify", {
          complaint_id: complaintId,
          razorpay_order_id: order.razorpay_order_id,
          razorpay_payment_id: `pay_demo_${Date.now()}`,
          razorpay_signature: "demo-signature",
        });
        if (verify.data?.ok) {
          trackEvent("purchase", {
            transaction_id: `pay_demo_${Date.now()}`, value: order.amount_paise / 100,
            currency: "INR", complaint_id: complaintId, plan: complaint.plan, demo: true,
          });
          nav(`/payment/success/${complaintId}`);
        }
        return;
      }

      const ok = await loadRazorpayScript();
      if (!ok) { toast.error("Could not load payment gateway"); return; }

      const rzp = new window.Razorpay({
        key: order.razorpay_key,
        amount: order.amount_paise,
        currency: order.currency,
        name: "Cyber Legal Aid",
        description: `Complaint · ${complaint.reference_no} · ${order.plan.name}`,
        order_id: order.razorpay_order_id,
        prefill: {
          name: complaint.personal.full_name,
          email: complaint.personal.email || "",
          contact: complaint.personal.phone,
        },
        theme: { color: "#152a55" },
        handler: async (resp) => {
          try {
            const v = await api.post("/payments/verify", {
              complaint_id: complaintId,
              razorpay_order_id: resp.razorpay_order_id,
              razorpay_payment_id: resp.razorpay_payment_id,
              razorpay_signature: resp.razorpay_signature,
            });
            if (v.data?.ok) {
              trackEvent("purchase", {
                transaction_id: resp.razorpay_payment_id, value: order.amount_paise / 100,
                currency: "INR", complaint_id: complaintId, plan: complaint.plan,
              });
              nav(`/payment/success/${complaintId}`);
            }
          } catch { toast.error("Payment verification failed. Contact support with reference " + complaint.reference_no); }
        },
        modal: { ondismiss: () => setProcessing(false) },
      });
      rzp.on("payment.failed", () => toast.error("Payment failed. Please try again."));
      rzp.open();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not initiate payment");
    } finally { setProcessing(false); }
  };

  if (loading) return <div className="container-tight section text-ash-500">Loading…</div>;
  if (!complaint) return null;

  const amountRupees = (complaint.amount_paise || 0) / 100;

  return (
    <div data-testid="payment-page" className="container-tight section">
      <div className="max-w-2xl">
        <span className="overline">Payment</span>
        <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">Complete your payment</h1>
        <p className="mt-3 text-ash-700">Once payment is confirmed, our team will start preparing your formal complaint.</p>
      </div>

      <div className="mt-10 grid md:grid-cols-5 gap-6">
        <div className="md:col-span-3 card-clean p-6">
          <div className="text-xs text-ash-500 font-semibold uppercase tracking-wider">Order summary</div>
          <div className="mt-3 text-lg font-bold text-navy-900">Complaint · <span className="font-mono">{complaint.reference_no}</span></div>
          <div className="mt-1 text-sm text-ash-700">{complaint.personal.full_name} · {complaint.personal.phone}</div>
          <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
            <div>
              <div className="text-sm text-navy-900 font-semibold">{(complaint.plan || "basic").toUpperCase()} plan</div>
              <div className="text-xs text-ash-500">Inclusive of GST</div>
            </div>
            <div className="text-2xl font-extrabold text-navy-900 num">₹{amountRupees.toLocaleString("en-IN")}</div>
          </div>

          <button data-testid="pay-now-btn" onClick={pay} disabled={processing} className="btn-primary w-full mt-8">
            <CreditCard size={16} weight="fill" /> {processing ? "Processing…" : `Pay ₹${amountRupees.toLocaleString("en-IN")}`}
          </button>
          <p className="text-[11px] text-ash-500 text-center mt-3 flex items-center justify-center gap-1"><Lock size={12} /> Secure payment via Razorpay</p>
        </div>

        <div className="md:col-span-2 space-y-3">
          {[
            { Icon: ShieldCheck, title: "Safe & secure", body: "PCI-DSS-compliant Razorpay checkout." },
            { Icon: CheckCircle, title: "Instant GST invoice", body: "Emailed and downloadable from dashboard." },
            { Icon: Lock, title: "Encrypted evidence", body: "Documents remain in encrypted storage." },
          ].map((f) => (
            <div key={f.title} className="card-clean p-4 flex gap-3">
              <div className="grid h-9 w-9 rounded-md place-items-center bg-navy-50 text-navy-800"><f.Icon size={18} weight="duotone" /></div>
              <div>
                <div className="text-sm font-semibold text-navy-900">{f.title}</div>
                <div className="text-xs text-ash-700 mt-0.5">{f.body}</div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
