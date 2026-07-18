import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import { toast } from "sonner";
import { X, WhatsappLogo, ShieldCheck } from "@phosphor-icons/react";
import { Input } from "./ui/input";
import { api } from "../lib/api";
import { trackEvent } from "../lib/analytics";

const KEY = "cla_exit_intent_seen_v1";
const HIDDEN_ROUTES = ["/admin", "/dashboard", "/payment", "/preview", "/report"];

/**
 * Fires when the user tries to leave the page (mouse out through top).
 * Shows once per session. Not shown on high-intent flows (report/payment/dashboard/admin).
 */
export default function ExitIntent() {
  const location = useLocation();
  const [open, setOpen] = useState(false);
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (window.sessionStorage.getItem(KEY) === "1") return;
    if (HIDDEN_ROUTES.some((p) => location.pathname.startsWith(p))) return;

    const onLeave = (e) => {
      if (e.clientY <= 0 && !open) {
        window.sessionStorage.setItem(KEY, "1");
        setOpen(true);
        trackEvent("exit_intent_shown", { path: location.pathname });
      }
    };
    document.addEventListener("mouseout", onLeave);
    return () => document.removeEventListener("mouseout", onLeave);
  }, [location, open]);

  const submit = async (e) => {
    e.preventDefault();
    if (!/^\d{10}$/.test(phone.replace(/\D/g, "").slice(-10))) {
      toast.error("Enter a valid 10-digit mobile"); return;
    }
    setLoading(true);
    try {
      await api.post("/leads", {
        full_name: "Exit-intent capture",
        phone,
        source: `exit_intent${location.pathname}`,
        message: `Captured on exit-intent from ${location.pathname}`,
      });
      trackEvent("lead_submitted", { source: "exit_intent" });
      setDone(true);
      setTimeout(() => setOpen(false), 2200);
    } catch {
      toast.error("Could not submit");
    } finally { setLoading(false); }
  };

  if (!open) return null;

  return (
    <div data-testid="exit-intent-modal" className="fixed inset-0 z-50 grid place-items-center bg-black/45 p-4 animate-fade-in">
      <div className="card-clean bg-white max-w-md w-full p-6 sm:p-7 relative">
        <button data-testid="exit-intent-close" onClick={() => setOpen(false)} aria-label="Close"
          className="absolute top-3 right-3 p-1 text-ash-500 hover:text-navy-900"><X size={18} /></button>

        {!done ? (
          <>
            <div className="flex items-center gap-2 text-navy-800">
              <ShieldCheck size={22} weight="fill" />
              <span className="text-xs font-semibold uppercase tracking-wider">Wait — before you go</span>
            </div>
            <h3 className="mt-2 text-2xl font-extrabold tracking-tight text-navy-900">
              Get a free 10-minute WhatsApp consultation.
            </h3>
            <p className="mt-2 text-sm text-ash-700">
              Leave your number and a senior advisor will WhatsApp you within 30 minutes. No sales calls, no obligation.
            </p>
            <form onSubmit={submit} className="mt-5 flex flex-col sm:flex-row gap-2">
              <Input data-testid="exit-intent-phone" value={phone} onChange={(e) => setPhone(e.target.value)}
                placeholder="10-digit mobile" inputMode="numeric" />
              <button data-testid="exit-intent-submit" disabled={loading} className="btn-whatsapp px-5 shrink-0">
                <WhatsappLogo size={16} weight="fill" /> {loading ? "Sending…" : "Get free help"}
              </button>
            </form>
            <p className="mt-3 text-[11px] text-ash-500">
              We'll only reach out via WhatsApp for your case. See our Privacy Policy.
            </p>
          </>
        ) : (
          <div className="text-center py-6">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-full bg-navy-800 text-white">
              <WhatsappLogo size={22} weight="fill" />
            </div>
            <div className="mt-4 text-lg font-bold text-navy-900">Thank you.</div>
            <p className="mt-2 text-sm text-ash-700">A senior advisor will WhatsApp you shortly.</p>
          </div>
        )}
      </div>
    </div>
  );
}
