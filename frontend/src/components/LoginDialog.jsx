import React, { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "../components/ui/dialog";
import { Input } from "../components/ui/input";
import { Button } from "../components/ui/button";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../components/ui/input-otp";
import { api } from "../lib/api";
import { useAuth } from "../lib/auth";
import { toast } from "sonner";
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
      login(r.data.token, r.data.user);
      toast.success("Welcome to Cyber Legal Aid");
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
          <div className="flex items-center gap-2 text-forest-700">
            <ShieldCheck size={24} weight="duotone" />
            <DialogTitle className="font-serif text-2xl">Secure Login</DialogTitle>
          </div>
          <DialogDescription>
            {step === 1 ? "We use OTP-based login. No password required." : `OTP sent to +91 ${phone.slice(-10)}`}
          </DialogDescription>
        </DialogHeader>

        {step === 1 && (
          <div className="space-y-4">
            <div>
              <label className="overline text-muted-foreground">Your Name (optional)</label>
              <Input data-testid="login-name-input" value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Anita Verma" />
            </div>
            <div>
              <label className="overline text-muted-foreground">Mobile Number</label>
              <Input data-testid="login-phone-input" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10-digit mobile" inputMode="numeric" />
            </div>
            <Button data-testid="login-send-otp-btn" onClick={sendOtp} disabled={loading} className="btn-primary w-full">
              {loading ? "Sending…" : "Send OTP"}
            </Button>
            <p className="text-[11px] text-muted-foreground">
              DEMO MODE: OTP is shown on-screen since SMS gateway is not connected.
            </p>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-4">
            <div className="flex justify-center py-2">
              <InputOTP data-testid="login-otp-input" maxLength={4} value={otp} onChange={setOtp}>
                <InputOTPGroup>
                  <InputOTPSlot index={0} />
                  <InputOTPSlot index={1} />
                  <InputOTPSlot index={2} />
                  <InputOTPSlot index={3} />
                </InputOTPGroup>
              </InputOTP>
            </div>
            {session?.demo_otp && (
              <p className="text-center text-xs text-muted-foreground">
                Demo OTP: <span className="font-mono font-semibold">{session.demo_otp}</span>
              </p>
            )}
            <Button data-testid="login-verify-otp-btn" onClick={verifyOtp} disabled={loading || otp.length !== 4} className="btn-primary w-full">
              {loading ? "Verifying…" : "Verify & Continue"}
            </Button>
            <button data-testid="login-back-btn" onClick={() => setStep(1)} className="w-full text-xs text-muted-foreground hover:underline">
              Change number
            </button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
