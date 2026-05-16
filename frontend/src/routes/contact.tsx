import { createFileRoute } from "@tanstack/react-router";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { Section } from "@/components/marketing/Section";
import { Mail, Phone, Calendar, MapPin } from "lucide-react";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — CALLISHA" },
      { name: "description", content: "Talk to our team, book a demo or get product support." },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <div>
      <Navbar />
      <Section eyebrow="Contact" title="Let's talk" description="Book a demo, ask a question or partner with us.">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="glass rounded-2xl p-6">
            <div className="text-base font-semibold">Send us a message</div>
            <form className="mt-5 space-y-4" onSubmit={(e) => e.preventDefault()}>
              <Field label="Full name" placeholder="Riya Mehta" />
              <Field label="Work email" type="email" placeholder="riya@company.in" />
              <Field label="Company" placeholder="Smile Dental" />
              <div>
                <label className="text-xs font-medium text-muted-foreground">How can we help?</label>
                <textarea rows={4} className="mt-1 w-full rounded-xl border border-input bg-white/70 px-3.5 py-2.5 text-sm outline-none focus:border-[color:var(--brand)] focus:ring-4 focus:ring-[color:color-mix(in_oklab,var(--brand)_15%,transparent)]" placeholder="Tell us about your use case..." />
              </div>
              <button className="btn-brand inline-flex w-full items-center justify-center rounded-xl px-4 py-2.5 text-sm font-medium">Send message</button>
            </form>
          </div>
          <div className="space-y-3">
            {[
              { icon: Calendar, t: "Book a demo", d: "30-min walkthrough with a product expert.", v: "calendly.com/callisha" },
              { icon: Mail, t: "Email", d: "We respond within 4 hours on business days.", v: "hello@callisha.ai" },
              { icon: Phone, t: "Sales", d: "Mon–Sat, 10am–7pm IST", v: "+91 80-4555-1212" },
              { icon: MapPin, t: "Office", d: "HSR Layout, Bengaluru, India", v: "560102" },
            ].map((c) => (
              <div key={c.t} className="glass flex items-start gap-4 rounded-2xl p-5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-white" style={{ background: "var(--gradient-brand)" }}>
                  <c.icon className="h-5 w-5" />
                </div>
                <div>
                  <div className="text-sm font-semibold">{c.t}</div>
                  <div className="text-xs text-muted-foreground">{c.d}</div>
                  <div className="mt-1 text-sm">{c.v}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </Section>
      <Footer />
    </div>
  );
}

function Field({ label, ...props }: { label: string } & React.InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div>
      <label className="text-xs font-medium text-muted-foreground">{label}</label>
      <input {...props} className="mt-1 w-full rounded-xl border border-input bg-white/70 px-3.5 py-2.5 text-sm outline-none focus:border-[color:var(--brand)] focus:ring-4 focus:ring-[color:color-mix(in_oklab,var(--brand)_15%,transparent)]" />
    </div>
  );
}
