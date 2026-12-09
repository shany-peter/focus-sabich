"use client";

import { useEffect, useRef, type CSSProperties, type ReactNode } from "react";

/** One cut-out piece of the hero picture, in pixels of the original canvas (public/hero/manifest.json). */
export type HeroPiece = {
  file: string;
  x: number;
  y: number;
  w: number;
  h: number;
  role: string; // "sabich" or "ingredient"
  label: string;
  showLabel?: boolean;
  /** 0 = back (soft), 1 = middle, 2 = front. Optional: by default it comes from the piece size. */
  depth?: number;
};

export type HeroManifest = {
  width: number;
  height: number;
  pieces: HeroPiece[];
};

type HeroSceneProps = {
  manifest: HeroManifest;
  heading: string;
  facts?: ReactNode;
  /** The order in which the ingredients go into the pita. */
  order: string[];
  /** One plain line per ingredient label. */
  notes: Record<string, string>;
};

// Per depth: how far a piece travels when it flies in, how long it takes, how much it drifts on scroll.
const DEPTH = [
  { flyIn: 6, duration: 1.45, delay: 0.18, drift: 2 }, // back
  { flyIn: 11, duration: 1.15, delay: 0.08, drift: 5 }, // middle
  { flyIn: 18, duration: 0.9, delay: 0.26, drift: 9 }, // front
];

/**
 * The home hero: a sabich and its ingredients in layers.
 * On load the pieces fly into place. On scroll they drift by depth, then go into the pita one
 * ingredient at a time, and the list beside the picture names each one.
 * The motion is CSS (app/globals.css). Where the browser has no scroll-driven animations,
 * this component feeds the scroll progress in from a scroll listener instead.
 */
