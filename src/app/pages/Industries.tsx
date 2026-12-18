import { Link } from "react-router";
import type { ReactNode } from "react";
import { SERVICES } from "../constants";
import { useSEO } from "../hooks/useSEO";
import { Arrow, Container, CtaBand, PageHeader, SectionTitle } from "../components/kit";
import { Reveal, Tilt } from "../components/fx";
import heroImg from "../../assets/images/service-staffing.webp";

const I = ({ d }: { d: string }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round"><path d={d} /></svg>
);

type Industry = { name: string; icon: ReactNode; need: string; services: string[] };

const INDUSTRIES: Industry[] = [
  { name: "Corporate Offices", icon: <I d="M3 21h18M5 21V5l7-2 7 2v16M9 9h1M9 13h1M9 17h1M14 9h1M14 13h1M14 17h1" />, need: "Clean, stocked and working floors before the first employee badges in — with one invoice for all of it.", services: ["housekeeping", "pantry", "technical", "data-entry"] },
  { name: "Government Bodies", icon: <I d="M3 21h18M4 10h16M12 3l9 5H3l9-5zM6 10v8M10 10v8M14 10v8M18 10v8" />, need: "GeM-procured manpower with audit-ready PF, ESIC and attendance records every month.", services: ["housekeeping", "data-entry", "staffing", "payroll"] },
  { name: "Central Autonomous Bodies", icon: <I d="M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z" />, need: "Disciplined, verified staff and documentation that clears internal and CAG audits.", services: ["staffing", "data-entry", "housekeeping"] },
  { name: "Hospitals & Clinics", icon: <I d="M4 21V7h16v14M9 21v-5h6v5M12 9v5M9.5 11.5h5" />, need: "Infection-aware cleaning cycles, round-the-clock shifts and instant replacement for absentees.", services: ["housekeeping", "technical", "staffing"] },
  { name: "Schools & Colleges", icon: <I d="M2 9l10-5 10 5-10 5L2 9zM6 11v5c0 1.5 3 3 6 3s6-1.5 6-3v-5" />, need: "Safe campuses, ISO 21001-aligned service delivery and staff vetted for working around students.", services: ["housekeeping", "pantry", "staffing"] },
  { name: "Shopping Malls", icon: <I d="M5 8h14l-1 13H6L5 8zM9 8V6a3 3 0 016 0v2" />, need: "High-footfall cleaning, washroom upkeep and technical crews across long trading hours.", services: ["housekeeping", "technical", "staffing"] },
  { name: "Cinemas & Multiplexes", icon: <I d="M3 6h18v12H3zM7 6v12M17 6v12M3 10h4M3 14h4M17 10h4M17 14h4" />, need: "Fast turnaround cleaning between shows and dependable night crews.", services: ["housekeeping", "staffing"] },
  { name: "Warehouses", icon: <I d="M3 21V9l9-5 9 5v12M7 21v-8h10v8M7 17h10" />, need: "Loaders, housekeeping and data entry that scale with peak season without penalties.", services: ["staffing", "data-entry", "housekeeping"] },
  { name: "Factories & Plants", icon: <I d="M3 21V11l5 3V11l5 3V7l8 4v10H3zM7 17h2M12 17h2M17 17h2" />, need: "Contract labour with complete statutory compliance — so the principal employer carries zero liability.", services: ["staffing", "payroll", "technical"] },
  { name: "Call Centres", icon: <I d="M4 14v-2a8 8 0 0116 0v2M4 14h3v5H5a1 1 0 01-1-1v-4zM20 14h-3v5h2a1 1 0 001-1v-4z" />, need: "24×7 pantry, housekeeping and transport drivers that follow shift rosters to the minute.", services: ["pantry", "housekeeping", "staffing"] },
  { name: "Residential Complexes", icon: <I d="M3 21V10l9-6 9 6v11M9 21v-6h6v6" />, need: "Common-area cleaning, plumbing and electrical upkeep, and reliable security staff.", services: ["housekeeping", "technical", "staffing"] },
  { name: "Trusts & NGOs", icon: <I d="M12 21s-7-4.5-7-10a4 4 0 017-2.6A4 4 0 0119 11c0 5.5-7 10-7 10z" />, need: "Lean budgets, transparent billing and payroll that donors and auditors can trust.", services: ["payroll", "data-entry", "housekeeping"] },
];

