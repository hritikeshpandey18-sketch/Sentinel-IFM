import { GEM_CONTRACTS, ISO_CERTS, TESTIMONIALS } from "../constants";
import { useSEO } from "../hooks/useSEO";
import { Container, CtaBand, PageHeader, SectionTitle } from "../components/kit";
import { CountUp, Reveal, Tilt } from "../components/fx";
import iso9001 from "../../assets/images/iso-9001-badge.webp";
import iso14001 from "../../assets/images/iso-14001-badge.webp";
import iso45001 from "../../assets/images/iso-45001-badge.webp";
import iso27001 from "../../assets/images/iso-27001-badge.webp";
import msme from "../../assets/images/msme-udyam-badge.webp";
import startup from "../../assets/images/startup-india-badge.webp";
import heroImg from "../../assets/images/service-data-entry.webp";
import { ClientMarquee, ClientWall } from "../components/ClientLogos";

const lakh = (v: string) => parseFloat(v.replace(/[^\d.]/g, ""));
const TOTAL_L = GEM_CONTRACTS.reduce((a, c) => a + lakh(c.value), 0);
const TOTAL_STAFF = GEM_CONTRACTS.reduce((a, c) => a + c.staff, 0);
const MAX_L = Math.max(...GEM_CONTRACTS.map((c) => lakh(c.value)));

const BADGES = [
  { src: iso9001, alt: "ISO 9001:2015" }, { src: iso14001, alt: "ISO 14001:2015" }, { src: iso45001, alt: "ISO 45001:2018" },
  { src: iso27001, alt: "ISO 27001:2013" }, { src: msme, alt: "MSME Udyam registered" }, { src: startup, alt: "Startup India recognised" },
];

