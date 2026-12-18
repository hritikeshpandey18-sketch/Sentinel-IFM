import { useEffect, useRef } from "react";
import { REGISTRATIONS, TIMELINE } from "../constants";
import { useSEO } from "../hooks/useSEO";
import { Container, CtaBand, PageHeader, SectionTitle } from "../components/kit";
import { Reveal, Tilt } from "../components/fx";
import { FitLogo } from "../components/Logo";
import snssLogo from "../../assets/snss-logo.webp";
import teamImg from "../../assets/images/about-hero.webp";
import { SocialCards } from "../components/Social";

// Public record (Ministry of Corporate Affairs company master data).
const CORPORATE = [
  { k: "Registered name", v: "SNSS Global Services Private Limited" },
  { k: "Brand", v: "Sentinel — Security & Integrated Facility Management Solution" },
  { k: "CIN", v: "U74999MH2019PTC323363" },
  { k: "Incorporated", v: "29 March 2019" },
  { k: "Registrar", v: "RoC Mumbai, Maharashtra" },
  { k: "Company type", v: "Private limited, company limited by shares" },
  { k: "Registered office", v: "409, Sej Plaza, Marve Road, Malad (W), Mumbai 400064" },
  { k: "Status", v: "Active" },
];

const DIRECTORS = [
  { name: "Rajendra Manilal Thakkar", role: "CEO & Director" },
  { name: "Sameer Mahendra Panchmiya", role: "Director" },
  { name: "Bhushan Ramesh Koli", role: "Director" },
];

const SAME = ["Same company and CIN", "Same GST, PAN and PF/ESIC codes", "Same management and on-site teams", "Same contracts and SLAs", "Same phone, email and office"];

function Timeline() {
  const ref = useRef<HTMLOListElement>(null);
  const fill = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const onScroll = () => {
      const el = ref.current, f = fill.current; if (!el || !f) return;
      const r = el.getBoundingClientRect();
      const p = (window.innerHeight * 0.6 - r.top) / r.height;
      f.style.setProperty("--fill", String(Math.max(0, Math.min(1, p))));
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <ol ref={ref} className="relative mt-14 space-y-10 pl-10 sm:pl-0">
      <span aria-hidden="true" className="absolute bottom-0 left-[11px] top-0 w-[3px] rounded bg-mist sm:left-1/2 sm:-ml-[1.5px]" />
      <span ref={fill} aria-hidden="true" className="timeline-fill absolute bottom-0 left-[11px] top-0 w-[3px] rounded bg-gradient-to-b from-hivis to-brand sm:left-1/2 sm:-ml-[1.5px]" />
      {TIMELINE.map((t, i) => (
        <li key={t.year} className={`relative sm:grid sm:grid-cols-2 sm:gap-16 ${i % 2 ? "" : ""}`}>
          <span aria-hidden="true" className="absolute -left-10 top-6 flex h-[25px] w-[25px] items-center justify-center rounded-full bg-white ring-4 ring-hivis sm:left-1/2 sm:-ml-[12.5px]">
            <span className="h-2 w-2 rounded-full bg-ink" />
          </span>
          <Reveal className={i % 2 ? "sm:col-start-2" : "sm:text-right"}>
            <Tilt max={5} className="rounded-2xl">
              <div className={`raised rounded-2xl p-6 ring-1 ring-ink/[0.06] ${i === TIMELINE.length - 1 ? "bg-gradient-to-br from-ink to-navy-800 text-white" : "bg-white"}`}>
                <p className={`display text-[2rem] ${i === TIMELINE.length - 1 ? "text-hivis" : "text-brand"}`}>{t.year}</p>
                <p className={`mt-2 text-[15.5px] leading-relaxed ${i === TIMELINE.length - 1 ? "text-white/80" : "text-steel"}`}>{t.event}</p>
              </div>
            </Tilt>
          </Reveal>
        </li>
      ))}
    </ol>
  );
}

