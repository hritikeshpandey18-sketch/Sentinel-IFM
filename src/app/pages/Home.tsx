import { useEffect } from "react";
import { Link } from "react-router";
import { SERVICES, PROOF_POINTS, CORP_VALUE_PROPS, TESTIMONIALS, INDUSTRIES_SERVED } from "../constants";
import { useSEO } from "../hooks/useSEO";
import { Arrow, Btn, Container, CtaBand, SectionTitle } from "../components/kit";
import { CountUp, Reveal, Tilt } from "../components/fx";
import careersHero from "../../assets/images/careers-hero.webp";
import complianceHero from "../../assets/images/compliance-hero.webp";
import staffingImage from "../../assets/images/service-staffing.webp";
import workplaceImage from "../../assets/images/testimonials-image.webp";
import housekeepingImage from "../../assets/images/service-housekeeping.webp";
import technicalImage from "../../assets/images/service-technical.webp";
import dataEntryImage from "../../assets/images/service-data-entry.webp";
import iso9001 from "../../assets/images/iso-9001-badge.webp";
import iso14001 from "../../assets/images/iso-14001-badge.webp";
import iso45001 from "../../assets/images/iso-45001-badge.webp";
import iso27001 from "../../assets/images/iso-27001-badge.webp";
import msme from "../../assets/images/msme-udyam-badge.webp";
import teamImage from "../../assets/images/about-hero.webp";
import { SocialIcons } from "../components/Social";
import { ClientOrbit } from "../components/ClientLogos";
import { HeroSlider, type HeroSlide, type HeroVideo } from "../components/HeroCarousel";

export const HOME_FAQS = [
  { q: "What services does Sentinel IFM provide?", a: "Sentinel provides six integrated facilities management services: housekeeping and janitorial, pantry management, electrical and technical maintenance, data entry and office support, payroll management and labour compliance, and contract staffing including drivers and security personnel." },
  { q: "Which cities does Sentinel operate in?", a: "Sentinel has offices in Mumbai (corporate HQ), Pune, Ahmedabad, and Bhopal, and deploys staff across 7+ states in India." },
  { q: "Is Sentinel ISO certified?", a: "Yes. Sentinel holds six ISO certifications: ISO 9001:2015 (Quality), ISO 14001:2015 (Environment), ISO 45001:2018 (Health & Safety), ISO 27001:2013 (Information Security), ISO 22000:2018 (Food Safety), and ISO 21001:2018 (Educational Organisations)." },
  { q: "Does Sentinel handle PF and ESIC compliance for deployed staff?", a: "Yes. Sentinel manages all statutory compliance for its staff — EPFO (PF), ESIC, Professional Tax, and MLWF — at zero liability to the client organisation. Salaries are credited by the 7th of every month." },
  { q: "How quickly can Sentinel deploy staff for a new facility?", a: "Sentinel maintains a ready bench of trained, background-verified staff and can deploy drivers, housekeeping, and pantry personnel within 48 hours for urgent requirements." },
  { q: "Does Sentinel work with government organisations?", a: "Yes. Sentinel is empanelled on the Government e-Marketplace (GeM) and holds active contracts with central government bodies including EPFO, Sports Authority of India, and Kendriya Vidyalaya Sangathan." },
  { q: "What is Sentinel's replacement policy for absent staff?", a: "Sentinel guarantees same-day replacement from its bench strength if any deployed staff member is absent. The client does not need to make any calls — the replacement is arranged automatically." },
  { q: "How long has Sentinel been operating?", a: "Sentinel was founded in Mumbai in 1999 and has been providing integrated facilities management services for over 25 years, with operations across Maharashtra, Gujarat, and central India." },
  { q: "Can Sentinel manage multiple services under a single contract?", a: "Yes. This is Sentinel's core offering — all six services (housekeeping, pantry, technical, data entry, payroll, staffing) are managed under a single contract, single SLA, and single account manager." },
  { q: "How do I get a quote from Sentinel?", a: "You can request a quote via the contact form at sentinelifm.com/contact, by emailing info@sentinelifm.com, or by calling/WhatsApp at +91 98193 01704. Sentinel responds to all enquiries within 4 business hours." },
];

