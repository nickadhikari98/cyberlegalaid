import React, { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { api } from "@/lib/api";
import { Star, MapPin, Briefcase, Certificate, GlobeHemisphereEast, ArrowLeft, Scales } from "@phosphor-icons/react";

export default function LawyerProfile() {
  const { id } = useParams();
  const [l, setL] = useState(null);
  useEffect(() => { api.get(`/lawyers/${id}`).then((r) => setL(r.data)); }, [id]);

  if (!l) return <div className="container-x section text-ash-500">Loading…</div>;

  return (
    <div data-testid="lawyer-profile-page" className="container-x section">
      <Link to="/lawyers" className="text-sm text-ash-700 hover:text-navy-900 inline-flex items-center gap-1"><ArrowLeft size={14} /> Back to directory</Link>

      <div className="mt-6 grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 card-clean p-6 sm:p-8">
          <div className="flex items-start gap-5">
            <img src={l.photo_url} alt={l.name} className="h-24 w-24 rounded-lg object-cover border border-border" />
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-navy-900">{l.name}</h1>
              <div className="text-sm text-ash-500 flex items-center gap-1 mt-2"><MapPin size={14} /> {l.city}, {l.state}</div>
              <div className="text-sm text-ash-500 flex items-center gap-1 mt-1"><Briefcase size={14} /> {l.experience_years} years experience</div>
              <div className="text-sm text-ash-500 flex items-center gap-1 mt-1"><Certificate size={14} /> Bar Council: <span className="font-mono">{l.bar_council_no}</span></div>
              <div className="text-sm text-navy-700 flex items-center gap-1 mt-1"><Star size={14} weight="fill" className="text-amber-500" /> {l.rating.toFixed(1)} · {l.review_count} reviews</div>
            </div>
          </div>

          <div className="mt-8">
            <div className="overline mb-2">About</div>
            <p className="text-sm leading-relaxed text-navy-900">{l.bio}</p>
          </div>

          <div className="mt-6">
            <div className="overline mb-2">Specialisations</div>
            <div className="flex flex-wrap gap-2">{l.specializations.map((s) => <span key={s} className="badge-navy">{s}</span>)}</div>
          </div>

          <div className="mt-6">
            <div className="overline mb-2">Languages</div>
            <div className="flex flex-wrap gap-2">{l.languages.map((s) => <span key={s} className="pill"><GlobeHemisphereEast size={12} /> {s}</span>)}</div>
          </div>
        </div>

        <aside className="card-clean p-6 sticky top-24 self-start">
          <div className="text-xs text-ash-500 uppercase tracking-wider font-semibold">Consultation fee</div>
          <div className="text-3xl font-extrabold num text-navy-900 mt-1">₹{l.consultation_fee}</div>
          <div className="text-xs text-ash-500 mt-1">for a 30-minute session</div>

          <Link data-testid="book-consultation-btn" to={`/consultation/${l.id}`} className="btn-primary w-full mt-6">
            <Scales size={16} weight="duotone" /> Book consultation
          </Link>

          <div className="text-[11px] text-ash-500 mt-4 leading-relaxed">
            Cyber Legal Aid is a technology platform. This advocate is independent and directly responsible for the legal advice provided.
          </div>
        </aside>
      </div>
    </div>
  );
}
