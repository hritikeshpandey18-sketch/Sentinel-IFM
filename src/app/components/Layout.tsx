import { useState, useEffect, useLayoutEffect, useRef } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router";
import { SERVICES, WA_PATH } from "../constants";
import { Arrow, Btn, Container } from "./kit";
import { LEGAL_NAME } from "../site";
import { FitLogo, Logo } from "./Logo";
import { SocialIcons } from "./Social";

const NAV = [
  { label: "Industries", to: "/industries" },
  { label: "Clients", to: "/clients" },
];

const COMPANY = [
  { label: "About us", to: "/about", note: "Who we are and how we work" },
  { label: "Our story", to: "/our-story", note: "From SNSS Global Services to Sentinel" },
  { label: "Achievements", to: "/achievements", note: "DD National feature, ISO and GeM record" },
  { label: "Compliance", to: "/compliance", note: "ISO, GeM, PF, ESIC and registrations" },
  { label: "Careers", to: "/careers", note: "Jobs with salary by the 7th" },
  { label: "FAQ", to: "/faq", note: "Answers for clients and staff" },
  { label: "Labour Law Assist", to: "/assist", note: "Free labour-law guidance" },
];

const REGISTRATIONS = [
  { k: "CIN", v: "U74999MH2019PTC323363" },
  { k: "GST", v: "27ABBCS8372G1Z2" },
  { k: "MSME", v: "UDYAM-MH-18-0067937" },
  { k: "DIPP", v: "DIPP115148" },
];

const Chevron = ({ open }: { open: boolean }) => (
  <svg aria-hidden="true" viewBox="0 0 12 12" fill="none" stroke="currentColor" strokeWidth={1.8} className={`h-3 w-3 transition-transform ${open ? "rotate-180" : ""}`}><path d="M2 4l4 4 4-4" strokeLinecap="round" strokeLinejoin="round" /></svg>
);