const CITIES = [
  { name: "Mumbai", tag: "Corporate headquarters", addr: "409, Sej Plaza, Marve Road, Malad (W), Mumbai 400064", hq: true, mapsLink: "https://maps.google.com/?q=409+Sej+Plaza+Marve+Road+Malad+West+Mumbai+400064" },
  { name: "Pune", tag: "Regional office", addr: "Pune metropolitan region and the PCMC industrial corridor", hq: false, mapsLink: "https://maps.google.com/?q=Pune+Maharashtra+India" },
  { name: "Ahmedabad", tag: "Regional office", addr: "Ahmedabad and the Gujarat industrial belt", hq: false, mapsLink: "https://maps.google.com/?q=Ahmedabad+Gujarat+India" },
  { name: "Bhopal", tag: "Regional office", addr: "Bhopal and central India corporate clusters", hq: false, mapsLink: "https://maps.google.com/?q=Bhopal+Madhya+Pradesh+India" },
];

const HERO_STATS = [
  { v: "25+", l: "Years of operation" },
  { v: "700+", l: "Trained staff deployed" },
  { v: "6", l: "Active ISO certifications" },
  { v: "7+", l: "States served" },
];

// Clip from DD National's "SIDBI MSME Samvaad" (Episode #12), 7:08 – 10:40.
const FEATURE_VIDEO: HeroVideo = { id: "TzotbUD49tE", start: 428, end: 640, title: "SIDBI MSME Samvaad on DD National — Government e-Marketplace, Episode #12" };

const HERO_SLIDES: HeroSlide[] = [
  {
    src: `https://i.ytimg.com/vi/${FEATURE_VIDEO.id}/maxresdefault.jpg`, position: "70% center", duration: 20, video: FEATURE_VIDEO,
    label: "As seen on DD National", eyebrow: "Integrated Facilities Management",
    title: <>Facilities that run flawlessly. <span className="text-hivis">Teams that stay focused.</span></>,
    text: "Housekeeping, pantry, technical, payroll and staffing — one contract, one SLA, one accountable team. As seen on DD National's SIDBI MSME Samvaad.",
    primary: { label: "Request a proposal", to: "/contact" },
  },
  {
    src: teamImage, cropTop: 0.22, position: "center bottom", panorama: true, ratio: 1600 / 514,
    label: "Our team", eyebrow: "Our people",
    title: <>700+ trained professionals. <span className="text-hivis">One family.</span></>,
    text: "Uniformed, police-verified and paid on time — led by CEO Rajendra Manilal Thakkar since 1999.",
    primary: { label: "Our story", to: "/our-story" }, secondary: { label: "Careers", to: "/careers" },
  },
  {
    src: careersHero, position: "75% center",
    label: "Pan-India", eyebrow: "National footprint",
    title: <>Four regional offices. <span className="text-hivis">Seven states.</span></>,
    text: "Mumbai, Pune, Ahmedabad and Bhopal — teams trained for corporate towers, hospitals, warehouses and government offices.",
    primary: { label: "Industries we serve", to: "/industries" }, secondary: { label: "About us", to: "/about" },
  },
  {
    src: staffingImage, position: "70% center",
    label: "Staffing", eyebrow: "Contract staffing",
    title: <>Drivers and security, <span className="text-hivis">deployed in 48 hours.</span></>,
    text: "A ready bench of trained, background-verified staff — with same-day replacement if anyone is absent.",
    primary: { label: "Staffing services", to: "/services/staffing" }, secondary: { label: "All services", to: "/services" },
  },
  {
    src: complianceHero, position: "75% center",
    label: "Compliance", eyebrow: "Statutory compliance",
    title: <>PF, ESIC, PT and MLWF. <span className="text-hivis">Fully handled.</span></>,
    text: "Every statutory obligation for our staff is managed by us, at zero liability to you. Salaries credited by the 7th.",
    primary: { label: "Compliance & certifications", to: "/compliance" }, secondary: { label: "Payroll services", to: "/services/payroll" },
  },
  {
    src: housekeepingImage, position: "40% center",
    label: "Housekeeping", eyebrow: "Housekeeping & janitorial",
    title: <>Spotless floors, <span className="text-hivis">every shift.</span></>,
    text: "Trained, uniformed crews with supervisors on site — for offices, hospitals, campuses and government buildings.",
    primary: { label: "Housekeeping services", to: "/services/housekeeping" }, secondary: { label: "All services", to: "/services" },
  },
  {
    src: technicalImage, position: "75% center",
    label: "Technical", eyebrow: "Electrical & technical maintenance",
    title: <>Electrical and plumbing, <span className="text-hivis">kept running.</span></>,
    text: "Qualified technicians for day-to-day maintenance and breakdowns, managed under the same contract.",
    primary: { label: "Technical services", to: "/services/technical" }, secondary: { label: "All services", to: "/services" },
  },
  {
    src: dataEntryImage, position: "65% center",
    label: "Office support", eyebrow: "Data entry & office support",
    title: <>Back-office work, <span className="text-hivis">done on site.</span></>,
    text: "Data entry operators and office assistants who keep your records moving, with security-trained handling of client data.",
    primary: { label: "Office support services", to: "/services/data-entry" }, secondary: { label: "All services", to: "/services" },
  },
  {
    src: workplaceImage, position: "70% center",
    label: "One partner", eyebrow: "The Sentinel model",
    title: <>One contract. One SLA. <span className="text-hivis">One accountable team.</span></>,
    text: "Six services, one account manager, one invoice. Our team replies to every enquiry within four business hours.",
    primary: { label: "Request a proposal", to: "/contact" }, secondary: { label: "Explore our services", to: "/services" },
  },
];

