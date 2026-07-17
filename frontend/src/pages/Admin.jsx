import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import { Button } from "@/components/ui/button";
import { Users, FileText, Envelope, TrendUp, Fingerprint } from "@phosphor-icons/react";

export default function Admin() {
  const { user, login } = useAuth();
  const [step, setStep] = useState(user?.role === "admin" ? 3 : 1);
  const [phone, setPhone] = useState("9999900001");
  const [session, setSession] = useState(null);
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState(null);
  const [complaints, setComplaints] = useState([]);
  const [leads, setLeads] = useState([]);
  const [tab, setTab] = useState("complaints");

  useEffect(() => { if (user?.role === "admin") loadDashboard(); }, [user]);

  const requestOtp = async () => {
    setLoading(true);
    try {
      const r = await api.post("/admin/login", { phone });
      setSession(r.data);
      setStep(2);
      toast.success(`OTP: ${r.data.demo_otp}`);
    } catch (e) { toast.error(e?.response?.data?.detail || "Not an admin phone"); }
    finally { setLoading(false); }
  };

  const verify = async () => {
    setLoading(true);
    try {
      const r = await api.post("/auth/verify-otp", { session_id: session.session_id, otp });
      login(r.data.token, r.data.user);
      setStep(3);
      loadDashboard();
    } catch (e) { toast.error(e?.response?.data?.detail || "Invalid OTP"); }
    finally { setLoading(false); }
  };

  const loadDashboard = async () => {
    try {
      const [s, c, l] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/complaints"),
        api.get("/admin/leads"),
      ]);
      setStats(s.data);
      setComplaints(c.data.complaints);
      setLeads(l.data.leads);
    } catch (e) { toast.error("Could not load admin data"); }
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/complaints/${id}`, { status });
    toast.success("Updated");
    loadDashboard();
  };

  const updateLead = async (id, status) => {
    await api.patch(`/admin/leads/${id}`, { status });
    toast.success("Updated");
    loadDashboard();
  };

  if (step === 1) {
    return (
      <div data-testid="admin-login-step1" className="mx-auto max-w-md px-6 py-20 text-center">
        <Fingerprint size={40} weight="duotone" className="mx-auto text-forest-700" />
        <h1 className="font-serif text-3xl mt-4">Admin sign-in</h1>
        <p className="text-sm text-muted-foreground mt-2">Restricted access. Only whitelisted admin phones can log in.</p>
        <div className="mt-6 text-left space-y-3">
          <label className="overline text-muted-foreground">Admin phone</label>
          <Input data-testid="admin-phone-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <Button data-testid="admin-send-otp-btn" onClick={requestOtp} disabled={loading} className="btn-primary w-full">
            {loading ? "Sending…" : "Send OTP"}
          </Button>
          <p className="text-[11px] text-muted-foreground">Default admin: <span className="font-mono">9999900001</span></p>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div data-testid="admin-login-step2" className="mx-auto max-w-md px-6 py-20 text-center">
        <h1 className="font-serif text-3xl">Enter OTP</h1>
        <div className="flex justify-center mt-8">
          <InputOTP data-testid="admin-otp-input" maxLength={4} value={otp} onChange={setOtp}>
            <InputOTPGroup>
              <InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /><InputOTPSlot index={3} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        {session?.demo_otp && <p className="text-xs text-muted-foreground mt-2">Demo OTP: <span className="font-mono font-semibold">{session.demo_otp}</span></p>}
        <Button data-testid="admin-verify-btn" onClick={verify} disabled={loading || otp.length !== 4} className="btn-primary w-full mt-6">
          {loading ? "Verifying…" : "Enter admin panel"}
        </Button>
      </div>
    );
  }

  return (
    <div data-testid="admin-dashboard" className="mx-auto max-w-7xl px-6 py-10">
      <span className="overline text-forest-700">Operations</span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2">Admin control room</h1>

      <div className="grid md:grid-cols-4 gap-4 mt-8">
        <Stat icon={FileText} label="Complaints" value={stats?.total_complaints ?? "—"} testid="admin-stat-complaints" />
        <Stat icon={Envelope} label="New leads" value={stats?.new_leads ?? "—"} testid="admin-stat-newleads" />
        <Stat icon={Users} label="Users" value={stats?.users ?? "—"} testid="admin-stat-users" />
        <Stat icon={TrendUp} label="Consultations" value={stats?.consultations ?? "—"} testid="admin-stat-consultations" />
      </div>

      <div className="mt-10 flex gap-3 border-b border-border">
        {[
          { k: "complaints", label: "Complaints" },
          { k: "leads", label: "Leads" },
        ].map((t) => (
          <button key={t.k} data-testid={`admin-tab-${t.k}`} onClick={() => setTab(t.k)}
            className={`px-4 py-3 text-sm font-medium border-b-2 ${tab === t.k ? "border-amber text-forest-900" : "border-transparent text-muted-foreground hover:text-forest-900"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "complaints" && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground border-b border-border">
              <tr>
                <th className="py-3 pr-3">Ref</th><th className="py-3 pr-3">Name</th><th className="py-3 pr-3">Type</th><th className="py-3 pr-3">Amount</th>
                <th className="py-3 pr-3">Date</th><th className="py-3 pr-3">Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {complaints.map((c) => (
                <tr key={c.id} className="border-b border-border" data-testid={`admin-complaint-${c.id}`}>
                  <td className="py-3 pr-3 font-mono text-xs">{c.reference_no}</td>
                  <td className="py-3 pr-3">{c.personal?.full_name}</td>
                  <td className="py-3 pr-3">{c.incident?.fraud_type?.replace(/_/g,' ')}</td>
                  <td className="py-3 pr-3 num">₹{c.incident?.amount_lost ?? 0}</td>
                  <td className="py-3 pr-3 text-muted-foreground">{new Date(c.created_at).toLocaleDateString()}</td>
                  <td className="py-3 pr-3"><span className="pill">{c.status}</span></td>
                  <td className="py-3">
                    <select data-testid={`admin-status-${c.id}`} value={c.status} onChange={(e) => updateStatus(c.id, e.target.value)} className="text-xs border border-border rounded-sm bg-white px-2 py-1">
                      {["draft","submitted","in_review","filed","closed"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {complaints.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-muted-foreground">No complaints yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === "leads" && (
        <div className="mt-6 overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="text-left text-muted-foreground border-b border-border">
              <tr>
                <th className="py-3 pr-3">Name</th><th className="py-3 pr-3">Phone</th><th className="py-3 pr-3">Type</th>
                <th className="py-3 pr-3">Amount</th><th className="py-3 pr-3">Source</th><th className="py-3 pr-3">Status</th><th></th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-b border-border" data-testid={`admin-lead-${l.id}`}>
                  <td className="py-3 pr-3">{l.full_name}</td>
                  <td className="py-3 pr-3 font-mono">{l.phone}</td>
                  <td className="py-3 pr-3">{l.fraud_type?.replace(/_/g,' ') || "—"}</td>
                  <td className="py-3 pr-3 num">{l.amount_lost ? `₹${l.amount_lost}` : "—"}</td>
                  <td className="py-3 pr-3 text-muted-foreground">{l.source}</td>
                  <td className="py-3 pr-3"><span className="pill">{l.status}</span></td>
                  <td className="py-3">
                    <select data-testid={`admin-leadstatus-${l.id}`} value={l.status} onChange={(e) => updateLead(l.id, e.target.value)} className="text-xs border border-border rounded-sm bg-white px-2 py-1">
                      {["new","contacted","qualified","converted","closed"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-muted-foreground">No leads yet.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ icon: Icon, label, value, testid }) {
  return (
    <div data-testid={testid} className="card-flat p-5 flex items-center justify-between">
      <div>
        <div className="overline text-muted-foreground">{label}</div>
        <div className="font-serif text-4xl num mt-1 text-forest-900">{value}</div>
      </div>
      <Icon size={30} weight="duotone" className="text-forest-700" />
    </div>
  );
}
