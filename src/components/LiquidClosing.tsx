import React from "react";
import { ArrowUp } from "lucide-react";
import { motion } from "motion/react";
import { LiquidReveal } from "@/components/LiquidReveal";
import { TextReveal } from "@/components/TextReveal";
import { CLOSING_LINE } from "@/data/liquidStudies";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { cn } from "@/lib/utils";

const ClosingLayer: React.FC<{ revealed: boolean }> = ({ revealed }) => (
  <div className="relative flex h-full w-full flex-col items-center justify-center overflow-hidden px-6 text-center">
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <img
        src="./images/surface-paper.jpg"
        alt=""
        loading="lazy"
        decoding="async"
        className={cn(
          "h-full w-full object-cover",
          revealed
            ? "opacity-90 saturate-110 brightness-105"
            : "opacity-40 brightness-[0.55] saturate-[0.3]"
        )}
      />
      <div
        className={cn(
          "absolute inset-0",
          revealed
            ? "bg-gradient-to-b from-[#0D0A0B]/70 via-[#22181D]/40 to-[#0D0A0B]/85"
            : "bg-gradient-to-b from-[#0D0A0B]/88 via-[#140F11]/78 to-[#0D0A0B]/92"
        )}
      />
      <div
        className="absolute inset-0"
        style={{
          background: revealed
            ? "radial-gradient(52% 62% at 50% 50%, rgba(251,191,36,0.3), rgba(255,107,139,0.14) 48%, transparent 76%)"
            : "radial-gradient(48% 56% at 50% 50%, rgba(255,107,139,0.08), transparent 72%)",
        }}
      />
    </div>

    <span
      className={cn(
        "relative z-10 font-mono text-[9px] tracking-[0.28em] uppercase",
        revealed ? "text-[#FBBF24]" : "text-[#96818A]"
      )}
    >
      {revealed ? "Final impression · revealed" : "Final impression"}
    </span>

    <p
      className={cn(
        "text-depth-shadow relative z-10 mt-3 font-editorial text-[clamp(1.9rem,5.4vw,4.2rem)] leading-[1.04] font-light",
        revealed ? "text-[#F5ECEE]" : "text-[#C4B1B8]/80"
      )}
    >
      {revealed ? (
        <>
          Objects of curiosity.{" "}
          <span className="text-[#FBBF24] italic">{CLOSING_LINE}</span>
        </>
      ) : (
        "An exploration of form, dimension and visual rhythm."
      )}
    </p>

    <span
      className={cn(
        "relative z-10 mt-3 font-mono text-[8px] tracking-[0.24em] uppercase",
        revealed ? "text-[#C4B1B8]" : "text-[#96818A]/70"
      )}
    >
      {revealed ? "Beneath the surface" : "Move the aperture to reveal"}
    </span>
  </div>
);

export const LiquidClosing: React.FC = React.memo(() => {
  const { scrollToElement, scrollToTop } = useSmoothScroll();

  return (
    <section
      id="close"
      aria-label="Final impressions and colophon"
      className="relative z-10 w-full px-5 pt-10 pb-8 sm:px-10 sm:pt-14 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        <div className="flex items-center justify-between border-b border-[#F5ECEE]/12 pb-3">
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#FBBF24] uppercase">
            03 / Final Impressions
          </span>
          <span className="hidden font-mono text-[9px] tracking-[0.2em] text-[#96818A] uppercase sm:inline">
            A quiet end · 2026
          </span>
        </div>

        <div className="mt-8 grid grid-cols-1 items-end gap-6 lg:grid-cols-12">
          <h2 className="lg:col-span-7">
            <span className="block font-editorial text-[clamp(2.6rem,6.4vw,5.4rem)] leading-[0.98] font-light text-[#F5ECEE]">
              <TextReveal mode="mask" as="span">
                Light remembers
              </TextReveal>
            </span>
            <span className="block font-geometric text-[clamp(1.5rem,4.1vw,3.4rem)] font-semibold tracking-[-0.02em] text-[#F5ECEE]/90 uppercase">
              <TextReveal mode="mask" as="span" delay={0.12}>
                what the surface forgets.
              </TextReveal>
            </span>
          </h2>
          <p className="max-w-sm font-sans text-[13px] leading-relaxed font-light text-[#C4B1B8] lg:col-span-5 lg:justify-self-end">
            An abstract spatial study of perception, material and light — no
            products, no promises, only form held briefly in view.
          </p>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="mt-8 h-[38vh] min-h-[260px] w-full border border-[#F5ECEE]/14"
        >
          <LiquidReveal
            base={<ClosingLayer revealed={false} />}
            reveal={<ClosingLayer revealed />}
            ariaLabel="Closing reveal: guide the amber amoeba across the paper surface to read the final impression."
            shape="blob"
            radius={180}
            autoDrift
            glow="mixed"
            hint="Reveal the final impression"
            hintPosition="bottom-center"
            className="h-full w-full"
          />
        </motion.div>

        <footer
          role="contentinfo"
          className="mt-10 flex flex-col gap-5 border-t border-[#F5ECEE]/12 pt-5 sm:flex-row sm:items-center sm:justify-between"
        >
          <div className="flex items-center gap-3">
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B8B]" />
            <span className="font-editorial text-lg text-[#F5ECEE] italic">
              Beneath the Surface
            </span>
            <span className="font-mono text-[8px] tracking-[0.22em] text-[#96818A] uppercase">
              Liquid study · No. 01
            </span>
          </div>

          <nav aria-label="Footer navigation" className="flex flex-wrap items-center gap-4">
            {[
              { id: "origin", label: "Origin" },
              { id: "studies", label: "Studies" },
            ].map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => scrollToElement(item.id)}
                className="font-mono text-[9px] tracking-[0.2em] text-[#96818A] uppercase transition-colors hover:text-[#F5ECEE]"
              >
                {item.label}
              </button>
            ))}
            <span className="hidden font-mono text-[9px] tracking-[0.2em] text-[#96818A]/60 uppercase sm:inline">
              Form · Dimension · Rhythm
            </span>
            <button
              type="button"
              onClick={scrollToTop}
              aria-label="Return to the top"
              className="group flex items-center gap-1.5 rounded-full border border-[#F5ECEE]/18 px-3 py-1.5 font-mono text-[9px] tracking-[0.2em] text-[#F5ECEE]/85 uppercase transition-colors hover:border-[#FBBF24]/60 hover:text-[#FBBF24]"
            >
              Top
              <ArrowUp className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
            </button>
          </nav>
        </footer>
      </div>
    </section>
  );
});

LiquidClosing.displayName = "LiquidClosing";
