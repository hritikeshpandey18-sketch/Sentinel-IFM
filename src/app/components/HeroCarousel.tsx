import { useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Arrow, Btn, Container } from "./kit";

export type HeroVideo = { id: string; start: number; end: number; title: string };
export type HeroSlide = {
  src: string;
  /** CSS object-position for the photo (default "center"). */
  position?: string;
  /** Fraction (0-1) of the image height to trim from the top, e.g. to hide text baked into the picture. */
  cropTop?: number;
  /**
   * For very wide photos (e.g. group shots): on desktop show the whole width as a sharp band
   * over a blurred copy, instead of zooming in to fill the hero.
   */
  panorama?: boolean;
  /** width / height of the image file (needed for panorama). */
  ratio?: number;
  /** Seconds this slide stays up before auto-advancing (default 7). */
  duration?: number;
  /** A YouTube clip that plays muted full-bleed while this slide is active; `src` is its poster. */
  video?: HeroVideo;
  label: string;
  eyebrow: string;
  title: ReactNode;
  text: string;
  primary: { label: string; to: string };
  secondary?: { label: string; to: string };
  /** Extra content under the buttons (e.g. client logos). */
  extra?: ReactNode;
};

const DEFAULT_SECONDS = 7;

/** Wait for window load before mounting heavy media, so it never competes with first paint. */
function usePageLoaded() {
  const [loaded, setLoaded] = useState(false);
  useEffect(() => {
    if (document.readyState === "complete") { setLoaded(true); return; }
    const on = () => setLoaded(true);
    window.addEventListener("load", on);
    return () => window.removeEventListener("load", on);
  }, []);
  return loaded;
}

/** Muted, chrome-less YouTube clip sized to cover its container; fades in over the poster once loaded. */
function CoverVideo({ video }: { video: HeroVideo }) {
  const [shown, setShown] = useState(false);
  const src =
    `https://www.youtube-nocookie.com/embed/${video.id}?start=${video.start}&end=${video.end}` +
    `&autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&fs=0`;
  return (
    <div className="absolute inset-0 overflow-hidden [container-type:size]">
      <iframe
        src={src}
        title={video.title}
        tabIndex={-1}
        allow="autoplay; encrypted-media; picture-in-picture"
        referrerPolicy="strict-origin-when-cross-origin"
        // Let the player buffer past its loading frame before revealing it over the poster.
        onLoad={() => window.setTimeout(() => setShown(true), 1200)}
        className={`pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 transition-opacity duration-1000 ${shown ? "opacity-100" : "opacity-0"}`}
        style={{ width: "max(100cqw, 177.78cqh)", height: "max(100cqh, 56.25cqw)" }}
      />
    </div>
  );
}

