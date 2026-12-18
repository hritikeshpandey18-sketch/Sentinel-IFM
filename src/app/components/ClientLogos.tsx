import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Link } from "react-router";
import { CLIENT_LOGOS, CLIENT_SECTORS, type ClientLogo, type ClientSector } from "../clientLogos";
import { Arrow } from "./kit";

/**
 * Client logos as 3D "coins": a raised disc with a metallic rim that flips over (hover, focus or tap)
 * to show the organisation's name on a navy back face. Styles: .coin* in globals.css.
 */
export function Coin({ client, size = 96, flippable = true, decorative = false }: { client: ClientLogo; size?: number; flippable?: boolean; decorative?: boolean }) {
  const [flipped, setFlipped] = useState(false);
  const w = client.wide ? Math.round(size * 1.7) : size;
  const face = (
    <span className="coin-inner" style={{ width: w, height: size }}>
      <span className={`coin-face coin-front ${client.wide ? "coin-wide" : ""}`}>
        <img src={client.src} alt={decorative ? "" : client.name} loading="lazy" decoding="async" draggable={false}
          className={client.wide ? "h-[78%] w-[86%] object-contain" : "h-[92%] w-[92%] rounded-full object-cover"} />
      </span>
      {flippable && (
        <span aria-hidden="true" className={`coin-face coin-back ${client.wide ? "coin-wide" : ""}`}>
          <span className="px-3 text-center leading-tight">
            <span className="block font-semibold text-white" style={{ fontSize: Math.max(10.5, size * 0.12) }}>{client.short}</span>
            <span className="mt-1 block font-bold uppercase tracking-[0.12em] text-hivis" style={{ fontSize: Math.max(8.5, size * 0.085) }}>{client.sector}</span>
          </span>
        </span>
      )}
    </span>
  );
  if (!flippable || decorative) return <span className={`coin ${flippable ? "coin-flip" : ""}`} aria-hidden={decorative || undefined}>{face}</span>;
  return (
    <button type="button" aria-label={client.name} title={client.name} aria-pressed={flipped} onClick={() => setFlipped((f) => !f)}
      className={`coin coin-flip ${flipped ? "is-flipped" : ""}`}>
      {face}
    </button>
  );
}

