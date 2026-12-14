import React, {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
} from "react";
import { cn } from "@/lib/utils";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), max);

type Pt = { x: number; y: number };
type ShapeKind = "organic" | "facet";

interface RandomShape {
  points: Pt[];
  kind: ShapeKind;
}

interface Stamp {
  x: number;
  y: number;
  life: number;
  shape: number;
  rot: number;
}

/** Smooth closed organic path through a ring of points. */
function buildSmoothPath(pts: Pt[]): string {
  if (pts.length < 3) return "";
  const n = pts.length;
  const mid = (a: Pt, b: Pt): Pt => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
  const m0 = mid(pts[n - 1], pts[0]);
  let d = `M ${m0.x.toFixed(1)} ${m0.y.toFixed(1)}`;
  for (let i = 0; i < n; i++) {
    const p = pts[i];
    const m = mid(p, pts[(i + 1) % n]);
    d += ` Q ${p.x.toFixed(1)} ${p.y.toFixed(1)} ${m.x.toFixed(1)} ${m.y.toFixed(1)}`;
  }
  return `${d} Z`;
}

/** Crisp irregular polygon — the "random SVG" flavour of the trail. */
function buildFacetPath(pts: Pt[]): string {
  if (pts.length < 3) return "";
  let d = `M ${pts[0].x.toFixed(1)} ${pts[0].y.toFixed(1)}`;
  for (let i = 1; i < pts.length; i++) {
    d += ` L ${pts[i].x.toFixed(1)} ${pts[i].y.toFixed(1)}`;
  }
  return `${d} Z`;
}

function shapeToPath(shape: RandomShape, size: number): string {
  const points = shape.points.map((p) => ({ x: p.x * size, y: p.y * size }));
  return shape.kind === "facet"
    ? buildFacetPath(points)
    : buildSmoothPath(points);
}

/** Deterministic library of irregular organic blobs + angular shards. */
function makeShapeLibrary(seed: number, count: number): RandomShape[] {
  let s = seed;
  const rand = () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };

  return Array.from({ length: count }, (_, idx) => {
    const facet = idx % 3 === 0;
    const vertexCount = facet
      ? 4 + Math.floor(rand() * 3)
      : 7 + Math.floor(rand() * 4);
    const points = Array.from({ length: vertexCount }, (_, i) => {
      const base = (i / vertexCount) * Math.PI * 2;
      const angle = base + (rand() - 0.5) * (facet ? 0.55 : 0.44);
      const radius = 0.66 + rand() * (facet ? 0.4 : 0.34);
      const stretch = 1 + (rand() - 0.5) * 0.2;
      return {
        x: Math.cos(angle) * radius * stretch,
        y: Math.sin(angle) * radius,
      };
    });
    return { points, kind: facet ? "facet" : "organic" } as RandomShape;
  });
}

const AMBER: [number, number, number] = [251, 191, 36];
const ROSE: [number, number, number] = [255, 107, 139];

const lerpColor = (
  a: [number, number, number],
  b: [number, number, number],
  t: number
): [number, number, number] => [
  Math.round(a[0] + (b[0] - a[0]) * t),
  Math.round(a[1] + (b[1] - a[1]) * t),
  Math.round(a[2] + (b[2] - a[2]) * t),
];

const glow = (
  x: number,
  y: number,
  radius: number,
  color: [number, number, number],
  alpha: number
) =>
  `radial-gradient(circle ${radius.toFixed(1)}px at ${x.toFixed(1)}px ${y.toFixed(
    1
  )}px, rgba(${color[0]},${color[1]},${color[2]},${alpha.toFixed(
    3
  )}) 0%, rgba(${color[0]},${color[1]},${color[2]},0) 72%)`;

export type LiquidShape = "trail" | "blob";

