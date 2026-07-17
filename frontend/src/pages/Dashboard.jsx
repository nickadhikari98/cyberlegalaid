import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { motion } from "framer-motion";
import { FileText, ArrowRight, Calendar, Scales, Clock, CheckCircle, PlusCircle } from "@phosphor-icons/react";

export default function Dashboard() {
  const { user, loading: authLoading } = useAuth();
  const [complaints, setComplaints] = useState([]);
  const [consultations, setConsultations] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) { setLoading(false); return; }
    Promise.all([api.get("/complaints"), api.get("/consultations")])
      .then(([c, cn]) => { setComplaints(c.data); setConsultations(cn.data); })
      .finally(() => setLoading(false));
  }, [user]);

  if (authLoading) return <div className="mx-auto max-w-5xl p-10 text-muted-foreground">Loading…</div>;

  if (!user) {
    return (
      <div data-testid="dashboard-signin-prompt" className="mx-auto max-w-2xl px-6 py-20 text-center">
        <h1 className="font-serif text-4xl">Please sign in</h1>
        <p className="mt-3 text-muted-foreground">Use the Login button at the top right to access your dashboard.</p>
      </div>
    );
  }

  return (
    <div data-testid="dashboard-page" className="mx-auto max-w-6xl px-6 py-10">
      <div className="flex items-end justify-between flex-wrap gap-4 mb-8">
        <div>
          <span className="overline text-forest-700">Your workspace</span>
          <h1 className="font-serif text-4xl md:text-5xl mt-2">Namaste, {user.name || user.phone}</h1>
        </div>
        <Link data-testid="dash-new-complaint" to="/report" className="btn-accent"><PlusCircle size={16} weight="bold" /> New complaint</Link>
      </div>

      <div className="grid md:grid-cols-3 gap-4 mb-10">
        <StatCard icon={FileText} label="Complaints" value={complaints.length} testid="stat-complaints" />
        <StatCard icon={CheckCircle} label="Submitted" value={complaints.filter(c => c.status === "submitted").length} testid="stat-submitted" />
        <StatCard icon={Calendar} label="Consultations" value={consultations.length} testid="stat-consultations" />
      </div>

      <section className="mb-12">
        <h2 className="font-serif text-2xl mb-4">My complaints</h2>
        {loading ? <div className="text-muted-foreground text-sm">Loading…</div> :
          complaints.length === 0 ? (
            <div className="card-flat p-8 text-center">
              <FileText size={40} weight="duotone" className="mx-auto text-forest-700" />
              <p className="mt-3 text-muted-foreground">You haven't filed a complaint yet.</p>
              <Link to="/report" className="btn-primary mt-4 inline-flex">Start now <ArrowRight size={14} /></Link>
            </div>
          ) : (
            <div className="grid gap-3">
              {complaints.map((c) => (
                <motion.div key={c.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
                  className="card-flat p-5 flex items-center justify-between gap-4 flex-wrap" data-testid={`complaint-row-${c.id}`}>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="pill font-mono">{c.reference_no}</span>
                      <span className={`pill ${c.status === "submitted" ? "text-forest-700" : "text-amber"}`}>
                        {c.status === "submitted" ? <CheckCircle size={12} weight="fill" /> : <Clock size={12} />} {c.status}
                      </span>
                    </div>
                    <div className="mt-2 font-serif text-xl">{c.personal?.full_name || "—"}</div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {c.incident?.fraud_type?.replace(/_/g, " ")} · ₹{c.incident?.amount_lost || 0} · {new Date(c.created_at).toLocaleDateString()}
                    </div>
                  </div>
                  <Link to={`/preview/${c.id}`} className="btn-ghost text-sm py-2 px-4">
                    View <ArrowRight size={14} />
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
      </section>

      <section>
        <h2 className="font-serif text-2xl mb-4">Consultation bookings</h2>
        {consultations.length === 0 ? (
          <div className="card-flat p-8 text-center">
            <Scales size={40} weight="duotone" className="mx-auto text-forest-700" />
            <p className="mt-3 text-muted-foreground">No consultations booked yet.</p>
            <Link to="/lawyers" className="btn-primary mt-4 inline-flex">Browse advocates <ArrowRight size={14} /></Link>
          </div>
        ) : (
          <div className="grid gap-3">
            {consultations.map((c) => (
              <div key={c.id} className="card-flat p-5" data-testid={`consult-row-${c.id}`}>
                <div className="flex items-center gap-2">
                  <span className="pill">{c.mode}</span>
                  <span className="pill">{c.status}</span>
                </div>
                <div className="mt-2 font-serif text-lg">{c.full_name}</div>
                <div className="text-xs text-muted-foreground">{c.preferred_date} at {c.preferred_time}</div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, testid }) {
  return (
    <div data-testid={testid} className="card-flat p-5 flex items-center justify-between">
      <div>
        <div className="overline text-muted-foreground">{label}</div>
        <div className="font-serif text-4xl num mt-1 text-forest-900">{value}</div>
      </div>
      <Icon size={36} weight="duotone" className="text-forest-700" />
    </div>
  );
}
