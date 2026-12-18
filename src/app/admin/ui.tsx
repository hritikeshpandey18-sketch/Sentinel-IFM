import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { initials, type Status } from "./store";

export const Ico = ({ d, className = "h-5 w-5" }: { d: string; className?: string }) => (
  <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" className={className}><path d={d} /></svg>
);

export const I = {
  dash: "M4 13h6V4H4v9zM14 20h6V11h-6v9zM4 20h6v-3H4v3zM14 4v3h6V4h-6z",
  users: "M16 19v-1a4 4 0 00-4-4H6a4 4 0 00-4 4v1M9 10a3.5 3.5 0 100-7 3.5 3.5 0 000 7zM22 19v-1a4 4 0 00-3-3.9M16 3.1a3.5 3.5 0 010 6.8",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4",
  rupee: "M6 4h12M6 9h12M14 20L7 13h3a4 4 0 000-8",
  plus: "M12 5v14M5 12h14",
  search: "M11 18a7 7 0 100-14 7 7 0 000 14zM20 20l-3.5-3.5",
  dl: "M12 4v11M7 10l5 5 5-5M5 20h14",
  edit: "M4 20h4L19 9l-4-4L4 16v4zM14 6l4 4",
  trash: "M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13",
  x: "M6 6l12 12M18 6L6 18",
  check: "M5 12l5 5L20 7",
  alert: "M12 3l10 18H2L12 3zM12 10v4M12 17.5v.5",
  logout: "M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10",
  globe: "M3 12h18M12 3a14 14 0 010 18M12 3a14 14 0 000 18M12 3a9 9 0 110 18 9 9 0 010-18z",
  menu: "M4 7h16M4 12h16M4 17h16",
  shield: "M12 3l8 4v5c0 5-3.5 8-8 9-4.5-1-8-4-8-9V7l8-4z",
  phone: "M5 4h4l2 5-2.5 1.5a11 11 0 005 5L15 13l5 2v4a2 2 0 01-2 2A16 16 0 013 6a2 2 0 012-2z",
  pin: "M12 21s-7-6-7-11a7 7 0 0114 0c0 5-7 11-7 11zM12 12a2 2 0 100-4 2 2 0 000 4z",
  reset: "M4 4v6h6M20 20v-6h-6M5 15a7 7 0 0012 3M19 9A7 7 0 007 6",
  chevL: "M15 6l-6 6 6 6",
  chevR: "M9 6l6 6-6 6",
};

const AV = ["from-[#2046D0] to-[#1A2E6E]", "from-[#0E7C66] to-[#0B4F43]", "from-[#C2410C] to-[#7C2D12]", "from-[#7C3AED] to-[#4C1D95]", "from-[#0369A1] to-[#0C4A6E]", "from-[#B45309] to-[#78350F]"];
export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const h = [...name].reduce((a, c) => a + c.charCodeAt(0), 0) % AV.length;
  return <span aria-hidden="true" className={`flex shrink-0 items-center justify-center rounded-full bg-gradient-to-br ${AV[h]} font-semibold text-white`} style={{ width: size, height: size, fontSize: size * 0.36 }}>{initials(name)}</span>;
}

