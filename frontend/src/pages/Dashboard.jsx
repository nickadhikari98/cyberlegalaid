import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { toast } from "sonner";
import { trackEvent } from "@/lib/analytics";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FileText, ArrowRight, Calendar, Scales, Clock, CheckCircle, PlusCircle, Receipt, Ticket, DownloadSimple } from "@phosphor-icons/react";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ticketOpen, setTicketOpen] = useState(false);

  const reload = () => {
    if (!user) { setLoading(false); return; }
    Promise.all([
      api.get("/complaints"),
      api.get("/consultations"),
      api.get("/support/tickets"),
    ]).then(([c, cn, tk]) => { setComplaints(c.data); setConsultations(cn.data); setTickets(tk.data.tickets || []); })
      .finally(() => setLoading(false));
  };

  useEffect(reload, [user]);

  if (authLoading) return <div className="container-x section text-ash-500">Loading…</div>;
  if (!user) {
    return (
      <div data-testid="dashboard-signin-prompt" className="container-tight section text-center">
        <h1 className="text-3xl font-extrabold tracking-tight text-navy-900">Please sign in</h1>
        <p className="mt-3 text-ash-700">Use the Login button at the top right to access your dashboard.</p>
      </div>
    );
  }

  return (
    <div data-testid="dashboard-page" className="container-x section">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
        <div>
          <span className="overline">Your workspace</span>
          <h1 className="mt-2 text-3xl sm:text-4xl font-extrabold tracking-tight text-navy-900">Namaste, {user.name || user.phone}</h1>
        </div>
        <div className="flex gap-2">
          <button data-testid="raise-ticket-btn" onClick={() => setTicketOpen(true)} className="btn-secondary text-sm">
            <Ticket size={16} /> Raise support ticket
          </button>
          <Link data-testid="dash-new-complaint" to="/report" className="btn-primary text-sm">
            <PlusCircle size={16} weight="fill" /> New complaint
          </Link>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-10">
        <StatCard Icon={FileText} label="Complaints" value={complaints.length} testid="stat-complaints" />
        <StatCard Icon={CheckCircle} label="Completed" value={complaints.filter(c => c.status === "completed").length} testid="stat-completed" />
        <StatCard Icon={Calendar} label="Consultations" value={consultations.length} testid="stat-consultations" />
        <StatCard Icon={Ticket} label="Support tickets" value={tickets.length} testid="stat-tickets" />
      </div>

      <section className="mb-12">
        <h2 className="text-xl font-bold text-navy-900 mb-4">My complaints</h2>
        {loading ? <div className="text-ash-500 text-sm">Loading…</div> :
          complaints.length === 0 ? (
            <div className="card-clean p-8 text-center">
              <FileText size={36} weight="duotone" className="mx-auto text-navy-700" />
              <p className="mt-3 text-ash-700">You haven't filed a complaint yet.</p>
              <Link to="/report" className="btn-primary mt-4 inline-flex">Start now <ArrowRight size={14} /></Link>
            </div>
          ) : (
            <div className="grid gap-3">
              {complaints.map((c) => (
                <div key={c.id} className="card-clean p-5 flex items-center justify-between gap-4 flex-wrap" data-testid={`complaint-row-${c.id}`}>
                  <div>
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="pill font-mono">{c.reference_no}</span>
                      <span className="pill">{c.status?.replace(/_/g," ")}</span>
                      <span className="pill">{c.plan?.toUpperCase()}</span>
                      {c.payment_status === "paid" && <span className="badge-navy">Paid</span>}
                    </div>
                    <div className="mt-2 text-base font-bold text-navy-900">{c.personal?.full_name || "—"}</div>
                    <div className="text-xs text-ash-500 mt-1">
                      {c.incident?.fraud_type?.replace(/_/g, " ")} · ₹{c.incident?.amount_lost || 0} · {new Date(c.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <div className="flex gap-2">
                    {c.payment_status !== "paid" && c.status !== "closed" && (
                      <Link to={`/payment/${c.id}`} className="btn-primary text-xs px-3 py-1.5">Pay ₹{(c.amount_paise || 0) / 100}</Link>
                    )}
                    <Link to={`/preview/${c.id}`} className="btn-secondary text-xs px-3 py-1.5">
                      View <ArrowRight size={12} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
      </section>

      <section className="mb-12">
        <h2 className="text-xl font-bold text-navy-900 mb-4">Consultations</h2>
        {consultations.length === 0 ? (
          <div className="card-clean p-8 text-center">
            <Scales size={36} weight="duotone" className="mx-auto text-navy-700" />
            <p className="mt-3 text-ash-700">No consultations booked yet.</p>
            <Link to="/lawyers" className="btn-primary mt-4 inline-flex">Browse advocates <ArrowRight size={14} /></Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {consultations.map((c) => (
              <div key={c.id} className="card-clean p-5" data-testid={`consult-row-${c.id}`}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="pill">{c.mode}</span>
                  <span className="pill">{c.status}</span>
                </div>
                <div className="mt-2 text-base font-bold text-navy-900">{c.full_name}</div>
                <div className="text-xs text-ash-500">{c.preferred_date} at {c.preferred_time}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <section>
        <h2 className="text-xl font-bold text-navy-900 mb-4">Support tickets</h2>
        {tickets.length === 0 ? (
          <div className="card-clean p-8 text-center">
            <Ticket size={36} weight="duotone" className="mx-auto text-navy-700" />
            <p className="mt-3 text-ash-700">No open tickets.</p>
          </div>
        ) : (
          <div className="grid gap-3">
            {tickets.map((t) => (
              <div key={t.id} className="card-clean p-5" data-testid={`ticket-row-${t.id}`}>
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="pill font-mono">{t.ticket_no}</span>
                  <span className="pill">{t.status}</span>
                </div>
                <div className="mt-2 text-base font-bold text-navy-900">{t.subject}</div>
                <div className="text-sm text-ash-700 mt-1 line-clamp-2">{t.message}</div>
              </div>
            ))}
          </div>
        )}
      </section>

      <TicketDialog open={ticketOpen} onOpenChange={setTicketOpen} onCreated={reload} />
    </div>
  );
}

function StatCard({ Icon, label, value, testid }) {
  return (
    <div data-testid={testid} className="card-clean p-5 flex items-center justify-between">
      <div>
        <div className="text-xs text-ash-500 font-semibold uppercase tracking-wider">{label}</div>
        <div className="text-3xl font-extrabold text-navy-900 num mt-1">{value}</div>
      </div>
      <Icon size={30} weight="duotone" className="text-navy-700" />
    </div>
  );
}

function TicketDialog({ open, onOpenChange, onCreated }) {
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const submit = async () => {
    if (!subject || !message) { toast.error("Subject and message required"); return; }
    setLoading(true);
    try {
      await api.post("/support/tickets", { subject, message });
      trackEvent("support_ticket", { subject });
      toast.success("Ticket created");
      setSubject(""); setMessage("");
      onOpenChange(false);
      onCreated();
    } catch { toast.error("Could not create ticket"); }
    finally { setLoading(false); }
  };
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent data-testid="ticket-dialog" className="sm:max-w-md">
        <DialogHeader><DialogTitle className="text-xl font-bold">Raise support ticket</DialogTitle></DialogHeader>
        <div className="space-y-3">
          <div>
            <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">Subject</label>
            <Input data-testid="ticket-subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          </div>
          <div>
            <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">Describe your issue</label>
            <Textarea data-testid="ticket-message" rows={5} value={message} onChange={(e) => setMessage(e.target.value)} />
          </div>
          <button data-testid="ticket-submit" onClick={submit} disabled={loading} className="btn-primary w-full">
            {loading ? "Sending…" : "Send ticket"}
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
