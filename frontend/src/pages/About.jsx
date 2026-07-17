import React from "react";
import { Link } from "react-router-dom";
import { Buildings, Users, ShieldCheck, Handshake, ArrowRight } from "@phosphor-icons/react";

export default function About() {
  return (
    <div data-testid="about-page" className="mx-auto max-w-5xl px-6 py-10">
      <span className="overline text-forest-700">About us</span>
      <h1 className="font-serif text-4xl md:text-6xl mt-2 leading-tight">
        We are a <em className="text-amber">legal technology</em> platform. Not a law firm. Not the Government.
      </h1>
      <p className="mt-6 max-w-3xl text-lg leading-relaxed text-muted-foreground">
        Cyber Legal Aid is operated by <strong className="text-forest-900">LexOrbit Technologies Private Limited</strong>, an independent Indian company founded to help victims of cyber crime navigate the complaint filing process with dignity, speed and clarity.
      </p>

      <div className="mt-12 grid md:grid-cols-2 gap-6">
        <div className="card-flat p-6">
          <Buildings size={22} weight="duotone" className="text-forest-700" />
          <h2 className="font-serif text-2xl mt-3">Our mission</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">Every Indian who is defrauded online deserves a professionally drafted complaint — regardless of their district, language or ability to pay a lawyer.</p>
        </div>
        <div className="card-flat p-6">
          <Users size={22} weight="duotone" className="text-forest-700" />
          <h2 className="font-serif text-2xl mt-3">Who we serve</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">Individuals, small businesses and family members of victims — including senior citizens, women in distress and first-time internet users.</p>
        </div>
        <div className="card-flat p-6">
          <ShieldCheck size={22} weight="duotone" className="text-forest-700" />
          <h2 className="font-serif text-2xl mt-3">What we don't do</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            We do not register FIRs. We do not investigate. We do not represent anyone in court. We do not accept commissions from advocates.
            Registration of FIR, investigation and legal action are solely at the discretion of the competent authorities.
          </p>
        </div>
        <div className="card-flat p-6">
          <Handshake size={22} weight="duotone" className="text-forest-700" />
          <h2 className="font-serif text-2xl mt-3">Advocate network</h2>
          <p className="mt-2 text-sm text-muted-foreground leading-relaxed">
            Our directory features independent advocates verified by their Bar Council registration. They set their own consultation fees and are directly responsible for the legal services they provide.
          </p>
        </div>
      </div>

      <div className="mt-12 card-flat p-8 bg-forest-900 text-cream">
        <div className="overline text-amber">Legal notice</div>
        <p className="mt-3 text-sm leading-relaxed text-cream/85">
          Cyber Legal Aid is an independent Legal Technology Platform operated by LexOrbit Technologies. We are not affiliated with the Government of India, cybercrime.gov.in, any police department, or any government authority. We provide technology-enabled complaint preparation and filing assistance. Registration of FIR, investigation and legal action are solely at the discretion of the competent authorities.
        </p>
      </div>

      <div className="mt-10 text-center">
        <Link to="/report" className="btn-accent">Start a complaint <ArrowRight size={16} weight="bold" /></Link>
      </div>
    </div>
  );
}