export function Clients() {
  useSEO({
    title: "Clients & Track Record — Government GeM Contracts and Corporate Clients | Sentinel IFM",
    description: "Sentinel IFM (formerly SNSS Global Services) holds ₹2.04 Cr+ in active GeM contracts with EPFO, Sports Authority of India, Kendriya Vidyalaya Sangathan and the Mercantile Marine Department, plus corporate clients across India.",
    path: "/clients",
  });

  return (
    <>
      <PageHeader
        path={[{ label: "Home", to: "/" }, { label: "Clients" }]}
        title={<>Trusted by central government. Chosen by corporate India.</>}
        lede="Every contract below was won on GeM and is delivered monthly with full PF, ESIC and attendance records."
        image={heroImg}
        imageAlt="Sentinel data entry operator at work in a client office"
        imageRatio={1.5}
      />

      {/* Moving band of client logos */}
      <section aria-label="Client logos" className="border-b border-ink/[0.06] bg-white py-10">
        <ClientMarquee size={84} />
      </section>

      {/* Filterable logo wall */}
      <section className="relative overflow-hidden bg-white py-16 lg:py-24">
        <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-full bg-[radial-gradient(ellipse_at_top,rgba(32,70,208,0.06),transparent_60%)]" />
        <Container className="relative">
          <SectionTitle center eyebrow="Our esteemed clients" title="Organisations that trust us with their sites." intro="Defence establishments, central government bodies, public-sector banks and leading corporates — served since 1999 as SNSS Global Services, now Sentinel IFM." />
          <div className="mt-12"><ClientWall /></div>
        </Container>
      </section>

      {/* Totals */}
      <section className="bg-concrete py-16 lg:py-20">
        <Container>
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              { v: `₹${(Math.floor(TOTAL_L) / 100).toFixed(2)} Cr+`, l: "Active GeM contract value" },
              { v: `${GEM_CONTRACTS.length}`, l: "Central government contracts" },
              { v: `${TOTAL_STAFF}`, l: "Staff deployed on these contracts" },
            ].map((s, i) => (
              <Reveal key={s.l} delay={i * 100}>
                <Tilt max={9} className="rounded-2xl">
                  <div className="raised relative overflow-hidden rounded-2xl bg-white p-7 ring-1 ring-ink/[0.06]">
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-hivis to-gold-600" />
                    <p className="display text-[clamp(2.2rem,4vw,3rem)] text-ink"><CountUp value={s.v} /></p>
                    <p className="mt-1 text-[15px] font-medium text-steel">{s.l}</p>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </div>
        </Container>
      </section>

      {/* Contract bars */}
      <section className="bg-white py-16 lg:py-24">
        <Container>
          <SectionTitle eyebrow="GeM contracts" title="Active government contracts." intro="Contract values and deployed headcount, as awarded on the Government e-Marketplace." />
          <Reveal className="mt-12">
            <ul className="raised divide-y divide-ink/[0.07] overflow-hidden rounded-2xl bg-white ring-1 ring-ink/[0.06]">
              {GEM_CONTRACTS.map((c) => (
                <li key={c.institution} className="grid gap-3 p-6 md:grid-cols-[1.4fr_2fr_auto] md:items-center md:gap-8">
                  <div>
                    <p className="text-[16px] font-semibold text-ink">{c.institution}</p>
                    <p className="text-[13.5px] text-steel">{c.ministry}</p>
                  </div>
                  <div className="h-3 overflow-hidden rounded-full bg-mist">
                    <div className="bar h-full rounded-full bg-gradient-to-r from-brand to-navy-800" style={{ ["--w" as string]: lakh(c.value) / MAX_L }} />
                  </div>
                  <div className="flex items-baseline gap-4 md:justify-end">
                    <span className="display text-[1.3rem] text-ink tabular-nums">{c.value}</span>
                    <span className="rounded-full bg-hivis/25 px-2.5 py-0.5 text-[12.5px] font-semibold text-ink">{c.staff} staff</span>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      {/* Testimonials */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-ink to-navy-800 py-16 text-white lg:py-24">
        <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-60" />
        <div aria-hidden="true" className="orb absolute -right-32 top-10 h-96 w-96 rounded-full bg-brand/25 blur-3xl" />
        <Container className="relative">
          <SectionTitle light eyebrow="Corporate clients" title="What facility heads say." />
          <ul className="mt-12 grid gap-6 lg:grid-cols-3">
            {TESTIMONIALS.map((t, i) => (
              <li key={t.author}>
                <Reveal delay={i * 120} className="h-full">
                  <Tilt max={6} className="h-full rounded-2xl">
                    <figure className="glass flex h-full flex-col rounded-2xl p-7">
                      <span aria-hidden="true" className="display text-[3.5rem] leading-none text-hivis">&ldquo;</span>
                      <blockquote className="flex-1 text-[16px] leading-relaxed text-white/85">{t.quote}</blockquote>
                      <figcaption className="mt-6 border-t border-white/10 pt-5">
                        <p className="font-semibold">{t.author}</p>
                        <p className="text-[14px] text-white/60">{t.role} · {t.company}</p>
                        <p className="mt-1 text-[13px] text-hivis">Client for {t.tenure}</p>
                      </figcaption>
                    </figure>
                  </Tilt>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* Certifications */}
      <section className="bg-concrete py-16 lg:py-24">
        <Container>
          <SectionTitle center eyebrow="Certified" title="Six ISO certifications, independently audited." />
          <Reveal className="mt-10">
            <ul className="stagger flex flex-wrap items-center justify-center gap-6">
              {BADGES.map((b) => (
                <li key={b.alt} className="raised flex h-28 w-28 items-center justify-center rounded-2xl bg-white p-3 transition-transform hover:-translate-y-1">
                  <img src={b.src} alt={b.alt} loading="lazy" className="max-h-full max-w-full object-contain" />
                </li>
              ))}
            </ul>
          </Reveal>
          <ul className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {ISO_CERTS.map((c, i) => (
              <li key={c.standard}>
                <Reveal delay={(i % 3) * 80} className="h-full rounded-xl bg-white p-5 ring-1 ring-ink/[0.06]">
                  <p className="font-mono text-[13px] font-semibold text-brand">{c.standard}</p>
                  <p className="mt-1 font-semibold text-ink">{c.name}</p>
                  <p className="mt-1 text-[14px] text-steel">{c.scope}</p>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <CtaBand
        title="Add your organisation to this list."
        text="Corporate or government, one site or twenty — get a proposal with transparent, compliant pricing."
        primary={{ label: "Request a proposal", to: "/contact" }}
        secondary={{ label: "Call +91 98193 01704", href: "tel:+919819301704" }}
      />
    </>
  );
}
