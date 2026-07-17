import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { INDIAN_STATES, LANGUAGES } from "@/lib/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, MapPin, Briefcase } from "@phosphor-icons/react";

const SPECIALIZATIONS = [
  "Cyber Crime","Banking Fraud","UPI Fraud","Sextortion","Cyber Bullying","Crypto Fraud",
  "Investment Scam","Loan App Harassment","Identity Theft","Digital Arrest Scam","Blackmail",
  "Social Media Fraud","Email Hacking","Online Gaming Fraud","Women Safety",
];

export default function Lawyers() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [state, setState] = useState("");
  const [spec, setSpec] = useState("");
  const [lang, setLang] = useState("");

  useEffect(() => {
    setLoading(true);
    const params = {};
    if (state) params.state = state;
    if (spec) params.specialization = spec;
    if (lang) params.language = lang;
    api.get("/lawyers", { params }).then((r) => setItems(r.data.lawyers)).finally(() => setLoading(false));
  }, [state, spec, lang]);

  const clear = () => { setState(""); setSpec(""); setLang(""); };

  return (
    <div data-testid="lawyers-page" className="container-x section">
      <div className="max-w-3xl">
        <span className="overline">Advocate directory</span>
        <h1 className="mt-2 text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight text-navy-900">
          Verified advocates who actually understand cyber cases.
        </h1>
        <p className="mt-3 text-ash-700">Every advocate is verified by their Bar Council number. Cyber Legal Aid is not a law firm and does not receive commissions from advocates.</p>
      </div>

      <div className="mt-8 card-clean p-4 grid sm:grid-cols-4 gap-3 items-end">
        <div>
          <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">State</label>
          <Select value={state} onValueChange={setState}>
            <SelectTrigger data-testid="filter-state"><SelectValue placeholder="All states" /></SelectTrigger>
            <SelectContent className="max-h-64">{INDIAN_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">Specialization</label>
          <Select value={spec} onValueChange={setSpec}>
            <SelectTrigger data-testid="filter-spec"><SelectValue placeholder="All specialisations" /></SelectTrigger>
            <SelectContent className="max-h-64">{SPECIALIZATIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <div>
          <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">Language</label>
          <Select value={lang} onValueChange={setLang}>
            <SelectTrigger data-testid="filter-lang"><SelectValue placeholder="All languages" /></SelectTrigger>
            <SelectContent>{LANGUAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        <button data-testid="clear-filters" onClick={clear} className="btn-secondary text-sm">Clear filters</button>
      </div>

      {loading ? (
        <div className="mt-8 text-ash-500 text-sm">Loading advocates…</div>
      ) : items.length === 0 ? (
        <div className="mt-8 card-clean p-10 text-center text-ash-500">No advocates matched your filters.</div>
      ) : (
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((l) => (
            <div key={l.id} data-testid={`lawyer-card-${l.id}`} className="card-clean card-hover overflow-hidden">
              <div className="p-5 flex gap-4">
                <img src={l.photo_url} alt={l.name} className="h-20 w-20 rounded-md object-cover border border-border" loading="lazy" />
                <div className="min-w-0 flex-1">
                  <div className="text-base font-bold text-navy-900">{l.name}</div>
                  <div className="text-xs text-ash-500 flex items-center gap-1 mt-1"><MapPin size={12} /> {l.city}, {l.state}</div>
                  <div className="text-xs text-ash-500 flex items-center gap-1 mt-0.5"><Briefcase size={12} /> {l.experience_years} yrs experience</div>
                  <div className="text-xs text-navy-700 flex items-center gap-1 mt-0.5"><Star size={12} weight="fill" className="text-amber-500" /> {l.rating.toFixed(1)} ({l.review_count})</div>
                </div>
              </div>
              <div className="px-5 pb-4 flex flex-wrap gap-1.5">
                {l.specializations.slice(0, 3).map((s) => <span key={s} className="badge-navy">{s}</span>)}
              </div>
              <div className="px-5 pb-5 flex items-center justify-between border-t border-border pt-4">
                <div>
                  <div className="text-[11px] text-ash-500 uppercase tracking-wider font-semibold">Consult from</div>
                  <div className="text-xl font-extrabold text-navy-900 num">₹{l.consultation_fee}</div>
                </div>
                <Link to={`/lawyers/${l.id}`} className="btn-primary text-xs px-3 py-1.5" data-testid={`view-lawyer-${l.id}`}>View profile</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
