import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { api } from "@/lib/api";
import { INDIAN_STATES, LANGUAGES } from "@/lib/constants";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Star, MapPin, Briefcase, ChatCenteredDots, Certificate } from "@phosphor-icons/react";
import { motion } from "framer-motion";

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
    <div data-testid="lawyers-page" className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8">
        <span className="overline text-forest-700">Independent advocates</span>
        <h1 className="font-serif text-4xl md:text-5xl mt-2 max-w-3xl leading-tight">
          Verified advocates who <em className="text-amber">actually</em> understand cyber cases.
        </h1>
        <p className="mt-3 text-muted-foreground max-w-2xl">Every advocate on the panel is independently verified by their Bar Council number. Cyber Legal Aid is not a law firm and does not receive commissions.</p>
      </div>

      <div className="card-flat p-4 mb-6 grid md:grid-cols-4 gap-3 items-end">
        <div>
          <label className="overline text-muted-foreground">State</label>
          <Select value={state} onValueChange={setState}>
            <SelectTrigger data-testid="filter-state"><SelectValue placeholder="All states" /></SelectTrigger>
            <SelectContent className="max-h-64">
              {INDIAN_STATES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="overline text-muted-foreground">Specialization</label>
          <Select value={spec} onValueChange={setSpec}>
            <SelectTrigger data-testid="filter-spec"><SelectValue placeholder="All specialisations" /></SelectTrigger>
            <SelectContent className="max-h-64">
              {SPECIALIZATIONS.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <div>
          <label className="overline text-muted-foreground">Language</label>
          <Select value={lang} onValueChange={setLang}>
            <SelectTrigger data-testid="filter-lang"><SelectValue placeholder="All languages" /></SelectTrigger>
            <SelectContent>
              {LANGUAGES.map((s) => <SelectItem key={s} value={s}>{s}</SelectItem>)}
            </SelectContent>
          </Select>
        </div>
        <button data-testid="clear-filters" onClick={clear} className="btn-ghost text-sm py-2 px-4">Clear filters</button>
      </div>

      {loading ? (
        <div className="text-muted-foreground text-sm">Loading advocates…</div>
      ) : items.length === 0 ? (
        <div className="card-flat p-10 text-center text-muted-foreground">No advocates matched your filters.</div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((l, i) => (
            <motion.div key={l.id} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}
              className="card-flat overflow-hidden group hover:border-forest-700" data-testid={`lawyer-card-${l.id}`}>
              <div className="p-5 flex gap-4">
                <img src={l.photo_url} alt={l.name} className="h-20 w-20 rounded-sm object-cover border border-border" />
                <div className="min-w-0 flex-1">
                  <div className="font-serif text-xl leading-tight text-forest-900">{l.name}</div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <MapPin size={12} /> {l.city}, {l.state}
                  </div>
                  <div className="text-xs text-muted-foreground flex items-center gap-1 mt-1">
                    <Briefcase size={12} /> {l.experience_years} yrs experience
                  </div>
                  <div className="text-xs text-forest-700 flex items-center gap-1 mt-1">
                    <Star size={12} weight="fill" className="text-amber" /> {l.rating.toFixed(1)} ({l.review_count} reviews)
                  </div>
                </div>
              </div>
              <div className="px-5 pb-4 flex flex-wrap gap-1.5">
                {l.specializations.slice(0, 3).map((s) => (
                  <span key={s} className="pill text-[10px]">{s}</span>
                ))}
              </div>
              <div className="px-5 pb-5 flex items-center justify-between border-t border-border pt-4">
                <div>
                  <div className="overline text-muted-foreground">Consult from</div>
                  <div className="font-serif text-xl text-forest-900 num">₹{l.consultation_fee}</div>
                </div>
                <Link to={`/lawyers/${l.id}`} className="btn-primary text-sm py-2 px-4" data-testid={`view-lawyer-${l.id}`}>View profile</Link>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
