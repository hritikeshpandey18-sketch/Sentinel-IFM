import { useLayoutEffect, useRef, useState, type ComponentProps } from "react";
import globeSrc from "../../assets/images/sentinel-globe.png";
import globeLightSrc from "../../assets/images/sentinel-globe-light.png";
import wordSrc from "../../assets/images/sentinel-word.svg";
import wordLightSrc from "../../assets/images/sentinel-word-light.svg";

/**
 * Sentinel brand lockup, modelled on the company letterhead:
 *
 *   SENTINEL                      |  (globe)  SNSS
 *   ─────────── (red rule)        |           Global Services
 *   SECURITY & INTEGRATED FACILITY|           Private Limited
 *   MANAGEMENT SOLUTION PVT. LTD. |  ─────────── (red rule)
 *   [ Formerly known as         ] |  SPICK-N-SPAN SERVICES
 *   [ SNSS Global Services ...  ] |
 *
 * Transparent background everywhere. `tone="light"` is the version for dark (navy) backgrounds.
 * `full` adds the SNSS block; `plate` the blue "formerly known as" plate. Text is live, so it stays sharp.
 */
/**
 * The full lockup has a fixed natural width (no-wrap text), which is wider than a phone screen
 * at the sizes used in page content. FitLogo scales the whole lockup down, as one picture, to
 * the width of its container, and never scales it up. `align` sets which edge it hugs.
 * `boxClassName` styles a box drawn around the logo that scales with it (e.g. the footer badge).
 *
 * The outer span is `w-0 min-w-full` so it adds no width to its parent's intrinsic size: without
 * that, a grid/flex parent would grow to the logo's natural width and there'd be nothing to fit to.
 */
export function FitLogo({ align = "start", boxClassName = "", ...props }: ComponentProps<typeof Logo> & { align?: "start" | "center"; boxClassName?: string }) {
  const outer = useRef<HTMLSpanElement>(null);
  const inner = useRef<HTMLSpanElement>(null);
  const [fit, setFit] = useState({ scale: 1, height: 0 });
  useLayoutEffect(() => {
    const o = outer.current, i = inner.current;
    if (!o || !i) return;
    const measure = () => {
      // offsetWidth/Height ignore transforms, so this is always the natural size.
      const scale = Math.min(1, o.clientWidth / i.offsetWidth || 1);
      setFit((f) => (Math.abs(f.scale - scale) < 0.001 && f.height === i.offsetHeight ? f : { scale, height: i.offsetHeight }));
    };
    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(o);
    ro.observe(i);
    return () => ro.disconnect();
  }, []);
  return (
    <span ref={outer} className={`flex w-0 min-w-full items-start ${align === "center" ? "justify-center" : "justify-start"}`} style={fit.scale < 1 ? { height: fit.height * fit.scale } : undefined}>
      <span ref={inner} className={`inline-flex shrink-0 ${boxClassName}`} style={fit.scale < 1 ? { transform: `scale(${fit.scale})`, transformOrigin: align === "center" ? "top center" : "top left" } : undefined}>
        <Logo {...props} />
      </span>
    </span>
  );
}

const GLOBE_RATIO = 486 / 438; // width / height of sentinel-globe.png
const RED = "#D7263D";

const WORD_RATIO = 1698 / 277; // traced brand wordmark (sentinel-word.svg viewBox)

export function Logo({ size = 52, full = false, plate = full, animate = true, tone = "dark", globe = true }: { size?: number; full?: boolean; plate?: boolean; animate?: boolean; tone?: "dark" | "light"; globe?: boolean }) {
  const tag = Math.max(8.5, size * 0.15); // never below ~8.5px so the tagline stays readable
  const light = tone === "light";
  const ink = light ? "#FFFFFF" : "#0C1A3D";
  const blue = light ? "#C9D6FF" : "#1A31A3";
  const Globe = ({ h }: { h: number }) => (
    <img src={light ? globeLightSrc : globeSrc} alt="" width={Math.round(h * GLOBE_RATIO)} height={Math.round(h)} decoding="async" className="block shrink-0" style={{ width: h * GLOBE_RATIO, height: h }} />
  );
  return (
    <span className={`logo inline-flex items-center select-none ${animate ? "logo-anim" : ""}`} aria-hidden="true">
      {/* SENTINEL block */}
      <span className="flex flex-col items-stretch leading-none">
        <span className="logo-word block" style={{ filter: light ? "drop-shadow(0 1px 0 rgba(0,0,0,0.25))" : "drop-shadow(0 1px 0 rgba(10,25,90,0.22))" }}>
          <img src={light ? wordLightSrc : wordSrc} alt="" draggable={false} decoding="async" className="block max-w-none" style={{ height: size * 0.5, width: size * 0.5 * WORD_RATIO }} />
        </span>
        <span className="logo-rule mt-[4px] block h-[2px] w-full origin-left" style={{ background: RED }} />
        <span className="mt-[4px] block whitespace-nowrap text-center font-bold uppercase" style={{ color: blue, fontSize: tag, letterSpacing: "0.01em", lineHeight: 1.18 }}>
          Security &amp; Integrated Facility<br />Management Solution Pvt. Ltd.
        </span>
        {plate && (
          <span
            className="logo-plate relative mt-[5px] block overflow-hidden whitespace-nowrap rounded-[5px] px-2 py-[3px] text-center font-semibold text-white"
            style={{
              fontSize: tag, lineHeight: 1.22, letterSpacing: "0.01em",
              background: "linear-gradient(180deg,#3D6BF0 0%,#1E3BC0 60%,#162E9E 100%)",
              boxShadow: light ? "inset 0 1px 0 rgba(255,255,255,0.35), 0 0 0 1px rgba(255,255,255,0.15)" : "inset 0 1px 0 rgba(255,255,255,0.35), 0 2px 0 #0F2170, 0 4px 10px -2px rgba(22,46,158,0.45)",
            }}
          >
            Formerly known as<br /><span className="text-[#FFE27A]">SNSS Global Services Private Limited</span>
          </span>
        )}
      </span>

      {(full || globe) && <span className="mx-3 block w-[2px] self-stretch rounded" style={{ background: light ? "rgba(255,255,255,0.35)" : "#1A31A3" }} />}

      {/* SNSS block (globe) */}
      {full ? (
        <span className="flex flex-col leading-none">
          <span className="flex items-center gap-1.5">
            <span className="logo-globe"><Globe h={size * 0.95} /></span>
            <span className="flex flex-col">
              <span className="font-display" style={{ color: light ? "#6FB4FF" : "#1F7BE0", fontSize: size * 0.52, fontWeight: 800, lineHeight: 0.9, letterSpacing: "-0.01em" }}>SNSS</span>
              <span className="whitespace-nowrap font-semibold" style={{ color: light ? "rgba(255,255,255,0.85)" : ink, fontSize: Math.max(9, size * 0.18), lineHeight: 1.15 }}>Global Services<br />Private Limited</span>
            </span>
          </span>
          <span className="mt-[5px] block h-[2px] w-full" style={{ background: RED }} />
          <span className="mt-[4px] block whitespace-nowrap text-center font-display font-extrabold uppercase" style={{ color: ink, fontSize: Math.max(9, size * 0.18), letterSpacing: "0.02em" }}>Spick-N-Span Services</span>
        </span>
      ) : globe ? (
        <span className="logo-globe"><Globe h={size * 0.92} /></span>
      ) : null}
    </span>
  );
}
