import { GEM_CONTRACTS, ISO_CERTS, PROOF_POINTS } from "../constants";
import { useSEO } from "../hooks/useSEO";
import { Container, CtaBand, PageHeader, SectionTitle } from "../components/kit";
import { CountUp, Reveal, Tilt } from "../components/fx";
import { VideoFeature } from "../components/VideoFeature";
import teamImage from "../../assets/images/about-hero.webp";
import iso9001 from "../../assets/images/iso-9001-badge.webp";
import iso14001 from "../../assets/images/iso-14001-badge.webp";
import iso45001 from "../../assets/images/iso-45001-badge.webp";
import iso27001 from "../../assets/images/iso-27001-badge.webp";
import msme from "../../assets/images/msme-udyam-badge.webp";
import startup from "../../assets/images/startup-india-badge.webp";

// Clip from DD National's "SIDBI MSME Samvaad" (Episode #12), 7:08 – 10:40. Same clip as the home hero.
const DD_CLIP = { id: "TzotbUD49tE", start: 428, end: 640, title: "SIDBI MSME Samvaad on DD National — Government e-Marketplace, Episode #12" };

const BADGES = [
  { src: iso9001, alt: "ISO 9001:2015" }, { src: iso14001, alt: "ISO 14001:2015" }, { src: iso45001, alt: "ISO 45001:2018" },
  { src: iso27001, alt: "ISO 27001:2013" }, { src: msme, alt: "MSME Udyam registered" }, { src: startup, alt: "Startup India recognised" },
];

const Dot = () => <span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-hivis shadow-[0_0_10px_#F5B731]" />;

export function Achievements() {
  useSEO({
    title: "Achievements — DD National Feature, ISO Certifications & GeM Contracts | Sentinel IFM",
    description: "Sentinel IFM's achievements: featured on DD National's SIDBI MSME Samvaad, six active ISO certifications, ₹2.04 Cr+ in central government GeM contracts, and 25+ years of operation.",
    path: "/achievements",
  });

  return (
    <>
      <PageHeader
        path={[{ label: "Home", to: "/" }, { label: "Achievements" }]}
        title={<>Achievements earned over 25 years.</>}
        lede="National television, six ISO systems, and central government contracts won on GeM — the record behind every site we run."
        image={teamImage}
        imageAlt="CEO Rajendra Manilal Thakkar with the Sentinel team in uniform"
        imageRatio={1600 / 514}
        cropTop={0.22}
      />

      {/* ── DD National feature ───────────────────────────────── */}
      <section className="relative overflow-hidden bg-white py-20 lg:py-28">
        <div aria-hidden="true" className="orb absolute -right-40 top-10 h-[420px] w-[420px] rounded-full bg-brand/10 blur-3xl" />
        <Container className="relative grid items-center gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-16">
          <Reveal>
            <SectionTitle
              eyebrow="As seen on DD National"
              title="SIDBI MSME Samvaad."
              intro="A segment from Doordarshan National's MSME Samvaad episode on the Government e-Marketplace — where Sentinel is an empanelled service provider."
            />
            <ul className="stagger mt-8 grid gap-3 text-[15.5px] text-ink">
              {["Broadcast on Doordarshan National", "Episode #12 · Government e-Marketplace (GeM)", "Clip: 7:08 – 10:40"].map((t) => (
                <li key={t} className="flex items-center gap-3"><Dot />{t}</li>
              ))}
            </ul>
          </Reveal>
          <Reveal delay={120}>
            <Tilt max={3} glare={false} className="rounded-3xl">
              <VideoFeature {...DD_CLIP} />
            </Tilt>
          </Reveal>
        </Container>
      </section>

      {/* ── Milestones ────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-ink to-navy-800 py-20 text-white lg:py-28">
        <div aria-hidden="true" className="grid-texture absolute inset-0" />
        <div aria-hidden="true" className="orb absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-brand/25 blur-3xl" />
        <Container className="relative">
          <SectionTitle light eyebrow="Milestones" title="Numbers we have earned, not claimed." intro="Each one is backed by audits, contracts or payroll records." />
          <dl className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {PROOF_POINTS.map((pt, i) => (
              <Reveal key={pt.label} delay={(i % 3) * 110} className="h-full">
                <Tilt className="h-full rounded-2xl">
                  <div className="glass h-full rounded-2xl p-8 lg:p-9">
                    <dt className="display text-[clamp(2.2rem,3.6vw,3rem)] text-hivis"><CountUp value={pt.stat} /></dt>
                    <dd className="mt-3 text-[17px] font-semibold">{pt.label}</dd>
                    <dd className="mt-2 text-[15px] leading-relaxed text-white/60">{pt.detail}</dd>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      {/* ── Certifications ────────────────────────────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <Container>
          <SectionTitle center eyebrow="Certifications" title="Six ISO systems, audited every year." />
          <div className="mx-auto mt-10 flex max-w-3xl flex-wrap items-center justify-center gap-x-10 gap-y-6">
            {BADGES.map((b) => (
              <img key={b.alt} src={b.src} alt={b.alt} loading="lazy" decoding="async" className="h-16 w-auto transition hover:scale-105 lg:h-20" />
            ))}
          </div>
          <ul className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {ISO_CERTS.map((c, i) => (
              <li key={c.standard}>
                <Reveal delay={(i % 3) * 110} className="h-full">
                  <Tilt className="h-full rounded-2xl">
                    <div className="raised relative h-full overflow-hidden rounded-2xl bg-white p-7 ring-1 ring-ink/[0.06]">
                      <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-hivis to-[#F8CB62]" />
                      <p className="text-[12.5px] font-bold uppercase tracking-[0.12em] text-brand">{c.standard}</p>
                      <p className="display mt-2 text-[21px] !tracking-[-0.015em]">{c.name}</p>
                      <p className="mt-3 text-[15px] leading-relaxed text-steel">{c.scope}</p>
                    </div>
                  </Tilt>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ── Government contracts ──────────────────────────────── */}
      <section className="bg-concrete py-20 lg:py-28">
        <Container>
          <SectionTitle eyebrow="Won on GeM" title="Central government contracts we deliver every month." intro="Each one awarded through the Government e-Marketplace and cleared by government audit teams." />
          <Reveal className="raised mt-12 overflow-hidden rounded-2xl bg-white ring-1 ring-ink/[0.06]">
            <ul className="divide-y divide-ink/[0.08]">
              {GEM_CONTRACTS.map((c) => (
                <li key={c.institution} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 px-6 py-5 lg:px-8">
                  <span>
                    <span className="block text-[16.5px] font-semibold text-ink">{c.institution}</span>
                    <span className="block text-[14px] text-steel">{c.ministry}</span>
                  </span>
                  <span className="flex items-center gap-6 text-[14.5px]">
                    <span className="text-steel">{c.staff} staff</span>
                    <span className="display text-[20px] text-ink">{c.value}</span>
                  </span>
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      <CtaBand
        title="Put this track record to work at your site."
        text="Share your site details. A senior account manager replies within 4 business hours."
        primary={{ label: "Request a proposal", to: "/contact" }}
        secondary={{ label: "WhatsApp us", href: "https://wa.me/919819301704" }}
      />
    </>
  );
}
