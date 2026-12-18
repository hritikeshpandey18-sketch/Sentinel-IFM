import { Link } from "react-router";
import { SERVICES } from "../constants";
import { Arrow, Container, CtaBand, PageHeader } from "../components/kit";
import { useSEO } from "../hooks/useSEO";
import { Reveal, Tilt } from "../components/fx";

export function Services() {
  useSEO({
    title: "Facilities Management Services — Housekeeping, Pantry, Technical, Payroll & Staffing",
    description: "Sentinel offers six integrated facilities management services: housekeeping, pantry management, electrical & technical maintenance, data entry, payroll compliance, and contract staffing across India.",
    path: "/services",
  });

  return (
    <>
      <PageHeader
        path={[{ label: "Home", to: "/" }, { label: "Services" }]}
        title={<>Six services.<br />Zero coordination overhead.</>}
        lede="Most buildings run on three to five vendors. We replace them with one contract and one accountable team — so you stop chasing vendors."
      />

      <section className="bg-concrete py-16 lg:py-24">
        <Container>
          <ul className="grid gap-8">
            {SERVICES.map((svc, i) => (
              <li key={svc.id}>
                <Reveal>
                <Tilt max={3} className="rounded-2xl">
                <Link to={`/services/${svc.slug}`} className={`raised group grid overflow-hidden rounded-2xl bg-white ring-1 ring-ink/[0.06] transition duration-300 hover:shadow-lift md:grid-cols-2 ${i % 2 ? "md:[&>*:first-child]:order-2" : ""}`}>
                  <div className="relative aspect-[16/9] overflow-hidden bg-mist md:aspect-auto md:min-h-[320px]">
                    {svc.image && <img src={svc.image} alt="" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition duration-500 group-hover:scale-[1.04]" />}
                  </div>
                  <div className="flex flex-col justify-center p-8 lg:p-12">
                    <div className="flex items-center gap-4">
                      <span aria-hidden="true" className="flex h-12 w-12 items-center justify-center rounded-xl bg-mist text-ink [&_svg]:h-6 [&_svg]:w-6">{svc.icon}</span>
                      <span className="text-[12.5px] font-bold uppercase tracking-[0.14em] text-steel">0{i + 1} / 06</span>
                    </div>
                    <h2 className="display mt-6 text-[clamp(1.6rem,2.8vw,2.2rem)] text-ink">{svc.title}</h2>
                    <p className="mt-4 max-w-[52ch] text-[16px] leading-relaxed text-steel">{svc.desc}</p>
                    <ul className="mt-5 flex flex-wrap gap-2">
                      {svc.industries.split("·").map((ind) => (
                        <li key={ind} className="rounded-full bg-concrete px-3 py-1 text-[13px] font-medium text-ink ring-1 ring-ink/[0.07]">{ind.trim()}</li>
                      ))}
                    </ul>
                    <span className="mt-7 inline-flex items-center gap-1.5 text-[15px] font-semibold text-brand">Explore {svc.shortTitle.toLowerCase()} <Arrow /></span>
                  </div>
                </Link>
                </Tilt>
                </Reveal>
              </li>
            ))}
          </ul>
        </Container>
      </section>

      <CtaBand
        title="Not sure what you need?"
        text="Most clients come to us with a problem, not a service name. Tell us what's causing friction — we'll recommend the right combination and quote within 4 business hours."
        primary={{ label: "Request a quote", to: "/contact" }}
        secondary={{ label: "WhatsApp us", href: "https://wa.me/919819301704" }}
      />
    </>
  );
}
