import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowDown } from "lucide-react";
import { TextReveal } from "@/components/TextReveal";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { CINEMATIC_EASE, EDITORIAL_EASE } from "@/lib/animations";

export const HeroScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollToElement } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });

  // Scroll separates hero elements into distinct depth planes
  const headlineY = useTransform(scrollYProgress, [0, 1], [0, -110]);
  const headlineScale = useTransform(scrollYProgress, [0, 1], [1, 0.9]);
  const headlineOpacity = useTransform(scrollYProgress, [0, 0.72, 1], [1, 0.55, 0]);
  const orbitScale = useTransform(scrollYProgress, [0, 1], [1, 1.38]);
  const orbitRotate = useTransform(scrollYProgress, [0, 1], [0, 68]);
  const orbitOpacity = useTransform(scrollYProgress, [0, 0.85], [0.85, 0]);
  const leftPlateY = useTransform(scrollYProgress, [0, 1], [0, -180]);
  const leftPlateX = useTransform(scrollYProgress, [0, 1], [0, -64]);
  const rightPlateY = useTransform(scrollYProgress, [0, 1], [0, 130]);
  const rightPlateX = useTransform(scrollYProgress, [0, 1], [0, 64]);

  return (
    <section
      id="scene-01-opening"
      ref={sectionRef}
      aria-label="Scene 01: Form Studies"
      className="relative flex min-h-[105vh] w-full flex-col justify-between overflow-x-clip px-5 pt-28 pb-10 sm:px-10 lg:px-14"
    >
      {/* Subtle radial readability vignette keeping monumental typography crisp over the live 3D sculpture */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "radial-gradient(ellipse 68% 58% at 50% 50%, rgba(13,10,11,0.34) 0%, rgba(13,10,11,0.08) 58%, rgba(13,10,11,0.52) 100%)",
        }}
      />

      {/* Orbital SVG Pretext (text wrapping smoothly along circular sculpture path) */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? undefined
            : { scale: orbitScale, rotate: orbitRotate, opacity: orbitOpacity }
        }
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 0.85, scale: 1 }}
        transition={{ duration: 1.5, delay: 0.25, ease: CINEMATIC_EASE }}
        className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 760 760"
          className="animate-slow-spin h-[82vw] max-h-[680px] w-[82vw] max-w-[680px] opacity-60"
        >
          <defs>
            <path
              id="hero-orbit-text-path"
              d="M 380, 380 m -312, 0 a 312,312 0 1,1 624,0 a 312,312 0 1,1 -624,0"
            />
          </defs>
          <circle
            cx="380"
            cy="380"
            r="348"
            fill="none"
            stroke="rgba(245,236,238,0.09)"
            strokeWidth="0.8"
            strokeDasharray="3 9"
          />
          <circle
            cx="380"
            cy="380"
            r="282"
            fill="none"
            stroke="rgba(251,191,36,0.16)"
            strokeWidth="0.75"
          />
          <text
            fill="rgba(245,236,238,0.46)"
            fontSize="10"
            fontFamily="JetBrains Mono, monospace"
            letterSpacing="4.6"
          >
            <textPath href="#hero-orbit-text-path" startOffset="0%">
              FORM · DIMENSION · VISUAL RHYTHM · IMAGINATION &amp; STRUCTURE ·
              SPATIAL STUDY 01 · FORM · DIMENSION · VISUAL RHYTHM ·
            </textPath>
          </text>
        </svg>
      </motion.div>

      {/* Spatially arranged floating archival fragments at deeper parallax planes (desktop/tablet) */}
      <motion.figure
        aria-hidden="true"
        style={
          prefersReducedMotion ? undefined : { y: leftPlateY, x: leftPlateX }
        }
        initial={{ opacity: 0, y: 42, rotate: -6 }}
        animate={{ opacity: 0.88, y: 0, rotate: -4 }}
        transition={{ duration: 1.25, delay: 0.55, ease: EDITORIAL_EASE }}
        className="pointer-events-none absolute bottom-[12%] left-[4%] z-[3] hidden w-24 overflow-hidden border border-[#F5ECEE]/15 bg-[#140F11]/80 p-1.5 shadow-2xl md:block lg:bottom-[15%] lg:left-[6%] lg:w-36 xl:w-44"
      >
        <div className="aspect-[2/3] w-full overflow-hidden">
          <img
            src="./images/artifact-glass.jpg"
            alt=""
            className="h-full w-full object-cover opacity-90"
          />
        </div>
        <figcaption className="mt-1.5 flex items-center justify-between px-0.5 font-mono text-[8px] tracking-[0.2em] text-[#C4B1B8]/80 uppercase">
          <span>Fig. 01</span>
          <span className="text-[#FF6B8B]">Glass</span>
        </figcaption>
      </motion.figure>

      <motion.figure
        aria-hidden="true"
        style={
          prefersReducedMotion ? undefined : { y: rightPlateY, x: rightPlateX }
        }
        initial={{ opacity: 0, y: -38, rotate: 5 }}
        animate={{ opacity: 0.85, y: 0, rotate: 3.5 }}
        transition={{ duration: 1.25, delay: 0.68, ease: EDITORIAL_EASE }}
        className="pointer-events-none absolute top-[15%] right-[5%] z-[3] hidden w-24 overflow-hidden border border-[#FBBF24]/20 bg-[#140F11]/80 p-1.5 shadow-2xl md:block lg:top-[18%] lg:right-[8%] lg:w-32 xl:w-40"
      >
        <div className="aspect-[2/3] w-full overflow-hidden">
          <img
            src="./images/gallery-sphere.jpg"
            alt=""
            className="h-full w-full object-cover opacity-85"
          />
        </div>
        <figcaption className="mt-1.5 flex items-center justify-between px-0.5 font-mono text-[8px] tracking-[0.2em] text-[#C4B1B8]/80 uppercase">
          <span>Fig. 02</span>
          <span className="text-[#FBBF24]">Orbit</span>
        </figcaption>
      </motion.figure>

      {/* Top micro-metadata row */}
      <motion.div
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.15, ease: EDITORIAL_EASE }}
        className="relative z-10 flex items-center justify-between border-b border-[#F5ECEE]/10 pb-3.5"
      >
        <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
          01 / Form Studies
        </span>
        <span className="hidden font-mono text-[10px] tracking-[0.22em] text-[#C4B1B8]/75 uppercase sm:inline">
          Continuous Spatial Sequence
        </span>
        <span className="font-mono text-[10px] tracking-[0.22em] text-[#96818A] uppercase">
          I — X
        </span>
      </motion.div>

      {/* Centerpiece monumental typography (strictly z-10 above 3D sculpture) */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { y: headlineY, scale: headlineScale, opacity: headlineOpacity }
        }
        className="relative z-10 mx-auto my-auto flex w-full max-w-5xl flex-col items-center py-12 text-center will-change-transform"
      >
        <motion.div
          initial={{ opacity: 0, scaleX: 0 }}
          animate={{ opacity: 1, scaleX: 1 }}
          transition={{ duration: 0.8, delay: 0.25, ease: CINEMATIC_EASE }}
          className="mb-6 h-px w-16 bg-gradient-to-r from-transparent via-[#FF6B8B] to-transparent"
        />

        <h1 className="text-depth-shadow flex flex-col items-center leading-[0.92] tracking-tight">
          <TextReveal
            as="span"
            mode="mask"
            immediate
            delay={0.22}
            duration={1.05}
            className="font-editorial text-[clamp(3.1rem,8.8vw,7.8rem)] font-light text-[#F5ECEE] italic"
          >
            Form,
          </TextReveal>
          <TextReveal
            as="span"
            mode="mask"
            immediate
            delay={0.36}
            duration={1.1}
            className="font-geometric -mt-1 text-[clamp(1.9rem,7.4vw,6.8rem)] font-bold tracking-[-0.03em] text-[#F5ECEE] uppercase"
          >
            Dimension
          </TextReveal>
          <span className="mt-1 flex flex-wrap items-baseline justify-center gap-x-3 sm:gap-x-5">
            <TextReveal
              as="span"
              mode="mask"
              immediate
              delay={0.5}
              duration={1.0}
              className="font-editorial text-[clamp(2.4rem,6.8vw,6.1rem)] font-light text-[#FBBF24] italic"
            >
              &amp;
            </TextReveal>
            <TextReveal
              as="span"
              mode="mask"
              immediate
              delay={0.56}
              duration={1.05}
              className="font-editorial text-[clamp(2.6rem,6.8vw,6.1rem)] font-light text-[#F5ECEE]"
            >
              Visual Rhythm
            </TextReveal>
          </span>
        </h1>

        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.95, delay: 0.72, ease: EDITORIAL_EASE }}
          className="text-depth-shadow mt-8 max-w-lg font-sans text-sm leading-relaxed font-light tracking-wide text-[#C4B1B8] sm:text-base"
        >
          An exploration of form, dimension and visual rhythm — moving slowly
          somewhere between imagination and structure.
        </motion.p>
      </motion.div>

      {/* Bottom editorial horizon & quiet scroll trigger */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, delay: 0.85, ease: EDITORIAL_EASE }}
        className="relative z-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#F5ECEE]/10 pt-4"
      >
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase">
          Obsidian · Glass · Light
        </span>

        <button
          type="button"
          onClick={() => scrollToElement("scene-02-regeneration")}
          data-cursor="SCROLL"
          aria-label="Scroll to Scene 02: Fragment No. 01"
          className="group flex items-center gap-2.5 font-mono text-[10px] tracking-[0.24em] text-[#F5ECEE]/85 uppercase transition-colors hover:text-[#FBBF24]"
        >
          <span>Begin Descent</span>
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#F5ECEE]/20 transition-all duration-300 group-hover:translate-y-0.5 group-hover:border-[#FBBF24]/60">
            <ArrowDown className="h-3.5 w-3.5" />
          </span>
        </button>

        <span className="hidden font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase sm:inline">
          Scroll to Transform
        </span>
      </motion.div>
    </section>
  );
});

HeroScene.displayName = "HeroScene";