export function Layout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [companyOpen, setCompanyOpen] = useState(false);
  const progressRef = useRef<HTMLDivElement>(null);
  const [fabOpen, setFabOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const fabRef = useRef<HTMLDivElement>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const location = useLocation();
  // The floating contact button would sit on top of form fields on phones, so these pages go without it.
  const showFab = !["/contact", "/careers", "/assist"].includes(location.pathname);

  useEffect(() => { setMenuOpen(false); setServicesOpen(false); setCompanyOpen(false); setFabOpen(false); window.scrollTo(0, 0); }, [location.pathname]);
  useEffect(() => {
    const away = (e: MouseEvent) => { if (fabRef.current && !fabRef.current.contains(e.target as Node)) setFabOpen(false); };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setFabOpen(false); setServicesOpen(false); setCompanyOpen(false); setMenuOpen((open) => { if (open) menuBtnRef.current?.focus(); return false; }); }
    };
    const onScroll = () => {
      setScrolled(window.scrollY > 8);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      progressRef.current?.style.setProperty("--p", String(max > 0 ? Math.min(1, window.scrollY / max) : 0));
    };
    onScroll();
    document.addEventListener("mousedown", away);
    document.addEventListener("keydown", esc);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => { document.removeEventListener("mousedown", away); document.removeEventListener("keydown", esc); window.removeEventListener("scroll", onScroll); };
  }, []);

  // Stop the page scrolling behind the open mobile menu.
  useEffect(() => {
    document.body.style.overflow = menuOpen ? "hidden" : "";
    return () => { document.body.style.overflow = ""; };
  }, [menuOpen]);

  // Header nav tabs: a white "glide" pill slides under the hovered tab and rests on the current page's tab.
  const navRef = useRef<HTMLDivElement>(null);
  const [glide, setGlide] = useState({ x: 0, w: 0, show: false });
  const glideTo = (el: HTMLElement | null | undefined) =>
    setGlide((g) => (el ? { x: el.offsetLeft, w: el.offsetWidth, show: true } : { ...g, show: false }));
  const glideHome = () => glideTo(navRef.current?.querySelector<HTMLElement>("[data-active='true']"));
  useLayoutEffect(() => {
    glideHome();
    document.fonts?.ready.then(glideHome); // tab widths change once the web font arrives
    window.addEventListener("resize", glideHome);
    return () => window.removeEventListener("resize", glideHome);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [location.pathname]);

  const servicesActive = location.pathname.startsWith("/services");
  const companyActive = COMPANY.some((c) => location.pathname === c.to);
  const tab = (active: boolean) =>
    `relative z-10 flex items-center gap-1.5 rounded-full px-4 py-2.5 text-[15px] font-semibold transition-colors ${active ? "text-ink" : "text-ink/60 hover:text-ink"}`;
  const ActiveDot = () => <span aria-hidden="true" className="absolute bottom-[3px] left-1/2 h-[5px] w-[5px] -translate-x-1/2 rounded-full bg-hivis shadow-[0_0_6px_#F5B731]" />;

  return (
    <div className="flex min-h-screen flex-col bg-white text-ink">
      <a href="#main-content" className="sr-only focus:not-sr-only focus:fixed focus:left-2 focus:top-2 focus:z-[100] focus:rounded-md focus:bg-hivis focus:px-4 focus:py-3 focus:text-sm focus:font-bold focus:text-ink">
        Skip to main content
      </a>

      {/* Utility bar */}
      <div className="hidden bg-navy-950 text-[13px] text-white/70 lg:block">
        <Container className="flex items-center justify-between py-2.5">
          <p className="flex items-center gap-2">
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-hivis" />
            ISO 9001 · 14001 · 45001 · 27001 certified &nbsp;·&nbsp; GeM empanelled &nbsp;·&nbsp; Since 1999
          </p>
          <div className="flex items-center gap-6">
            <SocialIcons size={26} />
            <span aria-hidden="true" className="h-3 w-px bg-white/20" />
            <a href="mailto:info@sentinelifm.com" className="transition-colors hover:text-white">info@sentinelifm.com</a>
            <span aria-hidden="true" className="h-3 w-px bg-white/20" />
            <a href="tel:+919819301704" className="font-medium text-white transition-colors hover:text-hivis">+91 98193 01704</a>
            <span aria-hidden="true" className="h-3 w-px bg-white/20" />
            <Link to="/login" className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 font-semibold text-white ring-1 ring-white/15 transition hover:bg-hivis hover:text-ink">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-3.5 w-3.5"><path d="M15 4h4v16h-4M10 8l4 4-4 4M14 12H4" strokeLinecap="round" strokeLinejoin="round" /></svg>
              Login
            </Link>
          </div>
        </Container>
      </div>

      <header className={`sticky top-0 z-50 border-b bg-white/95 backdrop-blur-md transition-shadow ${scrolled ? "border-ink/10 shadow-[0_8px_30px_-12px_rgba(12,26,61,0.18)]" : "border-ink/[0.06]"}`}>
        <Container className={`flex items-center justify-between gap-6 transition-[height] duration-300 h-[96px] sm:h-[108px] ${scrolled ? "lg:h-[92px] xl:h-[100px]" : "lg:h-[104px] xl:h-[128px]"}`}>
          <Link to="/" className="flex shrink-0 items-center" aria-label="Sentinel IFM home">
            <span className="sm:hidden"><Logo size={42} plate /></span>
            <span className="hidden sm:inline-flex lg:hidden"><Logo size={54} full /></span>
            <span className="hidden lg:inline-flex xl:hidden"><Logo size={scrolled ? 44 : 50} plate /></span>
            <span className="hidden xl:inline-flex"><Logo size={scrolled ? 52 : 64} full /></span>
          </Link>

          <nav aria-label="Main" className="hidden items-center gap-4 lg:flex">
            <div ref={navRef} className="relative flex items-center gap-0.5 rounded-full bg-concrete p-1 shadow-[inset_0_1px_3px_rgba(12,26,61,0.07)] ring-1 ring-ink/[0.06]" onMouseLeave={glideHome}>
            <span aria-hidden="true" className="navbar-glide" style={{ left: glide.x, width: glide.w, opacity: glide.show ? 1 : 0 }} />
            <div
              className="relative"
              data-active={servicesActive}
              onMouseEnter={(e) => { setServicesOpen(true); glideTo(e.currentTarget); }}
              onMouseLeave={() => setServicesOpen(false)}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setServicesOpen(false); }}
            >
              <Link
                to="/services"
                aria-haspopup="true"
                aria-expanded={servicesOpen}
                onFocus={() => setServicesOpen(true)}
                className={tab(servicesActive)}
              >
                Services <Chevron open={servicesOpen} />
                {servicesActive && <ActiveDot />}
              </Link>
              {servicesOpen && (
                <div className="drop-in absolute left-0 top-full z-50 w-[640px] pt-4">
                  <div className="overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-lift">
                    <ul className="grid grid-cols-2 gap-1 p-3">
                      {SERVICES.map((s) => (
                        <li key={s.slug}>
                          <Link to={`/services/${s.slug}`} className="flex gap-3.5 rounded-xl p-3 transition-colors hover:bg-concrete">
                            <span aria-hidden="true" className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-mist text-ink [&_svg]:h-5 [&_svg]:w-5">{s.icon}</span>
                            <span>
                              <span className="block text-[15px] font-semibold text-ink">{s.title}</span>
                              <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-steel">{s.outcome}</span>
                            </span>
                          </Link>
                        </li>
                      ))}
                    </ul>
                    <Link to="/services" className="group flex items-center justify-between border-t border-ink/[0.07] bg-concrete px-6 py-4 text-[14px] font-semibold text-ink hover:bg-mist">
                      <span>Integrated facilities management — one contract, one SLA</span>
                      <span className="flex items-center gap-1.5 text-brand">All services <Arrow /></span>
                    </Link>
                  </div>
                </div>
              )}
            </div>
            {NAV.map((l) => {
              const active = location.pathname === l.to;
              return (
                <NavLink key={l.to} to={l.to} data-active={active} onMouseEnter={(e) => glideTo(e.currentTarget)} onFocus={(e) => glideTo(e.currentTarget)} className={tab(active)}>
                  {l.label}{active && <ActiveDot />}
                </NavLink>
              );
            })}
            <div
              className="relative"
              data-active={companyActive}
              onMouseEnter={(e) => { setCompanyOpen(true); glideTo(e.currentTarget); }}
              onMouseLeave={() => setCompanyOpen(false)}
              onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setCompanyOpen(false); }}
            >
              <button
                type="button"
                aria-haspopup="true"
                aria-expanded={companyOpen}
                onClick={() => setCompanyOpen((o) => !o)}
                className={tab(companyActive)}
              >
                Company <Chevron open={companyOpen} />
                {companyActive && <ActiveDot />}
              </button>
              {companyOpen && (
                <div className="absolute right-0 top-full z-50 w-[340px] pt-4">
                  <ul className="drop-in overflow-hidden rounded-2xl border border-ink/10 bg-white p-2 shadow-lift">
                    {COMPANY.map((c) => (
                      <li key={c.to}>
                        <Link to={c.to} className="group flex items-center justify-between gap-3 rounded-xl px-4 py-3 transition-colors hover:bg-concrete">
                          <span>
                            <span className="block text-[15px] font-semibold text-ink">{c.label}</span>
                            <span className="block text-[13px] text-steel">{c.note}</span>
                          </span>
                          <Arrow className="h-4 w-4 text-brand opacity-0 transition-opacity group-hover:opacity-100" />
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Btn to="/contact" variant="dark" className="!min-h-[46px] px-6">Request a proposal</Btn>
            </div>
          </nav>

          <button
            ref={menuBtnRef}
            type="button"
            className="-mr-2 flex h-11 w-11 items-center justify-center rounded-lg hover:bg-concrete lg:hidden"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
          >
            <span className="flex w-5 flex-col gap-[5px]" aria-hidden="true">
              <span className={`h-[2px] rounded bg-ink transition-transform ${menuOpen ? "translate-y-[7px] rotate-45" : ""}`} />
              <span className={`h-[2px] rounded bg-ink transition-opacity ${menuOpen ? "opacity-0" : ""}`} />
              <span className={`h-[2px] rounded bg-ink transition-transform ${menuOpen ? "-translate-y-[7px] -rotate-45" : ""}`} />
            </span>
          </button>
        </Container>

        <div aria-hidden="true" className="absolute inset-x-0 -bottom-px h-[2px] overflow-hidden">
          <div ref={progressRef} className="scroll-progress h-full bg-gradient-to-r from-hivis via-brand to-hivis" />
        </div>

        {menuOpen && (
          <div id="mobile-menu" className="max-h-[calc(100dvh-96px)] overflow-y-auto sm:max-h-[calc(100dvh-108px)] border-t border-ink/10 bg-white lg:hidden">
            <Container className="flex flex-col py-3">
              <button
                type="button"
                onClick={() => setServicesOpen(!servicesOpen)}
                aria-expanded={servicesOpen}
                className="flex min-h-[52px] items-center justify-between border-b border-ink/[0.07] px-1 text-left text-[16px] font-semibold text-ink/80"
              >
                Services <Chevron open={servicesOpen} />
              </button>
              {servicesOpen && (
                <ul className="border-b border-ink/10 py-2">
                  <li><Link to="/services" className="flex min-h-[44px] items-center pl-3 text-[15px] font-semibold text-brand">All services</Link></li>
                  {SERVICES.map((s) => (
                    <li key={s.slug}>
                      <Link to={`/services/${s.slug}`} className="flex min-h-[44px] items-center gap-3 rounded-lg pl-3 text-[15px] text-ink/80 hover:bg-concrete">
                        <span aria-hidden="true" className="text-ink/60 [&_svg]:h-5 [&_svg]:w-5">{s.icon}</span>{s.title}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
              {[...NAV, ...COMPANY, { label: "Contact", to: "/contact" }, { label: "Login", to: "/login" }].map((l) => {
                const active = location.pathname === l.to;
                return (
                  <Link key={l.to} to={l.to} aria-current={active ? "page" : undefined}
                    className={`group relative flex min-h-[52px] items-center justify-between border-b border-ink/[0.07] px-1 text-[16px] font-semibold transition-colors ${active ? "text-ink" : "text-ink/80 active:bg-concrete"}`}>
                    <span className="flex items-center gap-3">{active && <span aria-hidden="true" className="h-5 w-1 rounded-full bg-hivis" />}{l.label}</span>
                    <Arrow className="h-4 w-4 text-ink/30" />
                  </Link>
                );
              })}
              <Btn to="/contact" className="mt-5 w-full">Request a proposal</Btn>
              <a href="tel:+919819301704" className="mt-3 text-center text-[14px] font-medium text-steel">or call +91 98193 01704</a>
              <div className="mb-3 mt-5 flex justify-center"><SocialIcons tone="dark" size={44} /></div>
            </Container>
          </div>
        )}
      </header>

      <main id="main-content" className="flex-1"><div key={location.pathname} className="page-in"><Outlet /></div></main>

      <footer className="relative overflow-hidden bg-navy-950 text-white">
        <div aria-hidden="true" className="h-[3px] bg-gradient-to-r from-hivis via-hivis/60 to-transparent" />
        {/* Extra bottom room on phones so the floating contact button doesn't cover the last row of links. */}
        <Container className={`pt-16 lg:pt-20 ${showFab ? "pb-24 sm:pb-10" : "pb-10"}`}>
          <div className="grid gap-12 border-b border-white/10 pb-14 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1.25fr_1.25fr]">
            <div>
              <Link to="/" aria-label="Sentinel IFM home" className="group block rounded-2xl"><FitLogo size={46} full tone="light" boxClassName="rounded-2xl bg-white/[0.06] px-5 py-4 ring-1 ring-white/[0.12] shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_40px_-20px_rgba(0,0,0,0.6)] backdrop-blur-sm transition group-hover:bg-white/[0.09]" /></Link>
              <p className="mt-6 max-w-[36ch] text-[15px] leading-relaxed text-white/65">
                Integrated facilities management for corporate and government India — housekeeping, pantry, technical, payroll and staffing under one accountable contract.
              </p>
              <dl className="mt-7 grid gap-1.5 text-[12.5px]">
                {REGISTRATIONS.map((r) => (
                  <div key={r.k} className="flex gap-3">
                    <dt className="w-12 shrink-0 font-semibold text-white/80">{r.k}</dt>
                    <dd className="font-mono text-white/50">{r.v}</dd>
                  </div>
                ))}
              </dl>
              <p className="mt-8 text-[13px] font-bold uppercase tracking-[0.14em] text-hivis">Follow us</p>
              <div className="mt-4"><SocialIcons size={42} /></div>
            </div>

            <nav aria-label="Company">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-hivis">Company</h2>
              <ul className="mt-5 space-y-0.5">
                {[["About us", "/about"], ["Our story", "/our-story"], ["Achievements", "/achievements"], ["Industries", "/industries"], ["Clients", "/clients"], ["Compliance", "/compliance"], ["Careers", "/careers"], ["FAQ", "/faq"], ["Contact", "/contact"], ["Labour Law Assist", "/assist"]].map(([label, to]) => (
                  <li key={to}><Link to={to} className="inline-flex min-h-[34px] items-center text-[15px] text-white/65 transition-colors hover:text-white">{label}</Link></li>
                ))}
              </ul>
            </nav>

            <nav aria-label="Services">
              <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-hivis">Services</h2>
              <ul className="mt-5 space-y-0.5">
                {SERVICES.map((s) => (
                  <li key={s.slug}>
                    <Link to={`/services/${s.slug}`} className="inline-flex min-h-[34px] items-center text-[15px] text-white/65 transition-colors hover:text-white">{s.title}</Link>
                  </li>
                ))}
              </ul>
            </nav>

            <div>
              <h2 className="text-[13px] font-bold uppercase tracking-[0.14em] text-hivis">Corporate office</h2>
              <address className="mt-5 text-[15px] not-italic leading-relaxed text-white/65">
                409, Sej Plaza, Marve Road<br />Malad (W), Mumbai 400064<br />Maharashtra, India
              </address>
              <ul className="mt-5 space-y-1 text-[15px]">
                <li><a href="mailto:info@sentinelifm.com" className="inline-flex min-h-[34px] items-center font-medium text-white transition-colors hover:text-hivis">info@sentinelifm.com</a></li>
                <li><a href="tel:+919819301704" className="inline-flex min-h-[34px] items-center font-medium text-white transition-colors hover:text-hivis">+91 98193 01704</a></li>
              </ul>
              <p className="mt-4 text-[14px] text-white/50">Regional offices: Pune · Ahmedabad · Bhopal</p>
            </div>
          </div>

          <div className="flex flex-col gap-4 pt-8 text-[13px] text-white/45 md:flex-row md:items-center md:justify-between">
            <p>© {new Date().getFullYear()} Sentinel IFM. Registered as {LEGAL_NAME}. All rights reserved.</p>
            <div className="flex flex-wrap gap-x-6">
              <Link to="/privacy" className="inline-flex min-h-[40px] items-center hover:text-white">Privacy policy</Link>
              <Link to="/terms" className="inline-flex min-h-[40px] items-center hover:text-white">Terms of service</Link>
              <Link to="/login" className="inline-flex min-h-[40px] items-center hover:text-white">Staff login</Link>
            </div>
          </div>
        </Container>
      </footer>

      {showFab && !menuOpen && <div ref={fabRef} className="fixed bottom-5 right-5 z-50 flex flex-col items-end gap-3">
        {fabOpen && (
          <>
            <Link to="/assist" className="flex min-h-[48px] items-center gap-2 rounded-full bg-white px-5 text-sm font-semibold text-ink shadow-lift ring-1 ring-ink/10 hover:bg-concrete">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-4 w-4"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" /></svg>
              Ask Labour Law Assist
            </Link>
            <a href="https://wa.me/919819301704" target="_blank" rel="noopener noreferrer" className="flex min-h-[48px] items-center gap-2 rounded-full bg-[#25D366] px-5 text-sm font-semibold text-ink shadow-lift">
              <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="h-4 w-4"><path d={WA_PATH} /></svg>
              WhatsApp us
            </a>
          </>
        )}
        <button
          type="button"
          onClick={() => setFabOpen((o) => !o)}
          aria-label="Contact options"
          aria-expanded={fabOpen}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-ink text-white shadow-lift ring-4 ring-white transition-transform hover:scale-105"
        >
          {fabOpen
            ? <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2.5} className="h-5 w-5"><path d="M18 6L6 18M6 6l12 12" /></svg>
            : <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} className="h-6 w-6"><path d="M21 12c0 4.4-4 8-9 8a9.9 9.9 0 01-4.3-.9L3 20l1.4-3.7C3.5 15 3 13.6 3 12c0-4.4 4-8 9-8s9 3.6 9 8z" /></svg>}
        </button>
      </div>}
    </div>
  );
}
