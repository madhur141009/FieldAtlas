import React, { useRef, useState } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { TextReveal } from "@/components/TextReveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export const TypographyScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const liquidRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  // Interactive Liquid Cursor Reveal state (CSS radial mask coordinates)
  const [liquidPos, setLiquidPos] = useState({ x: 52, y: 50, active: false });

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Distinct scroll-driven typographic mechanisms
  const rowLeftX = useTransform(scrollYProgress, [0.05, 0.95], ["-10%", "8%"]);
  const rowRightX = useTransform(scrollYProgress, [0.05, 0.95], ["12%", "-14%"]);
  const outlineFillClip = useTransform(
    scrollYProgress,
    [0.18, 0.55],
    ["inset(0 100% 0 0)", "inset(0 0% 0 0)"]
  );
  const bgWordScale = useTransform(scrollYProgress, [0.1, 0.85], [0.88, 1.18]);
  const bgWordRotate = useTransform(scrollYProgress, [0.1, 0.9], [-6, 6]);
  const waveOffset = useTransform(scrollYProgress, [0.15, 0.9], ["-12%", "18%"]);
  const splitLeftY = useTransform(scrollYProgress, [0.2, 0.7], [40, -24]);
  const splitRightY = useTransform(scrollYProgress, [0.2, 0.7], [-32, 28]);

  const handleLiquidMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const el = liquidRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setLiquidPos({ x, y, active: true });
  };

  return (
    <section
      id="scene-03-typography"
      ref={sectionRef}
      aria-label="Scene 03: The Art of Composition — Typographic Playground"
      className="relative z-10 w-full overflow-x-clip px-5 py-24 sm:px-10 sm:py-32 lg:px-14"
    >
      {/* Subtle rotating giant background typography depth plane */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? undefined
            : { scale: bgWordScale, rotate: bgWordRotate }
        }
        className="pointer-events-none absolute inset-x-0 top-24 flex justify-center overflow-hidden opacity-[0.055] select-none"
      >
        <span className="font-editorial text-[34vw] leading-none font-light text-[#F5ECEE] italic">
          Rhythm
        </span>
      </motion.div>

      <div className="relative z-10 mx-auto max-w-7xl">
        {/* Section header */}
        <div className="flex items-center justify-between border-b border-[#F5ECEE]/10 pb-3.5">
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
            03 / The Art of Composition
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase">
            Typographic Studies
          </span>
        </div>

        {/* Mechanism 1: Masked monumental display + vertical descriptor */}
        <div className="mt-14 grid grid-cols-1 items-end gap-8 lg:grid-cols-12">
          <div className="lg:col-span-9">
            <TextReveal
              as="h2"
              mode="unfold"
              duration={1.1}
              className="font-editorial text-[clamp(2.75rem,9.6vw,8.8rem)] leading-[0.9] font-light tracking-[-0.02em] text-[#F5ECEE]"
            >
              Perception
            </TextReveal>
          </div>
          <div className="lg:col-span-3 lg:pb-3">
            <p className="font-mono text-[10px] tracking-[0.2em] text-[#FF6B8B] uppercase">
              Study A · Perspective Unfold
            </p>
            <p className="mt-2 font-sans text-sm leading-relaxed font-light text-[#C4B1B8]">
              Letterforms treated as architectural planes moving across quiet
              depth and cadence.
            </p>
          </div>
        </div>

        {/* Mechanism 2: Horizontal scroll + Outline-to-Solid clip fill */}
        <div className="mt-14 overflow-hidden border-y border-[#F5ECEE]/10 py-8 sm:py-10">
          <motion.div
            style={prefersReducedMotion ? undefined : { x: rowLeftX }}
            className="relative inline-block whitespace-nowrap will-change-transform"
          >
            <span className="font-geometric text-outline text-[clamp(2.8rem,8.5vw,7.4rem)] leading-none font-extrabold tracking-[-0.03em] uppercase">
              SILENCE &amp; FORM
            </span>
            <motion.span
              aria-hidden="true"
              style={
                prefersReducedMotion ? undefined : { clipPath: outlineFillClip }
              }
              className="font-geometric absolute inset-0 bg-gradient-to-r from-[#F5ECEE] via-[#FBBF24] to-[#FF6B8B] bg-clip-text text-[clamp(2.8rem,8.5vw,7.4rem)] leading-none font-extrabold tracking-[-0.03em] text-transparent uppercase"
            >
              SILENCE &amp; FORM
            </motion.span>
          </motion.div>

          <motion.div
            style={prefersReducedMotion ? undefined : { x: rowRightX }}
            className="mt-3 flex justify-end whitespace-nowrap will-change-transform"
          >
            <span className="font-editorial text-[clamp(1.7rem,4.4vw,3.8rem)] font-light text-[#C4B1B8]/85 italic">
              Somewhere between imagination and structure —
            </span>
          </motion.div>
        </div>

        {/* Mechanism 3: Asymmetric Split-Word & Character-by-Character Stagger */}
        <div className="mt-16 grid grid-cols-1 gap-10 md:grid-cols-12 md:items-center">
          <motion.div
            style={prefersReducedMotion ? undefined : { y: splitLeftY }}
            className="md:col-span-6"
          >
            <span className="block font-mono text-[10px] tracking-[0.24em] text-[#96818A] uppercase">
              Study B · Split Character Cadence
            </span>
            <div className="mt-3 font-geometric text-[clamp(2.2rem,5.2vw,4.5rem)] leading-[1.02] font-semibold tracking-tight text-[#F5ECEE]">
              <TextReveal mode="chars" stagger={0.028}>
                Objects of
              </TextReveal>
              <br />
              <span className="font-editorial font-light text-[#FF6B8B] italic">
                <TextReveal mode="chars" delay={0.18} stagger={0.03}>
                  Curiosity.
                </TextReveal>
              </span>
            </div>
          </motion.div>

          <motion.div
            style={prefersReducedMotion ? undefined : { y: splitRightY }}
            className="border-l border-[#F5ECEE]/12 pl-6 md:col-span-6 md:pl-10"
          >
            <TextReveal
              as="p"
              mode="words"
              stagger={0.055}
              className="font-editorial text-[clamp(1.85rem,3.6vw,3.1rem)] leading-[1.16] font-light text-[#F5ECEE]/92"
            >
              Fragments of expression gathered in balanced proportion.
            </TextReveal>
            <span className="mt-4 block font-mono text-[10px] tracking-[0.22em] text-[#FBBF24]/85 uppercase">
              Counter-Parallax Depth Plane
            </span>
          </motion.div>
        </div>

        {/* Mechanism 4: Pretext — Text Flowing Along Undulating SVG Wave Path */}
        <div className="my-16 overflow-hidden py-4">
          <motion.div style={prefersReducedMotion ? undefined : { x: waveOffset }}>
            <svg
              viewBox="0 0 1400 150"
              className="h-auto w-[125%] -ml-[12%] overflow-visible"
              aria-label="Beyond the boundaries of ordinary perception"
            >
              <defs>
                <path
                  id="typo-wave-path"
                  d="M -60 95 C 200 15, 420 155, 700 75 C 980 -5, 1200 145, 1460 65"
                />
              </defs>
              <path
                d="M -60 95 C 200 15, 420 155, 700 75 C 980 -5, 1200 145, 1460 65"
                fill="none"
                stroke="rgba(251,191,36,0.18)"
                strokeWidth="0.8"
              />
              <text
                fill="rgba(245,236,238,0.82)"
                fontSize="24"
                fontFamily="Cormorant Garamond, Georgia, serif"
                fontStyle="italic"
                letterSpacing="3"
              >
                <textPath href="#typo-wave-path" startOffset="2%">
                  Beyond the boundaries of ordinary perception · Geometry
                  breathes across space · Rhythm shaped by quiet shadow ·
                </textPath>
              </text>
            </svg>
          </motion.div>
        </div>

        {/* Mechanism 5: Specific Effect #1 — Interactive Liquid Cursor Reveal Band */}
        <div
          ref={liquidRef}
          onPointerMove={handleLiquidMove}
          onClick={() =>
            setLiquidPos((prev) => ({ ...prev, active: !prev.active }))
          }
          onPointerLeave={() =>
            setLiquidPos((prev) => ({ ...prev, active: false }))
          }
          data-cursor="REVEAL"
          className="relative cursor-pointer overflow-hidden border border-[#F5ECEE]/14 bg-[#140F11]/90 px-6 py-16 sm:px-14 sm:py-24"
        >
          {/* Base muted layer */}
          <div className="relative z-10 flex flex-col items-center justify-center text-center">
            <span className="font-mono text-[10px] tracking-[0.26em] text-[#96818A] uppercase">
              Study C · Liquid Aperture Reveal (Move or Tap)
            </span>
            <p className="mt-5 max-w-3xl font-editorial text-[clamp(1.85rem,5.2vw,4.4rem)] leading-[1.04] font-light text-[#F5ECEE]/85">
              Quiet surfaces conceal a second luminous layer beneath.
            </p>
          </div>

          {/* Luminous fluid lens halo tracking pointer */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-[15] transition-opacity duration-500"
            style={{
              opacity: liquidPos.active ? 0.9 : 0.45,
              background: `radial-gradient(${liquidPos.active ? "235px" : "118px"} circle at ${liquidPos.x}% ${liquidPos.y}%, rgba(251,191,36,0.22), rgba(255,107,139,0.14) 52%, transparent 78%)`,
            }}
          />

          {/* Revealed alternate layer clipped smoothly by fluid circular organic mask */}
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-center px-6 py-16 text-center transition-[clip-path] duration-300 ease-out sm:px-14 sm:py-24"
            style={{
              background:
                "radial-gradient(circle at center, #2E2027 0%, #22181D 55%, #140F11 100%)",
              clipPath: `circle(${liquidPos.active ? "205px" : "92px"} at ${liquidPos.x}% ${liquidPos.y}%)`,
            }}
          >
            <div
              className="pointer-events-none absolute inset-0 opacity-65"
              style={{
                background:
                  "linear-gradient(125deg, rgba(255,107,139,0.3), rgba(251,191,36,0.28), rgba(46,32,39,0.2))",
              }}
            />
            <span className="relative font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
              Beneath The Veil · Revealed
            </span>
            <p className="relative mt-5 max-w-3xl font-editorial text-[clamp(1.85rem,5.2vw,4.4rem)] leading-[1.04] font-normal text-[#FBBF24] italic">
              Light remembers every contour left inside the dark.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
});

TypographyScene.displayName = "TypographyScene";
