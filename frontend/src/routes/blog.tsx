import { createFileRoute, Link } from "@tanstack/react-router";
import { Navbar } from "@/components/marketing/Navbar";
import { Footer } from "@/components/marketing/Footer";
import { Section } from "@/components/marketing/Section";

export const Route = createFileRoute("/blog")({
  head: () => ({
    meta: [
      { title: "Blog — CALLISHA" },
      { name: "description", content: "Insights on AI voice automation, calling playbooks, and Indian SaaS." },
    ],
  }),
  component: BlogPage,
});

const POSTS = [
  { t: "How a Bengaluru clinic automated 90% of bookings", d: "A teardown of Smile Dental's AI calling setup.", tag: "Case study", time: "5 min read" },
  { t: "Hindi vs Hinglish: choosing the right voice", d: "How accent and language choice impact conversion.", tag: "Voice", time: "7 min read" },
  { t: "Outbound calling playbook for Indian SaaS", d: "Cadences, scripts and qualification frameworks.", tag: "Playbook", time: "9 min read" },
  { t: "Why latency matters more than accuracy", d: "What we learned shipping sub-300ms voice agents.", tag: "Engineering", time: "6 min read" },
  { t: "DPDP & call data: what to know", d: "How Callisha keeps customer calls compliant and safe.", tag: "Security", time: "4 min read" },
  { t: "From spreadsheet to AI agent in 10 minutes", d: "A getting-started guide for non-technical operators.", tag: "Guide", time: "5 min read" },
];

function BlogPage() {
  return (
    <div>
      <Navbar />
      <Section eyebrow="Blog" title="Ideas, playbooks & product notes" description="Writing from the Callisha team and customers.">
        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {POSTS.map((p) => (
            <Link key={p.t} to="/blog" className="group glass overflow-hidden rounded-2xl">
              <div className="h-36" style={{ background: "var(--gradient-brand)", opacity: .85 }} />
              <div className="p-5">
                <div className="flex items-center gap-2 text-xs">
                  <span className="rounded-full bg-secondary px-2 py-0.5 font-medium">{p.tag}</span>
                  <span className="text-muted-foreground">{p.time}</span>
                </div>
                <div className="mt-3 text-base font-semibold group-hover:underline">{p.t}</div>
                <p className="mt-1 text-sm text-muted-foreground">{p.d}</p>
              </div>
            </Link>
          ))}
        </div>
      </Section>
      <Footer />
    </div>
  );
}
