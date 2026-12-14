import React, { useEffect, useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";
import { clamp, lerp } from "@/lib/utils";

export type TransitionVariant =
  | "ember-dissolve" // 01 -> 02: #1 Particle dissolution + #15 Ember burst + #12 Multi-depth parallax
  | "strata-blueprint" // 02 -> 03: #2 Layered BG reconstruction + #9 SVG path drawing
  | "lateral-shutters" // 03 -> 04: #13 Horizontal scroll-driven transition + #11 Sliding architectural layers
  | "radial-iris" // 04 -> 05: #4 Expanding radial mask + #14 Glow/energy ring
  | "glass-torn-paper" // 05 -> 06: #7 Glass-panel separation + #3 Torn-paper / organic clip-path reveal
  | "fluid-image-mask" // 06 -> 07: #10 Fluid-like background + #5 Full-screen image masking
  | "perspective-shards" // 07 -> 08: #6 3D perspective transformation + #8 Fragment assembly
  | "energy-fire-wave" // 08 -> 09: #14 Glow/energy wave sweep + #15 Fire-effect ember burst
  | "calm-reconstitution"; // 09 -> 10: #1 Particle dissolution & regeneration + #10 Fluid settling

interface SceneTransitionProps {
  variant: TransitionVariant;
  fromLabel: string;
  toLabel: string;
  code: string;
}

/** Procedural Canvas 2D ember / fire-burst / particle dissolution seam */
const EmberCanvasSeam: React.FC<{
  progressRef: React.MutableRefObject<number>;
  mode: "dissolve" | "fire-wave" | "reconstitute";
  isMobile: boolean;
}> = ({ progressRef, mode, isMobile }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = isMobile ? 48 : mode === "fire-wave" ? 135 : 96;
    let seed = mode === "fire-wave" ? 9021 : mode === "reconstitute" ? 4112 : 773;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const embers = Array.from({ length: count }, () => ({
      x0: rand(),
      y0: rand(),
      angle: rand() * Math.PI * 2,
      speed: 0.25 + rand() * 0.95,
      size: 1.1 + rand() * (mode === "fire-wave" ? 3.2 : 2.3),
      phase: rand() * Math.PI * 2,
      colorType: rand(),
    }));

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    let rafId = 0;
    let smoothP = progressRef.current;

    const draw = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      // Only draw intensely when close to viewport for crisp performance
      if (rect.bottom < -120 || rect.top > window.innerHeight + 120) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }

      smoothP = lerp(smoothP, progressRef.current, 0.14);
      const t = time * 0.001;
      ctx.clearRect(0, 0, w, h);

      if (mode === "fire-wave") {
        // Sweeping luminous diagonal energy & fire-ember crest
        const waveX = lerp(-0.18, 1.18, smoothP) * w;
        const grad = ctx.createRadialGradient(
          waveX,
          h * 0.5,
          8,
          waveX,
          h * 0.5,
          Math.max(w * 0.36, 220)
        );
        grad.addColorStop(0, "rgba(251, 191, 36, 0.34)");
        grad.addColorStop(0.32, "rgba(255, 107, 139, 0.24)");
        grad.addColorStop(0.68, "rgba(46, 32, 39, 0.12)");
        grad.addColorStop(1, "rgba(13, 10, 11, 0)");
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, w, h);

        // Glowing sweeping arc crest
        ctx.save();
        ctx.beginPath();
        ctx.moveTo(waveX - 60, 0);
        ctx.bezierCurveTo(
          waveX + 85,
          h * 0.3,
          waveX - 55,
          h * 0.7,
          waveX + 60,
          h
        );
        ctx.strokeStyle = "rgba(251, 191, 36, 0.55)";
        ctx.lineWidth = 1.6;
        ctx.stroke();
        ctx.restore();
      }

      const envelope = Math.sin(clamp(smoothP, 0, 1) * Math.PI);

      for (let i = 0; i < embers.length; i++) {
        const p = embers[i];
        let px = 0;
        let py = 0;
        let alpha = 0;

        if (mode === "dissolve") {
          // Burst from central horizon & drift downward into Scene 02
          const burst = clamp(smoothP * 1.15, 0, 1);
          px =
            w * 0.5 +
            (p.x0 - 0.5) * w * (0.28 + burst * 0.85) +
            Math.sin(t * 0.9 + p.phase) * 14;
          py =
            h * (0.18 + burst * 0.68 * p.speed) +
            Math.cos(p.angle + burst * 3) * 28;
          alpha = envelope * (0.35 + 0.55 * (1 - Math.abs(p.x0 - 0.5)));
        } else if (mode === "fire-wave") {
          const waveFront = lerp(-0.15, 1.15, smoothP);
          const dist = Math.abs(p.x0 - waveFront);
          const ignite = clamp(1 - dist * 2.8, 0, 1);
          px = p.x0 * w + Math.sin(t * 2.1 + p.phase) * 18 * ignite;
          py =
            p.y0 * h -
            ignite * (42 * p.speed + Math.sin(t * 1.4 + p.phase) * 14);
          alpha = ignite * (0.45 + 0.5 * Math.sin(t * 4 + p.phase) * 0.5 + 0.3);
        } else {
          // Calm reconstitution: settle softly onto a horizontal golden horizon
          const settle = clamp(smoothP, 0, 1);
          px = p.x0 * w + Math.sin(t * 0.5 + p.phase) * (1 - settle) * 26;
          py = lerp(
            p.y0 * h,
            h * 0.52 + Math.sin(p.x0 * Math.PI * 3 + p.phase) * 22,
            settle * 0.82
          );
          alpha = envelope * 0.68;
        }

        const color =
          p.colorType < 0.45
            ? `rgba(251, 191, 36, ${alpha.toFixed(3)})`
            : p.colorType < 0.82
              ? `rgba(255, 107, 139, ${alpha.toFixed(3)})`
              : `rgba(245, 236, 238, ${(alpha * 0.85).toFixed(3)})`;

        ctx.fillStyle = color;
        ctx.beginPath();
        ctx.arc(px, py, p.size, 0, Math.PI * 2);
        ctx.fill();

        if (mode === "fire-wave" && alpha > 0.38) {
          ctx.strokeStyle = `rgba(255, 107, 139, ${(alpha * 0.4).toFixed(3)})`;
          ctx.lineWidth = 0.9;
          ctx.beginPath();
          ctx.moveTo(px, py);
          ctx.lineTo(px - 10 * p.speed, py + 22 * p.speed);
          ctx.stroke();
        }
      }

      rafId = window.requestAnimationFrame(draw);
    };

    rafId = window.requestAnimationFrame(draw);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [isMobile, mode, progressRef]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 h-full w-full"
    />
  );
};

