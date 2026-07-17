import React from "react";
import { Link } from "react-router-dom";
import { Buildings, Users, ShieldCheck, Handshake, ArrowRight } from "@phosphor-icons/react";

export default function About() {
  return (
    <div data-testid="about-page" className="container-tight section">
      <span className="overline">About us</span>
      <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-navy-900">
        We're a Legal Technology platform — not a law firm, not the Government.
      </h1>
      <p className="mt-5 text-ash-700 leading-relaxed">
        Cyber Legal Aid is operated by <strong className="text-navy-900">LexOrbit Technologies Private Limited</strong>, an independent Indian company founded to help victims of cyber crime navigate the complaint filing process with dignity, speed and clarity.
      </p>

      <div className="mt-12 grid md:grid-cols-2 gap-5">
        {[
          { Icon: Buildings, title: "Our mission", body: "Every Indian who is defrauded online deserves a professionally drafted complaint — regardless of their district, language or ability to pay a lawyer." },
          { Icon: Users, title: "Who we serve", body: "Individuals, small businesses and families of victims — including senior citizens, women in distress and first-time internet users." },
          { Icon: ShieldCheck, title: "What we don't do", body: "We do not register FIRs. We do not investigate. We do not represent anyone in court. Registration of FIR, investigation and legal action are solely at the discretion of the competent authorities." },
          { Icon: Handshake, title: "Advocate network", body: "Our directory features independent advocates verified by their Bar Council registration. They set their own fees and are directly responsible for the legal services they provide." },
        ].map((b) => (
          <div key={b.title} className="card-clean p-6">
            <b.Icon size={22} weight="duotone" className="text-navy-700" />
            <div className="mt-3 text-lg font-bold text-navy-900">{b.title}</div>
            <p className="mt-2 text-sm text-ash-700 leading-relaxed">{b.body}</p>
          </div>
        ))}
      </div>

      <div className="mt-12 rounded-lg bg-navy-900 text-white p-8 sm:p-10">
        <div className="overline text-white/70">Legal notice</div>
        <p className="mt-3 text-sm leading-relaxed text-white/85">
          Cyber Legal Aid is an independent Legal Technology Platform operated by LexOrbit Technologies. We are not affiliated with the Government of India, cybercrime.gov.in, any police department, or any government authority. We provide technology-enabled complaint preparation and filing assistance. Registration of FIR, investigation and legal action are solely at the discretion of the competent authorities.
        </p>
      </div>

      <div className="mt-10 text-center">
        <Link to="/report" className="btn-primary">Start a complaint <ArrowRight size={14} /></Link>
      </div>
    </div>
  );
}
