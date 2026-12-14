import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { REGENERATION_STAGES } from "@/data/content";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";
import { clamp, easeInOutCubic, lerp } from "@/lib/utils";
import { TextReveal } from "@/components/TextReveal";

interface NodeParticle {
  // Dormant scattered start
  sx: number;
  sy: number;
  // Target 3D structured point on layered polyhedral ring/mandala
  tx: number;
  ty: number;
  tz: number;
  // Flow orbit attributes
  orbitRadius: number;
  orbitAngle: number;
  size: number;
  hue: "amber" | "rose" | "ivory";
  ringIndex: number;
}

export const RegenerationScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const [activeStage, setActiveStage] = useState(0);
  const isMobile = useIsMobile(768);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset:
      isMobile || prefersReducedMotion
        ? ["start 85%", "end 20%"]
        : ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progressRef.current = v;
    const idx =
      v < 0.25 ? 0 : v < 0.55 ? 1 : v < 0.8 ? 2 : 3;
    setActiveStage((prev) => (prev === idx ? prev : idx));
  });

  // Reconstructing layered background surface panels
  const planeAOpacity = useTransform(scrollYProgress, [0.15, 0.55], [0, 0.55]);
  const planeAScale = useTransform(scrollYProgress, [0.15, 0.7], [0.65, 1]);
  const planeARotate = useTransform(scrollYProgress, [0.1, 0.9], [-18, 0]);

  const planeBOpacity = useTransform(scrollYProgress, [0.35, 0.78], [0, 0.48]);
  const planeBScale = useTransform(scrollYProgress, [0.35, 0.85], [1.3, 1]);
  const planeBRotate = useTransform(scrollYProgress, [0.25, 0.95], [22, 45]);

  const svgDraw = useTransform(scrollYProgress, [0.22, 0.86], [0, 1]);
  const titleOpacity = useTransform(scrollYProgress, [0, 0.12, 0.88, 1], [0.4, 1, 1, 0.35]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = isMobile ? 84 : 210;
    let seed = 4207;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    // Build deterministic pooled particle set assembling into 3 concentric 3D geometric rings + core
    const particles: NodeParticle[] = [];
    for (let i = 0; i < count; i++) {
      const ringIndex = i % 4;
      let tx = 0;
      let ty = 0;
      let tz = 0;

      if (ringIndex === 0) {
        // Fibonacci sphere core
        const phi = Math.acos(1 - (2 * (i + 0.5)) / count);
        const theta = Math.PI * (1 + Math.sqrt(5)) * i;
        const r = 0.46;
        tx = r * Math.sin(phi) * Math.cos(theta);
        ty = r * Math.sin(phi) * Math.sin(theta);
        tz = r * Math.cos(phi);
      } else if (ringIndex === 1) {
        // Primary equatorial hexagon-harmonic ring
        const a = (i / count) * Math.PI * 2 * 4;
        const r = 0.88 + Math.cos(a * 6) * 0.08;
        tx = Math.cos(a) * r;
        ty = Math.sin(a) * r * 0.68;
        tz = Math.sin(a * 2) * 0.35;
      } else if (ringIndex === 2) {
        // Vertical architectural meridian
        const a = (i / count) * Math.PI * 2 * 4;
        const r = 0.76;
        tx = Math.cos(a) * r * 0.45;
        ty = Math.sin(a) * r;
        tz = Math.cos(a) * r * 0.8;
      } else {
        // Outer diamond lattice perimeter
        const a = (i / count) * Math.PI * 2 * 4;
        const r = 1.06;
        tx = Math.cos(a) * r;
        ty = Math.sin(a) * r * 0.88;
        tz = Math.cos(a * 3) * 0.25;
      }

      const hRoll = rand();
      particles.push({
        sx: (rand() - 0.5) * 3.1,
        sy: (rand() - 0.5) * 2.2,
        tx,
        ty,
        tz,
        orbitRadius: 0.45 + rand() * 1.15,
        orbitAngle: rand() * Math.PI * 2,
        size: 1.15 + rand() * 2.1,
        hue: hRoll < 0.4 ? "amber" : hRoll < 0.72 ? "rose" : "ivory",
        ringIndex,
      });
    }

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 1.75);
      canvas.width = Math.max(1, Math.floor(rect.width * dpr));
      canvas.height = Math.max(1, Math.floor(rect.height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener("resize", resize, { passive: true });

    let rafId = 0;
    let smoothP = prefersReducedMotion ? 0.85 : progressRef.current;
    const projectedX = new Float32Array(count);
    const projectedY = new Float32Array(count);
    const projectedZ = new Float32Array(count);

    const render = (now: number) => {
      const rect = canvas.getBoundingClientRect();
      const w = rect.width;
      const h = rect.height;

      if (rect.bottom < -100 || rect.top > window.innerHeight + 100) {
        rafId = window.requestAnimationFrame(render);
        return;
      }

      const targetP = prefersReducedMotion ? 0.88 : progressRef.current;
      smoothP = lerp(smoothP, targetP, 0.12);
      const t = prefersReducedMotion ? 0.5 : now * 0.001;

      ctx.clearRect(0, 0, w, h);

      // Position mandala gracefully slightly right of center on desktop, centered below text on mobile
      const cx = isMobile ? w * 0.5 : w * 0.62;
      const cy = isMobile ? h * 0.62 : h * 0.5;
      const unit = Math.min(w, h) * (isMobile ? 0.3 : 0.34);

      const flowPhase = easeInOutCubic(clamp((smoothP - 0.08) / 0.42, 0, 1));
      const assemblePhase = easeInOutCubic(clamp((smoothP - 0.35) / 0.5, 0, 1));
      const lineStrength = clamp((smoothP - 0.42) / 0.42, 0, 1);
      const glowStrength = clamp((smoothP - 0.1) / 0.7, 0.12, 1);

      // Central atmospheric radial core glow building with scroll
      const coreGrad = ctx.createRadialGradient(
        cx,
        cy,
        4,
        cx,
        cy,
        unit * (0.65 + assemblePhase * 0.55)
      );
      coreGrad.addColorStop(0, `rgba(251, 191, 36, ${(0.14 * glowStrength).toFixed(3)})`);
      coreGrad.addColorStop(0.45, `rgba(255, 107, 139, ${(0.09 * glowStrength).toFixed(3)})`);
      coreGrad.addColorStop(1, "rgba(13, 10, 11, 0)");
      ctx.fillStyle = coreGrad;
      ctx.beginPath();
      ctx.arc(cx, cy, unit * 1.3, 0, Math.PI * 2);
      ctx.fill();

      const rotY = t * 0.22 + smoothP * Math.PI * 1.8;
      const rotX = 0.28 + Math.sin(t * 0.2) * 0.12;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);

      for (let i = 0; i < count; i++) {
        const p = particles[i];

        // Stage 2 flowing curved trajectory
        const swirlAngle = p.orbitAngle + smoothP * 4.2 + t * 0.18;
        const fx = Math.cos(swirlAngle) * p.orbitRadius;
        const fy = Math.sin(swirlAngle * 1.35) * p.orbitRadius * 0.65;

        // Stage 3-4 rotated 3D structured target
        const rx = p.tx * cosY - p.tz * sinY;
        const rz1 = p.tx * sinY + p.tz * cosY;
        const ry = p.ty * cosX - rz1 * sinX;
        const rz = p.ty * sinX + rz1 * cosX;

        const persp = 2.6 / (2.6 - rz * 0.55);
        const structX = rx * persp;
        const structY = ry * persp;

        const midX = lerp(p.sx, fx, flowPhase);
        const midY = lerp(p.sy, fy, flowPhase);

        const finalX = lerp(midX, structX, assemblePhase);
        const finalY = lerp(midY, structY, assemblePhase);

        projectedX[i] = cx + finalX * unit;
        projectedY[i] = cy + finalY * unit;
        projectedZ[i] = rz;
      }

      // Draw delicate connecting vectors once assembly begins
      if (lineStrength > 0.04) {
        const threshold = (isMobile ? 54 : 68) * (0.7 + lineStrength * 0.35);
        const threshSq = threshold * threshold;
        ctx.lineWidth = 0.65;

        for (let i = 0; i < count; i += isMobile ? 2 : 1) {
          const x1 = projectedX[i];
          const y1 = projectedY[i];
          for (let j = i + 1; j < Math.min(i + 16, count); j++) {
            const dx = x1 - projectedX[j];
            const dy = y1 - projectedY[j];
            const dSq = dx * dx + dy * dy;
            if (dSq < threshSq) {
              const alpha = (1 - Math.sqrt(dSq) / threshold) * 0.28 * lineStrength;
              ctx.strokeStyle =
                i % 3 === 0
                  ? `rgba(251, 191, 36, ${alpha.toFixed(3)})`
                  : `rgba(255, 107, 139, ${alpha.toFixed(3)})`;
              ctx.beginPath();
              ctx.moveTo(x1, y1);
              ctx.lineTo(projectedX[j], projectedY[j]);
              ctx.stroke();
            }
          }
        }
      }

      // Draw particles with depth-attenuated brightness
      const baseVis = clamp(0.18 + smoothP * 1.15, 0.18, 0.95);
      for (let i = 0; i < count; i++) {
        const p = particles[i];
        const depthAlpha = clamp(0.45 + (projectedZ[i] + 1) * 0.3, 0.25, 1);
        const a = baseVis * depthAlpha;

        ctx.fillStyle =
          p.hue === "amber"
            ? `rgba(251, 191, 36, ${a.toFixed(3)})`
            : p.hue === "rose"
              ? `rgba(255, 107, 139, ${a.toFixed(3)})`
              : `rgba(245, 236, 238, ${(a * 0.85).toFixed(3)})`;

        ctx.beginPath();
        ctx.arc(
          projectedX[i],
          projectedY[i],
          p.size * (0.75 + depthAlpha * 0.35),
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [isMobile, prefersReducedMotion]);

  const currentStage = REGENERATION_STAGES[activeStage] ?? REGENERATION_STAGES[0];

  return (
    <section
      id="scene-02-regeneration"
      ref={sectionRef}
      aria-label="Scene 02: Fragment No. 01 — Particle Regeneration"
      className={
        isMobile || prefersReducedMotion
          ? "relative min-h-[110vh] w-full overflow-x-clip"
          : "relative h-[230vh] w-full overflow-x-clip"
      }
    >
      <div
        className={
          isMobile || prefersReducedMotion
            ? "relative flex min-h-[100vh] w-full flex-col justify-between px-5 py-20"
            : "sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-10 py-16 lg:px-14"
        }
      >
        {/* Multi-layer reconstructing geometric background planes */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center md:justify-end md:pr-[16%]"
        >
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: planeAOpacity, scale: planeAScale, rotate: planeARotate }
            }
            className="h-64 w-64 border border-[#F5ECEE]/12 bg-[#22181D]/30 backdrop-blur-[2px] sm:h-80 sm:w-80 lg:h-[410px] lg:w-[410px]"
          />
          <motion.div
            style={
              prefersReducedMotion
                ? undefined
                : { opacity: planeBOpacity, scale: planeBScale, rotate: planeBRotate }
            }
            className="absolute h-56 w-56 border border-[#FBBF24]/20 bg-[#2E2027]/20 sm:h-72 sm:w-72 lg:h-[340px] lg:w-[340px]"
          />
          <svg
            viewBox="0 0 420 420"
            className="absolute h-64 w-64 sm:h-80 sm:w-80 lg:h-[440px] lg:w-[440px]"
          >
            <motion.circle
              cx="210"
              cy="210"
              r="190"
              fill="none"
              stroke="rgba(255,107,139,0.28)"
              strokeWidth="0.9"
              style={prefersReducedMotion ? undefined : { pathLength: svgDraw }}
            />
            <motion.polygon
              points="210,34 362,122 362,298 210,386 58,298 58,122"
              fill="none"
              stroke="rgba(251,191,36,0.32)"
              strokeWidth="0.8"
              style={prefersReducedMotion ? undefined : { pathLength: svgDraw }}
            />
          </svg>
        </div>

        {/* Scroll-driven procedural Canvas 2D particle reconstruction */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[3] h-full w-full"
        />

        {/* Subtle directional scrim ensuring crystal-clear reading contrast on mobile & desktop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[4] bg-gradient-to-b from-[#0D0A0B]/80 via-[#0D0A0B]/48 to-[#0D0A0B]/75 md:bg-gradient-to-r md:from-[#0D0A0B]/82 md:via-[#0D0A0B]/35 md:to-transparent"
        />

        {/* Editorial top label */}
        <div className="relative z-10 flex items-center justify-between border-b border-[#F5ECEE]/10 pb-3">
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#FF6B8B] uppercase">
            02 / Fragment No. 01
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#C4B1B8]/75 uppercase">
            {currentStage.code} · {currentStage.title}
          </span>
        </div>

        {/* Left-anchored editorial narrative */}
        <motion.div
          style={prefersReducedMotion ? undefined : { opacity: titleOpacity }}
          className="relative z-10 my-auto max-w-md py-10"
        >
          <p className="mb-3 font-mono text-[10px] tracking-[0.24em] text-[#FBBF24] uppercase">
            Particle Regeneration
          </p>
          <h2 className="text-depth-shadow font-editorial text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.98] font-light text-[#F5ECEE]">
            <TextReveal mode="mask" as="span">
              From silence,
            </TextReveal>
            <span className="block italic text-[#F5ECEE]/90">
              <TextReveal mode="mask" as="span" delay={0.14}>
                structure gathers.
              </TextReveal>
            </span>
          </h2>
          <p className="text-depth-shadow mt-5 font-sans text-sm leading-relaxed font-light text-[#C4B1B8] sm:text-base">
            Somewhere between imagination and structure, scattered luminous
            points converge along unseen paths to reconstruct a living lattice.
          </p>

          {/* Subtle active stage readout */}
          <div className="mt-8 border-l border-[#FBBF24]/50 pl-4">
            <div className="font-mono text-[10px] tracking-[0.22em] text-[#FBBF24] uppercase">
              {currentStage.code} — {currentStage.title}
            </div>
            <p className="mt-1 font-editorial text-lg text-[#F5ECEE]/85 italic">
              {currentStage.caption}
            </p>
          </div>
        </motion.div>

        {/* Bottom 4-stage progress bar */}
        <div className="relative z-10 grid grid-cols-2 gap-3 border-t border-[#F5ECEE]/10 pt-4 sm:grid-cols-4 sm:gap-6">
          {REGENERATION_STAGES.map((stage, i) => {
            const isCurrent = i === activeStage;
            const isPast = i < activeStage;
            return (
              <div key={stage.code} className="flex flex-col gap-1.5">
                <div className="h-px w-full bg-[#F5ECEE]/12">
                  <div
                    className="h-full transition-all duration-500"
                    style={{
                      width: isPast || isCurrent ? "100%" : "0%",
                      backgroundColor: isCurrent ? "#FBBF24" : "rgba(255,107,139,0.55)",
                    }}
                  />
                </div>
                <div className="flex items-center justify-between font-mono text-[9px] tracking-[0.18em] uppercase">
                  <span className={isCurrent ? "text-[#F5ECEE]" : "text-[#96818A]"}>
                    {stage.code}
                  </span>
                  <span
                    className={
                      isCurrent
                        ? "hidden text-[#FBBF24] sm:inline"
                        : "hidden text-[#96818A]/70 sm:inline"
                    }
                  >
                    {stage.title}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});

RegenerationScene.displayName = "RegenerationScene";
