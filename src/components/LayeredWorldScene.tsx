import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { MATERIAL_LAYERS } from "@/data/content";
import { TextReveal } from "@/components/TextReveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export const LayeredWorldScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Independent multi-directional surface unfolding & parallax separation
  const paperX = useTransform(scrollYProgress, [0.05, 0.55, 0.95], [-60, 0, -28]);
  const paperY = useTransform(scrollYProgress, [0.05, 0.95], [48, -38]);
  const paperRotate = useTransform(scrollYProgress, [0.05, 0.65], [-5, 1]);

  const glassX = useTransform(scrollYProgress, [0.1, 0.55, 0.95], [72, 18, 86]);
  const glassY = useTransform(scrollYProgress, [0.1, 0.95], [-28, 42]);
  const glassRotY = useTransform(scrollYProgress, [0.1, 0.55, 0.9], [-20, 0, 14]);

  const hiddenPrismClip = useTransform(
    scrollYProgress,
    [0.18, 0.6],
    ["inset(38% 12% 38% 12%)", "inset(0% 0% 0% 0%)"]
  );
  const hiddenPrismScale = useTransform(scrollYProgress, [0.18, 0.68], [1.14, 1]);

  const metallicSheetY = useTransform(scrollYProgress, [0.1, 0.9], [68, -68]);
  const metallicRotate = useTransform(scrollYProgress, [0.1, 0.9], [8, -4]);

  return (
    <section
      id="scene-06-layered"
      ref={sectionRef}
      aria-label="Scene 06: Material Stories — Layered Paper and Glass World"
      className="relative z-10 w-full overflow-x-clip px-5 py-24 sm:px-10 sm:py-32 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        {/* Header rule */}
        <div className="flex items-center justify-between border-b border-[#F5ECEE]/10 pb-3.5">
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#FF6B8B] uppercase">
            06 / Material Stories
          </span>
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase">
            Paper · Glass · Alloy
          </span>
        </div>

        {/* Asymmetric architectural spread */}
        <div className="mt-14 grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Left editorial narrative (always z-20 unobstructed) */}
          <div className="relative z-20 lg:col-span-5">
            <span className="font-mono text-[10px] tracking-[0.24em] text-[#FBBF24] uppercase">
              Tactile Depth Study
            </span>
            <h2 className="mt-3 font-editorial text-[clamp(2.5rem,5.4vw,4.8rem)] leading-[0.98] font-light text-[#F5ECEE]">
              <TextReveal mode="mask" as="span">
                Texture
              </TextReveal>
              <span className="block italic text-[#F5ECEE]/90">
                <TextReveal mode="mask" as="span" delay={0.14}>
                  remembers light.
                </TextReveal>
              </span>
            </h2>
            <p className="mt-5 max-w-md font-sans text-sm leading-relaxed font-light text-[#C4B1B8] sm:text-base">
              Floating planes of handmade fiber, frosted glass, and brushed
              metallic leaf unfold from opposing directions — revealing quiet
              compositions tucked behind each surface.
            </p>

            {/* Stacked material specifications */}
            <div className="mt-10 space-y-5 border-t border-[#F5ECEE]/10 pt-6">
              {MATERIAL_LAYERS.map((layer, idx) => (
                <motion.div
                  key={layer.id}
                  initial={prefersReducedMotion ? undefined : { opacity: 0, x: -18 }}
                  whileInView={prefersReducedMotion ? undefined : { opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{
                    duration: 0.7,
                    delay: idx * 0.1,
                    ease: [0.22, 1, 0.36, 1],
                  }}
                  className="border-b border-[#F5ECEE]/8 pb-4 last:border-b-0"
                >
                  <div className="font-mono text-[9px] tracking-[0.22em] text-[#FBBF24]/90 uppercase">
                    {layer.label}
                  </div>
                  <div className="mt-1 flex items-baseline justify-between gap-4">
                    <h3 className="font-editorial text-xl font-light text-[#F5ECEE] sm:text-2xl">
                      {layer.title}
                    </h3>
                  </div>
                  <p className="mt-0.5 font-sans text-xs leading-relaxed text-[#C4B1B8]/85 sm:text-sm">
                    {layer.note}
                  </p>
                </motion.div>
              ))}
            </div>
          </div>

          {/* Right multi-layered architectural stage (paper + glass + metallic foil + revealed prism) */}
          <div className="perspective-stage relative flex min-h-[460px] items-center justify-center sm:min-h-[560px] lg:col-span-7 lg:min-h-[620px]">
            {/* Back metallic architectural sheet */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? undefined
                  : { y: metallicSheetY, rotate: metallicRotate }
              }
              className="metallic-edge pointer-events-none absolute top-6 right-4 h-72 w-52 opacity-75 shadow-2xl sm:right-12 sm:h-96 sm:w-68"
            >
              <div
                className="h-full w-full opacity-45"
                style={{
                  background:
                    "linear-gradient(145deg, rgba(251,191,36,0.22) 0%, rgba(46,32,39,0.5) 48%, rgba(255,107,139,0.18) 100%)",
                }}
              />
            </motion.div>

            {/* Textured deckle-edge paper sheet (organic clip-path) */}
            <motion.figure
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: paperX, y: paperY, rotate: paperRotate }
              }
              className="relative z-[4] -ml-6 w-48 shadow-[0_32px_90px_rgba(0,0,0,0.85)] will-change-transform sm:-ml-28 sm:w-72 lg:w-80"
            >
              <div
                className="aspect-[2/3] w-full overflow-hidden bg-[#22181D]"
                style={{
                  clipPath:
                    "polygon(1% 2%, 22% 0%, 48% 1.5%, 77% 0%, 99% 2%, 98.5% 32%, 100% 66%, 98% 98%, 70% 99.5%, 38% 98%, 2% 99%, 0.5% 62%, 1.5% 28%)",
                }}
              >
                <img
                  src="./images/surface-paper.jpg"
                  alt="Overlapping handmade charcoal and plum deckle-edge paper with smoked glass and gold leaf"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-2.5 flex items-center justify-between font-mono text-[9px] tracking-[0.2em] text-[#C4B1B8] uppercase">
                <span>Stratum 01</span>
                <span>Deckle Fiber</span>
              </figcaption>
            </motion.figure>

            {/* Emergent composition revealed from behind parting surfaces */}
            <motion.figure
              style={
                prefersReducedMotion
                  ? undefined
                  : { clipPath: hiddenPrismClip }
              }
              className="absolute right-1 bottom-4 z-[6] w-44 overflow-hidden border border-[#FBBF24]/30 bg-[#0D0A0B] shadow-[0_28px_80px_rgba(0,0,0,0.92)] sm:right-10 sm:w-64 lg:w-72"
            >
              <motion.div
                style={
                  prefersReducedMotion ? undefined : { scale: hiddenPrismScale }
                }
                className="aspect-[2/3] w-full overflow-hidden"
              >
                <img
                  src="./images/gallery-prism.jpg"
                  alt="Optical crystal prism refracting soft rose coral and warm amber light"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </motion.div>
              <figcaption className="flex items-center justify-between bg-[#140F11]/90 px-3 py-2 font-mono text-[9px] tracking-[0.2em] text-[#F5ECEE] uppercase">
                <span>Stratum 02</span>
                <span className="text-[#FBBF24]">Refraction</span>
              </figcaption>
            </motion.figure>

            {/* Translucent frosted glass architectural plane drifting in front-offset */}
            <motion.div
              aria-hidden="true"
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: glassX, y: glassY, rotateY: glassRotY }
              }
              className="vitrine-glass pointer-events-none absolute top-14 left-1/2 z-[8] hidden h-64 w-52 -translate-x-1/4 flex-col justify-between p-4 sm:flex lg:h-72 lg:w-56"
            >
              <span className="font-mono text-[8px] tracking-[0.24em] text-[#F5ECEE]/70 uppercase">
                Frosted Plane · 03
              </span>
              <svg viewBox="0 0 140 80" className="w-full opacity-55">
                <line
                  x1="0"
                  y1="40"
                  x2="140"
                  y2="40"
                  stroke="#FBBF24"
                  strokeWidth="0.7"
                />
                <circle
                  cx="70"
                  cy="40"
                  r="24"
                  fill="none"
                  stroke="#F5ECEE"
                  strokeWidth="0.7"
                  strokeDasharray="2 4"
                />
              </svg>
              <span className="font-editorial text-sm text-[#F5ECEE]/80 italic">
                Translucent interval
              </span>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
});

LayeredWorldScene.displayName = "LayeredWorldScene";