const PlayIcon = ({ className = "" }: { className?: string }) => (
  <svg viewBox="0 0 24 24" className={className} fill="currentColor" aria-hidden="true"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
);
const Chevron = ({ dir }: { dir: "l" | "r" }) => (
  <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={2.2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={dir === "l" ? "M15 5l-7 7 7 7" : "M9 5l7 7-7 7"} />
  </svg>
);

/**
 * Full-screen hero slider. Every slide fills the hero edge to edge (photo with a slow Ken
 * Burns zoom, or a muted video clip) with its own headline and buttons. Arrows, numbered
 * progress tabs, keyboard arrows and touch swipe. The active tab's CSS animation is the
 * timer; it pauses on hover/focus of the controls, while the tab is hidden, and while the
 * video player is open; no autoplay under prefers-reduced-motion. Styles in globals.css.
 */
export function HeroSlider({ slides }: { slides: HeroSlide[] }) {
  const [index, setIndex] = useState(0);
  const [hover, setHover] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [auto, setAuto] = useState(true);
  const [watching, setWatching] = useState<HeroVideo | null>(null);
  const loaded = usePageLoaded();
  const touchX = useRef<number | null>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) setAuto(false);
    const vis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => document.removeEventListener("visibilitychange", vis);
  }, []);

  const n = slides.length;
  const go = (i: number) => setIndex(((i % n) + n) % n);
  const paused = hover || hidden || watching !== null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label="Highlights"
      className="hero-slider relative isolate h-[clamp(700px,calc(100svh-96px),900px)] overflow-hidden bg-navy-950 text-white lg:h-[clamp(800px,calc(100svh-178px),960px)]"
      onKeyDown={(e) => { if (e.key === "ArrowLeft") go(index - 1); if (e.key === "ArrowRight") go(index + 1); }}
      onTouchStart={(e) => { touchX.current = e.touches[0].clientX; }}
      onTouchEnd={(e) => {
        if (touchX.current === null) return;
        const dx = e.changedTouches[0].clientX - touchX.current;
        touchX.current = null;
        if (Math.abs(dx) > 50) go(index + (dx < 0 ? 1 : -1));
      }}
    >
      {slides.map((s, i) => {
        const active = i === index;
        const crop = s.cropTop ?? 0;
        const Heading = i === 0 ? "h1" : "h2";
        return (
          <div
            key={s.src}
            role="group"
            aria-roledescription="slide"
            aria-label={`${i + 1} of ${n}: ${s.label}`}
            aria-hidden={!active}
            {...(active ? {} : ({ inert: "" } as object))} /* React 18 needs inert as a string */
            className={`slider-slide absolute inset-0 ${active ? "is-active" : ""}`}
          >
            {/* Media */}
            <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden">
              <img
                src={s.src}
                alt=""
                decoding="async"
                {...{ fetchpriority: i === 0 ? "high" : "low" }}
                loading={i === 0 ? "eager" : "lazy"}
                className={`slider-media absolute inset-x-0 bottom-0 w-full object-cover ${s.video ? "" : s.panorama ? "lg:opacity-30 lg:blur-3xl" : "img-grade"}`}
                style={{ objectPosition: s.position ?? "center", height: `${100 / (1 - crop)}%` }}
              />
              {s.panorama && (
                <div className="slider-band absolute inset-x-0 top-[40%] hidden -translate-y-1/2 overflow-hidden lg:block" style={{ aspectRatio: (s.ratio ?? 3) / (1 - crop) }}>
                  <img src={s.src} alt="" loading="lazy" decoding="async" className="img-grade absolute inset-x-0 bottom-0 h-auto w-full" />
                </div>
              )}
              {s.video && active && loaded && <CoverVideo video={s.video} />}
              <div className="absolute inset-0 bg-gradient-to-r from-navy-950/95 via-navy-950/60 to-navy-950/10 max-lg:bg-navy-950/60" />
              <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-navy-950/95 to-transparent" />
              <div className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-navy-950/50 to-transparent" />
            </div>

            {/* Copy */}
            <Container className="flex h-full items-center pb-60 pt-10 lg:pb-64">
              <div className="slider-copy max-w-[660px]">
                <p className="eyebrow eyebrow-light">{s.eyebrow}</p>
                <Heading className="display mt-5 text-[clamp(2.3rem,4.6vw,4rem)] !leading-[1.05]">{s.title}</Heading>
                <p className="mt-6 max-w-[54ch] text-[17px] leading-relaxed text-white/80 sm:text-[19px]">{s.text}</p>
                <div className="mt-9 flex flex-wrap items-center gap-3">
                  <Btn to={s.primary.to} className="!min-h-[54px] px-8">{s.primary.label} <Arrow /></Btn>
                  {s.video ? (
                    <button
                      type="button"
                      onClick={() => setWatching(s.video!)}
                      className="group inline-flex min-h-[54px] items-center gap-3 rounded-full py-1.5 pl-1.5 pr-6 font-semibold text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white/10"
                    >
                      <span className="relative flex h-10 w-10 items-center justify-center rounded-full bg-hivis text-ink">
                        <span aria-hidden="true" className="play-pulse absolute inset-0 rounded-full bg-hivis/50" />
                        <PlayIcon className="relative ml-0.5 h-4 w-4" />
                      </span>
                      Watch with sound
                    </button>
                  ) : s.secondary ? (
                    <Btn to={s.secondary.to} variant="ghost-light" className="!min-h-[54px] px-8">{s.secondary.label}</Btn>
                  ) : null}
                </div>
                {s.extra}
              </div>
            </Container>
          </div>
        );
      })}

      {/* Controls */}
      <div className="absolute inset-x-0 bottom-32 z-10 lg:bottom-36" onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)} onFocus={() => setHover(true)} onBlur={() => setHover(false)}>
        <Container className="flex items-end gap-6">
          <div className="min-w-0 flex-1">
            <div className="flex items-baseline gap-3 text-[13px] font-semibold tracking-[0.12em] text-white/60">
              <span className="display text-[22px] tracking-normal text-white tabular-nums">{String(index + 1).padStart(2, "0")}</span>
              <span>/ {String(n).padStart(2, "0")}</span>
              <span key={index} className="slider-label ml-2 truncate uppercase text-hivis">{slides[index].label}</span>
            </div>
            <div role="tablist" aria-label="Choose slide" className="mt-3 flex gap-1.5">
              {slides.map((s, i) => (
                <button
                  key={s.src}
                  type="button"
                  role="tab"
                  aria-selected={i === index}
                  aria-label={`Slide ${i + 1}: ${s.label}`}
                  onClick={() => go(i)}
                  className="group flex-1 py-3"
                >
                  <span className="block h-[3px] overflow-hidden rounded-full bg-white/20 transition-colors group-hover:bg-white/40">
                    <span
                      onAnimationEnd={i === index ? () => go(index + 1) : undefined}
                      style={{ animationDuration: `${s.duration ?? DEFAULT_SECONDS}s` }}
                      className={`hero-progress block h-full rounded-full bg-hivis ${i === index ? (auto ? "is-running" : "is-full") : i < index ? "is-full" : ""} ${paused ? "is-paused" : ""}`}
                    />
                  </span>
                </button>
              ))}
            </div>
          </div>
          <div className="flex shrink-0 gap-2 pb-1">
            <button type="button" onClick={() => go(index - 1)} aria-label="Previous slide" className="flex h-12 w-12 items-center justify-center rounded-full text-white ring-1 ring-white/25 backdrop-blur-md transition hover:bg-white hover:text-ink">
              <Chevron dir="l" />
            </button>
            <button type="button" onClick={() => go(index + 1)} aria-label="Next slide" className="flex h-12 w-12 items-center justify-center rounded-full bg-hivis text-ink shadow-[0_10px_30px_-8px_rgba(245,183,49,0.6)] transition hover:brightness-110">
              <Chevron dir="r" />
            </button>
          </div>
        </Container>
      </div>

      {watching && <VideoModal video={watching} onClose={() => setWatching(null)} />}
    </section>
  );
}