export interface LiquidRevealProps {
  /** Always-visible base composition (semantic content lives here). */
  base: React.ReactNode;
  /** Alternate composition revealed through the moving shapes. */
  reveal: React.ReactNode;
  ariaLabel: string;
  className?: string;
  /** Head shape radius in px. */
  radius?: number;
  /** "trail" = random SVG shapes fading behind the pointer · "blob" = morphing amoeba SVG. */
  shape?: LiquidShape;
  /** Maximum number of trailing shapes kept alive. */
  trail?: number;
  /** Gentle autonomous drift before the first interaction. */
  autoDrift?: boolean;
  glow?: "amber" | "rose" | "mixed";
  hint?: string;
  hintPosition?: "top-right" | "bottom-center";
}

/**
 * Random-shape cursor reveal.
 *
 * The pointer leaves a trail of random SVG silhouettes (irregular organic
 * blobs and angular shards). Each older shape keeps shrinking and fading while
 * the newest one sits under the pointer. When the pointer leaves the panel the
 * head does NOT snap home: it keeps gliding on its own momentum, wandering and
 * bouncing softly inside the bounds until the pointer returns.
 *
 * Pure SVG mask + one rAF loop; no WebGL.
 */
export const LiquidReveal: React.FC<LiquidRevealProps> = ({
  base,
  reveal,
  ariaLabel,
  className,
  radius = 88,
  shape = "trail",
  trail = 16,
  autoDrift = false,
  glow: glowTone = "mixed",
  hint,
  hintPosition = "bottom-center",
}) => {
  const prefersReducedMotion = useReducedMotion();
  const [compact, setCompact] = useState(false);
  const [hintVisible, setHintVisible] = useState(true);

  const containerRef = useRef<HTMLDivElement>(null);
  const revealRef = useRef<HTMLDivElement>(null);
  const haloRef = useRef<HTMLDivElement>(null);
  const baseParallaxRef = useRef<HTMLDivElement>(null);
  const revealParallaxRef = useRef<HTMLDivElement>(null);
  const headPathRef = useRef<SVGPathElement | null>(null);
  const stampEls = useRef<Array<SVGPathElement | null>>([]);

  const rawId = useId();
  const uid = rawId.replace(/[^a-zA-Z0-9]/g, "");
  const maskId = `liquid-mask-${uid}`;
  const blurId = `liquid-blur-${uid}`;

  /** Live pointer state (normalised). */
  const pointerRef = useRef({
    x: 0.5,
    y: 0.46,
    inside: false,
    hasInteracted: false,
  });

  /** Simulated head in pixels — persists across pointer-out, resizes, re-renders. */
  const simRef = useRef({ x: 0, y: 0, vx: 0, vy: 0, initialized: false });
  const emitRef = useRef({ x: -1, y: -1 });

  const shapes = useMemo(
    () => makeShapeLibrary(Math.floor(Math.random() * 1_000_000_000) + 7, 9),
    []
  );

  const maxStamps =
    shape === "trail" ? (compact ? Math.min(8, trail) : trail) : 0;

  useEffect(() => {
    if (typeof window === "undefined" || !window.matchMedia) return;
    const mql = window.matchMedia(
      "(max-width: 767px), (pointer: coarse) and (max-width: 1024px)"
    );
    const sync = () => setCompact(mql.matches);
    sync();
    mql.addEventListener("change", sync);
    return () => mql.removeEventListener("change", sync);
  }, []);

  const markInteracted = useCallback(() => {
    if (!pointerRef.current.hasInteracted) {
      pointerRef.current.hasInteracted = true;
      setHintVisible(false);
    }
  }, []);

  const setPointerFromEvent = useCallback(
    (clientX: number, clientY: number) => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      const pointer = pointerRef.current;
      pointer.x = clamp((clientX - rect.left) / rect.width, 0, 1);
      pointer.y = clamp((clientY - rect.top) / rect.height, 0, 1);
      pointer.inside = true;
      markInteracted();
    },
    [markInteracted]
  );

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const stamps: Stamp[] = [];
    const shapesRef = shapes;
    const headColor: [number, number, number] =
      glowTone === "rose" ? ROSE : AMBER;
    const tailColor: [number, number, number] =
      glowTone === "mixed" ? ROSE : glowTone === "rose" ? ROSE : AMBER;
    const wanderPhase = Math.random() * Math.PI * 2;
    let headShapeIndex = 0;
    let lastMorph = 0;
    let stampCounter = 0;

    let visible = true;
    let rafId = 0;
    let lastPaint = 0;
    let lastNow = 0;
    let observer: IntersectionObserver | null = null;

    if (typeof IntersectionObserver !== "undefined") {
      observer = new IntersectionObserver(
        (entries) => {
          visible = entries[0]?.isIntersecting ?? true;
        },
        { rootMargin: "180px", threshold: 0 }
      );
      observer.observe(el);
    }

    const animate = (now: number) => {
      rafId = window.requestAnimationFrame(animate);
      if (!visible) return;

      // Frame budget on small / coarse-pointer devices.
      if (compact && !prefersReducedMotion) {
        if (now - lastPaint < 30) return;
        lastPaint = now;
      }
      const dt = lastNow === 0 ? 16 : clamp(now - lastNow, 8, 40);
      lastNow = now;

      const width = el.clientWidth;
      const height = el.clientHeight;
      if (width === 0 || height === 0) return;

      const t = prefersReducedMotion ? 0.8 : now * 0.001;
      const sim = simRef.current;
      const pointer = pointerRef.current;
      const headSize = Math.max(
        32,
        Math.min(radius, Math.min(width, height) * 0.34)
      );

      if (!sim.initialized) {
        sim.x = width * 0.5;
        sim.y = height * 0.46;
        sim.initialized = true;
        emitRef.current.x = sim.x;
        emitRef.current.y = sim.y;
      }

      const prevX = sim.x;
      const prevY = sim.y;

      if (pointer.inside) {
        // --- Follow the pointer ------------------------------------------
        const tx = pointer.x * width;
        const ty = pointer.y * height;
        const follow = prefersReducedMotion ? 1 : 0.3;
        sim.x += (tx - sim.x) * follow;
        sim.y += (ty - sim.y) * follow;
      } else if (!pointer.hasInteracted && autoDrift && !prefersReducedMotion) {
        // --- Un-touched ambient drift (slow, never jumps) ----------------
        const tx = (0.5 + Math.sin(t * 0.31) * 0.26) * width;
        const ty = (0.48 + Math.cos(t * 0.23) * 0.19) * height;
        sim.x += (tx - sim.x) * 0.016;
        sim.y += (ty - sim.y) * 0.016;
      } else if (!prefersReducedMotion) {
        // --- Free roam after the pointer leaves the panel ----------------
        sim.x += sim.vx;
        sim.y += sim.vy;
        sim.vx *= 0.986;
        sim.vy *= 0.986;

        const speed = Math.hypot(sim.vx, sim.vy);
        if (speed > 2.1) {
          sim.vx *= 0.93;
          sim.vy *= 0.93;
        }
        if (speed < 0.6) {
          // Keep a soft wander alive instead of freezing or snapping.
          sim.vx += Math.cos(t * 0.55 + wanderPhase) * 0.032;
          sim.vy += Math.sin(t * 0.43 + wanderPhase) * 0.028;
        }

        const marginX = Math.min(headSize * 0.9, width * 0.4);
        const marginY = Math.min(headSize * 0.9, height * 0.4);
        if (sim.x < marginX) {
          sim.x = marginX;
          sim.vx = Math.abs(sim.vx) * 0.62 + 0.1;
        } else if (sim.x > width - marginX) {
          sim.x = width - marginX;
          sim.vx = -Math.abs(sim.vx) * 0.62 - 0.1;
        }
        if (sim.y < marginY) {
          sim.y = marginY;
          sim.vy = Math.abs(sim.vy) * 0.62 + 0.1;
        } else if (sim.y > height - marginY) {
          sim.y = height - marginY;
          sim.vy = -Math.abs(sim.vy) * 0.62 - 0.1;
        }
      }

      // Smooth velocity so a pointer-out continues naturally from its motion.
      if (!prefersReducedMotion) {
        const instVx = clamp(sim.x - prevX, -30, 30);
        const instVy = clamp(sim.y - prevY, -30, 30);
        sim.vx = clamp(sim.vx * 0.55 + instVx * 0.45, -9, 9);
        sim.vy = clamp(sim.vy * 0.55 + instVy * 0.45, -9, 9);
      }

      // ---------------- Render --------------------------------------------
      if (shape === "blob") {
        const R = headSize;
        const anchors = 9;
        const pts: Pt[] = [];
        for (let k = 0; k < anchors; k++) {
          const wobble =
            Math.sin(t * 1.35 + k * 2.1) * 0.17 +
            Math.sin(t * 0.62 + k * 3.7) * 0.11 +
            Math.sin(t * 2.3 + k * 1.3) * 0.05;
          const rr = R * (1 + wobble);
          const ang = (k / anchors) * Math.PI * 2 + t * 0.07;
          pts.push({
            x: sim.x + Math.cos(ang) * rr,
            y: sim.y + Math.sin(ang) * rr * 0.94,
          });
        }
        if (headPathRef.current) {
          headPathRef.current.setAttribute("d", buildSmoothPath(pts));
        }
      } else {
        // Emit a new random shape every few pixels of travel (max 4/frame so
        // fast flicks never leave gaps).
        if (!prefersReducedMotion) {
          const spacing = Math.max(16, headSize * 0.48);
          const emit = emitRef.current;
          const dx = sim.x - emit.x;
          const dy = sim.y - emit.y;
          const distance = Math.hypot(dx, dy);
          if (distance >= spacing) {
            const steps = Math.min(4, Math.floor(distance / spacing));
            for (let k = 1; k <= steps; k++) {
              const ratio = k / steps;
              stampCounter += 1;
              const stampShape = (stampCounter * 3 + 1) % shapesRef.length;
              stamps.push({
                x: emit.x + dx * ratio,
                y: emit.y + dy * ratio,
                life: 1,
                shape: stampShape,
                rot: Math.sin((stampCounter + k) * 2.3) * 26,
              });
            }
            emit.x = sim.x;
            emit.y = sim.y;
            if (stamps.length > maxStamps) {
              stamps.splice(0, stamps.length - maxStamps);
            }
          }

          for (const stamp of stamps) stamp.life -= dt / 1500;
          while (stamps.length > 0 && stamps[0].life <= 0) stamps.shift();
        } else {
          stamps.length = 0;
        }

        // Head shape: morphs on a calm cadence (not per stamp) and rocks gently.
        if (now - lastMorph > 700) {
          lastMorph = now;
          headShapeIndex = (headShapeIndex + 1) % shapesRef.length;
        }
        const headEl = headPathRef.current;
        if (headEl) {
          const headShape = shapesRef[headShapeIndex % shapesRef.length];
          const headKey = `head-${headShapeIndex}-${Math.round(headSize)}`;
          if (headEl.dataset.key !== headKey) {
            headEl.setAttribute("d", shapeToPath(headShape, headSize));
            headEl.dataset.key = headKey;
          }
          const headRot = prefersReducedMotion ? 0 : Math.sin(t * 0.8) * 7;
          headEl.setAttribute(
            "transform",
            `translate(${sim.x.toFixed(1)} ${sim.y.toFixed(1)}) rotate(${headRot.toFixed(2)})`
          );
        }

        // Older shapes: shrink toward the centre as they fade away.
        for (let i = 0; i < maxStamps; i++) {
          const pathEl = stampEls.current[i];
          if (!pathEl) continue;
          const stamp = stamps[stamps.length - 1 - i];
          if (!stamp) {
            if (pathEl.getAttribute("opacity") !== "0") {
              pathEl.setAttribute("opacity", "0");
            }
            continue;
          }
          const life = clamp(stamp.life, 0, 1);
          const scale = 0.22 + 0.78 * Math.pow(life, 0.75);
          const stampKey = `stamp-${stamp.shape}-${Math.round(headSize * 0.86)}`;
          if (pathEl.dataset.key !== stampKey) {
            pathEl.setAttribute(
              "d",
              shapeToPath(shapesRef[stamp.shape % shapesRef.length], headSize * 0.86)
            );
            pathEl.dataset.key = stampKey;
          }
          pathEl.setAttribute(
            "transform",
            `translate(${stamp.x.toFixed(1)} ${stamp.y.toFixed(1)}) rotate(${stamp.rot.toFixed(1)}) scale(${scale.toFixed(3)})`
          );
          pathEl.setAttribute("opacity", Math.pow(life, 1.25).toFixed(3));
        }
      }

      // ---------------- Warm glow -----------------------------------------
      if (haloRef.current) {
        const layers: string[] = [
          glow(sim.x, sim.y, headSize * 1.55, headColor, 0.32),
        ];
        if (shape === "trail") {
          const count = Math.min(stamps.length, 3);
          for (let i = 0; i < count; i++) {
            const stamp = stamps[stamps.length - 1 - i];
            const life = clamp(stamp.life, 0, 1);
            layers.push(
              glow(
                stamp.x,
                stamp.y,
                headSize * 1.15,
                lerpColor(headColor, tailColor, i / 3),
                0.15 * life
              )
            );
          }
        } else {
          layers.push(
            glow(
              sim.x + headSize * 0.38,
              sim.y - headSize * 0.32,
              headSize * 0.9,
              tailColor,
              0.24
            )
          );
        }
        haloRef.current.style.backgroundImage = layers.join(", ");
      }

      // ---------------- Subtle counter-parallax ---------------------------
      if (baseParallaxRef.current) {
        baseParallaxRef.current.style.transform = `translate3d(${(
          (0.5 - sim.x / width) *
          16
        ).toFixed(2)}px, ${((0.5 - sim.y / height) * 12).toFixed(2)}px, 0) scale(1.04)`;
      }
      if (revealParallaxRef.current) {
        revealParallaxRef.current.style.transform = `translate3d(${(
          (0.5 - sim.x / width) *
          -24
        ).toFixed(2)}px, ${((0.5 - sim.y / height) * -18).toFixed(2)}px, 0) scale(1.06)`;
      }
    };

    rafId = window.requestAnimationFrame(animate);

    return () => {
      window.cancelAnimationFrame(rafId);
      observer?.disconnect();
    };
  }, [
    autoDrift,
    compact,
    glowTone,
    maxStamps,
    prefersReducedMotion,
    radius,
    shape,
    shapes,
  ]);

  const handleKeyDown = (event: React.KeyboardEvent<HTMLDivElement>) => {
    const step = 0.07;
    let handled = true;
    const pointer = pointerRef.current;
    switch (event.key) {
      case "ArrowUp":
        pointer.y = clamp(pointer.y - step, 0, 1);
        break;
      case "ArrowDown":
        pointer.y = clamp(pointer.y + step, 0, 1);
        break;
      case "ArrowLeft":
        pointer.x = clamp(pointer.x - step, 0, 1);
        break;
      case "ArrowRight":
        pointer.x = clamp(pointer.x + step, 0, 1);
        break;
      case "Enter":
      case " ":
        pointer.x = 0.5;
        pointer.y = 0.46;
        break;
      default:
        handled = false;
    }
    if (handled) {
      event.preventDefault();
      pointer.inside = true;
      markInteracted();
    }
  };

  return (
    <div
      ref={containerRef}
      role="group"
      tabIndex={0}
      aria-label={ariaLabel}
      aria-description="Liquid reveal. Move, drag or use the arrow keys to guide a trail of random shapes and expose the layer beneath."
      onPointerMove={(e) => setPointerFromEvent(e.clientX, e.clientY)}
      onPointerDown={(e) => setPointerFromEvent(e.clientX, e.clientY)}
      onPointerEnter={() => {
        pointerRef.current.inside = true;
      }}
      onPointerLeave={() => {
        // The head keeps its momentum and roams instead of snapping home.
        pointerRef.current.inside = false;
      }}
      onPointerUp={(e) => {
        if (e.pointerType !== "mouse") pointerRef.current.inside = false;
      }}
      onPointerCancel={() => {
        pointerRef.current.inside = false;
      }}
      onKeyDown={handleKeyDown}
      onFocus={() => setHintVisible(true)}
      data-cursor="REVEAL"
      className={cn(
        "relative isolate h-full w-full cursor-crosshair touch-pan-y overflow-hidden focus-visible:outline-offset-[-4px]",
        className
      )}
    >
      {/* SVG mask definition: random-shape trail or wobbling amoeba */}
      <svg
        aria-hidden="true"
        width="0"
        height="0"
        style={{ position: "absolute" }}
        focusable="false"
      >
        <defs>
          {shape === "blob" && (
            <filter id={blurId} x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="7" />
            </filter>
          )}
          <mask
            id={maskId}
            maskUnits="userSpaceOnUse"
            x="-6000"
            y="-6000"
            width="12000"
            height="12000"
          >
            <rect
              x="-6000"
              y="-6000"
              width="12000"
              height="12000"
              fill="#000"
            />
            {shape === "trail" ? (
              <>
                {Array.from({ length: maxStamps }).map((_, i) => (
                  <path
                    key={`stamp-${i}`}
                    ref={(node) => {
                      stampEls.current[i] = node;
                    }}
                    fill="#fff"
                    d=""
                    opacity="0"
                  />
                ))}
                <path ref={headPathRef} fill="#fff" d="" />
              </>
            ) : (
              <path
                ref={headPathRef}
                fill="#fff"
                filter={`url(#${blurId})`}
                d=""
              />
            )}
          </mask>
        </defs>
      </svg>

      {/* Base composition (semantic content lives here) */}
      <div className="absolute inset-0 z-0">
        <div ref={baseParallaxRef} className="h-full w-full will-change-transform">
          {base}
        </div>
      </div>

      {/* Warm glow following the head and the newest trail shapes */}
      <div
        ref={haloRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[1] opacity-80 mix-blend-screen"
      />

      {/* Revealed second composition, clipped by the random shapes */}
      <div
        ref={revealRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          maskImage: `url(#${maskId})`,
          WebkitMaskImage: `url(#${maskId})`,
          maskRepeat: "no-repeat",
          WebkitMaskRepeat: "no-repeat",
          maskMode: "luminance",
        }}
      >
        <div
          ref={revealParallaxRef}
          className="h-full w-full will-change-transform"
        >
          {reveal}
        </div>
      </div>

      {/* Micro corner registration marks */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 left-3 z-10 h-3 w-3 border-t border-l border-[#F5ECEE]/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-3 right-3 z-10 h-3 w-3 border-t border-r border-[#F5ECEE]/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute bottom-3 left-3 z-10 h-3 w-3 border-b border-l border-[#F5ECEE]/30"
      />
      <span
        aria-hidden="true"
        className="pointer-events-none absolute right-3 bottom-3 z-10 h-3 w-3 border-r border-b border-[#F5ECEE]/30"
      />

      {/* Interaction hint */}
      {hint ? (
        <div
          aria-hidden="true"
          className={cn(
            "pointer-events-none absolute z-20 flex items-center gap-2 rounded-full border border-[#F5ECEE]/20 bg-[#0D0A0B]/65 px-3.5 py-1.5 font-mono text-[9px] tracking-[0.22em] text-[#F5ECEE]/90 uppercase backdrop-blur-md transition-opacity duration-500",
            hintPosition === "top-right"
              ? "top-5 right-5"
              : "bottom-5 left-1/2 -translate-x-1/2",
            hintVisible ? "opacity-100" : "opacity-0"
          )}
        >
          <span className="relative flex h-1.5 w-1.5">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#FF6B8B] opacity-60" />
            <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#FF6B8B]" />
          </span>
          {hint}
        </div>
      ) : null}
    </div>
  );
};

LiquidReveal.displayName = "LiquidReveal";
