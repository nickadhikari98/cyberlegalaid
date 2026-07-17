import React, { useEffect, useState } from "react";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "@/components/ui/input-otp";
import {
  Users, FileText, Envelope, TrendUp, Fingerprint, CurrencyInr, Ticket, ChatCircleText,
  MagnifyingGlass, DownloadSimple,
} from "@phosphor-icons/react";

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
  const [tickets, setTickets] = useState([]);
  const [tab, setTab] = useState("complaints");
  const [q, setQ] = useState("");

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
      const [s, c, l, t] = await Promise.all([
        api.get("/admin/stats"),
        api.get("/admin/complaints", { params: q ? { q } : {} }),
        api.get("/admin/leads"),
        api.get("/admin/support-tickets"),
      ]);
      setStats(s.data);
      setComplaints(c.data.complaints);
      setLeads(l.data.leads);
      setTickets(t.data.tickets);
    } catch { toast.error("Could not load admin data"); }
  };

  const updateStatus = async (id, status) => {
    await api.patch(`/admin/complaints/${id}`, { status });
    toast.success("Updated");
    loadDashboard();
  };
  const updateLead = async (id, status) => {
    await api.patch(`/admin/leads/${id}`, { status });
    loadDashboard();
  };
  const refund = async (id) => {
    if (!window.confirm("Refund this complaint?")) return;
    await api.post(`/admin/complaints/${id}/refund`);
    toast.success("Refund initiated");
    loadDashboard();
  };

  const exportCsv = (rows, filename) => {
    if (!rows.length) return;
    const keys = Object.keys(rows[0]).filter((k) => typeof rows[0][k] !== "object");
    const csv = [keys.join(",")].concat(rows.map((r) => keys.map((k) => JSON.stringify(r[k] ?? "")).join(","))).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = filename; a.click();
    URL.revokeObjectURL(url);
  };

  if (step === 1) {
    return (
      <div data-testid="admin-login-step1" className="container-tight section max-w-md text-center">
        <Fingerprint size={40} weight="duotone" className="mx-auto text-navy-700" />
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight text-navy-900">Admin sign-in</h1>
        <p className="text-sm text-ash-700 mt-2">Restricted access. Only whitelisted admin phones can log in.</p>
        <div className="mt-6 text-left space-y-3">
          <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">Admin phone</label>
          <Input data-testid="admin-phone-input" value={phone} onChange={(e) => setPhone(e.target.value)} />
          <button data-testid="admin-send-otp-btn" onClick={requestOtp} disabled={loading} className="btn-primary w-full">
            {loading ? "Sending…" : "Send OTP"}
          </button>
          <p className="text-[11px] text-ash-500">Default admin: <span className="font-mono">9999900001</span></p>
        </div>
      </div>
    );
  }

  if (step === 2) {
    return (
      <div data-testid="admin-login-step2" className="container-tight section max-w-md text-center">
        <h1 className="text-2xl font-extrabold tracking-tight text-navy-900">Enter OTP</h1>
        <div className="flex justify-center mt-8">
          <InputOTP data-testid="admin-otp-input" maxLength={4} value={otp} onChange={setOtp}>
            <InputOTPGroup>
              <InputOTPSlot index={0} /><InputOTPSlot index={1} /><InputOTPSlot index={2} /><InputOTPSlot index={3} />
            </InputOTPGroup>
          </InputOTP>
        </div>
        {session?.demo_otp && <p className="text-xs text-ash-500 mt-2">Demo OTP: <span className="font-mono font-semibold text-navy-900">{session.demo_otp}</span></p>}
        <button data-testid="admin-verify-btn" onClick={verify} disabled={loading || otp.length !== 4} className="btn-primary w-full mt-6">
          {loading ? "Verifying…" : "Enter admin panel"}
        </button>
      </div>
    );
  }

  return (
    <div data-testid="admin-dashboard" className="container-x section">
      <span className="overline">Operations</span>
      <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">Admin control room</h1>

      <div className="grid sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-8">
        <Stat Icon={FileText} label="Complaints" value={stats?.total_complaints ?? "—"} testid="stat-total" />
        <Stat Icon={FileText} label="Pending" value={stats?.pending_complaints ?? "—"} testid="stat-pending" tone="amber" />
        <Stat Icon={FileText} label="Completed" value={stats?.completed_complaints ?? "—"} testid="stat-completed" />
        <Stat Icon={CurrencyInr} label="Revenue (₹)" value={stats ? Math.round(stats.revenue_inr).toLocaleString() : "—"} testid="stat-revenue" />
        <Stat Icon={Envelope} label="Today's leads" value={stats?.todays_leads ?? "—"} testid="stat-today-leads" />
        <Stat Icon={Users} label="Users" value={stats?.users ?? "—"} testid="stat-users" />
        <Stat Icon={Envelope} label="Google Ads" value={stats?.google_leads ?? "—"} testid="stat-google" />
        <Stat Icon={Envelope} label="Meta leads" value={stats?.meta_leads ?? "—"} testid="stat-meta" />
        <Stat Icon={TrendUp} label="Consultations" value={stats?.consultations ?? "—"} testid="stat-consults" />
        <Stat Icon={ChatCircleText} label="Consult req." value={stats?.consultation_requests ?? "—"} testid="stat-consult-req" />
        <Stat Icon={Ticket} label="Tickets" value={stats?.support_tickets ?? "—"} testid="stat-tickets" />
        <Stat Icon={Envelope} label="Total leads" value={stats?.total_leads ?? "—"} testid="stat-leads" />
      </div>

      <div className="mt-10 border-b border-border flex gap-2 overflow-x-auto">
        {[
          { k: "complaints", label: `Complaints (${complaints.length})` },
          { k: "leads", label: `Leads (${leads.length})` },
          { k: "tickets", label: `Tickets (${tickets.length})` },
        ].map((t) => (
          <button key={t.k} data-testid={`admin-tab-${t.k}`} onClick={() => setTab(t.k)}
            className={`px-4 py-3 text-sm font-semibold border-b-2 whitespace-nowrap ${tab === t.k ? "border-navy-800 text-navy-900" : "border-transparent text-ash-700 hover:text-navy-900"}`}>
            {t.label}
          </button>
        ))}
      </div>

      {tab === "complaints" && (
        <>
          <div className="mt-4 flex gap-2 items-center">
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlass size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ash-500" />
              <input data-testid="admin-search" placeholder="Search by ref / name / phone" value={q}
                onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && loadDashboard()}
                className="pl-8 pr-3 py-2 text-sm w-full rounded-md border border-border bg-white" />
            </div>
            <button onClick={loadDashboard} className="btn-secondary text-xs px-3 py-2">Search</button>
            <button onClick={() => exportCsv(complaints, "complaints.csv")} className="btn-secondary text-xs px-3 py-2">
              <DownloadSimple size={14} /> Export CSV
            </button>
          </div>
          <div className="mt-4 overflow-x-auto card-clean">
            <table className="w-full text-sm">
              <thead className="text-left text-ash-500 border-b border-border bg-ash-50">
                <tr>
                  <th className="py-3 px-3">Ref</th><th className="py-3 px-3">Name</th><th className="py-3 px-3">Type</th>
                  <th className="py-3 px-3">Amount</th><th className="py-3 px-3">Plan</th><th className="py-3 px-3">Payment</th>
                  <th className="py-3 px-3">Status</th><th className="py-3 px-3">Actions</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((c) => (
                  <tr key={c.id} className="border-b border-border last:border-0" data-testid={`admin-complaint-${c.id}`}>
                    <td className="py-3 px-3 font-mono text-xs">{c.reference_no}</td>
                    <td className="py-3 px-3">{c.personal?.full_name}</td>
                    <td className="py-3 px-3">{c.incident?.fraud_type?.replace(/_/g,' ')}</td>
                    <td className="py-3 px-3 num">₹{c.incident?.amount_lost ?? 0}</td>
                    <td className="py-3 px-3">{c.plan}</td>
                    <td className="py-3 px-3"><span className="pill">{c.payment_status}</span></td>
                    <td className="py-3 px-3">
                      <select data-testid={`admin-status-${c.id}`} value={c.status} onChange={(e) => updateStatus(c.id, e.target.value)} className="text-xs border border-border rounded-sm bg-white px-2 py-1">
                        {["new_lead","payment_pending","documents_pending","under_review","drafting","customer_approval","completed","consultation_requested","closed"].map(s => <option key={s} value={s}>{s}</option>)}
                      </select>
                    </td>
                    <td className="py-3 px-3">
                      {c.payment_status === "paid" && <button onClick={() => refund(c.id)} className="text-xs text-destructive hover:underline">Refund</button>}
                    </td>
                  </tr>
                ))}
                {complaints.length === 0 && <tr><td colSpan={8} className="py-10 text-center text-ash-500">No complaints.</td></tr>}
              </tbody>
            </table>
          </div>
        </>
      )}

      {tab === "leads" && (
        <div className="mt-4 overflow-x-auto card-clean">
          <div className="flex justify-end p-3">
            <button onClick={() => exportCsv(leads, "leads.csv")} className="btn-secondary text-xs px-3 py-2"><DownloadSimple size={14} /> Export CSV</button>
          </div>
          <table className="w-full text-sm">
            <thead className="text-left text-ash-500 border-b border-border bg-ash-50">
              <tr>
                <th className="py-3 px-3">Name</th><th className="py-3 px-3">Phone</th><th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Amount</th><th className="py-3 px-3">Source</th><th className="py-3 px-3">Date</th><th className="py-3 px-3">Status</th>
              </tr>
            </thead>
            <tbody>
              {leads.map((l) => (
                <tr key={l.id} className="border-b border-border last:border-0" data-testid={`admin-lead-${l.id}`}>
                  <td className="py-3 px-3">{l.full_name}</td>
                  <td className="py-3 px-3 font-mono">{l.phone}</td>
                  <td className="py-3 px-3">{l.fraud_type?.replace(/_/g,' ') || "—"}</td>
                  <td className="py-3 px-3 num">{l.amount_lost ? `₹${l.amount_lost}` : "—"}</td>
                  <td className="py-3 px-3 text-ash-500">{l.source}</td>
                  <td className="py-3 px-3 text-ash-500">{new Date(l.created_at).toLocaleDateString()}</td>
                  <td className="py-3 px-3">
                    <select data-testid={`admin-leadstatus-${l.id}`} value={l.status} onChange={(e) => updateLead(l.id, e.target.value)} className="text-xs border border-border rounded-sm bg-white px-2 py-1">
                      {["new","contacted","qualified","converted","closed"].map(s => <option key={s} value={s}>{s}</option>)}
                    </select>
                  </td>
                </tr>
              ))}
              {leads.length === 0 && <tr><td colSpan={7} className="py-10 text-center text-ash-500">No leads.</td></tr>}
            </tbody>
          </table>
        </div>
      )}

      {tab === "tickets" && (
        <div className="mt-4 overflow-x-auto card-clean">
          <table className="w-full text-sm">
            <thead className="text-left text-ash-500 border-b border-border bg-ash-50">
              <tr>
                <th className="py-3 px-3">Ticket</th><th className="py-3 px-3">Subject</th><th className="py-3 px-3">Message</th>
                <th className="py-3 px-3">Status</th><th className="py-3 px-3">Date</th>
              </tr>
            </thead>
            <tbody>
              {tickets.map((t) => (
                <tr key={t.id} className="border-b border-border last:border-0" data-testid={`admin-ticket-${t.id}`}>
                  <td className="py-3 px-3 font-mono text-xs">{t.ticket_no}</td>
                  <td className="py-3 px-3">{t.subject}</td>
                  <td className="py-3 px-3 text-ash-700 max-w-md line-clamp-2">{t.message}</td>
                  <td className="py-3 px-3"><span className="pill">{t.status}</span></td>
                  <td className="py-3 px-3 text-ash-500">{new Date(t.created_at).toLocaleDateString()}</td>
                </tr>
              ))}
              {tickets.length === 0 && <tr><td colSpan={5} className="py-10 text-center text-ash-500">No tickets.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

function Stat({ Icon, label, value, testid, tone }) {
  return (
    <div data-testid={testid} className={`card-clean p-4 flex items-center justify-between ${tone === "amber" ? "border-amber-200 bg-amber-50" : ""}`}>
      <div>
        <div className="text-[10px] text-ash-500 uppercase tracking-wider font-semibold">{label}</div>
        <div className="text-lg font-extrabold text-navy-900 num mt-0.5">{value}</div>
      </div>
      <Icon size={22} weight="duotone" className="text-navy-700" />
    </div>
  );
}