export const SceneTransition: React.FC<SceneTransitionProps> = React.memo(
  ({ variant, fromLabel, toLabel, code }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const progressRef = useRef(0);
    const isMobile = useIsMobile(768);
    const prefersReducedMotion = useReducedMotion();

    const { scrollYProgress } = useScroll({
      target: containerRef,
      offset: ["start end", "end start"],
    });

    useMotionValueEvent(scrollYProgress, "change", (v) => {
      progressRef.current = v;
    });

    // Shared motion transforms used selectively by variants
    const pathLength = useTransform(scrollYProgress, [0.12, 0.85], [0, 1]);
    const lateralLeft = useTransform(scrollYProgress, [0, 1], ["-32%", "24%"]);
    const lateralRight = useTransform(scrollYProgress, [0, 1], ["34%", "-26%"]);
    const panTextX = useTransform(scrollYProgress, [0.05, 0.95], ["18%", "-22%"]);
    const irisScale = useTransform(scrollYProgress, [0.1, 0.82], [0.14, 1.95]);
    const irisOpacity = useTransform(
      scrollYProgress,
      [0.05, 0.45, 0.88, 1],
      [0, 1, 0.7, 0]
    );
    const glassLeftX = useTransform(scrollYProgress, [0.15, 0.85], ["0%", "-54%"]);
    const glassRightX = useTransform(scrollYProgress, [0.15, 0.85], ["0%", "54%"]);
    const radialClip = useTransform(
      scrollYProgress,
      [0.08, 0.55, 0.95],
      ["circle(0% at 50% 50%)", "circle(62% at 50% 50%)", "circle(100% at 50% 50%)"]
    );
    const maskClip = useTransform(
      scrollYProgress,
      [0.08, 0.5, 0.92],
      [
        "inset(46% 18% 46% 18% round 48px)",
        "inset(4% 0% 4% 0% round 0px)",
        "inset(46% 14% 46% 14% round 40px)",
      ]
    );
    const maskImageScale = useTransform(scrollYProgress, [0.05, 0.95], [1.14, 1.0]);
    const perspRotateX = useTransform(scrollYProgress, [0.08, 0.5, 0.92], [38, 0, -32]);
    const perspScale = useTransform(scrollYProgress, [0.08, 0.5, 0.92], [0.84, 1, 0.9]);
    const shardSpread = useTransform(scrollYProgress, [0.1, 0.55, 0.9], [90, 0, -45]);
    const shardSpreadNeg = useTransform(shardSpread, (v) => -v);
    const labelOpacity = useTransform(
      scrollYProgress,
      [0.12, 0.42, 0.62, 0.9],
      [0, 1, 1, 0]
    );
    const parallaxSlow = useTransform(scrollYProgress, [0, 1], [36, -36]);
    const parallaxFast = useTransform(scrollYProgress, [0, 1], [-48, 48]);

    if (prefersReducedMotion) {
      return (
        <div
          ref={containerRef}
          aria-hidden="true"
          className="relative z-10 flex items-center justify-center px-6 py-10"
        >
          <div className="flex w-full max-w-5xl items-center gap-4">
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#F5ECEE]/20 to-transparent" />
            <span className="font-mono text-[10px] tracking-[0.24em] text-[#96818A] uppercase">
              {code} · {toLabel}
            </span>
            <div className="h-px flex-1 bg-gradient-to-r from-transparent via-[#F5ECEE]/20 to-transparent" />
          </div>
        </div>
      );
    }

    return (
      <div
        ref={containerRef}
        aria-hidden="true"
        className="relative z-[5] w-full overflow-x-clip select-none"
      >
        {/* 01 -> 02: Particle Dissolution + Ember Burst + Multi-Depth Parallax */}
        {variant === "ember-dissolve" && (
          <div className="relative flex h-[38vh] min-h-[260px] w-full items-center justify-center overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#0D0A0B]/75 to-transparent" />
            <EmberCanvasSeam
              progressRef={progressRef}
              mode="dissolve"
              isMobile={isMobile}
            />
            <motion.div
              style={{ y: parallaxSlow }}
              className="pointer-events-none absolute left-[12%] h-28 w-px bg-gradient-to-b from-transparent via-[#FF6B8B]/40 to-transparent"
            />
            <motion.div
              style={{ y: parallaxFast }}
              className="pointer-events-none absolute right-[14%] h-32 w-px bg-gradient-to-b from-transparent via-[#FBBF24]/40 to-transparent"
            />
            <motion.div
              style={{ opacity: labelOpacity }}
              className="relative z-10 flex flex-col items-center gap-2 text-center"
            >
              <span className="font-mono text-[10px] tracking-[0.28em] text-[#FBBF24]/85 uppercase">
                {code}
              </span>
              <span className="font-editorial text-lg tracking-wide text-[#F5ECEE]/75 italic sm:text-xl">
                {fromLabel} → {toLabel}
              </span>
            </motion.div>
          </div>
        )}

        {/* 02 -> 03: Layered Background Reconstruction + SVG Path Drawing */}
        {variant === "strata-blueprint" && (
          <div className="relative flex h-[38vh] min-h-[260px] w-full items-center justify-center overflow-hidden">
            <motion.div
              style={{ x: lateralLeft }}
              className="absolute inset-x-[-20%] top-[18%] h-14 border-y border-[#F5ECEE]/10 bg-[#22181D]/65 backdrop-blur-sm"
            />
            <motion.div
              style={{ x: lateralRight }}
              className="absolute inset-x-[-20%] top-[44%] h-16 border-y border-[#FBBF24]/20 bg-[#2E2027]/55 backdrop-blur-sm"
            />
            <motion.div
              style={{ x: lateralLeft }}
              className="absolute inset-x-[-20%] top-[70%] h-10 border-y border-[#FF6B8B]/15 bg-[#140F11]/75"
            />
            <svg
              viewBox="0 0 1200 220"
              preserveAspectRatio="none"
              className="relative z-10 h-full w-full max-w-7xl"
            >
              <motion.path
                d="M 0 110 C 220 25, 380 195, 600 110 C 820 25, 980 195, 1200 110"
                fill="none"
                stroke="#FBBF24"
                strokeWidth="1.2"
                strokeOpacity="0.65"
                style={{ pathLength }}
              />
              <motion.path
                d="M 0 145 L 290 145 L 360 75 L 840 75 L 910 145 L 1200 145"
                fill="none"
                stroke="#FF6B8B"
                strokeWidth="0.9"
                strokeOpacity="0.5"
                style={{ pathLength }}
              />
              <motion.circle
                cx="600"
                cy="110"
                r="42"
                fill="none"
                stroke="#F5ECEE"
                strokeWidth="0.8"
                strokeOpacity="0.35"
                style={{ pathLength }}
              />
            </svg>
            <motion.span
              style={{ opacity: labelOpacity }}
              className="absolute z-20 rounded-full border border-[#F5ECEE]/15 bg-[#0D0A0B]/75 px-4 py-1 font-mono text-[10px] tracking-[0.26em] text-[#C4B1B8] uppercase backdrop-blur-md"
            >
              {code} · {toLabel}
            </motion.span>
          </div>
        )}

        {/* 03 -> 04: Horizontal Scroll-Driven Lateral Pan + Sliding Architectural Layers */}
        {variant === "lateral-shutters" && (
          <div className="relative flex h-[40vh] min-h-[260px] w-full items-center overflow-hidden border-y border-[#F5ECEE]/10 bg-[#140F11]/65">
            <motion.div
              style={{ x: lateralLeft }}
              className="pointer-events-none absolute inset-y-0 left-0 w-[62%] bg-gradient-to-r from-[#0D0A0B] via-[#22181D]/85 to-transparent"
            />
            <motion.div
              style={{ x: lateralRight }}
              className="pointer-events-none absolute inset-y-0 right-0 w-[62%] bg-gradient-to-l from-[#0D0A0B] via-[#2E2027]/75 to-transparent"
            />
            <motion.div
              style={{ x: panTextX }}
              className="relative z-10 flex w-max items-center gap-12 px-10 whitespace-nowrap"
            >
              <span className="font-geometric text-5xl font-bold tracking-tight text-outline uppercase sm:text-7xl lg:text-8xl">
                {toLabel}
              </span>
              <span className="h-2 w-2 rounded-full bg-[#FF6B8B]" />
              <span className="font-editorial text-5xl font-light tracking-tight text-[#F5ECEE]/85 italic sm:text-7xl lg:text-8xl">
                Lateral Shift
              </span>
              <span className="h-2 w-2 rounded-full bg-[#FBBF24]" />
              <span className="font-geometric text-5xl font-bold tracking-tight text-outline-warm uppercase sm:text-7xl lg:text-8xl">
                {code}
              </span>
            </motion.div>
          </div>
        )}

        {/* 04 -> 05: Expanding Radial Mask + Luminous Iris Ring */}
        {variant === "radial-iris" && (
          <div className="relative flex h-[44vh] min-h-[290px] w-full items-center justify-center overflow-hidden">
            <motion.div
              style={{ clipPath: radialClip }}
              className="pointer-events-none absolute inset-0 bg-gradient-to-b from-[#22181D]/45 via-[#140F11]/70 to-transparent"
            />
            <motion.div
              style={{ scale: irisScale, opacity: irisOpacity }}
              className="pointer-events-none h-72 w-72 rounded-full border border-[#FBBF24]/50 sm:h-96 sm:w-96"
            >
              <div
                className="h-full w-full rounded-full"
                style={{
                  background:
                    "radial-gradient(circle, rgba(251,191,36,0.14) 0%, rgba(255,107,139,0.12) 45%, rgba(34,24,29,0.0) 72%)",
                  boxShadow:
                    "0 0 90px rgba(255,107,139,0.22), inset 0 0 60px rgba(251,191,36,0.18)",
                }}
              />
            </motion.div>
            <motion.div
              style={{ opacity: labelOpacity }}
              className="absolute z-10 flex flex-col items-center gap-2 text-center"
            >
              <span className="font-mono text-[10px] tracking-[0.28em] text-[#FF6B8B] uppercase">
                {code} · Aperture
              </span>
              <span className="font-editorial text-2xl font-light text-[#F5ECEE] italic sm:text-3xl">
                Entering {toLabel}
              </span>
            </motion.div>
          </div>
        )}

        {/* 05 -> 06: Glass-Panel Separation + Torn-Paper / Organic Clip-Path Reveal */}
        {variant === "glass-torn-paper" && (
          <div className="relative flex h-[42vh] min-h-[280px] w-full items-center justify-center overflow-hidden">
            {/* Organic torn-paper deckle band emerging from behind parting glass */}
            <div
              className="paper-texture absolute inset-x-0 top-1/2 h-40 -translate-y-1/2 border-y border-[#FBBF24]/20"
              style={{
                clipPath:
                  "polygon(0% 18%, 7% 9%, 15% 21%, 24% 8%, 33% 16%, 44% 6%, 56% 19%, 67% 9%, 78% 17%, 89% 7%, 100% 18%, 100% 84%, 91% 92%, 82% 81%, 71% 94%, 60% 83%, 49% 93%, 38% 82%, 27% 91%, 14% 83%, 5% 92%, 0% 82%)",
              }}
            />
            {/* Separating translucent glass panels */}
            <motion.div
              style={{ x: glassLeftX }}
              className="vitrine-glass absolute inset-y-4 left-0 w-1/2 border-r border-[#F5ECEE]/25"
            />
            <motion.div
              style={{ x: glassRightX }}
              className="vitrine-glass absolute inset-y-4 right-0 w-1/2 border-l border-[#F5ECEE]/25"
            />
            <motion.div
              style={{ opacity: labelOpacity }}
              className="relative z-10 text-center"
            >
              <span className="block font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
                {code} · Glass &amp; Fiber
              </span>
              <span className="font-editorial text-2xl text-[#F5ECEE] italic sm:text-3xl">
                {toLabel}
              </span>
            </motion.div>
          </div>
        )}

        {/* 06 -> 07: Fluid Background Transformation + Full-Screen Image Masking */}
        {variant === "fluid-image-mask" && (
          <div className="relative flex h-[48vh] min-h-[300px] w-full items-center justify-center overflow-hidden">
            <motion.div
              style={{ clipPath: maskClip }}
              className="relative h-full w-full overflow-hidden will-change-[clip-path]"
            >
              <motion.img
                src="./images/gallery-veil.jpg"
                alt=""
                loading="lazy"
                style={{ scale: maskImageScale }}
                className="h-full w-full object-cover opacity-75 will-change-transform"
              />
              <div className="absolute inset-0 bg-gradient-to-b from-[#0D0A0B]/70 via-[#22181D]/30 to-[#0D0A0B]/80" />
            </motion.div>
            <svg
              viewBox="0 0 1440 120"
              preserveAspectRatio="none"
              className="pointer-events-none absolute inset-x-0 bottom-0 h-16 w-full fill-[#0D0A0B]/80"
            >
              <path d="M0,64 C240,120 480,0 720,58 C960,116 1200,12 1440,64 L1440,120 L0,120 Z" />
            </svg>
            <motion.div
              style={{ opacity: labelOpacity }}
              className="absolute z-10 flex flex-col items-center gap-1.5 text-center text-depth-shadow"
            >
              <span className="font-mono text-[10px] tracking-[0.28em] text-[#FBBF24] uppercase">
                {code} · Fluid Mask
              </span>
              <span className="font-editorial text-2xl font-light text-[#F5ECEE] italic sm:text-4xl">
                {toLabel}
              </span>
            </motion.div>
          </div>
        )}

        {/* 07 -> 08: 3D Perspective Transformation + Fragment Assembly */}
        {variant === "perspective-shards" && (
          <div className="perspective-stage relative flex h-[42vh] min-h-[280px] w-full items-center justify-center overflow-hidden px-6">
            <motion.div
              style={{ rotateX: perspRotateX, scale: perspScale }}
              className="preserve-3d relative grid h-48 w-full max-w-4xl grid-cols-3 gap-3 sm:gap-5"
            >
              <motion.div
                style={{ y: shardSpread }}
                className="border border-[#FF6B8B]/25 bg-gradient-to-br from-[#2E2027]/70 to-[#0D0A0B]/60 backdrop-blur-sm"
              />
              <div className="flex flex-col items-center justify-center border border-[#FBBF24]/35 bg-[#140F11]/80 px-4 text-center backdrop-blur-md">
                <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
                  {code}
                </span>
                <span className="mt-1 font-editorial text-xl text-[#F5ECEE] italic sm:text-2xl">
                  {toLabel}
                </span>
              </div>
              <motion.div
                style={{ y: shardSpreadNeg }}
                className="border border-[#F5ECEE]/20 bg-gradient-to-tl from-[#22181D]/75 to-[#0D0A0B]/60 backdrop-blur-sm"
              />
            </motion.div>
          </div>
        )}

        {/* 08 -> 09: Sweeping Glow/Energy Wave + Particle Burst / Fire-Effect Embers */}
        {variant === "energy-fire-wave" && (
          <div className="relative flex h-[48vh] min-h-[300px] w-full items-center justify-center overflow-hidden">
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-transparent via-[#22181D]/55 to-transparent" />
            <EmberCanvasSeam
              progressRef={progressRef}
              mode="fire-wave"
              isMobile={isMobile}
            />
            <motion.div
              style={{ opacity: labelOpacity }}
              className="relative z-10 flex flex-col items-center gap-2 text-center text-depth-shadow"
            >
              <span className="font-mono text-[10px] tracking-[0.3em] text-[#FBBF24] uppercase">
                {code} · Ignition Threshold
              </span>
              <span className="font-editorial text-3xl font-light text-[#F5ECEE] italic sm:text-4xl">
                {toLabel}
              </span>
            </motion.div>
          </div>
        )}

        {/* 09 -> 10: Calm Particle Reconstitution & Settling Horizon */}
        {variant === "calm-reconstitution" && (
          <div className="relative flex h-[38vh] min-h-[250px] w-full items-center justify-center overflow-hidden">
            <EmberCanvasSeam
              progressRef={progressRef}
              mode="reconstitute"
              isMobile={isMobile}
            />
            <motion.div
              style={{ scaleX: pathLength }}
              className="pointer-events-none absolute inset-x-8 top-1/2 h-px origin-center bg-gradient-to-r from-transparent via-[#FBBF24]/50 to-transparent sm:inset-x-24"
            />
            <motion.span
              style={{ opacity: labelOpacity }}
              className="relative z-10 rounded-full bg-[#0D0A0B]/70 px-5 py-1.5 font-mono text-[10px] tracking-[0.28em] text-[#C4B1B8] uppercase backdrop-blur-md"
            >
              {code} · {toLabel}
            </motion.span>
          </div>
        )}
      </div>
    );
  }
);

SceneTransition.displayName = "SceneTransition";
