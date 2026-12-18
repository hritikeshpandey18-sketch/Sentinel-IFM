import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { useSEO } from "../hooks/useSEO";
import { Container, CtaBand, PageHeader } from "../components/kit";
import { Reveal } from "../components/fx";
import { HOME_FAQS } from "./Home";
import heroImg from "../../assets/images/compliance-hero.webp";

type QA = { q: string; a: string };

const GROUPS: { id: string; label: string; items: QA[] }[] = [
  { id: "company", label: "Company & rebrand", items: [
    { q: "Is Sentinel the same company as SNSS Global Services?", a: "Yes. Sentinel — Security & Integrated Facility Management Solution — is the new name and brand of SNSS Global Services Private Limited (CIN U74999MH2019PTC323363). The company, its registrations, management and on-site teams are the same." },
    { q: "Do existing SNSS contracts and invoices remain valid?", a: "Yes. The rebrand does not change your contract, SLA, billing entity or contacts. GST, PAN, PF and ESIC codes stay the same, so nothing needs to be re-registered on your side." },
    { q: "What does Spick-N-Span Services mean?", a: "Spick-N-Span Services is where the SNSS name came from — the housekeeping business the company started with in Mumbai in 1999." },
    ...HOME_FAQS.filter((f) => /long has|cities|ISO certified/.test(f.q)),
  ] },
  { id: "services", label: "Services & contracts", items: HOME_FAQS.filter((f) => /services does|multiple services|deploy staff|replacement|government|quote/.test(f.q)) },
  { id: "compliance", label: "Compliance & payroll", items: [
    ...HOME_FAQS.filter((f) => /PF and ESIC/.test(f.q)),
    { q: "Can you share compliance documents for an audit?", a: "Yes. Monthly PF and ESIC challans, wage registers, attendance and payslips are maintained for every deployed staff member and shared with your team on request — usually the same day." },
    { q: "Are your staff police verified?", a: "Yes. Every staff member is police verified before deployment and receives an appointment letter, photo ID card and uniform." },
    { q: "Who is liable for labour-law compliance — us or Sentinel?", a: "Sentinel is the employer of record for its deployed staff and handles PF, ESIC, Professional Tax and MLWF, so the client carries no compliance liability for that workforce." },
  ] },
  { id: "careers", label: "Jobs & staff", items: [
    { q: "How do I apply for a job with Sentinel?", a: "Apply on the Careers page or WhatsApp +91 98193 01704 with your name, city and the role you want. Openings include housekeeping, pantry, technicians, drivers, security and data entry." },
    { q: "When is salary paid?", a: "Salaries are credited to your bank account by the 7th of every month, with a payslip every month." },
    { q: "What benefits do Sentinel staff get?", a: "PF with EPFO, ESIC health insurance, an appointment letter, ID card, uniform, Form 16 and help with income-tax return filing." },
  ] },
];

export function Faq() {
  useSEO({
    title: "FAQ — Services, Compliance, Rebrand and Jobs | Sentinel IFM",
    description: "Answers to common questions about Sentinel IFM (formerly SNSS Global Services): services, contracts, PF and ESIC compliance, government work, the rebrand, and jobs.",
    path: "/faq",
  });
  const [q, setQ] = useState("");
  const [tab, setTab] = useState("all");

  const all = GROUPS.flatMap((g) => g.items);
  useEffect(() => {
    const id = "faq-schema";
    document.getElementById(id)?.remove();
    const el = document.createElement("script");
    el.id = id; el.type = "application/ld+json";
    el.text = JSON.stringify({ "@context": "https://schema.org", "@type": "FAQPage", mainEntity: all.map(({ q, a }) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })) });
    document.head.appendChild(el);
    return () => el.remove();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const groups = useMemo(() => {
    const needle = q.trim().toLowerCase();
    return GROUPS
      .filter((g) => tab === "all" || g.id === tab)
      .map((g) => ({ ...g, items: g.items.filter((it) => !needle || (it.q + it.a).toLowerCase().includes(needle)) }))
      .filter((g) => g.items.length);
  }, [q, tab]);

  return (
    <>
      <PageHeader
        path={[{ label: "Home", to: "/" }, { label: "FAQ" }]}
        title={<>Questions, answered.</>}
        lede="For clients, procurement teams and job seekers. Can't find yours? We reply within 4 business hours."
        image={heroImg}
        imageAlt=""
        imageRatio={16 / 9}
      >
        <div className="mt-8 max-w-[560px]">
          <label htmlFor="faq-search" className="sr-only">Search questions</label>
          <div className="glass flex items-center gap-3 rounded-xl px-4">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-5 w-5 text-white/60"><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" strokeLinecap="round" /></svg>
            <input id="faq-search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search e.g. ESIC, replacement, salary" className="min-h-[54px] w-full bg-transparent text-[16px] text-white placeholder:text-white/45 focus:outline-none" />
          </div>
        </div>
      </PageHeader>

      <section className="bg-concrete py-14 lg:py-20">
        <Container className="max-w-[980px]">
          <div role="tablist" aria-label="Topics" className="flex flex-wrap gap-2">
            {[{ id: "all", label: "All topics" }, ...GROUPS].map((g) => (
              <button key={g.id} role="tab" aria-selected={tab === g.id} type="button" onClick={() => setTab(g.id)}
                className={`rounded-full px-4 py-2 text-[14px] font-semibold transition-all ${tab === g.id ? "bg-ink text-white shadow-[0_4px_0_#040A20]" : "bg-white text-ink ring-1 ring-ink/10 hover:-translate-y-0.5"}`}>
                {g.label}
              </button>
            ))}
          </div>

          {groups.length === 0 && <p className="mt-12 text-[16px] text-steel">No matches. <Link to="/contact" className="font-semibold text-brand underline">Ask us directly</Link>.</p>}

          {groups.map((g) => (
            <div key={g.id} className="mt-12">
              <h2 className="eyebrow">{g.label}</h2>
              <Reveal className="mt-5">
                <ul className="raised divide-y divide-ink/[0.07] overflow-hidden rounded-2xl bg-white ring-1 ring-ink/[0.06]">
                  {g.items.map((it) => (
                    <li key={it.q}>
                      <details className="group">
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-6 px-6 py-5 text-[16.5px] font-semibold text-ink transition-colors hover:bg-concrete [&::-webkit-details-marker]:hidden">
                          {it.q}
                          <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-mist text-ink transition-transform duration-300 group-open:rotate-45 group-open:bg-hivis">
                            <svg viewBox="0 0 12 12" className="h-3 w-3" stroke="currentColor" strokeWidth={2}><path d="M6 1v10M1 6h10" /></svg>
                          </span>
                        </summary>
                        <p className="page-in px-6 pb-6 text-[15.5px] leading-relaxed text-steel">{it.a}</p>
                      </details>
                    </li>
                  ))}
                </ul>
              </Reveal>
            </div>
          ))}
        </Container>
      </section>

      <CtaBand
        title="Still have a question?"
        text="Call, WhatsApp or write to us. A real person replies within 4 business hours."
        primary={{ label: "Contact us", to: "/contact" }}
        secondary={{ label: "WhatsApp us", href: "https://wa.me/919819301704" }}
      />
    </>
  );
}