/** Full-screen player for a clip, with sound and controls. Esc or the backdrop closes it. */
export function VideoModal({ video, onClose }: { video: HeroVideo; onClose: () => void }) {
  const close = useRef(onClose);
  close.current = onClose;
  useEffect(() => {
    const key = (e: KeyboardEvent) => e.key === "Escape" && close.current();
    window.addEventListener("keydown", key);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", key); document.body.style.overflow = prev; };
  }, []);
  const src = `https://www.youtube-nocookie.com/embed/${video.id}?start=${video.start}&end=${video.end}&autoplay=1&rel=0&modestbranding=1&playsinline=1`;
  // Portal to <body>: the page wrapper's entrance transform would otherwise anchor `fixed` to it.
  return createPortal(
    <div role="dialog" aria-modal="true" aria-label={video.title} className="video-modal fixed inset-0 z-[100] flex items-center justify-center bg-navy-950/90 p-4 backdrop-blur-md sm:p-8" onClick={onClose}>
      <div className="video-modal-panel relative w-full max-w-5xl" onClick={(e) => e.stopPropagation()}>
        <button
          type="button"
          onClick={onClose}
          autoFocus
          aria-label="Close video"
          className="absolute -top-12 right-0 flex h-10 w-10 items-center justify-center rounded-full bg-white/10 text-[22px] leading-none text-white ring-1 ring-white/20 transition hover:bg-white/20"
        >
          ×
        </button>
        <div className="aspect-video overflow-hidden rounded-2xl bg-black shadow-[0_40px_120px_-20px_rgba(0,0,0,0.8)] ring-1 ring-white/10">
          <iframe
            src={src}
            title={video.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
            referrerPolicy="strict-origin-when-cross-origin"
            allowFullScreen
            className="h-full w-full"
          />
        </div>
      </div>
    </div>,
    document.body,
  );
}
