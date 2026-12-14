import React, { useEffect, useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { TextReveal } from "@/components/TextReveal";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";
import { clamp, lerp } from "@/lib/utils";

/** Experiment 01: Procedural Harmonic Fluid Morph Canvas */
const FluidMorphCanvas: React.FC<{
  intensityRef: React.MutableRefObject<number>;
  prefersReducedMotion: boolean;
}> = ({ intensityRef, prefersReducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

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
    let smoothI = 0.5;

    const draw = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > window.innerHeight + 100) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      const w = rect.width;
      const h = rect.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const baseR = Math.min(w, h) * 0.28;

      smoothI = lerp(smoothI, intensityRef.current, 0.1);
      const t = prefersReducedMotion ? 1.4 : time * 0.0011;

      ctx.clearRect(0, 0, w, h);

      // Draw 3 layered morphing organic membranes
      const layers = [
        { scale: 1.18, stroke: "rgba(255,107,139,0.42)", fill: "rgba(255,107,139,0.07)", phase: 0, lobes: 3 },
        { scale: 0.94, stroke: "rgba(251,191,36,0.52)", fill: "rgba(251,191,36,0.08)", phase: 1.7, lobes: 4 },
        { scale: 0.66, stroke: "rgba(245,236,238,0.5)", fill: "rgba(46,32,39,0.38)", phase: 3.1, lobes: 5 },
      ];

      for (const layer of layers) {
        ctx.beginPath();
        const steps = 96;
        for (let i = 0; i <= steps; i++) {
          const a = (i / steps) * Math.PI * 2;
          const wobble =
            Math.sin(a * layer.lobes + t * 1.4 + layer.phase) * (0.12 + smoothI * 0.16) +
            Math.cos(a * (layer.lobes - 1) - t * 0.9 + layer.phase) * 0.09;
          const r = baseR * layer.scale * (1 + wobble);
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.fillStyle = layer.fill;
        ctx.fill();
        ctx.strokeStyle = layer.stroke;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [intensityRef, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full block"
    />
  );
};

/** Experiment 04: Fragmenting Orbital Particle Trails Canvas */
const FragmentTrailCanvas: React.FC<{
  intensityRef: React.MutableRefObject<number>;
  isMobile: boolean;
  prefersReducedMotion: boolean;
}> = ({ intensityRef, isMobile, prefersReducedMotion }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = isMobile ? 28 : 52;
    const nodes = Array.from({ length: count }, (_, i) => ({
      baseAngle: (i / count) * Math.PI * 2,
      radiusFactor: 0.25 + ((i * 37) % 100) / 130,
      speed: 0.4 + ((i * 19) % 10) * 0.11,
      isAmber: i % 2 === 0,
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
    const draw = (time: number) => {
      const rect = canvas.getBoundingClientRect();
      if (rect.bottom < -100 || rect.top > window.innerHeight + 100) {
        rafId = window.requestAnimationFrame(draw);
        return;
      }
      const w = rect.width;
      const h = rect.height;
      const cx = w * 0.5;
      const cy = h * 0.5;
      const maxR = Math.min(w, h) * 0.42;
      const t = prefersReducedMotion ? 1.2 : time * 0.001;
      const intensity = clamp(intensityRef.current, 0.15, 1);

      ctx.fillStyle = "rgba(13, 10, 11, 0.2)";
      ctx.fillRect(0, 0, w, h);

      for (const n of nodes) {
        const a = n.baseAngle + t * n.speed * (0.7 + intensity * 0.9);
        const r =
          maxR *
          n.radiusFactor *
          (0.65 + intensity * 0.45 + Math.sin(t * 1.6 + n.baseAngle * 3) * 0.12);
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a * 1.2) * r * 0.72;

        ctx.fillStyle = n.isAmber
          ? "rgba(251, 191, 36, 0.85)"
          : "rgba(255, 107, 139, 0.8)";
        ctx.beginPath();
        ctx.arc(x, y, n.isAmber ? 1.9 : 1.5, 0, Math.PI * 2);
        ctx.fill();
      }

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    rafId = window.requestAnimationFrame(draw);
    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
    };
  }, [intensityRef, isMobile, prefersReducedMotion]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="h-full w-full block"
    />
  );
};

export const MotionLabScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const intensityRef = useRef(0.35);
  const dispMapRef = useRef<SVGFEDisplacementMapElement>(null);
  const [shaderHover, setShaderHover] = useState(false);
  const [intensityPct, setIntensityPct] = useState(35);
  const isMobile = useIsMobile(768);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    // Bell-shaped intensity rising toward center of viewport
    const bell = Math.sin(clamp(v, 0, 1) * Math.PI);
    intensityRef.current = bell;
    setIntensityPct(Math.round(bell * 100));

    if (dispMapRef.current && !prefersReducedMotion) {
      const scale = shaderHover ? 18 : 3 + bell * 9;
      dispMapRef.current.setAttribute("scale", scale.toFixed(1));
    }
  });

  // Update live DOM shader displacement smoothly on pointer hover
  useEffect(() => {
    if (!dispMapRef.current || prefersReducedMotion) return;
    dispMapRef.current.setAttribute(
      "scale",
      shaderHover ? "19" : (3 + intensityRef.current * 9).toFixed(1)
    );
  }, [shaderHover, prefersReducedMotion]);

  const gyroA = useTransform(scrollYProgress, [0, 1], [0, 320]);
  const gyroB = useTransform(scrollYProgress, [0, 1], [120, -260]);
  const gyroC = useTransform(scrollYProgress, [0, 1], [-60, 210]);

  return (
    <section
      id="scene-07-motion-lab"
      ref={sectionRef}
      aria-label="Scene 07: Visual Experiments — Experimental Motion Lab"
      className="relative z-10 w-full overflow-x-clip px-5 py-24 sm:px-10 sm:py-32 lg:px-14"
    >
      {/* Hidden inline SVG displacement filter applied directly to real HTML DOM element */}
      <svg aria-hidden="true" className="pointer-events-none absolute h-0 w-0">
        <defs>
          <filter id="html-liquid-shader" x="-10%" y="-10%" width="120%" height="120%">
            <feTurbulence
              type="fractalNoise"
              baseFrequency="0.016 0.024"
              numOctaves="2"
              seed="7"
              result="turbulence"
            />
            <feDisplacementMap
              ref={dispMapRef}
              in="SourceGraphic"
              in2="turbulence"
              scale={prefersReducedMotion ? "0" : "6"}
              xChannelSelector="R"
              yChannelSelector="G"
            />
          </filter>
        </defs>
      </svg>

      <div className="mx-auto max-w-7xl">
        {/* Top editorial rule */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F5ECEE]/10 pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
              07 / Visual Experiments
            </span>
            <h2 className="mt-2 font-editorial text-[clamp(2.4rem,5vw,4.6rem)] leading-[0.98] font-light text-[#F5ECEE]">
              <TextReveal mode="mask" as="span">
                Physics treated as choreography.
              </TextReveal>
            </h2>
          </div>
          <div className="font-mono text-[10px] tracking-[0.22em] text-[#C4B1B8] uppercase">
            Scroll Modulation ·{" "}
            <span className="text-[#FF6B8B] tabular-nums">{intensityPct}%</span>
          </div>
        </div>

        {/* Asymmetric 4-instrument experimental stage */}
        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-12">
          {/* Instrument 01: Harmonic Fluid Morph */}
          <div className="relative flex h-80 flex-col justify-between overflow-hidden border border-[#F5ECEE]/12 bg-[#140F11]/75 p-5 sm:h-96 md:col-span-7">
            <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] uppercase">
              <span className="text-[#FF6B8B]">Exp. 01 · Organic Morph</span>
              <span className="text-[#96818A]">Harmonic Surface</span>
            </div>
            <div className="absolute inset-0 z-0">
              <FluidMorphCanvas
                intensityRef={intensityRef}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
            <p className="relative z-10 max-w-sm font-editorial text-lg text-[#F5ECEE]/90 italic">
              Layered fluid contours expanding and breathing with scroll velocity.
            </p>
          </div>

          {/* Instrument 02: Rotating 3D Gyroscopic Rings */}
          <div className="perspective-stage relative flex h-80 flex-col justify-between overflow-hidden border border-[#F5ECEE]/12 bg-[#140F11]/75 p-5 sm:h-96 md:col-span-5">
            <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] uppercase">
              <span className="text-[#FBBF24]">Exp. 02 · Axial Orbit</span>
              <span className="text-[#96818A]">3D Rings</span>
            </div>

            <div
              aria-hidden="true"
              className="preserve-3d pointer-events-none absolute inset-0 flex items-center justify-center"
            >
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : { rotateY: gyroA, rotateX: 58 }
                }
                className="absolute h-52 w-52 rounded-full border border-[#FBBF24]/55 shadow-[0_0_30px_rgba(251,191,36,0.14)]"
              />
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : { rotateX: gyroB, rotateZ: 34 }
                }
                className="absolute h-40 w-40 rounded-full border border-[#FF6B8B]/55"
              />
              <motion.div
                style={
                  prefersReducedMotion
                    ? undefined
                    : { rotateY: gyroC, rotateZ: -45 }
                }
                className="absolute h-28 w-28 rounded-full border border-[#F5ECEE]/40"
              />
              <div className="h-5 w-5 rounded-full bg-gradient-to-br from-[#FBBF24] to-[#FF6B8B] shadow-[0_0_28px_rgba(251,191,36,0.65)]" />
            </div>

            <p className="relative z-10 font-editorial text-lg text-[#F5ECEE]/90 italic">
              Independent gimbal axes rotating in quiet equilibrium.
            </p>
          </div>

          {/* Instrument 03: Specific Effect #5 — Live Shader Displacement on Real HTML DOM */}
          <div
            onPointerEnter={() => setShaderHover(true)}
            onPointerLeave={() => setShaderHover(false)}
            data-cursor="DISTORT"
            className="relative flex h-76 flex-col justify-between overflow-hidden border border-[#FBBF24]/20 bg-gradient-to-br from-[#22181D]/85 via-[#140F11]/90 to-[#0D0A0B] p-5 sm:h-88 md:col-span-5"
          >
            <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] uppercase">
              <span className="text-[#FBBF24]">Exp. 03 · DOM Shader</span>
              <span className="text-[#C4B1B8]/80">
                {shaderHover ? "Active Warp" : "Hover Surface"}
              </span>
            </div>

            <div
              className="relative z-10 my-auto flex flex-col items-center justify-center text-center transition-transform duration-500"
              style={{
                filter: prefersReducedMotion
                  ? "none"
                  : "url(#html-liquid-shader)",
              }}
            >
              <span className="font-geometric bg-gradient-to-r from-[#F5ECEE] via-[#FBBF24] to-[#FF6B8B] bg-clip-text text-[clamp(1.6rem,3.4vw,2.9rem)] font-bold tracking-tight text-transparent uppercase">
                Refraction
              </span>
              <span className="mt-2 font-editorial text-2xl text-[#F5ECEE]/90 italic">
                Fluid optical distortion
              </span>
            </div>

            <p className="relative z-10 font-mono text-[9px] tracking-[0.18em] text-[#96818A] uppercase">
              Live Displacement Filter on HTML Typography
            </p>
          </div>

          {/* Instrument 04: Fragmenting Particle Trails */}
          <div className="relative flex h-76 flex-col justify-between overflow-hidden border border-[#F5ECEE]/12 bg-[#0D0A0B] p-5 sm:h-88 md:col-span-7">
            <div className="relative z-10 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] uppercase">
              <span className="text-[#FF6B8B]">Exp. 04 · Particle Trails</span>
              <span className="text-[#96818A]">Fragmentation</span>
            </div>
            <div className="absolute inset-0 z-0">
              <FragmentTrailCanvas
                intensityRef={intensityRef}
                isMobile={isMobile}
                prefersReducedMotion={prefersReducedMotion}
              />
            </div>
            <p className="relative z-10 max-w-sm font-editorial text-lg text-[#F5ECEE]/90 italic">
              Luminous trajectories dispersing and curving as depth shifts.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});

MotionLabScene.displayName = "MotionLabScene";