const bySlug = Object.fromEntries(SERVICES.map((s) => [s.slug, s]));

export function Industries() {
  useSEO({
    title: "Industries We Serve — Corporate, Government, Healthcare, Education & More | Sentinel IFM",
    description: "Sentinel IFM delivers housekeeping, pantry, technical, payroll and staffing services to corporate offices, government bodies, hospitals, schools, malls, factories, warehouses and more across India.",
    path: "/industries",
  });

  return (
    <>
      <PageHeader
        path={[{ label: "Home", to: "/" }, { label: "Industries" }]}
        title={<>Twelve industries.<br />One standard of service.</>}
        lede="Hospitals, government offices and 24×7 call centres need different things. Here's how we shape six services around each."
        image={heroImg}
        imageAlt="Sentinel drivers and uniformed security staff"
        imageRatio={1.5}
      />

      <section className="bg-concrete py-16 lg:py-24">
        <Container>
          <SectionTitle eyebrow="Sectors" title="Where Sentinel teams work every day." intro="Pick your sector to see the service mix our clients there typically run with us." />
          <ul className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {INDUSTRIES.map((ind, i) => (
              <li key={ind.name}>
                <Reveal delay={(i % 3) * 90} className="h-full">
                  <Tilt max={6} className="h-full rounded-2xl">
                    <article className="raised flex h-full flex-col rounded-2xl bg-white p-7 ring-1 ring-ink/[0.06]">
                      <div className="flex items-center justify-between">
                        <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-navy-800 to-ink text-hivis shadow-[0_8px_20px_-8px_rgba(12,26,61,0.6)] [&_svg]:h-6 [&_svg]:w-6">{ind.icon}</span>
                        <span className="font-mono text-[12px] text-steel/70">{String(i + 1).padStart(2, "0")}</span>
                      </div>
                      <h2 className="display mt-6 text-[1.35rem] text-ink">{ind.name}</h2>
                      <p className="mt-3 flex-1 text-[15px] leading-relaxed text-steel">{ind.need}</p>
                      <ul className="mt-6 flex flex-wrap gap-2 border-t border-ink/[0.07] pt-5">
                        {ind.services.map((slug) => bySlug[slug] && (
                          <li key={slug}>
                            <Link to={`/services/${slug}`} className="inline-flex min-h-[36px] items-center rounded-full bg-concrete px-3.5 py-1 text-[13px] font-medium text-ink ring-1 ring-ink/[0.07] transition-colors hover:bg-hivis/30">
                              {bySlug[slug].shortTitle}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </article>
                  </Tilt>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-ink to-navy-800 py-16 text-white lg:py-24">
        <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-60" />
        <Container className="relative grid gap-12 lg:grid-cols-2 lg:items-center">
          <SectionTitle light eyebrow="Same playbook" title="What stays the same in every sector." />
          <Reveal>
            <ul className="stagger grid gap-4">
              {[
                "Police-verified staff with appointment letters, ID cards and uniforms",
                "PF, ESIC, PT and MLWF fully handled — zero liability to you",
                "Same-day replacement from bench strength",
                "Salaries credited by the 7th of every month",
                "One account manager, one SLA, one invoice",
              ].map((t) => (
                <li key={t} className="glass flex items-center gap-4 rounded-xl px-5 py-4 text-[16px]">
                  <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full bg-hivis shadow-[0_0_12px_#F2B636]" />{t}
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <Container>
          <Reveal className="flex flex-col items-start justify-between gap-6 rounded-2xl bg-concrete p-8 ring-1 ring-ink/[0.06] md:flex-row md:items-center">
            <p className="display max-w-[40ch] text-[1.5rem] text-ink">Don&apos;t see your sector? We probably already work with someone like you.</p>
            <Link to="/contact" className="group inline-flex items-center gap-2 text-[16px] font-semibold text-brand">Tell us about your site <Arrow /></Link>
          </Reveal>
        </Container>
      </section>

      <CtaBand
        title="Get a sector-specific proposal."
        text="Share your site type, headcount and shifts. We'll reply with a staffing plan and transparent pricing within 4 business hours."
        primary={{ label: "Request a proposal", to: "/contact" }}
        secondary={{ label: "WhatsApp us", href: "https://wa.me/919819301704" }}
      />
    </>
  );
}
