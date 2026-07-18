import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "./ui/dialog";
import { Input } from "./ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "./ui/input-otp";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { toast } from "sonner";
import { trackEvent } from "../lib/analytics";
import { ShieldCheck } from "@phosphor-icons/react";

export default function LoginDialog({ open, onOpenChange }) {
  const { login } = useAuth();
  const [step, setStep] = useState(1);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [session, setSession] = useState(null);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);

  const reset = () => { setStep(1); setName(""); setPhone(""); setSession(null); setOtp(""); };

  const sendOtp = async () => {
    if (!/^\d{10}$/.test(phone.replace(/\D/g, "").slice(-10))) {
      toast.error("Enter a valid 10-digit mobile number");
      return;
    }
    setLoading(true);
    try {
      const r = await api.post("/auth/send-otp", { phone, name });
      setSession(r.data);
      setStep(2);
      toast.success(`OTP sent. Demo OTP: ${r.data.demo_otp}`);
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not send OTP");
    } finally { setLoading(false); }
  };

  const verifyOtp = async () => {
    setLoading(true);
    try {
      const r = await api.post("/auth/verify-otp", { session_id: session.session_id, otp });
      const isNew = !r.data.user?.created_at || (Date.now() - new Date(r.data.user.created_at).getTime() < 60_000);
      if (isNew) trackEvent("sign_up", { method: "phone_otp" });
      login(r.data.token, r.data.user);
      toast.success("Welcome back");
      onOpenChange(false);
      reset();
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Invalid OTP");
    } finally { setLoading(false); }
  };

  return (
    <Dialog open={open} onOpenChange={(v) => { onOpenChange(v); if (!v) reset(); }}>
      <DialogContent data-testid="login-dialog" className="sm:max-w-md bg-card">
        <DialogHeader>
          <div className="flex items-center gap-2 text-navy-800">
            <ShieldCheck size={22} weight="fill" />
            <DialogTitle className="text-xl font-bold">Secure Login</DialogTitle>
          </div>
          <DialogDescription>
            {step === 1 ? "We use OTP-based login — no password required." : `OTP sent to +91 ${phone.slice(-10)}`}
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-ash-700 mb-1.5">Your Name (optional)</label>
              <Input data-testid="login-name-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Anita Verma" />
            </div>
            <div>
              <label className="block text-xs font-medium text-ash-700 mb-1.5">Mobile Number</label>
              <Input data-testid="login-phone-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" inputMode="numeric" />
            </div>
            <button data-testid="login-send-otp-btn" onClick={sendOtp} disabled={loading} className="btn-primary w-full">
              {loading ? "Sending…" : "Send OTP"}
            </button>
            <p className="text-[11px] text-ash-500">DEMO MODE: OTP is shown on-screen since SMS gateway is mocked.</p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex justify-center py-2">
              <InputOTP data-testid="login-otp-input" maxLength={4} value={otp} onChange={setOtp}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /><InputOTPSlot index={3} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            {session?.demo_otp && (
              <p className="text-center text-xs text-ash-500">Demo OTP: <span className="font-mono font-semibold text-navy-900">{session.demo_otp}</span></p>
            )}
            <button data-testid="login-verify-otp-btn" onClick={verifyOtp} disabled={loading || otp.length !== 4} className="btn-primary w-full">
              {loading ? "Verifying…" : "Verify & Continue"}
            </button>
            <button data-testid="login-back-btn" onClick={() => setStep(1)} className="w-full text-xs text-ash-500 hover:underline">
              Change number
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
