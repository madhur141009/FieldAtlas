import React from "react";
import { motion } from "motion/react";
import { MoveDiagonal } from "lucide-react";
import { LiquidReveal } from "@/components/LiquidReveal";
import { TextReveal } from "@/components/TextReveal";
import { LIQUID_STUDIES, type LiquidStudy } from "@/data/liquidStudies";
import { cn } from "@/lib/utils";

interface StudyLayerProps {
  study: LiquidStudy;
  revealed: boolean;
  large?: boolean;
}

const StudyLayer: React.FC<StudyLayerProps> = ({ study, revealed, large }) => (
  <div className="relative flex h-full w-full flex-col justify-between overflow-hidden p-4 sm:p-5">
    <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
      <img
        src={study.image}
        alt=""
        loading="lazy"
        decoding="async"
        className={cn(
          "h-full w-full object-cover",
          revealed
            ? "opacity-100 saturate-125 brightness-105"
            : "opacity-55 brightness-[0.6] saturate-[0.35]"
        )}
      />
      <div
        className={cn(
          "absolute inset-0",
          revealed
            ? "bg-gradient-to-t from-[#0D0A0B]/88 via-[#140F11]/25 to-[#0D0A0B]/45"
            : "bg-gradient-to-t from-[#0D0A0B]/92 via-[#140F11]/55 to-[#0D0A0B]/70"
        )}
      />
      {revealed && (
        <div
          className="absolute inset-0"
          style={{
            background:
              study.accent === "rose"
                ? "radial-gradient(64% 54% at 46% 42%, rgba(255,107,139,0.28), transparent 74%)"
                : "radial-gradient(64% 54% at 46% 42%, rgba(251,191,36,0.3), transparent 74%)",
          }}
        />
      )}
    </div>

    <div className="relative z-10 flex items-start justify-between gap-3 font-mono text-[8px] tracking-[0.22em] uppercase sm:text-[9px]">
      <span className="text-[#F5ECEE]/80">{study.index}</span>
      <span
        className={cn(
          "flex items-center gap-1.5",
          revealed
            ? study.accent === "rose"
              ? "text-[#FF6B8B]"
              : "text-[#FBBF24]"
            : "text-[#C4B1B8]/75"
        )}
      >
        <MoveDiagonal className="h-2.5 w-2.5" />
        {revealed ? "Aperture open" : "Move to reveal"}
      </span>
    </div>

    <div className="relative z-10">
      <span className="mb-2 block h-px w-8 bg-gradient-to-r from-[#FBBF24] to-transparent" />
      <h3
        className={cn(
          "font-editorial font-light tracking-tight transition-colors duration-500",
          large ? "text-3xl sm:text-4xl lg:text-5xl" : "text-2xl sm:text-3xl",
          revealed ? "text-[#F5ECEE]" : "text-[#F5ECEE]/88"
        )}
      >
        {study.title}
      </h3>
      <p
        className={cn(
          "mt-1.5 font-editorial italic transition-colors duration-500",
          large ? "text-base sm:text-lg" : "text-sm sm:text-base",
          revealed
            ? study.accent === "rose"
              ? "text-[#FF6B8B]"
              : "text-[#FBBF24]"
            : "text-[#C4B1B8]/85"
        )}
      >
        {revealed ? study.hiddenLine : study.medium}
      </p>
      <p className="mt-1 hidden font-sans text-[11px] leading-relaxed font-light text-[#C4B1B8]/70 sm:block">
        {study.caption}
      </p>
    </div>
  </div>
);

interface StudyPanelProps {
  study: LiquidStudy;
  className?: string;
  large?: boolean;
}

const StudyPanel: React.FC<StudyPanelProps> = ({ study, className, large }) => (
  <article className={cn("relative min-h-0", className)}>
    <LiquidReveal
      base={<StudyLayer study={study} revealed={false} large={large} />}
      reveal={<StudyLayer study={study} revealed large={large} />}
      ariaLabel={
        study.shape === "blob"
          ? `Material study: ${study.title}, ${study.medium}. Guide the irregular SVG aperture across the surface to reveal the note beneath.`
          : `Material study: ${study.title}, ${study.medium}. Move the pointer across the surface; a trail of random shapes reveals the note beneath.`
      }
      shape={study.shape}
      radius={study.radius}
      trail={study.trail ?? 12}
      glow={study.glow}
      hint=""
      className="h-full w-full"
    />
  </article>
);

export const RevealStudies: React.FC = React.memo(() => (
  <section
    id="studies"
    aria-label="Reveal Studies — three material surfaces"
    className="relative z-10 w-full px-5 py-16 sm:px-10 sm:py-20 lg:px-14"
  >
    <div className="mx-auto max-w-7xl">
      {/* Section header */}
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.4 }}
        transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
        className="flex flex-wrap items-end justify-between gap-5 border-b border-[#F5ECEE]/12 pb-4"
      >
        <div>
          <span className="font-mono text-[10px] tracking-[0.26em] text-[#FF6B8B] uppercase">
            02 / Reveal Studies
          </span>
          <h2 className="mt-2 font-editorial text-[clamp(2.1rem,4.8vw,4rem)] leading-[1.02] font-light text-[#F5ECEE]">
            <TextReveal mode="mask" as="span">
              What rests beneath
            </TextReveal>{" "}
            <span className="italic text-[#FBBF24]">
              <TextReveal mode="mask" as="span" delay={0.12}>
                the surface.
              </TextReveal>
            </span>
          </h2>
        </div>
        <p className="max-w-xs font-sans text-[13px] leading-relaxed font-light text-[#C4B1B8] sm:text-sm">
          Three material studies. Move the liquid light across each surface to
          expose the note held inside it.
        </p>
      </motion.div>

      {/* Asymmetric study grid */}
      <div className="mt-6 grid grid-cols-1 gap-4 md:h-[64vh] md:min-h-[540px] md:grid-cols-12 md:grid-rows-2">
        <StudyPanel
          study={LIQUID_STUDIES[0]}
          large
          className="h-[48vh] min-h-[340px] md:col-span-7 md:row-span-2 md:h-full"
        />
        <StudyPanel
          study={LIQUID_STUDIES[1]}
          className="h-[30vh] min-h-[220px] md:col-span-5 md:h-full"
        />
        <StudyPanel
          study={LIQUID_STUDIES[2]}
          className="h-[30vh] min-h-[220px] md:col-span-5 md:h-full"
        />
      </div>

      {/* Quiet control note */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#F5ECEE]/10 pt-3 font-mono text-[9px] tracking-[0.2em] text-[#96818A] uppercase">
        <span className="flex items-center gap-2">
          <span className="h-1 w-1 rounded-full bg-[#FF6B8B]" />
          Hover · drag · arrow keys
        </span>
        <span className="hidden sm:inline">
          Surface studies I — III · Abstract compositions
        </span>
        <span>3 / 3</span>
      </div>
    </div>
  </section>
));

RevealStudies.displayName = "RevealStudies";