export function OurStory() {
  useSEO({
    title: "Our Story — From SNSS Global Services to Sentinel | Sentinel IFM",
    description: "Sentinel Security & Integrated Facility Management Solution, formerly known as SNSS Global Services Private Limited (CIN U74999MH2019PTC323363). 25+ years of facility services from Mumbai — same company, bigger vision.",
    path: "/our-story",
  });

  return (
    <>
      <PageHeader
        path={[{ label: "Home", to: "/" }, { label: "Our story" }]}
        title={<>Formerly SNSS.<br />Now Sentinel.</>}
        lede="Started in Mumbai in 1999 as Spick-N-Span Services. Grew into SNSS Global Services. Now Sentinel — a name that matches what we do."
        image={teamImg}
        imageAlt="CEO Rajendra Manilal Thakkar with the Sentinel team"
        imageRatio={1600 / 514}
        cropTop={0.2}
      />

      {/* Rebrand: old → new */}
      <section className="bg-concrete py-16 lg:py-24">
        <Container>
          <SectionTitle center eyebrow="The new name" title="Same company. Bigger vision." />
          <div className="mt-12 grid items-center gap-8 lg:grid-cols-[1fr_auto_1.35fr]">
            <Reveal>
              <div className="raised flex flex-col items-center rounded-2xl bg-white p-8 text-center ring-1 ring-ink/[0.06]">
                <p className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-steel">Formerly</p>
                <img src={snssLogo} alt="SNSS Global Services logo" loading="lazy" className="mt-5 h-20 w-auto opacity-80 grayscale-[30%]" />
                <p className="mt-4 text-[14px] text-steel">SNSS Global Services Pvt. Ltd. · Spick-N-Span Services</p>
              </div>
            </Reveal>
            <Reveal delay={150} className="flex justify-center">
              <span aria-hidden="true" className="flex h-14 w-14 rotate-90 items-center justify-center rounded-full bg-hivis text-ink shadow-[0_10px_30px_-8px_rgba(242,182,54,0.8)] lg:rotate-0">
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.4} className="h-6 w-6"><path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" /></svg>
              </span>
            </Reveal>
            <Reveal delay={300}>
              <Tilt max={6} className="rounded-2xl">
                <div className="glow-border rounded-2xl">
                  <div className="flex flex-col items-center rounded-2xl bg-white p-6 text-center sm:p-8">
                    <p className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-brand">Now</p>
                    <div className="mt-5 w-full"><FitLogo size={58} full align="center" /></div>
                  </div>
                </div>
              </Tilt>
            </Reveal>
          </div>
          <Reveal className="mt-10">
            <ul className="stagger flex flex-wrap justify-center gap-3">
              {SAME.map((s) => (
                <li key={s} className="flex items-center gap-2 rounded-full bg-white px-4 py-2 text-[14.5px] font-medium text-ink ring-1 ring-ink/[0.07]">
                  <svg aria-hidden="true" viewBox="0 0 20 20" className="h-4 w-4"><circle cx="10" cy="10" r="10" fill="#167A5E" /><path d="M6 10.5l2.5 2.5L14 7.5" stroke="#fff" strokeWidth={2} fill="none" strokeLinecap="round" strokeLinejoin="round" /></svg>{s}
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      {/* Timeline */}
      <section className="bg-white py-16 lg:py-24">
        <Container className="max-w-[1040px]">
          <SectionTitle center eyebrow="Milestones" title="25+ years, one step at a time." />
          <Timeline />
        </Container>
      </section>

      {/* Corporate identity */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-ink to-navy-800 py-16 text-white lg:py-24">
        <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-60" />
        <div aria-hidden="true" className="orb absolute -left-32 bottom-0 h-96 w-96 rounded-full bg-hivis/10 blur-3xl" />
        <Container className="relative grid gap-12 lg:grid-cols-[1.2fr_0.8fr]">
          <div>
            <SectionTitle light eyebrow="Corporate identity" title="On the public record." intro="Details as filed with the Ministry of Corporate Affairs. Verify any of them on the MCA portal." />
            <Reveal className="mt-10">
              <dl className="glass divide-y divide-white/10 overflow-hidden rounded-2xl">
                {CORPORATE.map((c) => (
                  <div key={c.k} className="grid gap-1 px-6 py-4 sm:grid-cols-[180px_1fr] sm:gap-6">
                    <dt className="text-[13.5px] font-semibold uppercase tracking-[0.08em] text-white/55">{c.k}</dt>
                    <dd className={`text-[15.5px] ${c.k === "CIN" ? "font-mono text-hivis" : "text-white/90"}`}>{c.v}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
          <div>
            <Reveal>
              <h2 className="display text-[1.6rem]">Board of directors</h2>
              <ul className="stagger mt-6 grid gap-4">
                {DIRECTORS.map((d) => (
                  <li key={d.name} className="glass flex items-center gap-4 rounded-xl p-4">
                    <span aria-hidden="true" className="display flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-gradient-to-br from-hivis to-gold-600 text-[1.05rem] text-ink">
                      {d.name.split(" ").filter((_, i, a) => i === 0 || i === a.length - 1).map((w) => w[0]).join("")}
                    </span>
                    <span>
                      <span className="block font-semibold">{d.name}</span>
                      <span className="block text-[13.5px] text-white/60">{d.role}</span>
                    </span>
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal className="mt-10">
              <h2 className="display text-[1.6rem]">Registrations</h2>
              <dl className="mt-5 grid grid-cols-1 gap-2 text-[14px] sm:grid-cols-2 lg:grid-cols-1">
                {REGISTRATIONS.slice(1).map((r) => (
                  <div key={r.label} className="flex justify-between gap-4 rounded-lg bg-white/[0.05] px-4 py-2.5">
                    <dt className="text-white/60">{r.label}</dt>
                    <dd className="font-mono text-white/90">{r.value}</dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>
        </Container>
      </section>

      <section className="bg-white py-16 lg:py-20">
        <Container>
          <SectionTitle eyebrow="We're on social media" title="Follow Sentinel IFM." intro="Services, news and announcements — follow and share with your colleagues." />
          <div className="mt-10"><SocialCards /></div>
        </Container>
      </section>

      <CtaBand
        title="New name. Same people you can call."
        text="Existing clients: nothing changes in your contract, billing or contacts. New clients: let's talk."
        primary={{ label: "Contact us", to: "/contact" }}
        secondary={{ label: "WhatsApp us", href: "https://wa.me/919819301704" }}
      />
    </>
  );
}
