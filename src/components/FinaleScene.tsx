import React, { useRef } from "react";
import { motion, useScroll, useTransform } from "motion/react";
import { ArrowUp } from "lucide-react";
import { SCENES } from "@/data/scenes";
import { TextReveal } from "@/components/TextReveal";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { useReducedMotion } from "@/hooks/useReducedMotion";

export const FinaleScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollToElement, scrollToTop } = useSmoothScroll();
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end end"],
  });

  // Elements converge gracefully into calm equilibrium
  const titleScale = useTransform(scrollYProgress, [0.1, 0.78], [0.9, 1]);
  const titleOpacity = useTransform(scrollYProgress, [0.08, 0.55], [0.2, 1]);
  const haloScale = useTransform(scrollYProgress, [0, 0.85], [1.32, 0.96]);
  const haloRotate = useTransform(scrollYProgress, [0, 1], [-28, 16]);

  return (
    <section
      id="scene-10-finale"
      ref={sectionRef}
      aria-label="Scene 10: Final Impressions"
      className="relative flex min-h-screen w-full flex-col justify-between overflow-x-clip px-5 pt-24 pb-10 sm:px-10 lg:px-14"
    >
      {/* Calm radial readability scrim framing the converged 3D sculpture behind */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-[2]"
        style={{
          background:
            "radial-gradient(ellipse 65% 58% at 50% 44%, rgba(13,10,11,0.38) 0%, rgba(13,10,11,0.16) 55%, rgba(13,10,11,0.82) 100%)",
        }}
      />

      {/* Converging refined geometric SVG signature rings */}
      <motion.div
        aria-hidden="true"
        style={
          prefersReducedMotion
            ? undefined
            : { scale: haloScale, rotate: haloRotate }
        }
        className="pointer-events-none absolute inset-0 z-[2] flex items-center justify-center overflow-hidden"
      >
        <svg
          viewBox="0 0 640 640"
          className="h-[78vw] max-h-[580px] w-[78vw] max-w-[580px] opacity-45"
        >
          <circle
            cx="320"
            cy="320"
            r="285"
            fill="none"
            stroke="rgba(251,191,36,0.24)"
            strokeWidth="0.8"
          />
          <circle
            cx="320"
            cy="320"
            r="232"
            fill="none"
            stroke="rgba(255,107,139,0.22)"
            strokeWidth="0.7"
            strokeDasharray="2 8"
          />
          <line
            x1="320"
            y1="18"
            x2="320"
            y2="622"
            stroke="rgba(245,236,238,0.08)"
            strokeWidth="0.7"
          />
          <line
            x1="18"
            y1="320"
            x2="622"
            y2="320"
            stroke="rgba(245,236,238,0.08)"
            strokeWidth="0.7"
          />
        </svg>
      </motion.div>

      {/* Top label */}
      <div className="relative z-10 flex items-center justify-between border-b border-[#F5ECEE]/10 pb-3.5">
        <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
          10 / Final Impressions
        </span>
        <span className="font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase">
          Closing Signature
        </span>
      </div>

      {/* Monumental closing composition */}
      <motion.div
        style={
          prefersReducedMotion
            ? undefined
            : { scale: titleScale, opacity: titleOpacity }
        }
        className="relative z-10 mx-auto my-auto flex max-w-4xl flex-col items-center py-20 text-center will-change-transform"
      >
        <span className="mb-5 font-mono text-[10px] tracking-[0.3em] text-[#FF6B8B] uppercase">
          Sequence Complete
        </span>

        <h2 className="text-depth-shadow font-editorial text-[clamp(3.1rem,9.2vw,8.2rem)] leading-[0.9] font-light tracking-tight text-[#F5ECEE]">
          <TextReveal mode="mask" as="span">
            Stillness
          </TextReveal>
          <span className="block italic text-[#FBBF24]">
            <TextReveal mode="mask" as="span" delay={0.16}>
              after motion.
            </TextReveal>
          </span>
        </h2>

        <p className="text-depth-shadow mt-8 max-w-md font-sans text-sm leading-relaxed font-light text-[#C4B1B8] sm:text-base">
          An exploration of form, dimension and visual rhythm — held quietly in
          memory as light returns to shadow.
        </p>

        <button
          type="button"
          onClick={scrollToTop}
          data-cursor="TOP"
          className="group mt-10 inline-flex items-center gap-3 rounded-full border border-[#F5ECEE]/22 bg-[#140F11]/70 px-6 py-3 font-mono text-[10px] tracking-[0.24em] text-[#F5ECEE] uppercase backdrop-blur-md transition-all duration-300 hover:border-[#FBBF24]/65 hover:bg-[#22181D]/90 hover:text-[#FBBF24]"
        >
          <span>Return to Origin</span>
          <ArrowUp className="h-3.5 w-3.5 transition-transform duration-300 group-hover:-translate-y-0.5" />
        </button>
      </motion.div>

      {/* Minimal brand-neutral editorial footer */}
      <footer
        role="contentinfo"
        className="relative z-10 border-t border-[#F5ECEE]/12 pt-8"
      >
        <div className="mx-auto flex max-w-7xl flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          {/* Generic chapter jump links */}
          <nav
            aria-label="Footer chapter navigation"
            className="flex flex-wrap gap-x-5 gap-y-2.5"
          >
            {SCENES.map((scene) => (
              <button
                key={scene.id}
                type="button"
                onClick={() => scrollToElement(scene.id)}
                className="font-mono text-[10px] tracking-[0.18em] text-[#96818A] uppercase transition-colors hover:text-[#F5ECEE]"
              >
                <span className="text-[#FF6B8B]/80">{scene.number}</span>{" "}
                {scene.label}
              </button>
            ))}
          </nav>

          {/* Abstract colophon note */}
          <div className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase lg:text-right">
            <div>Abstract Spatial Monograph</div>
            <div className="mt-1 text-[#C4B1B8]/70">
              Form · Dimension · Rhythm
            </div>
          </div>
        </div>
      </footer>
    </section>
  );
});

FinaleScene.displayName = "FinaleScene";