/** Two rows of coins drifting in opposite directions. Pauses on hover; a static wrapped grid with reduced motion. */
export function ClientMarquee({ size = 92, tone = "light" }: { size?: number; tone?: "light" | "dark" }) {
  const half = Math.ceil(CLIENT_LOGOS.length / 2);
  const rows = [CLIENT_LOGOS.slice(0, half), CLIENT_LOGOS.slice(half)];
  return (
    <div className={`client-marquee space-y-5 ${tone === "dark" ? "is-dark" : ""}`}>
      {rows.map((row, r) => (
        <div key={r} className="marquee-mask overflow-hidden py-3">
          <ul className={`marquee items-center gap-6 ${r % 2 ? "marquee-reverse" : ""}`} style={{ animationDuration: `${row.length * 4.2}s` }}>
            {[...row, ...row].map((c, i) => (
              <li key={i} className={i >= row.length ? "marquee-dup" : ""} aria-hidden={i >= row.length || undefined}>
                <Coin client={c} size={size} decorative={i >= row.length} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
}

/**
 * A 3D ring of every client coin. Spins slowly on its own, can be dragged / swiped (with momentum),
 * and tilts toward the pointer. Coins on the far side show their navy back face with the name.
 * Decorative: the names are also given to screen readers as a plain list.
 */
export function ClientOrbit() {
  const n = CLIENT_LOGOS.length;
  const [size, setSize] = useState(120);
  const stage = useRef<HTMLDivElement>(null);
  const ring = useRef<HTMLDivElement>(null);
  const st = useRef({ angle: 0, vel: 0, tilt: -10, tiltTarget: -10, drag: null as null | { x: number; a: number; t: number; lastX: number }, visible: true });

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 639px)");
    const set = () => setSize(mq.matches ? 64 : 120);
    set(); mq.addEventListener("change", set);
    return () => mq.removeEventListener("change", set);
  }, []);

  const step = 360 / n;
  const radius = Math.round(((size + (size < 80 ? 16 : 28)) * n) / (2 * Math.PI));

  useEffect(() => {
    const s = st.current;
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const io = new IntersectionObserver(([e]) => { s.visible = e.isIntersecting; }, { threshold: 0 });
    if (stage.current) io.observe(stage.current);
    let raf = 0;
    const tick = () => {
      if (s.visible && ring.current) {
        if (!s.drag) {
          s.vel *= 0.95; // momentum after a flick
          s.angle += s.vel + (still ? 0 : -0.09);
        }
        s.tilt += (s.tiltTarget - s.tilt) * 0.08;
        ring.current.style.transform = `translateZ(${-radius}px) rotateX(${s.tilt}deg) rotateY(${s.angle}deg)`;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => { cancelAnimationFrame(raf); io.disconnect(); };
  }, [radius]);

  const down = (e: React.PointerEvent) => {
    (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId);
    st.current.drag = { x: e.clientX, a: st.current.angle, t: performance.now(), lastX: e.clientX };
    st.current.vel = 0;
  };
  const move = (e: React.PointerEvent) => {
    const s = st.current, r = stage.current?.getBoundingClientRect();
    if (r && e.pointerType === "mouse") s.tiltTarget = -10 + ((e.clientY - r.top) / r.height - 0.5) * -14;
    if (!s.drag) return;
    s.vel = (e.clientX - s.drag.lastX) * 0.22;
    s.drag.lastX = e.clientX;
    s.angle = s.drag.a + (e.clientX - s.drag.x) * 0.28;
  };
  const up = () => { st.current.drag = null; };

  return (
    <div>
      <ul className="sr-only">{CLIENT_LOGOS.map((c) => <li key={c.name}>{c.name}</li>)}</ul>
      <div ref={stage} aria-hidden="true" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={up}
        onPointerLeave={() => { st.current.tiltTarget = -10; }}
        className="orbit-stage relative mx-auto cursor-grab touch-pan-y select-none active:cursor-grabbing" style={{ height: size * 2.9 }}>
        <div className="orbit-floor" />
        <div ref={ring} className="orbit-ring">
          {CLIENT_LOGOS.map((c, i) => (
            <div key={c.name} className="orbit-item" style={{ width: size, height: size, margin: `${-size / 2}px 0 0 ${-size / 2}px`, transform: `rotateY(${i * step}deg) translateZ(${radius}px)` }}>
              <span className="coin-face coin-front">
                <img src={c.src} alt="" draggable={false} className={c.wide ? "w-[78%] object-contain" : "h-[92%] w-[92%] rounded-full object-cover"} />
              </span>
              <span className="coin-face coin-back">
                <span className="px-2 text-center font-semibold leading-tight text-white" style={{ fontSize: Math.max(9.5, size * 0.115) }}>{c.short}</span>
              </span>
            </div>
          ))}
        </div>
      </div>
      <p className="mt-2 text-center text-[13px] font-medium text-white/50">Drag or swipe to spin</p>
    </div>
  );
}

/** Overlapping stack of a few client coins for the hero. Fans out on hover. */
export function TrustedStack() {
  const picks = ["LIC", "SBI", "SEBI", "EPFO", "Indian Coast Guard", "DMart"].map((s) => CLIENT_LOGOS.find((c) => c.short === s)!).filter(Boolean);
  return (
    <Link to="/clients" className="group mt-10 inline-flex items-center gap-4 rounded-full py-1.5 pl-1.5 pr-5 ring-1 ring-white/15 backdrop-blur-sm transition hover:bg-white/[0.06] hover:ring-white/30">
      <span className="flex">
        {picks.map((c, i) => (
          <span key={c.short} className="-ml-3 overflow-hidden rounded-full bg-white shadow-[0_6px_14px_-4px_rgba(0,0,0,0.6)] ring-2 ring-navy-950 transition-[margin,transform] duration-300 first:ml-0 group-hover:-ml-1 group-hover:first:ml-0 group-hover:-translate-y-0.5" style={{ zIndex: picks.length - i, transitionDelay: `${i * 25}ms` }}>
            <img src={c.src} alt="" className={`h-10 w-10 ${c.wide ? "object-contain p-1" : "object-cover"}`} />
          </span>
        ))}
      </span>
      <span className="text-left leading-tight">
        <span className="flex items-center gap-1.5 whitespace-nowrap text-[14px] font-semibold text-white">Trusted by 20+ organisations <Arrow className="h-3.5 w-3.5 sm:hidden" /></span>
        <span className="hidden items-center gap-1 text-[12.5px] text-white/60 group-hover:text-hivis sm:flex">Government, defence, banking &amp; corporate <Arrow className="h-3.5 w-3.5" /></span>
      </span>
    </Link>
  );
}

/** Pill tab bar with a highlight that slides to the selected tab. */
export function SlidingTabs<T extends string>({ tabs, value, onChange, label, counts }: { tabs: T[]; value: T; onChange: (t: T) => void; label: string; counts?: Record<string, number> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [pill, setPill] = useState<{ x: number; w: number } | null>(null);
  useLayoutEffect(() => {
    const place = () => {
      const el = wrap.current?.querySelector<HTMLElement>('[aria-selected="true"]');
      if (el) setPill({ x: el.offsetLeft, w: el.offsetWidth });
    };
    place();
    window.addEventListener("resize", place);
    return () => window.removeEventListener("resize", place);
  }, [value]);
  const onKey = (e: React.KeyboardEvent, i: number) => {
    const d = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!d) return;
    e.preventDefault();
    const next = tabs[(i + d + tabs.length) % tabs.length];
    onChange(next);
    requestAnimationFrame(() => wrap.current?.querySelector<HTMLElement>('[aria-selected="true"]')?.focus());
  };
  return (
    <div className="max-w-full overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
      <div ref={wrap} role="tablist" aria-label={label} className="tabbar relative inline-flex gap-1 rounded-full p-1.5">
        {pill && <span aria-hidden="true" className="tabbar-pill absolute bottom-1.5 top-1.5 rounded-full" style={{ left: pill.x, width: pill.w }} />}
        {tabs.map((t, i) => {
          const on = t === value;
          return (
            <button key={t} type="button" role="tab" aria-selected={on} tabIndex={on ? 0 : -1} onClick={() => onChange(t)} onKeyDown={(e) => onKey(e, i)}
              className={`relative z-10 inline-flex min-h-[44px] shrink-0 items-center gap-2 whitespace-nowrap rounded-full px-5 text-[14.5px] font-semibold transition-colors ${on ? "text-white" : "text-ink/70 hover:text-ink"}`}>
              {t}
              {counts && <span className={`rounded-full px-2 py-0.5 text-[11.5px] font-bold tabular-nums transition-colors ${on ? "bg-hivis text-ink" : "bg-ink/[0.07] text-ink/60"}`}>{counts[t]}</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Filterable wall of all client coins, with names underneath. */
export function ClientWall() {
  type Tab = "All" | ClientSector;
  const [tab, setTab] = useState<Tab>("All");
  const tabs: Tab[] = ["All", ...CLIENT_SECTORS];
  const counts = Object.fromEntries(tabs.map((t) => [t, t === "All" ? CLIENT_LOGOS.length : CLIENT_LOGOS.filter((c) => c.sector === t).length]));
  const list = tab === "All" ? CLIENT_LOGOS : CLIENT_LOGOS.filter((c) => c.sector === tab);
  return (
    <div>
      <div className="flex justify-center"><SlidingTabs label="Filter clients by sector" tabs={tabs} value={tab} onChange={setTab} counts={counts} /></div>
      <ul key={tab} role="tabpanel" aria-label={`${tab} clients`} className="mt-12 grid grid-cols-2 gap-x-4 gap-y-10 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
        {list.map((c, i) => (
          <li key={c.name} className="coin-pop flex flex-col items-center text-center" style={{ animationDelay: `${Math.min(i, 14) * 35}ms` }}>
            {/* wide wordmarks are 1.7× as wide as tall, so scale them down to stay inside a 2-up phone column */}
            <span className="flex h-[112px] items-center sm:h-[124px]">
              <span className="sm:hidden"><Coin client={c} size={c.wide ? 84 : 112} /></span>
              <span className="hidden sm:inline"><Coin client={c} size={c.wide ? 100 : 124} /></span>
            </span>
            <span className="mt-4 max-w-[18ch] text-[14px] font-semibold leading-snug text-ink">{c.short}</span>
            <span className="mt-0.5 text-[12px] font-medium text-steel">{c.sector}</span>
          </li>
        ))}
      </ul>
      <p className="mt-10 text-center text-[13.5px] text-steel">Hover or tap a logo to flip it.</p>
    </div>
  );
}
