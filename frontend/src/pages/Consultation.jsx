import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { CalendarCheck, PhoneCall, VideoCamera, Buildings } from "@phosphor-icons/react";

export default function Consultation() {
  const { lawyerId } = useParams();
  const nav = useNavigate();
  const [lawyer, setLawyer] = useState(null);
  const [form, setForm] = useState({
    full_name: "", phone: "", email: "",
    preferred_date: "", preferred_time: "", mode: "phone", notes: "",
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => { api.get(`/lawyers/${lawyerId}`).then((r) => setLawyer(r.data)); }, [lawyerId]);

  const submit = async (e) => {
    e.preventDefault();
    if (!form.full_name || !form.phone || !form.preferred_date || !form.preferred_time) {
      toast.error("Please fill all required fields");
      return;
    }
    setLoading(true);
    try {
      await api.post("/consultations", { lawyer_id: lawyerId, ...form });
      toast.success("Consultation request sent");
      nav("/dashboard");
    } catch (e) {
      toast.error(e?.response?.data?.detail || "Could not book");
    } finally { setLoading(false); }
  };

  const upd = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  return (
    <div data-testid="consultation-page" className="mx-auto max-w-3xl px-6 py-10">
      <span className="overline text-forest-700">Book consultation</span>
      <h1 className="font-serif text-4xl md:text-5xl mt-2">
        {lawyer ? `with ${lawyer.name}` : "Book a consultation"}
      </h1>
      {lawyer && <p className="mt-2 text-sm text-muted-foreground">₹{lawyer.consultation_fee} for a 30-minute session · {lawyer.city}, {lawyer.state}</p>}

      <form onSubmit={submit} className="card-flat p-6 md:p-8 mt-8 space-y-5">
        <div className="grid md:grid-cols-2 gap-4">
          <div>
            <label className="overline text-muted-foreground">Full Name *</label>
            <Input data-testid="consult-name" value={form.full_name} onChange={upd("full_name")} />
          </div>
          <div>
            <label className="overline text-muted-foreground">Phone *</label>
            <Input data-testid="consult-phone" value={form.phone} onChange={upd("phone")} inputMode="numeric" />
          </div>
          <div className="md:col-span-2">
            <label className="overline text-muted-foreground">Email</label>
            <Input data-testid="consult-email" value={form.email} onChange={upd("email")} type="email" />
          </div>
          <div>
            <label className="overline text-muted-foreground">Preferred Date *</label>
            <Input data-testid="consult-date" type="date" value={form.preferred_date} onChange={upd("preferred_date")} min={new Date().toISOString().slice(0, 10)} />
          </div>
          <div>
            <label className="overline text-muted-foreground">Preferred Time *</label>
            <Input data-testid="consult-time" type="time" value={form.preferred_time} onChange={upd("preferred_time")} />
          </div>
        </div>

        <div>
          <label className="overline text-muted-foreground mb-2 block">Mode of consultation</label>
          <RadioGroup value={form.mode} onValueChange={(v) => setForm({ ...form, mode: v })} className="grid grid-cols-3 gap-3">
            {[
              { v: "phone", label: "Phone", Icon: PhoneCall },
              { v: "video", label: "Video", Icon: VideoCamera },
              { v: "in_person", label: "In-person", Icon: Buildings },
            ].map(({ v, label, Icon }) => (
              <label key={v} data-testid={`consult-mode-${v}`}
                className={`cursor-pointer flex flex-col items-center gap-2 p-4 rounded-md border ${form.mode === v ? "border-forest-700 bg-forest-50" : "border-border bg-white"}`}>
                <RadioGroupItem value={v} className="sr-only" />
                <Icon size={22} weight="duotone" className={form.mode === v ? "text-amber" : "text-forest-700"} />
                <span className="text-sm">{label}</span>
              </label>
            ))}
          </RadioGroup>
        </div>

        <div>
          <label className="overline text-muted-foreground">Anything the advocate should know?</label>
          <Textarea data-testid="consult-notes" rows={4} value={form.notes} onChange={upd("notes")} placeholder="Brief summary of your case" />
        </div>

        <button data-testid="consult-submit" disabled={loading} className="btn-accent w-full">
          <CalendarCheck size={18} weight="bold" /> {loading ? "Booking…" : "Request consultation"}
        </button>
        <p className="text-[11px] text-muted-foreground text-center">Payment will be requested only after the advocate confirms availability.</p>
      </form>
    </div>
  );
}
