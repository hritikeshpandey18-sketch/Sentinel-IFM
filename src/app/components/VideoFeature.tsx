import { useState } from "react";

/**
 * Click-to-play YouTube clip. Shows a poster until clicked, so no YouTube scripts or
 * cookies load on page view; the player uses youtube-nocookie and plays only start→end.
 */
export function VideoFeature({ id, start, end, title }: { id: string; start: number; end: number; title: string }) {
  const [playing, setPlaying] = useState(false);
  const src = `https://www.youtube-nocookie.com/embed/${id}?start=${start}&end=${end}&autoplay=1&rel=0&modestbranding=1&playsinline=1`;

  return (
    <div className="video-frame relative aspect-video overflow-hidden rounded-3xl bg-ink shadow-[0_40px_90px_-25px_rgba(12,26,61,0.55)] ring-1 ring-ink/10">
      {playing ? (
        <iframe
          src={src}
          title={title}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          referrerPolicy="strict-origin-when-cross-origin"
          allowFullScreen
          className="absolute inset-0 h-full w-full"
        />
      ) : (
        <button type="button" onClick={() => setPlaying(true)} className="group absolute inset-0 h-full w-full text-left" aria-label={`Play video: ${title}`}>
          <img
            src={`https://i.ytimg.com/vi/${id}/maxresdefault.jpg`}
            alt=""
            loading="lazy"
            decoding="async"
            className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.04]"
          />
          <span aria-hidden="true" className="absolute inset-0 bg-gradient-to-t from-navy-950/85 via-navy-950/25 to-navy-950/10" />
          <span aria-hidden="true" className="absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center">
            <span className="play-pulse absolute h-24 w-24 rounded-full bg-hivis/40" />
            <span className="play-pulse absolute h-24 w-24 rounded-full bg-hivis/30 [animation-delay:-1.2s]" />
            <span className="relative flex h-20 w-20 items-center justify-center rounded-full bg-hivis text-ink shadow-[0_20px_40px_-10px_rgba(0,0,0,0.6)] transition-transform duration-300 group-hover:scale-110">
              <svg viewBox="0 0 24 24" className="ml-1 h-8 w-8" fill="currentColor"><path d="M8 5.5v13a1 1 0 0 0 1.5.86l10.5-6.5a1 1 0 0 0 0-1.72L9.5 4.64A1 1 0 0 0 8 5.5z" /></svg>
            </span>
          </span>
          <span className="absolute bottom-5 left-5 right-5 flex flex-wrap items-center gap-2 text-white">
            <span className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold backdrop-blur">▶ {fmt(start)} – {fmt(end)}</span>
            <span className="rounded-full bg-white/15 px-3 py-1 text-[12px] font-semibold backdrop-blur">{fmt(end - start)} clip</span>
          </span>
        </button>
      )}
    </div>
  );
}

const fmt = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;