export function StatusBadge({ s }: { s: Status }) {
  const t = { Active: "bg-go/10 text-go ring-go/20", "On leave": "bg-hivis/20 text-[#8A5A00] ring-hivis/40", Inactive: "bg-ink/[0.06] text-steel ring-ink/10" }[s];
  return <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[12.5px] font-semibold ring-1 ${t}`}><span className="h-1.5 w-1.5 rounded-full bg-current" />{s}</span>;
}

export function Card({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <div className={`rounded-2xl bg-white ring-1 ring-ink/[0.07] shadow-[0_1px_2px_rgba(12,26,61,0.04),0_8px_24px_-12px_rgba(12,26,61,0.12)] ${className}`}>{children}</div>;
}

export function Stat({ label, value, sub, icon, tone = "brand" }: { label: string; value: ReactNode; sub?: ReactNode; icon: string; tone?: "brand" | "go" | "gold" | "ink" }) {
  const t = { brand: "bg-brand/10 text-brand", go: "bg-go/10 text-go", gold: "bg-hivis/20 text-[#8A5A00]", ink: "bg-ink text-hivis" }[tone];
  return (
    <Card className="p-5 transition-transform duration-200 hover:-translate-y-0.5">
      <div className="flex items-start justify-between">
        <p className="text-[13.5px] font-medium text-steel">{label}</p>
        <span className={`flex h-9 w-9 items-center justify-center rounded-lg ${t}`}><Ico d={icon} className="h-[18px] w-[18px]" /></span>
      </div>
      <p className="display mt-2 text-[1.45rem] text-ink tabular-nums sm:text-[2rem]">{value}</p>
      {sub && <p className="mt-1 text-[13px] text-steel">{sub}</p>}
    </Card>
  );
}

/** Single-series horizontal bars (one hue, no legend needed), with hover tooltip + accessible table. */
export function BarList({ data, title, format = (n: number) => String(n), unit = "" }: { data: { label: string; value: number }[]; title: string; format?: (n: number) => string; unit?: string }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  const [hover, setHover] = useState<number | null>(null);
  return (
    <figure>
      <figcaption className="sr-only">{title}</figcaption>
      <ul className="space-y-3">
        {data.map((d, i) => (
          <li key={d.label} onMouseEnter={() => setHover(i)} onMouseLeave={() => setHover(null)} className="group relative">
            <div className="flex items-baseline justify-between text-[13.5px]">
              <span className="font-medium text-ink">{d.label}</span>
              <span className="tabular-nums text-steel">{format(d.value)}</span>
            </div>
            <div className="mt-1.5 h-2.5 rounded-full bg-mist">
              <div className={`h-full rounded-full transition-[width,background] duration-700 ${hover === i ? "bg-navy-800" : "bg-brand"}`} style={{ width: `${(d.value / max) * 100}%` }} />
            </div>
            {hover === i && (
              <span role="tooltip" className="pointer-events-none absolute -top-9 right-0 z-10 rounded-lg bg-ink px-2.5 py-1.5 text-[12px] font-medium text-white shadow-lg">
                {d.label}: {format(d.value)}{unit}
              </span>
            )}
          </li>
        ))}
      </ul>
      <table className="sr-only"><caption>{title}</caption><tbody>{data.map((d) => <tr key={d.label}><th>{d.label}</th><td>{format(d.value)}</td></tr>)}</tbody></table>
    </figure>
  );
}

export function Modal({ open, onClose, title, children, wide = false }: { open: boolean; onClose: () => void; title: string; children: ReactNode; wide?: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const esc = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", esc);
    ref.current?.querySelector<HTMLElement>("input,select,textarea,button")?.focus();
    return () => document.removeEventListener("keydown", esc);
  }, [open, onClose]);
  if (!open) return null;
  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-6">
      <div className="absolute inset-0 bg-navy-950/50 backdrop-blur-sm" onClick={onClose} />
      <div ref={ref} role="dialog" aria-modal="true" aria-label={title} className={`page-in relative max-h-[92vh] w-full overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl ${wide ? "sm:max-w-[760px]" : "sm:max-w-[480px]"}`}>
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-ink/[0.07] bg-white/95 px-6 py-4 backdrop-blur">
          <h2 className="display text-[1.25rem] text-ink">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close" className="flex h-9 w-9 items-center justify-center rounded-lg text-steel hover:bg-concrete"><Ico d={I.x} /></button>
        </div>
        {children}
      </div>
    </div>,
    document.body,
  );
}

/** Renders above everything (escapes animated/transformed ancestors). */
export const Portal = ({ children }: { children: ReactNode }) => createPortal(children, document.body);

export function Toast({ msg, onDone }: { msg: string; onDone: () => void }) {
  useEffect(() => { if (!msg) return; const t = setTimeout(onDone, 2600); return () => clearTimeout(t); }, [msg, onDone]);
  if (!msg) return null;
  return createPortal(
    <div role="status" className="page-in fixed bottom-6 left-1/2 z-[90] flex -translate-x-1/2 items-center gap-2.5 rounded-xl bg-ink px-4 py-3 text-[14px] font-medium text-white shadow-2xl">
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-go"><Ico d={I.check} className="h-3.5 w-3.5" /></span>{msg}
    </div>,
    document.body,
  );
}

export const inputCls = "min-h-[42px] w-full rounded-xl border border-ink/15 bg-white px-3.5 text-[14.5px] text-ink outline-none transition focus:border-brand focus:ring-4 focus:ring-brand/15";
export const btn = {
  primary: "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-navy-800 to-ink px-4 text-[14px] font-semibold text-white shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_3px_0_#040A20] transition-transform hover:-translate-y-0.5 active:translate-y-[2px]",
  gold: "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-gradient-to-b from-[#F8CB62] to-[#ECAA22] px-4 text-[14px] font-semibold text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.55),0_3px_0_#B57E0E] transition-transform hover:-translate-y-0.5 active:translate-y-[2px]",
  ghost: "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl border border-ink/15 bg-white px-4 text-[14px] font-semibold text-ink transition hover:border-ink/30 hover:bg-concrete",
  danger: "inline-flex min-h-[42px] items-center justify-center gap-2 rounded-xl bg-signal px-4 text-[14px] font-semibold text-white transition hover:bg-[#B91F33]",
};
