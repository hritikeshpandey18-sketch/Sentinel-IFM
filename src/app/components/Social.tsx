import { WA_PATH } from "../constants";

/** Official Sentinel IFM social handles. */
export const SOCIALS = [
  {
    name: "Instagram", handle: "@sentinelifm", href: "https://www.instagram.com/sentinelifm",
    color: "linear-gradient(45deg,#F58529,#DD2A7B 50%,#8134AF 80%,#515BD4)",
    path: "M12 2.2c3.2 0 3.6 0 4.8.1 1.2.1 1.8.2 2.2.4.6.2 1 .5 1.4.9.4.4.7.8.9 1.4.2.4.4 1 .4 2.2.1 1.3.1 1.6.1 4.8s0 3.6-.1 4.8c-.1 1.2-.2 1.8-.4 2.2-.2.6-.5 1-.9 1.4-.4.4-.8.7-1.4.9-.4.2-1 .4-2.2.4-1.3.1-1.6.1-4.8.1s-3.6 0-4.8-.1c-1.2-.1-1.8-.2-2.2-.4-.6-.2-1-.5-1.4-.9-.4-.4-.7-.8-.9-1.4-.2-.4-.4-1-.4-2.2C2.2 15.6 2.2 15.2 2.2 12s0-3.6.1-4.8c.1-1.2.2-1.8.4-2.2.2-.6.5-1 .9-1.4.4-.4.8-.7 1.4-.9.4-.2 1-.4 2.2-.4C8.4 2.2 8.8 2.2 12 2.2zm0 4.6a5.2 5.2 0 100 10.4 5.2 5.2 0 000-10.4zm0 8.6a3.4 3.4 0 110-6.8 3.4 3.4 0 010 6.8zm5.4-9.9a1.2 1.2 0 100 2.4 1.2 1.2 0 000-2.4z",
  },
  {
    name: "Facebook", handle: "Sentinel IFM", href: "https://www.facebook.com/profile.php?id=61593502887663",
    color: "#1877F2",
    path: "M22 12a10 10 0 10-11.6 9.9v-7H7.9V12h2.5V9.8c0-2.5 1.5-3.9 3.8-3.9 1.1 0 2.2.2 2.2.2v2.5h-1.3c-1.2 0-1.6.8-1.6 1.6V12h2.8l-.4 2.9h-2.3v7A10 10 0 0022 12z",
  },
  {
    name: "LinkedIn", handle: "Sentinel Security Services & IFM", href: "https://www.linkedin.com/company/sentinel-security-services-integrated-facility-management-private-limited/",
    color: "#0A66C2",
    path: "M20.4 20.5h-3.6v-5.6c0-1.3 0-3-1.8-3s-2.1 1.4-2.1 2.9v5.7H9.3V9h3.4v1.6c.5-.9 1.6-1.8 3.4-1.8 3.6 0 4.3 2.4 4.3 5.5v6.2zM5.3 7.4a2.1 2.1 0 110-4.2 2.1 2.1 0 010 4.2zM7.1 20.5H3.6V9h3.5v11.5zM22.2 0H1.8C.8 0 0 .8 0 1.7v20.6c0 .9.8 1.7 1.8 1.7h20.4c1 0 1.8-.8 1.8-1.7V1.7C24 .8 23.2 0 22.2 0z",
  },
  {
    name: "WhatsApp", handle: "+91 98193 01704", href: "https://wa.me/919819301704",
    color: "#25D366",
    path: WA_PATH,
  },
];

/** Round icon buttons. `tone="light"` for dark backgrounds. */
export function SocialIcons({ tone = "light", size = 40 }: { tone?: "light" | "dark"; size?: number }) {
  return (
    <ul className="flex flex-wrap items-center gap-2.5">
      {SOCIALS.map((s) => (
        <li key={s.name}>
          <a
            href={s.href} target="_blank" rel="noopener noreferrer" aria-label={`Sentinel IFM on ${s.name}`} title={s.name}
            className={`social group relative flex items-center justify-center overflow-hidden rounded-full transition-transform duration-200 hover:-translate-y-1 ${tone === "light" ? "bg-white/10 text-white ring-1 ring-white/15" : "bg-white text-ink ring-1 ring-ink/10 shadow-[0_2px_0_rgba(12,26,61,0.08)]"}`}
            style={{ width: size, height: size }}
          >
            <span aria-hidden="true" className="absolute inset-0 opacity-0 transition-opacity duration-200 group-hover:opacity-100" style={{ background: s.color }} />
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="currentColor" className="relative h-[45%] w-[45%] transition-colors group-hover:text-white"><path d={s.path} /></svg>
          </a>
        </li>
      ))}
    </ul>
  );
}

/** Larger cards with name + handle, for Contact / Our story pages. */
export function SocialCards() {
  return (
    <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
      {SOCIALS.map((s) => (
        <li key={s.name} className="min-w-0">
          <a href={s.href} target="_blank" rel="noopener noreferrer" className="raised group flex h-full items-center gap-4 rounded-2xl bg-white p-5 ring-1 ring-ink/[0.06] transition-transform duration-200 hover:-translate-y-1">
            <span aria-hidden="true" className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-[0_8px_18px_-8px_rgba(0,0,0,0.45)]" style={{ background: s.color }}>
              <svg viewBox="0 0 24 24" fill="currentColor" className="h-6 w-6"><path d={s.path} /></svg>
            </span>
            <span className="min-w-0">
              <span className="block font-semibold text-ink">{s.name}</span>
              <span className="block truncate text-[13.5px] text-steel">{s.handle}</span>
            </span>
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className="ml-auto h-4 w-4 shrink-0 text-brand transition-transform group-hover:translate-x-0.5"><path d="M4 10h12M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