export function HeroScene({ manifest, heading, facts, order, notes }: HeroSceneProps) {
  const sectionRef = useRef<HTMLElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (CSS.supports("animation-timeline: view()")) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const section = sectionRef.current;
    const stage = stageRef.current;
    if (!section || !stage) return;

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = section.getBoundingClientRect();
      const distance = rect.height - window.innerHeight;
      const progress = distance > 0 ? Math.min(1, Math.max(0, -rect.top / distance)) : 0;
      stage.style.setProperty("--p", progress.toFixed(4));
    };
    const onScroll = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      cancelAnimationFrame(frame);
    };
  }, []);

  const { width: W, height: H, pieces } = manifest;
  const sabich = pieces.find((piece) => piece.role === "sabich");
  const sabichArea = sabich ? sabich.w * sabich.h : W * H * 0.2;
  const center = sabich ? { x: sabich.x + sabich.w / 2, y: sabich.y + sabich.h / 2 } : { x: W / 2, y: H / 2 };
  // Where the ingredients go: the open top of the pita.
  const mouth = sabich ? { x: sabich.x + sabich.w * 0.4, y: sabich.y + sabich.h * 0.42 } : center;

  // One label per ingredient, in the order they go into the pita.
  const flagged = pieces.some((piece) => piece.showLabel);
  const labels = [
    ...new Set(
      pieces
        .filter((piece) => piece.role !== "sabich" && (!flagged || piece.showLabel))
        .map((piece) => piece.label),
    ),
  ].sort((a, b) => rank(order, a) - rank(order, b));

  const STEP = labels.length > 1 ? 0.6 / (labels.length - 1) : 0;
  const startFor = (label: string) => {
    const index = labels.indexOf(label);
    return index === -1 ? 0.7 : 0.12 + index * STEP;
  };

  return (
    <section ref={sectionRef} className="hero" aria-labelledby="hero-title">
      <div
        ref={stageRef}
        className="hero-stage mx-auto max-w-6xl px-4 py-4 sm:px-8"
      >
        <div className="hero-copy">
          <h2 id="hero-title" className="font-display text-[2.6rem] leading-none font-bold text-aubergine sm:text-[3.4rem]">
            {heading}
          </h2>
          {facts ? <div className="mt-2 text-lg">{facts}</div> : null}
        </div>

        <div
          className="hero-canvas"
          style={{ aspectRatio: `${W} / ${H}` }}
          aria-hidden="true"
        >
          {pieces.map((piece, index) => {
            const isSabich = piece.role === "sabich";
            const depth = clampDepth(piece.depth ?? (isSabich ? 1 : depthFromSize((piece.w * piece.h) / sabichArea)));
            const layer = DEPTH[depth];
            const cx = piece.x + piece.w / 2;
            const cy = piece.y + piece.h / 2;
            // Outward from the middle of the sabich, for the fly-in.
            const ox = cx - center.x;
            const oy = cy - center.y;
            const length = Math.hypot(ox, oy) || 1;
            const style = {
              left: pct(piece.x, W),
              top: pct(piece.y, H),
              width: pct(piece.w, W),
              height: pct(piece.h, H),
              zIndex: isSabich ? 3 : depth === 2 ? 4 : depth === 1 ? 2 : 1,
              "--start": isSabich ? 2 : startFor(piece.label),
              "--span": 0.22,
              "--tx": isSabich ? 0 : round(((mouth.x - cx) / W) * 100),
              "--ty": isSabich ? 0 : round(((mouth.y - cy) / W) * 100),
              "--par": isSabich ? 0 : layer.drift,
              "--fade": isSabich ? 0 : 1,
              "--in-x": isSabich ? 0 : round((ox / length) * layer.flyIn),
              "--in-y": isSabich ? 3 : round((oy / length) * layer.flyIn),
              "--in-r": `${isSabich ? 0 : ((index * 37) % 17) - 8}deg`,
              "--in-dur": `${isSabich ? 1 : layer.duration}s`,
              "--in-delay": `${isSabich ? 0 : layer.delay + (index % 6) * 0.05}s`,
              // For the sabich: the way to the middle of the picture, used at the end of the scroll.
              "--cx": isSabich ? round(((W / 2 - cx) / W) * 100) : 0,
              "--cy": isSabich ? round(((H / 2 - cy) / W) * 100) : 0,
            } as CSSProperties;

            return (
              <div
                key={piece.file}
                className="piece"
                style={style}
                data-role={isSabich ? "sabich" : "ingredient"}
                data-depth={depth}
                data-optional={!isSabich && depth === 0 && !piece.showLabel ? "true" : undefined}
              >
                <div className="piece-move">
                  <div className="piece-in">
                    {/* Plain img: the pieces are already sized, and they need their transparency as is. */}
                    <img
                      src={`/hero/${piece.file}`}
                      width={piece.w}
                      height={piece.h}
                      alt=""
                      decoding="async"
                      fetchPriority={isSabich ? "high" : "auto"}
                    />
                  </div>
                </div>
              </div>
            );
          })}
        </div>

        <ol className="hero-list grid grid-cols-1 gap-x-8 gap-y-1.5 sm:grid-cols-2 lg:grid-cols-1">
          {labels.map((label) => (
            <li key={label} className="anatomy-item" style={{ "--start": startFor(label) } as CSSProperties}>
              <span className="font-display text-[1.6rem] leading-tight font-bold text-aubergine">{label}</span>
              {notes[label] ? <span className="anatomy-note leading-snug text-ink-soft">{notes[label]}</span> : null}
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function rank(order: string[], label: string) {
  const index = order.indexOf(label);
  return index === -1 ? order.length : index;
}

/** Smaller pieces sit further back. */
function depthFromSize(shareOfSabich: number) {
  if (shareOfSabich >= 0.15) return 2;
  if (shareOfSabich < 0.04) return 0;
  return 1;
}

function clampDepth(depth: number) {
  return Math.max(0, Math.min(2, Math.round(depth)));
}

function pct(value: number, total: number) {
  return `${round((value / total) * 100)}%`;
}

function round(value: number) {
  return Math.round(value * 100) / 100;
}