const BADGES = [
  { src: iso9001, alt: "ISO 9001:2015 certified" },
  { src: iso14001, alt: "ISO 14001:2015 certified" },
  { src: iso45001, alt: "ISO 45001:2018 certified" },
  { src: iso27001, alt: "ISO 27001:2013 certified" },
  { src: msme, alt: "MSME Udyam registered" },
];

const Check = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="mt-0.5 h-5 w-5 shrink-0"><circle cx="10" cy="10" r="10" fill="#F2B636" /><path d="M6 10.5l2.5 2.5L14 7.5" stroke="#0C1A3D" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" /></svg>
);
const Cross = () => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="mt-0.5 h-5 w-5 shrink-0"><circle cx="10" cy="10" r="10" fill="#E5EBF8" /><path d="M7 7l6 6M13 7l-6 6" stroke="#4A5776" strokeWidth={1.8} strokeLinecap="round" /></svg>
);

export function Home() {
  useSEO({
    title: "Sentinel IFM | Integrated Facilities Management — Mumbai, Pune, Ahmedabad, Bhopal",
    description: "Sentinel provides integrated facilities management — housekeeping, pantry, technical maintenance, payroll compliance, and staffing — for corporate India. ISO certified. 25+ years. 700+ staff.",
    path: "/",
  });

  useEffect(() => {
    const id = "home-faq-schema";
    document.getElementById(id)?.remove();
    const el = document.createElement("script");
    el.id = id;
    el.type = "application/ld+json";
    el.textContent = JSON.stringify({
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": HOME_FAQS.map(({ q, a }) => ({
        "@type": "Question",
        "name": q,
        "acceptedAnswer": { "@type": "Answer", "text": a },
      })),
    });
    document.head.appendChild(el);
    return () => { document.getElementById(id)?.remove(); };
  }, []);

  const [featured, ...others] = TESTIMONIALS;


  return (
    <>
      {/* ── Hero slider ─────────────────────────────────────── */}
      <HeroSlider slides={HERO_SLIDES} />

      {/* ── Stats panel (overlaps hero) ───────────────────────── */}
      <section className="relative z-10 -mt-24 lg:-mt-28">
        <Container>
          <dl className="grid grid-cols-2 gap-4 lg:grid-cols-4 lg:gap-5">
            {HERO_STATS.map((s, i) => (
              <Reveal key={s.l} delay={i * 90}>
                <Tilt max={9} className="rounded-2xl">
                  <div className="raised relative overflow-hidden rounded-2xl bg-white px-6 py-7 ring-1 ring-ink/5 sm:px-8 lg:py-9">
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-hivis to-[#F8CB62]" />
                    <dt className="sr-only">{s.l}</dt>
                    <dd className="display text-[clamp(2.2rem,4vw,3.2rem)] text-ink"><CountUp value={s.v} /></dd>
                    <dd className="mt-1 text-[14px] font-medium text-steel">{s.l}</dd>
                  </div>
                </Tilt>
              </Reveal>
            ))}
          </dl>
        </Container>
      </section>

      {/* ── Trust strip ───────────────────────────────────────── */}
      <section className="relative mt-16 overflow-hidden bg-gradient-to-b from-navy-950 via-ink to-navy-950 py-16 text-white lg:mt-20 lg:py-24">
        <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-50 [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
        <div aria-hidden="true" className="orb absolute -left-32 top-1/4 h-[380px] w-[380px] rounded-full bg-brand/25 blur-3xl" />
        <div aria-hidden="true" className="orb absolute -right-24 bottom-0 h-[320px] w-[320px] rounded-full bg-hivis/10 blur-3xl [animation-delay:-5s]" />
        <Container className="relative">
          <div className="flex flex-col items-center gap-3 text-center">
            <p className="eyebrow eyebrow-light justify-center">Our esteemed clients</p>
            <h2 className="display max-w-[26ch] text-[clamp(1.7rem,3.4vw,2.6rem)]">Trusted by defence, central government, banks and corporate India.</h2>
          </div>
        </Container>
        <div className="relative mt-8 lg:mt-10"><ClientOrbit /></div>
        <Container className="relative">
          <div className="mt-8 flex justify-center"><Btn to="/clients" className="!min-h-[52px]">See all clients <Arrow /></Btn></div>
        </Container>
      </section>
      <section className="bg-white py-12 lg:py-14">
        <Container>
          <p className="text-center text-[12.5px] font-bold uppercase tracking-[0.16em] text-steel">Certified &amp; registered</p>
          <div className="mx-auto mt-8 flex max-w-3xl flex-wrap items-center justify-center gap-x-10 gap-y-6">
            {BADGES.map((b) => (
              <img key={b.alt} src={b.src} alt={b.alt} loading="lazy" decoding="async" className="h-14 w-auto opacity-80 grayscale transition hover:opacity-100 hover:grayscale-0 lg:h-16" />
            ))}
          </div>
        </Container>
      </section>

      {/* ── Services ──────────────────────────────────────────── */}
      <section className="bg-concrete py-20 lg:py-28">
        <Container>
          <div className="flex flex-wrap items-end justify-between gap-8">
            <SectionTitle
              eyebrow="Our services"
              title="Six disciplines. One accountable partner."
              intro="One management team, one SLA, one invoice — one standard of delivery, not six."
            />
            <Btn to="/services" variant="ghost">View all services <Arrow /></Btn>
          </div>
          <ul className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {SERVICES.map((svc, i) => (
              <li key={svc.id}>
                <Reveal delay={(i % 3) * 110} className="h-full">
                <Tilt className="h-full rounded-2xl">
                <Link to={`/services/${svc.slug}`} className="raised group flex h-full flex-col overflow-hidden rounded-2xl bg-white ring-1 ring-ink/[0.06] transition-shadow duration-300 hover:shadow-lift">
                  <div className="relative aspect-[16/9] overflow-hidden bg-mist">
                    {svc.image && <img src={svc.image} alt="" loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />}
                    <div aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-ink/40 to-transparent" />
                    <span aria-hidden="true" className="absolute bottom-4 left-4 flex h-11 w-11 items-center justify-center rounded-xl bg-white text-ink shadow-card [&_svg]:h-5 [&_svg]:w-5">{svc.icon}</span>
                  </div>
                  <div className="flex flex-1 flex-col p-6 lg:p-7">
                    <h3 className="display text-[22px] !tracking-[-0.015em]">{svc.title}</h3>
                    <p className="mt-3 flex-1 text-[15px] leading-relaxed text-steel">{svc.outcome}</p>
                    <span className="mt-6 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand">Learn more <Arrow /></span>
                  </div>
                </Link>
                </Tilt>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      {/* ── Operating model comparison ────────────────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <Container>
          <SectionTitle
            center
            eyebrow="The Sentinel operating model"
            title="What changes when you hand it over."
            intro="The problems facility and HR heads bring us — and how we take each off their plate."
          />
          <Reveal className="raised mt-14 overflow-hidden rounded-2xl ring-1 ring-ink/10">
            <div className="hidden grid-cols-2 text-[13px] font-bold uppercase tracking-[0.12em] md:grid">
              <div className="bg-concrete px-8 py-4 text-steel">Without an integrated partner</div>
              <div className="bg-ink px-8 py-4 text-hivis">With Sentinel</div>
            </div>
            <ul>
              {CORP_VALUE_PROPS.map((row, i) => (
                <li key={i} className="grid border-t border-ink/[0.08] first:border-t-0 md:grid-cols-2">
                  <div className="flex gap-3.5 bg-white px-6 py-6 md:px-8">
                    <Cross />
                    <span className="text-[16px] leading-relaxed text-steel">{row.problem}</span>
                  </div>
                  <div className="flex gap-3.5 bg-concrete/70 px-6 py-6 md:border-l md:border-ink/[0.08] md:px-8">
                    <Check />
                    <span className="text-[16px] font-semibold leading-relaxed text-ink">{row.solution}</span>
                  </div>
                </li>
              ))}
            </ul>
          </Reveal>
        </Container>
      </section>

      {/* ── Proof points ──────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-ink to-navy-800 py-20 text-white lg:py-28">
        <div aria-hidden="true" className="grid-texture absolute inset-0" />
        <div aria-hidden="true" className="orb absolute -left-40 top-1/3 h-[420px] w-[420px] rounded-full bg-brand/25 blur-3xl" />
        <Container className="relative">
          <SectionTitle
            light
            eyebrow="Why clients stay"
            title="Built for reliability, audited for accountability."
            intro="25+ years of operation, cleared by government audits and six ISO systems."
          />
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

      {/* ── Testimonials ──────────────────────────────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <Container>
          <SectionTitle center eyebrow="Client perspectives" title="Reliability you notice from the first week." />
          <Reveal className="mt-14 grid gap-6 lg:grid-cols-3">
            <figure className="relative flex flex-col overflow-hidden rounded-2xl bg-gradient-to-br from-navy-800 to-ink p-8 text-white shadow-lift lg:row-span-2 lg:p-10">
              <svg aria-hidden="true" viewBox="0 0 32 32" className="h-10 w-10 text-hivis" fill="currentColor"><path d="M9.3 25C6.4 25 4 22.6 4 19.2 4 13.5 8.3 8.6 13.6 7l.9 1.8c-3.6 1.6-5.6 4.4-5.8 7.3.3-.1.8-.2 1.3-.2 2.8 0 4.8 2 4.8 4.6 0 2.6-2.2 4.5-5.5 4.5zm14 0c-2.9 0-5.3-2.4-5.3-5.8 0-5.7 4.3-10.6 9.6-12.2l.9 1.8c-3.6 1.6-5.6 4.4-5.8 7.3.3-.1.8-.2 1.3-.2 2.8 0 4.8 2 4.8 4.6 0 2.6-2.2 4.5-5.5 4.5z" /></svg>
              <blockquote className="display mt-6 flex-1 text-[clamp(1.35rem,2.2vw,1.7rem)] !font-medium !leading-[1.35] !tracking-[-0.01em]">
                {featured.quote}
              </blockquote>
              <figcaption className="mt-8 border-t border-white/15 pt-6">
                <span className="block font-semibold">{featured.author}</span>
                <span className="block text-[14px] text-white/60">{featured.role}, {featured.company} · Client for {featured.tenure}</span>
              </figcaption>
            </figure>
            {others.map((t) => (
              <figure key={t.author} className="raised flex flex-col rounded-2xl bg-white p-8 ring-1 ring-ink/[0.06] lg:col-span-2">
                <div aria-hidden="true" className="flex gap-1 text-hivis">{"★★★★★"}</div>
                <blockquote className="mt-4 flex-1 text-[17px] leading-relaxed text-ink">&ldquo;{t.quote}&rdquo;</blockquote>
                <figcaption className="mt-6 flex items-center gap-3">
                  <span aria-hidden="true" className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[14px] font-semibold text-white">{t.author.split(" ").map((n) => n[0]).join("")}</span>
                  <span>
                    <span className="block text-[15px] font-semibold">{t.author}</span>
                    <span className="block text-[13.5px] text-steel">{t.role}, {t.company} · Client for {t.tenure}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </Reveal>
        </Container>
      </section>

      {/* ── People ────────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-ink to-navy-800 py-20 text-white lg:py-28">
        <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-60" />
        <div aria-hidden="true" className="orb absolute -right-40 -top-20 h-[420px] w-[420px] rounded-full bg-brand/30 blur-3xl" />
        <Container className="relative grid items-center gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:gap-16">
          <div>
            <SectionTitle light eyebrow="Our people" title="700+ trained professionals. One family." intro="Uniformed, police-verified and paid on time — the people who keep your site running." />
            <Reveal className="mt-8">
              <ul className="stagger grid gap-3 text-[15.5px] text-white/85">
                {["Led by CEO Rajendra Manilal Thakkar", "Appointment letter, ID card and uniform from day one", "PF, ESIC and salary by the 7th — every month"].map((t) => (
                  <li key={t} className="flex items-center gap-3"><span aria-hidden="true" className="h-2 w-2 shrink-0 rounded-full bg-hivis shadow-[0_0_10px_#F5B731]" />{t}</li>
                ))}
              </ul>
              <div className="mt-8 flex flex-wrap items-center gap-5">
                <Btn to="/our-story" className="!min-h-[50px]">Our story <Arrow /></Btn>
                <SocialIcons size={40} />
              </div>
            </Reveal>
          </div>
          <Reveal>
            <Tilt max={4} className="rounded-3xl">
              <figure className="overflow-hidden rounded-3xl shadow-[0_40px_90px_-25px_rgba(0,0,0,0.7)] ring-1 ring-white/15" style={{ aspectRatio: 2.3 }}>
                <img src={teamImage} alt="CEO Rajendra Manilal Thakkar with the Sentinel team in uniform" loading="lazy" decoding="async" className="img-grade h-full w-full object-cover object-[center_80%]" />
              </figure>
            </Tilt>
          </Reveal>
        </Container>
      </section>

      {/* ── Coverage ──────────────────────────────────────────── */}
      <section className="bg-concrete py-20 lg:py-28">
        <Container>
          <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
            <div>
              <SectionTitle
                eyebrow="National footprint"
                title="Four regional offices. Seven states. Twelve sectors."
                intro="From corporate towers and hospitals to warehouses and government offices — teams trained for each environment."
              />
              <ul className="mt-10 flex flex-wrap gap-2">
                {INDUSTRIES_SERVED.map((ind) => (
                  <li key={ind} className="rounded-full bg-white px-4 py-2 text-[14px] font-medium text-ink ring-1 ring-ink/[0.08]">{ind}</li>
                ))}
              </ul>
            </div>
            <ul className="grid gap-4 sm:grid-cols-2">
              {CITIES.map((c) => (
                <li key={c.name}>
                <Tilt className="h-full rounded-2xl">
                <div className={`flex h-full flex-col rounded-2xl p-7 ${c.hq ? "bg-gradient-to-br from-navy-800 to-ink text-white shadow-lift" : "raised bg-white ring-1 ring-ink/[0.06]"}`}>
                  <span className={`text-[12.5px] font-bold uppercase tracking-[0.12em] ${c.hq ? "text-hivis" : "text-brand"}`}>{c.tag}</span>
                  <span className="display mt-2 text-[28px]">{c.name}</span>
                  <p className={`mt-3 flex-1 text-[15px] leading-relaxed ${c.hq ? "text-white/70" : "text-steel"}`}>{c.addr}</p>
                  <a href={c.mapsLink} target="_blank" rel="noopener noreferrer" className={`group mt-3 inline-flex min-h-[44px] items-center gap-1.5 self-start text-[14px] font-semibold ${c.hq ? "text-hivis" : "text-brand"}`}>
                    View on map <Arrow />
                  </a>
                </div>
                </Tilt>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* ── FAQ (native details/summary) ──────────────────────── */}
      <section className="bg-white py-20 lg:py-28">
        <Container className="grid gap-12 lg:grid-cols-[0.75fr_1.25fr] lg:gap-20">
          <div>
            <SectionTitle eyebrow="FAQ" title="Questions procurement teams ask first." />
            <p className="mt-6 text-[16px] leading-relaxed text-steel">
              Need something specific? Our team replies to every enquiry within four business hours.
            </p>
            <Btn to="/contact" variant="dark" className="mt-8">Talk to our team <Arrow /></Btn>
          </div>
          <div className="divide-y divide-ink/10 border-y border-ink/10">
            {HOME_FAQS.map((faq) => (
              <details key={faq.q} className="group">
                <summary className="flex min-h-[68px] cursor-pointer list-none items-center justify-between gap-6 py-5 text-[17px] font-semibold text-ink transition-colors hover:text-brand [&::-webkit-details-marker]:hidden">
                  {faq.q}
                  <span aria-hidden="true" className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-concrete text-[20px] font-normal leading-none text-ink transition-transform group-open:rotate-45 group-open:bg-hivis">+</span>
                </summary>
                <p className="max-w-[64ch] pb-6 pr-12 text-[16px] leading-relaxed text-steel">{faq.a}</p>
              </details>
            ))}
          </div>
        </Container>
      </section>

      <CtaBand
        title="Let's scope your facility requirements."
        text="Share your site details. A senior account manager replies within 4 business hours."
        primary={{ label: "Request a proposal", to: "/contact" }}
        secondary={{ label: "WhatsApp us", href: "https://wa.me/919819301704" }}
      />
    </>
  );
}
