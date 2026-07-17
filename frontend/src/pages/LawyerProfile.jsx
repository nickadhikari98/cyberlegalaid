import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Star, MapPin, Briefcase, Certificate, GlobeHemisphereEast, ArrowLeft, Scales } from "@phosphor-icons/react";

export default function LawyerProfile() {
  const { id } = useParams();
  const [l, setL] = useState(null);
  useEffect(() => { api.get(`/lawyers/${id}`).then((r) => setL(r.data)); }, [id]);

  if (!l) return <div className="mx-auto max-w-4xl p-10 text-muted-foreground">Loading…</div>;

  return (
    <div data-testid="lawyer-profile-page" className="mx-auto max-w-5xl px-6 py-10">
      <Link to="/lawyers" className="text-sm text-muted-foreground hover:text-forest-900 inline-flex items-center gap-1"><ArrowLeft size={14} /> Back to directory</Link>

      <div className="mt-6 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-flat p-6 md:p-8">
          <div className="flex items-start gap-5">
            <img src={l.photo_url} alt={l.name} className="h-28 w-28 rounded-sm object-cover border border-border" />
            <div>
              <h1 className="font-serif text-3xl md:text-4xl text-forest-900">{l.name}</h1>
              <div className="text-sm text-muted-foreground flex items-center gap-1 mt-2"><MapPin size={14} /> {l.city}, {l.state}</div>
              <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1"><Briefcase size={14} /> {l.experience_years} years experience</div>
              <div className="text-sm text-muted-foreground flex items-center gap-1 mt-1"><Certificate size={14} /> Bar Council: <span className="font-mono">{l.bar_council_no}</span></div>
              <div className="text-sm text-forest-700 flex items-center gap-1 mt-1"><Star size={14} weight="fill" className="text-amber" /> {l.rating.toFixed(1)} · {l.review_count} reviews</div>
            </div>
          </div>

          <div className="mt-8">
            <div className="overline text-forest-700 mb-2">About</div>
            <p className="text-sm leading-relaxed text-forest-900">{l.bio}</p>
          </div>

          <div className="mt-8">
            <div className="overline text-forest-700 mb-2">Specialisations</div>
            <div className="flex flex-wrap gap-2">
              {l.specializations.map((s) => <span key={s} className="pill">{s}</span>)}
            </div>
          </div>

          <div className="mt-6">
            <div className="overline text-forest-700 mb-2">Languages</div>
            <div className="flex flex-wrap gap-2">
              {l.languages.map((s) => <span key={s} className="pill"><GlobeHemisphereEast size={12} /> {s}</span>)}
            </div>
          </div>
        </div>

        <aside className="card-flat p-6 sticky top-24 self-start">
          <div className="overline text-muted-foreground">Consultation fee</div>
          <div className="font-serif text-4xl num text-forest-900 mt-1">₹{l.consultation_fee}</div>
          <div className="text-xs text-muted-foreground mt-1">for a 30-minute session</div>

          <Link data-testid="book-consultation-btn" to={`/consultation/${l.id}`} className="btn-accent w-full mt-6">
            <Scales size={16} weight="duotone" /> Book consultation
          </Link>

          <div className="text-[11px] text-muted-foreground mt-4 leading-relaxed">
            Cyber Legal Aid is a technology platform. This advocate is independent and directly responsible for the legal advice provided.
          </div>
        </aside>
      </div>
    </div>
  );
}
