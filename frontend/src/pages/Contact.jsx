import React, { useState } from "react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { trackEvent } from "@/lib/analytics";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PhoneCall, WhatsappLogo, EnvelopeSimple, MapPin, Clock } from "@phosphor-icons/react";

export default function Contact() {
  const [form, setForm] = useState({ full_name: "", phone: "", email: "", message: "" });
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.phone) { toast.error("Name and phone are required"); return; }
    setLoading(true);
    try {
      await api.post("/leads", { ...form, source: "contact_page" });
      trackEvent("lead_submitted", { source: "contact_page" });
      toast.success("Thank you. Our team will reach out shortly.");
      setForm({ full_name: "", phone: "", email: "", message: "" });
    } catch { toast.error("Could not submit"); }
    finally { setLoading(false); }
  };

  return (
    <div data-testid="contact-page" className="container-x section">
      <div className="max-w-3xl">
        <span className="overline">Get in touch</span>
        <h1 className="mt-2 text-4xl sm:text-5xl font-extrabold tracking-tight text-navy-900">We're here to help</h1>
        <p className="mt-3 text-ash-700">Our team responds within 30 minutes on WhatsApp during operating hours.</p>
      </div>

      <div className="mt-12 grid lg:grid-cols-5 gap-8">
        <div className="lg:col-span-2 space-y-4">
          {[
            { Icon: PhoneCall, label: "Phone", value: "+91-98XXX-XXXXX", href: "tel:+919812345678" },
            { Icon: WhatsappLogo, label: "WhatsApp", value: "Chat with us", href: "https://wa.me/919812345678", ext: true },
            { Icon: EnvelopeSimple, label: "Email", value: "support@cyberlegalaid.in", href: "mailto:support@cyberlegalaid.in" },
            { Icon: MapPin, label: "Address", value: "LexOrbit Technologies Pvt. Ltd., Delhi, India" },
            { Icon: Clock, label: "Hours", value: "Mon – Sat · 9 AM to 9 PM IST" },
          ].map(({ Icon, label, value, href, ext }) => (
            <div key={label} className="card-clean p-5 flex items-start gap-4">
              <div className="grid h-11 w-11 place-items-center rounded-md bg-navy-50 text-navy-800"><Icon size={20} weight="duotone" /></div>
              <div>
                <div className="text-xs text-ash-500 font-semibold uppercase tracking-wider">{label}</div>
                {href ? (
                  <a data-testid={`contact-${label.toLowerCase()}`} href={href} target={ext ? "_blank" : undefined} rel={ext ? "noopener noreferrer" : undefined} className="text-navy-900 font-medium hover:text-navy-700">{value}</a>
                ) : <div className="text-navy-900 font-medium">{value}</div>}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-3">
          <form onSubmit={submit} className="card-clean p-6 sm:p-8 space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">Full Name *</label>
                <Input data-testid="contact-name" value={form.full_name} onChange={(e) => setForm({ ...form, full_name: e.target.value })} />
              </div>
              <div>
                <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">Phone *</label>
                <Input data-testid="contact-phone-input" value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} inputMode="numeric" />
              </div>
            </div>
            <div>
              <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">Email</label>
              <Input data-testid="contact-email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} type="email" />
            </div>
            <div>
              <label className="text-xs font-semibold text-ash-700 uppercase tracking-wider">Message</label>
              <Textarea data-testid="contact-message" rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} placeholder="How can we help?" />
            </div>
            <button data-testid="contact-submit" disabled={loading} className="btn-primary w-full">
              {loading ? "Sending…" : "Send message"}
            </button>
            <p className="text-[11px] text-ash-500">By submitting you agree to be contacted about your query.</p>
          </form>
        </div>
      </div>

      <div className="mt-12 rounded-lg overflow-hidden border border-border">
        <iframe
          data-testid="contact-map"
          title="Office location"
          src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3502.089055086497!2d77.216721!3d28.6139391!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x390cfd5b347eb62d%3A0x37205b715389640!2sIndia%20Gate!5e0!3m2!1sen!2sin!4v1706966600000!5m2!1sen!2sin"
          width="100%" height="360" style={{ border: 0 }} loading="lazy" referrerPolicy="no-referrer-when-downgrade"
        />
      </div>
    </div>
  );
}
