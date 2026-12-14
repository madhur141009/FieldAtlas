import React, { useEffect, useRef } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";
import { clamp, easeInOutCubic, lerp } from "@/lib/utils";

export const TransformationScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const progressRef = useRef(0);
  const isMobile = useIsMobile(768);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset:
      isMobile || prefersReducedMotion
        ? ["start 85%", "end 15%"]
        : ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    progressRef.current = v;
  });

  // Dramatic full-screen typography scaling beyond viewport bounds
  const megaScale = useTransform(scrollYProgress, [0.05, 0.58], [0.76, 3.2]);
  const megaOpacity = useTransform(
    scrollYProgress,
    [0, 0.12, 0.42, 0.58],
    [0.2, 1, 0.85, 0]
  );

  // Emerging second world statement after dissolution
  const newWorldOpacity = useTransform(
    scrollYProgress,
    [0.52, 0.68, 0.9, 1],
    [0, 1, 1, 0.35]
  );
  const newWorldY = useTransform(scrollYProgress, [0.52, 0.72], [38, 0]);
  const newWorldScale = useTransform(scrollYProgress, [0.52, 0.78], [0.92, 1]);

  // Multi-layer background surface reconstruction
  const layer1X = useTransform(scrollYProgress, [0.18, 0.65], ["-100%", "0%"]);
  const layer2X = useTransform(scrollYProgress, [0.26, 0.74], ["100%", "0%"]);
  const eclipseOpacity = useTransform(
    scrollYProgress,
    [0.18, 0.5, 0.85, 1],
    [0, 0.95, 0.65, 0.15]
  );
  const eclipseScale = useTransform(
    scrollYProgress,
    [0.15, 0.52, 0.92],
    [0.5, 1.35, 0.95]
  );

  // Spark / 3D Dissolve procedural canvas: Cube lattice -> Shattered traveling sparks -> Radiant Eclipse Halo
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const count = isMobile ? 90 : 220;
    let seed = 8842;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    const sparks = Array.from({ length: count }, (_, i) => {
      // Old world: rigid square grid/cube edge points
      const side = i % 4;
      const tPos = rand() * 2 - 1;
      const ox =
        side === 0 ? -0.75 : side === 1 ? 0.75 : tPos * 0.75;
      const oy =
        side === 2 ? -0.75 : side === 3 ? 0.75 : tPos * 0.75;

      // Mid world: dramatic outward radial spark explosion
      const burstAngle = rand() * Math.PI * 2;
      const burstDist = 0.85 + rand() * 1.45;
      const mx = Math.cos(burstAngle) * burstDist;
      const my = Math.sin(burstAngle) * burstDist;

      // New world: serene radiant dual-ring eclipse
      const ringAngle = (i / count) * Math.PI * 2;
      const ringR = i % 3 === 0 ? 0.55 : i % 3 === 1 ? 0.88 : 1.05;
      const nx = Math.cos(ringAngle) * ringR;
      const ny = Math.sin(ringAngle) * ringR;

      return {
        ox,
        oy,
        mx,
        my,
        nx,
        ny,
        size: 1.1 + rand() * 2.4,
        phase: rand() * Math.PI * 2,
        tone: rand(),
      };
    });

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
    let smoothP = prefersReducedMotion ? 0.82 : progressRef.current;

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
      const unit = Math.min(w, h) * 0.36;

      smoothP = lerp(
        smoothP,
        prefersReducedMotion ? 0.82 : progressRef.current,
        0.11
      );
      const t = prefersReducedMotion ? 1.0 : time * 0.001;

      ctx.clearRect(0, 0, w, h);

      const shatter = easeInOutCubic(clamp(smoothP / 0.5, 0, 1));
      const reform = easeInOutCubic(clamp((smoothP - 0.44) / 0.5, 0, 1));
      const rot = smoothP * Math.PI * 1.4 + t * 0.12;
      const cosR = Math.cos(rot);
      const sinR = Math.sin(rot);

      // Draw old cube outline fading out
      if (shatter < 0.92) {
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(smoothP * 0.8);
        ctx.strokeStyle = `rgba(245, 236, 238, ${((1 - shatter) * 0.3).toFixed(3)})`;
        ctx.lineWidth = 1;
        const s = unit * 1.5;
        ctx.strokeRect(-s / 2, -s / 2, s, s);
        ctx.restore();
      }

      // Draw new luminous eclipse rings emerging
      if (reform > 0.08) {
        ctx.strokeStyle = `rgba(251, 191, 36, ${(reform * 0.38).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.arc(cx, cy, unit * 0.88, 0, Math.PI * 2);
        ctx.stroke();

        ctx.strokeStyle = `rgba(255, 107, 139, ${(reform * 0.28).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(cx, cy, unit * 0.55, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Draw migrating sparks
      for (let i = 0; i < count; i++) {
        const sp = sparks[i];
        const rx = sp.nx * cosR - sp.ny * sinR;
        const ry = sp.nx * sinR + sp.ny * cosR;

        const x1 = lerp(sp.ox, sp.mx, shatter);
        const y1 = lerp(sp.oy, sp.my, shatter);
        const fx = lerp(x1, rx, reform);
        const fy = lerp(y1, ry, reform);

        const px = cx + fx * unit + Math.sin(t * 1.2 + sp.phase) * 5 * (1 - reform);
        const py = cy + fy * unit + Math.cos(t * 1.1 + sp.phase) * 5 * (1 - reform);

        const alpha = 0.35 + Math.sin(smoothP * Math.PI) * 0.55;
        ctx.fillStyle =
          sp.tone < 0.45
            ? `rgba(251, 191, 36, ${alpha.toFixed(3)})`
            : sp.tone < 0.82
              ? `rgba(255, 107, 139, ${alpha.toFixed(3)})`
              : `rgba(245, 236, 238, ${(alpha * 0.9).toFixed(3)})`;

        ctx.beginPath();
        ctx.arc(px, py, sp.size, 0, Math.PI * 2);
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
  }, [isMobile, prefersReducedMotion]);

  if (isMobile || prefersReducedMotion) {
    return (
      <section
        id="scene-09-transformation"
        ref={sectionRef}
        aria-label="Scene 09: Beyond Dimensions"
        className="relative z-10 flex min-h-[85vh] w-full flex-col justify-between overflow-hidden px-5 py-24 sm:px-10"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 h-full w-full opacity-75"
        />
        <div className="relative z-10 border-b border-[#F5ECEE]/10 pb-3">
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
            09 / Beyond Dimensions
          </span>
        </div>
        <div className="relative z-10 my-auto py-12 text-center text-depth-shadow">
          <h2 className="font-geometric text-[clamp(2.5rem,11vw,4.5rem)] font-bold tracking-tight text-[#F5ECEE] uppercase">
            Beyond
          </h2>
          <p className="mx-auto mt-4 max-w-md font-editorial text-2xl font-light text-[#FBBF24] italic">
            Between one horizon and the next, form dissolves into quiet radiance.
          </p>
        </div>
        <div className="relative z-10 border-t border-[#F5ECEE]/10 pt-3 font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase">
          World Metamorphosis
        </div>
      </section>
    );
  }

  return (
    <section
      id="scene-09-transformation"
      ref={sectionRef}
      aria-label="Scene 09: Beyond Dimensions — Cinematic World Transformation"
      className="relative z-10 h-[265vh] w-full overflow-x-clip"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-10 py-14 lg:px-14">
        {/* Multi-layer reconstructing atmospheric surfaces */}
        <motion.div
          aria-hidden="true"
          style={{ x: layer1X }}
          className="pointer-events-none absolute inset-x-0 top-0 z-0 h-1/2 bg-gradient-to-b from-[#22181D]/45 to-transparent"
        />
        <motion.div
          aria-hidden="true"
          style={{ x: layer2X }}
          className="pointer-events-none absolute inset-x-0 bottom-0 z-0 h-1/2 bg-gradient-to-t from-[#2E2027]/45 to-transparent"
        />

        {/* Atmospheric eclipse illumination shift */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: eclipseOpacity, scale: eclipseScale }}
          className="pointer-events-none absolute inset-0 z-[1] flex items-center justify-center"
        >
          <div
            className="h-[68vh] w-[68vh] rounded-full"
            style={{
              background:
                "radial-gradient(circle, rgba(251,191,36,0.22) 0%, rgba(255,107,139,0.16) 38%, rgba(46,32,39,0.08) 65%, transparent 80%)",
            }}
          />
        </motion.div>

        {/* Spark / 3D Dissolve procedural canvas */}
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-[2] h-full w-full"
        />

        {/* Header */}
        <div className="relative z-20 flex items-center justify-between border-b border-[#F5ECEE]/10 pb-3.5">
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
            09 / Beyond Dimensions
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#C4B1B8]/80 uppercase">
            Spark Dissolve · Metamorphosis
          </span>
        </div>

        {/* Centerpiece transforming typography */}
        <div className="relative z-20 my-auto flex items-center justify-center overflow-hidden py-8 text-center">
          {/* Outgoing monumental word scaling past viewport boundaries */}
          <motion.h2
            style={{ scale: megaScale, opacity: megaOpacity }}
            className="text-depth-shadow pointer-events-none font-geometric text-[clamp(4.2rem,14vw,13rem)] leading-none font-extrabold tracking-[-0.04em] text-[#F5ECEE] uppercase will-change-transform"
          >
            Beyond
          </motion.h2>

          {/* Incoming serene second world statement */}
          <motion.div
            style={{
              opacity: newWorldOpacity,
              y: newWorldY,
              scale: newWorldScale,
            }}
            className="absolute inset-x-0 flex flex-col items-center px-6 text-center will-change-transform"
          >
            <span className="font-mono text-[10px] tracking-[0.28em] text-[#FF6B8B] uppercase">
              Threshold Crossed
            </span>
            <p className="text-depth-shadow mt-3 max-w-2xl font-editorial text-[clamp(2.4rem,5.4vw,4.8rem)] leading-[1.04] font-light text-[#F5ECEE]">
              A quiet second horizon{" "}
              <span className="text-[#FBBF24] italic">awakens.</span>
            </p>
            <p className="text-depth-shadow mt-4 max-w-md font-sans text-sm leading-relaxed font-light text-[#C4B1B8]">
              Rigid boundaries dissolve into luminous sparks, reorganizing into
              calm concentric balance.
            </p>
          </motion.div>
        </div>

        {/* Footer hairline */}
        <div className="relative z-20 flex items-center justify-between border-t border-[#F5ECEE]/10 pt-3.5 font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase">
          <span>Dissolution → Reconstitution</span>
          <span>Approaching Final Chapter</span>
        </div>
      </div>
    </section>
  );
});

TransformationScene.displayName = "TransformationScene";
