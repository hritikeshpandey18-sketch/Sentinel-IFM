import { Link } from "react-router";
import type { MouseEvent, ReactNode } from "react";
import { Reveal, Tilt } from "./fx";

/** Shared building blocks for the Sentinel corporate design system. Tokens live in src/styles/tailwind.css. */

export function Container({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1280px] px-5 sm:px-8 ${className}`}>{children}</div>;
}

type BtnProps = {
  children: ReactNode;
  to?: string;
  href?: string;
  variant?: "primary" | "dark" | "ghost" | "ghost-light";
  className?: string;
  type?: "button" | "submit";
  onClick?: () => void;
  disabled?: boolean;
  external?: boolean;
};

export const Arrow = ({ className = "h-4 w-4" }: { className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth={2} className={`${className} transition-transform group-hover:translate-x-0.5`}>
    <path d="M4 10h12M11 5l5 5-5 5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
);

// Magnetic pull: on mouse devices the button leans a few pixels toward the cursor (see .btn-magnet).
let finePointer: boolean | null = null;
const isFine = () => (finePointer ??= typeof window !== "undefined" && window.matchMedia("(hover: hover) and (pointer: fine)").matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches);
const magnet = {
  onMouseMove: (e: MouseEvent<HTMLElement>) => {
    if (!isFine()) return;
    const el = e.currentTarget, r = el.getBoundingClientRect();
    el.style.setProperty("--bx", `${((e.clientX - r.left) / r.width - 0.5) * 10}px`);
    el.style.setProperty("--by", `${((e.clientY - r.top) / r.height - 0.5) * 8}px`);
  },
  onMouseLeave: (e: MouseEvent<HTMLElement>) => { e.currentTarget.style.setProperty("--bx", "0px"); e.currentTarget.style.setProperty("--by", "0px"); },
};

/** primary = gold fill with navy text. dark = navy fill. ghost variants are outlined for light / dark surfaces. */
export function Btn({ children, to, href, variant = "primary", className = "", type = "button", onClick, disabled, external }: BtnProps) {
  const base =
    "btn-magnet group relative inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full px-7 text-[15px] font-semibold tracking-[0.005em] transition-[background,color,box-shadow,border-color,translate] duration-200 hover:-translate-y-0.5 active:translate-y-[3px] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0";
  // 3D buttons: a solid "base" shadow under the face, which shrinks as the button is pressed.
  const look = {
    primary: "btn-shine bg-gradient-to-b from-[#F8CB62] to-[#ECAA22] text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_4px_0_#B57E0E,0_12px_24px_-8px_rgba(236,170,34,0.7)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_6px_0_#B57E0E,0_18px_30px_-8px_rgba(236,170,34,0.75)] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.4),0_1px_0_#B57E0E,0_4px_10px_-4px_rgba(236,170,34,0.6)]",
    dark: "bg-gradient-to-b from-navy-800 to-ink text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_4px_0_#040A20,0_12px_24px_-8px_rgba(12,26,61,0.7)] hover:shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_6px_0_#040A20,0_18px_30px_-8px_rgba(12,26,61,0.7)] active:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_0_#040A20]",
    ghost: "border border-ink/15 bg-gradient-to-b from-white to-concrete text-ink shadow-[inset_0_1px_0_#fff,0_3px_0_rgba(12,26,61,0.14),0_10px_20px_-10px_rgba(12,26,61,0.3)] hover:border-ink/30 active:shadow-[0_1px_0_rgba(12,26,61,0.14)]",
    "ghost-light": "border border-white/25 bg-white/[0.07] text-white backdrop-blur-md shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_4px_0_rgba(0,0,0,0.35)] hover:border-white/50 hover:bg-white/[0.12] active:shadow-[0_1px_0_rgba(0,0,0,0.35)]",
  }[variant];
  const cls = `${base} ${look} ${className}`;
  if (to) return <Link to={to} className={cls} {...magnet}>{children}</Link>;
  if (href) return <a href={href} className={cls} {...magnet} {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}>{children}</a>;
  return <button type={type} onClick={onClick} disabled={disabled} className={cls} {...magnet}>{children}</button>;
}

/** Two-letter service code, shown as a monogram tile. */
export function Code({ children, tone = "hivis" }: { children: ReactNode; tone?: "hivis" | "ink" | "outline" }) {
  const t = {
    hivis: "bg-gradient-to-br from-navy-800 to-ink text-hivis ring-1 ring-white/10",
    ink: "bg-ink text-white",
    outline: "border border-ink/15 bg-white text-ink",
  }[tone];
  return (
    <span aria-hidden="true" className={`display inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl text-[15px] !tracking-[0.02em] ${t}`}>
      {children}
    </span>
  );
}

export type Crumb = { label: string; to?: string };

/** Page header: breadcrumb, title, optional framed image on a navy gradient. */
export function PageHeader({
  path, title, lede, image, imageAlt = "", imageRatio = 4 / 3, cropTop = 0, children,
}: {
  path: Crumb[]; title: ReactNode; lede?: ReactNode; image?: string; imageAlt?: string;
  /** width / height of the image file. The frame uses it, so the picture is never cropped at the sides. */
  imageRatio?: number;
  /** Fraction (0-1) of the image height to trim from the top, e.g. to hide text baked into the picture. */
  cropTop?: number;
  children?: ReactNode;
}) {
  const wide = !!image && imageRatio >= 2.3; // panoramic banners go full-width under the title
  return (
    <header className="relative overflow-hidden bg-gradient-to-br from-navy-950 via-ink to-navy-800 text-white">
      <div aria-hidden="true" className="grid-texture absolute inset-0 [mask-image:radial-gradient(ellipse_at_top_right,black,transparent_70%)]" />
      <div aria-hidden="true" className="orb absolute -right-40 -top-40 h-[480px] w-[480px] rounded-full bg-brand/25 blur-3xl" />
      <div aria-hidden="true" className="orb absolute -bottom-48 left-1/4 h-[360px] w-[360px] rounded-full bg-hivis/10 blur-3xl [animation-delay:-6s]" />
      <Container className={`relative grid gap-12 pb-20 pt-12 sm:pt-16 lg:pb-24 ${image && !wide ? "lg:grid-cols-[1.1fr_0.9fr] lg:items-center lg:gap-16" : ""}`}>
        <div className="rise">
          <nav aria-label="Breadcrumb" className="mb-8 text-[13px] font-medium text-white/60">
            <ol className="flex flex-wrap items-center gap-x-2">
              {path.map((c, i) => (
                <li key={c.label} className="flex items-center gap-x-2">
                  {i > 0 && <span aria-hidden="true" className="text-white/30">/</span>}
                  {c.to ? <Link to={c.to} className="inline-flex min-h-[32px] items-center underline-offset-4 hover:text-white hover:underline">{c.label}</Link> : <span aria-current="page" className="text-hivis">{c.label}</span>}
                </li>
              ))}
            </ol>
          </nav>
          <h1 className="display max-w-[20ch] text-[clamp(2.4rem,5.4vw,4.2rem)]">{title}</h1>
          {lede && <p className="mt-6 max-w-[60ch] text-[18px] leading-relaxed text-white/75">{lede}</p>}
          {children}
        </div>
        {image && (
          <div className="rise relative [animation-delay:120ms]">
            <Tilt max={5} className="rounded-2xl">
            <div className="overflow-hidden rounded-2xl bg-concrete shadow-[0_30px_80px_-20px_rgba(0,0,0,0.6)] ring-1 ring-white/10" style={{ aspectRatio: imageRatio / (1 - cropTop) }}>
              <img src={image} alt={imageAlt} width={1200} height={Math.round(1200 / imageRatio)} decoding="async" fetchPriority="high" className="img-grade h-full w-full object-cover" style={{ objectPosition: cropTop ? "bottom" : "center" }} />
            </div>
            </Tilt>
          </div>
        )}
      </Container>
    </header>
  );
}

/** Closing call to action: navy panel with gold primary button. */
export function CtaBand({ title, text, primary, secondary }: { title: string; text?: string; primary: { label: string; to: string }; secondary?: { label: string; href: string } }) {
  return (
    <section className="bg-white py-16 lg:py-24">
      <Container>
        <Reveal>
        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-navy-800 to-ink px-7 py-12 text-white shadow-lift sm:px-12 lg:px-16 lg:py-16">
          <div aria-hidden="true" className="grid-texture absolute inset-0 opacity-70" />
          <div aria-hidden="true" className="orb absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-hivis/20 blur-3xl" />
          <div className="relative flex flex-col gap-8 lg:flex-row lg:items-center lg:justify-between">
            <div className="max-w-[36ch]">
              <h2 className="display text-[clamp(1.9rem,3.6vw,2.9rem)]">{title}</h2>
              {text && <p className="mt-4 max-w-[52ch] text-[17px] leading-relaxed text-white/75">{text}</p>}
            </div>
            <div className="flex flex-wrap gap-3">
              <Btn to={primary.to} className="!min-h-[54px] px-8">{primary.label}<Arrow /></Btn>
              {secondary && <Btn href={secondary.href} variant="ghost-light" className="!min-h-[54px] px-8" external={secondary.href.startsWith("http")}>{secondary.label}</Btn>}
            </div>
          </div>
        </div>
        </Reveal>
      </Container>
    </section>
  );
}

/** Section title with optional eyebrow and intro. */
export function SectionTitle({ title, intro, eyebrow, light = false, center = false, className = "" }: { title: ReactNode; intro?: ReactNode; eyebrow?: string; light?: boolean; center?: boolean; className?: string }) {
  return (
    <Reveal className={`${center ? "mx-auto text-center" : ""} ${className}`}>
      {eyebrow && <p className={`eyebrow mb-4 ${light ? "eyebrow-light" : ""} ${center ? "justify-center" : ""}`}>{eyebrow}</p>}
      <h2 className={`display max-w-[22ch] text-[clamp(1.9rem,3.8vw,3rem)] ${center ? "mx-auto" : ""} ${light ? "text-white" : "text-ink"}`}>{title}</h2>
      {intro && <p className={`mt-5 max-w-[62ch] text-[17px] leading-relaxed ${center ? "mx-auto" : ""} ${light ? "text-white/70" : "text-steel"}`}>{intro}</p>}
    </Reveal>
  );
}
