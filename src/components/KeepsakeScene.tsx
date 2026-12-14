import React, { useRef, useState } from "react";
import {
  motion,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "motion/react";
import { KEEPSAKE_STEPS } from "@/data/content";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";
import {
  clamp,
  handleHoloPointerLeave,
  handleHoloPointerMove,
} from "@/lib/utils";

export const KeepsakeScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const [stepIndex, setStepIndex] = useState(0);
  const isMobile = useIsMobile(768);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    const idx = clamp(Math.floor(v * 10), 0, 9);
    setStepIndex((prev) => (prev === idx ? prev : idx));
  });

  // 10-step continuous scroll-linked choreography (0.0 -> 1.0)
  // Step 1: Glass frame emerges (0.0 - 0.12) & Step 10: Dissolves (0.91 - 1.0)
  const chamberScale = useTransform(
    scrollYProgress,
    [0, 0.12, 0.88, 1],
    [0.72, 1, 1.04, 1.16]
  );
  const chamberOpacity = useTransform(
    scrollYProgress,
    [0, 0.1, 0.9, 1],
    [0.12, 1, 1, 0.08]
  );

  // Step 2: Particles illuminate the four glass edges (0.1 - 0.25)
  const edgeGlowOpacity = useTransform(
    scrollYProgress,
    [0.08, 0.22, 0.88, 1],
    [0, 1, 0.85, 0]
  );

  // Step 3 & 6: Frame opens & panels separate into deep perspective planes
  const leftPanelX = useTransform(
    scrollYProgress,
    [0.18, 0.32, 0.56, 0.68, 0.92, 1],
    [0, -95, -95, -210, -210, -290]
  );
  const leftPanelRotY = useTransform(
    scrollYProgress,
    [0.18, 0.34, 0.65, 1],
    [0, 26, 38, 48]
  );
  const rightPanelX = useTransform(
    scrollYProgress,
    [0.18, 0.32, 0.56, 0.68, 0.92, 1],
    [0, 95, 95, 210, 210, 290]
  );
  const rightPanelRotY = useTransform(
    scrollYProgress,
    [0.18, 0.34, 0.65, 1],
    [0, -26, -38, -48]
  );

  // Step 4, 5 & 9: Keepsake specimens emerge, rotate/reveal, then rearrange into golden constellation
  const specCenterScale = useTransform(
    scrollYProgress,
    [0.26, 0.42, 0.82, 0.94],
    [0.45, 1, 0.96, 1.08]
  );
  const specCenterOpacity = useTransform(
    scrollYProgress,
    [0.24, 0.4, 0.92, 1],
    [0, 1, 1, 0]
  );
  const specCenterRotateY = useTransform(
    scrollYProgress,
    [0.36, 0.58, 0.88],
    [-24, 14, 0]
  );

  const specLeftX = useTransform(
    scrollYProgress,
    [0.3, 0.46, 0.82, 0.94],
    [0, -195, -195, -245]
  );
  const specLeftY = useTransform(
    scrollYProgress,
    [0.3, 0.46, 0.82, 0.94],
    [40, -18, -18, 42]
  );
  const specLeftRot = useTransform(
    scrollYProgress,
    [0.32, 0.56, 0.9],
    [-12, 8, -4]
  );

  const specRightX = useTransform(
    scrollYProgress,
    [0.32, 0.48, 0.82, 0.94],
    [0, 195, 195, 245]
  );
  const specRightY = useTransform(
    scrollYProgress,
    [0.32, 0.48, 0.82, 0.94],
    [-36, 26, 26, -42]
  );
  const specRightRot = useTransform(
    scrollYProgress,
    [0.34, 0.58, 0.9],
    [14, -8, 4]
  );

  // Step 7: Background lighting shift from cool mauve to warm amber-rose museum illumination
  const warmLightOpacity = useTransform(
    scrollYProgress,
    [0.58, 0.74, 0.94, 1],
    [0, 0.95, 0.8, 0.2]
  );

  // Opening title gently yields as the vitrine unfolds (0.0 -> 0.28)
  const introTitleOpacity = useTransform(
    scrollYProgress,
    [0, 0.16, 0.28],
    [1, 0.9, 0]
  );
  const introTitleY = useTransform(scrollYProgress, [0, 0.28], [0, -24]);

  // Step 8: Poetic typography appears cleanly on top plane between floating forms
  const quoteOpacity = useTransform(
    scrollYProgress,
    [0.68, 0.78, 0.92, 1],
    [0, 1, 1, 0]
  );
  const quoteY = useTransform(scrollYProgress, [0.68, 0.8], [22, 0]);

  const activeStep = KEEPSAKE_STEPS[stepIndex] ?? KEEPSAKE_STEPS[0];

  // Mobile or reduced-motion refined museum presentation (no trapped sticky)
  if (isMobile || prefersReducedMotion) {
    return (
      <section
        id="scene-05-keepsakes"
        ref={sectionRef}
        aria-label="Scene 05: Digital Keepsakes"
        className="relative z-10 w-full px-5 py-24 sm:px-10"
      >
        <div className="mx-auto max-w-2xl">
          <div className="border-b border-[#F5ECEE]/10 pb-3">
            <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
              05 / Digital Keepsakes
            </span>
          </div>
          <h2 className="mt-8 font-editorial text-4xl leading-tight font-light text-[#F5ECEE]">
            Preserved inside <span className="italic text-[#FF6B8B]">quiet glass.</span>
          </h2>
          <p className="mt-3 font-sans text-sm leading-relaxed font-light text-[#C4B1B8]">
            Beyond the boundaries of ordinary perception — miniature fragments
            held within translucent, illuminated museum layers.
          </p>

          <div className="vitrine-glass mt-10 grid grid-cols-1 gap-5 p-5 sm:grid-cols-3">
            {[
              { src: "./images/artifact-monolith.jpg", label: "Keepsake I" },
              { src: "./images/artifact-organic.jpg", label: "Keepsake II" },
              { src: "./images/artifact-metal.jpg", label: "Keepsake III" },
            ].map((item) => (
              <figure key={item.label} className="overflow-hidden border border-[#F5ECEE]/15 bg-[#0D0A0B]">
                <div className="aspect-[2/3] w-full overflow-hidden">
                  <img
                    src={item.src}
                    alt={item.label}
                    loading="lazy"
                    className="h-full w-full object-cover"
                  />
                </div>
                <figcaption className="px-2.5 py-2 font-mono text-[9px] tracking-[0.2em] text-[#C4B1B8] uppercase">
                  {item.label}
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="scene-05-keepsakes"
      ref={sectionRef}
      aria-label="Scene 05: Digital Keepsakes — Museum Vitrine"
      className="relative z-10 h-[310vh] w-full overflow-x-clip"
    >
      <div className="sticky top-0 flex h-screen w-full flex-col justify-between overflow-hidden px-10 py-14 lg:px-14">
        {/* Step 7: Atmospheric vault illumination shifting smoothly */}
        <motion.div
          aria-hidden="true"
          style={{ opacity: warmLightOpacity }}
          className="pointer-events-none absolute inset-0 z-0"
        >
          <div
            className="h-full w-full"
            style={{
              background:
                "radial-gradient(50% 48% at 50% 48%, rgba(251,191,36,0.18) 0%, rgba(255,107,139,0.12) 42%, transparent 76%)",
            }}
          />
        </motion.div>

        {/* Header bar */}
        <div className="relative z-20 flex items-center justify-between border-b border-[#F5ECEE]/10 pb-3.5">
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
            05 / Digital Keepsakes
          </span>
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#F5ECEE]/85 uppercase">
            Phase {activeStep.step} / 10 · {activeStep.label}
          </span>
        </div>

        {/* Central 3D Floating Glass Museum Vitrine */}
        <div className="perspective-stage relative z-10 my-auto flex items-center justify-center py-2">
          {/* Opening display inscription before specimens emerge */}
          <motion.div
            style={{ opacity: introTitleOpacity, y: introTitleY }}
            className="pointer-events-none absolute z-20 flex flex-col items-center text-center text-depth-shadow"
          >
            <h2 className="font-editorial text-5xl font-light text-[#F5ECEE] lg:text-6xl">
              Digital <span className="italic text-[#FBBF24]">Keepsakes</span>
            </h2>
            <span className="mt-2 font-mono text-[10px] tracking-[0.26em] text-[#C4B1B8] uppercase">
              Scroll to Unfold Vitrine
            </span>
          </motion.div>

          <motion.div
            style={{ scale: chamberScale, opacity: chamberOpacity }}
            className="preserve-3d relative flex h-[min(58vh,450px)] w-full max-w-4xl items-center justify-center"
          >
            {/* Step 2: Illuminated edge particle dots */}
            <motion.div
              aria-hidden="true"
              style={{ opacity: edgeGlowOpacity }}
              className="pointer-events-none absolute h-[min(54vh,410px)] w-[min(36vh,300px)]"
            >
              <div className="absolute -inset-2 border border-[#FBBF24]/35 shadow-[0_0_55px_rgba(251,191,36,0.18)]" />
              <span className="absolute -top-1 -left-1 h-2 w-2 rounded-full bg-[#FBBF24] shadow-[0_0_12px_#FBBF24]" />
              <span className="absolute -top-1 -right-1 h-2 w-2 rounded-full bg-[#FF6B8B] shadow-[0_0_12px_#FF6B8B]" />
              <span className="absolute -bottom-1 -left-1 h-2 w-2 rounded-full bg-[#FF6B8B] shadow-[0_0_12px_#FF6B8B]" />
              <span className="absolute -bottom-1 -right-1 h-2 w-2 rounded-full bg-[#FBBF24] shadow-[0_0_12px_#FBBF24]" />
            </motion.div>

            {/* Back central glass vitrine enclosure */}
            <div className="vitrine-glass relative h-[min(52vh,400px)] w-[min(34vh,290px)]" />

            {/* Step 3 & 6: Separating translucent outer left/right glass panes */}
            <motion.div
              aria-hidden="true"
              style={{ x: leftPanelX, rotateY: leftPanelRotY }}
              className="vitrine-glass pointer-events-none absolute h-[min(48vh,360px)] w-[180px] border-[#FF6B8B]/25 opacity-65 will-change-transform lg:w-[205px]"
            >
              <span className="absolute top-3 left-3 font-mono text-[8px] tracking-[0.22em] text-[#F5ECEE]/55 uppercase">
                Pane · L
              </span>
            </motion.div>

            <motion.div
              aria-hidden="true"
              style={{ x: rightPanelX, rotateY: rightPanelRotY }}
              className="vitrine-glass pointer-events-none absolute h-[min(48vh,360px)] w-[180px] border-[#FBBF24]/25 opacity-65 will-change-transform lg:w-[205px]"
            >
              <span className="absolute top-3 right-3 font-mono text-[8px] tracking-[0.22em] text-[#F5ECEE]/55 uppercase">
                Pane · R
              </span>
            </motion.div>

            {/* Step 4, 5 & 9: Floating left miniature keepsake */}
            <motion.figure
              style={{
                x: specLeftX,
                y: specLeftY,
                rotate: specLeftRot,
                opacity: specCenterOpacity,
              }}
              onPointerMove={handleHoloPointerMove}
              onPointerLeave={handleHoloPointerLeave}
              className="holo-card absolute z-10 w-36 overflow-hidden border border-[#F5ECEE]/20 bg-[#0D0A0B] p-1.5 shadow-2xl will-change-transform lg:w-44"
            >
              <div className="aspect-[2/3] w-full overflow-hidden">
                <img
                  src="./images/artifact-monolith.jpg"
                  alt="Miniature carved slate and frosted quartz pavilion"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-1.5 flex justify-between px-1 font-mono text-[8px] tracking-[0.2em] text-[#C4B1B8] uppercase">
                <span>Specimen I</span>
                <span className="text-[#FBBF24]">Quartz</span>
              </figcaption>
            </motion.figure>

            {/* Central hero keepsake specimen */}
            <motion.figure
              style={{
                scale: specCenterScale,
                opacity: specCenterOpacity,
                rotateY: specCenterRotateY,
              }}
              onPointerMove={handleHoloPointerMove}
              onPointerLeave={handleHoloPointerLeave}
              className="holo-card absolute z-10 w-48 overflow-hidden border border-[#FBBF24]/35 bg-[#0D0A0B] p-2 shadow-[0_30px_90px_rgba(0,0,0,0.92)] will-change-transform lg:w-56"
            >
              <div className="aspect-[2/3] w-full overflow-hidden">
                <img
                  src="./images/artifact-organic.jpg"
                  alt="Iridescent fluid obsidian torus keepsake"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-1.5 flex justify-between px-1 font-mono text-[8px] tracking-[0.2em] text-[#F5ECEE] uppercase">
                <span>Specimen II</span>
                <span className="text-[#FF6B8B]">Core</span>
              </figcaption>
            </motion.figure>

            {/* Floating right miniature keepsake */}
            <motion.figure
              style={{
                x: specRightX,
                y: specRightY,
                rotate: specRightRot,
                opacity: specCenterOpacity,
              }}
              onPointerMove={handleHoloPointerMove}
              onPointerLeave={handleHoloPointerLeave}
              className="holo-card absolute z-10 w-36 overflow-hidden border border-[#F5ECEE]/20 bg-[#0D0A0B] p-1.5 shadow-2xl will-change-transform lg:w-44"
            >
              <div className="aspect-[2/3] w-full overflow-hidden">
                <img
                  src="./images/artifact-metal.jpg"
                  alt="Folded plum-bronze metallic ribbon keepsake"
                  loading="lazy"
                  className="h-full w-full object-cover"
                />
              </div>
              <figcaption className="mt-1.5 flex justify-between px-1 font-mono text-[8px] tracking-[0.2em] text-[#C4B1B8] uppercase">
                <span>Specimen III</span>
                <span className="text-[#FBBF24]">Bronze</span>
              </figcaption>
            </motion.figure>
          </motion.div>

          {/* Step 8: High-contrast inscription floating cleanly above the vitrine bottom (z-20) */}
          <motion.div
            style={{ opacity: quoteOpacity, y: quoteY }}
            className="pointer-events-none absolute -bottom-2 z-20 max-w-xl rounded-full border border-[#F5ECEE]/15 bg-[#0D0A0B]/78 px-7 py-3 text-center backdrop-blur-md"
          >
            <p className="font-editorial text-2xl font-light text-[#F5ECEE] italic lg:text-3xl">
              Preserved inside quiet glass, beyond ordinary perception.
            </p>
          </motion.div>
        </div>

        {/* Bottom 10-step choreography readout bar */}
        <div className="relative z-20 flex flex-col gap-2.5 border-t border-[#F5ECEE]/10 pt-3.5">
          <div className="flex items-center justify-between text-xs">
            <span className="font-editorial text-lg text-[#F5ECEE]/90 italic">
              {activeStep.note}
            </span>
            <span className="font-mono text-[10px] tracking-[0.2em] text-[#FBBF24] uppercase">
              {activeStep.step} — {activeStep.label}
            </span>
          </div>
          <div className="grid grid-cols-10 gap-1.5">
            {KEEPSAKE_STEPS.map((s, i) => (
              <div
                key={s.step}
                className="h-[2px] w-full transition-colors duration-300"
                style={{
                  backgroundColor:
                    i === stepIndex
                      ? "#FBBF24"
                      : i < stepIndex
                        ? "rgba(255,107,139,0.55)"
                        : "rgba(245,236,238,0.12)",
                }}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
});

KeepsakeScene.displayName = "KeepsakeScene";
