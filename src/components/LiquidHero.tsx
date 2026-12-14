import React from "react";
import { ArrowDown } from "lucide-react";
import { LiquidReveal } from "@/components/LiquidReveal";
import { HERO_HIDDEN_LINE } from "@/data/liquidStudies";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { cn } from "@/lib/utils";

interface HeroLayerProps {
  revealed: boolean;
}

const OrbitalOrnament: React.FC<{ revealed: boolean }> = ({ revealed }) => (
  <div
    aria-hidden="true"
    className="pointer-events-none absolute inset-0 flex items-center justify-center overflow-hidden"
  >
    <svg
      viewBox="0 0 820 820"
      className="animate-slow-spin h-[86vw] max-h-[720px] w-[86vw] max-w-[720px]"
    >
      <circle
        cx="410"
        cy="410"
        r="376"
        fill="none"
        stroke={revealed ? "rgba(251,191,36,0.34)" : "rgba(245,236,238,0.1)"}
        strokeWidth="0.8"
        strokeDasharray="2 10"
      />
      <circle
        cx="410"
        cy="410"
        r="306"
        fill="none"
        stroke={revealed ? "rgba(255,107,139,0.4)" : "rgba(245,236,238,0.08)"}
        strokeWidth="0.7"
      />
      <path
        d="M 410 96 C 566 214, 566 606, 410 724 C 254 606, 254 214, 410 96 Z"
        fill="none"
        stroke={revealed ? "rgba(245,236,238,0.3)" : "rgba(245,236,238,0.07)"}
        strokeWidth="0.7"
      />
      <line
        x1="410"
        y1="20"
        x2="410"
        y2="800"
        stroke={revealed ? "rgba(251,191,36,0.22)" : "rgba(245,236,238,0.05)"}
        strokeWidth="0.6"
      />
      <line
        x1="20"
        y1="410"
        x2="800"
        y2="410"
        stroke={revealed ? "rgba(251,191,36,0.22)" : "rgba(245,236,238,0.05)"}
        strokeWidth="0.6"
      />
    </svg>
  </div>
);

const HeroLayer: React.FC<HeroLayerProps> = ({ revealed }) => {
  const { scrollToElement } = useSmoothScroll();

  return (
    <div className="relative flex h-full min-h-[inherit] w-full flex-col justify-between px-5 pt-24 pb-16 text-[#F5ECEE] sm:px-10 sm:pt-28 sm:pb-20 lg:px-14">
      {/* Layer atmosphere */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        <img
          src="./images/gallery-veil.jpg"
          alt=""
          loading="eager"
          className={cn(
            "h-full w-full object-cover transition-none",
            revealed
              ? "opacity-95 saturate-125"
              : "opacity-[0.22] brightness-[0.62] grayscale-[0.55]"
          )}
          style={revealed ? { filter: "saturate(1.25) brightness(1.06)" } : undefined}
        />
        <div
          className={cn(
            "absolute inset-0",
            revealed
              ? "bg-gradient-to-b from-[#0D0A0B]/70 via-[#140F11]/35 to-[#0D0A0B]/82"
              : "bg-gradient-to-b from-[#0D0A0B]/92 via-[#140F11]/88 to-[#0D0A0B]/96"
          )}
        />
        <div
          className="absolute inset-0"
          style={{
            background: revealed
              ? "radial-gradient(58% 48% at 50% 46%, rgba(251,191,36,0.32) 0%, rgba(255,107,139,0.16) 46%, rgba(13,10,11,0) 76%)"
              : "radial-gradient(52% 44% at 50% 48%, rgba(255,107,139,0.1) 0%, rgba(34,24,29,0.32) 50%, rgba(13,10,11,0.2) 78%)",
          }}
        />
        <OrbitalOrnament revealed={revealed} />
        <div
          className="absolute inset-0 opacity-40"
          style={{
            backgroundImage:
              "linear-gradient(to right, rgba(245,236,238,0.045) 1px, transparent 1px), linear-gradient(to bottom, rgba(245,236,238,0.045) 1px, transparent 1px)",
            backgroundSize: "96px 96px",
            maskImage:
              "radial-gradient(ellipse 70% 62% at 50% 50%, #000 10%, transparent 78%)",
            WebkitMaskImage:
              "radial-gradient(ellipse 70% 62% at 50% 50%, #000 10%, transparent 78%)",
          }}
        />
      </div>

      {/* Top micro-metadata */}
      <div className="relative z-10 flex items-start justify-between gap-6">
        <div className="flex items-center gap-2.5 font-mono text-[9px] tracking-[0.24em] uppercase">
          <span className={revealed ? "text-[#FBBF24]" : "text-[#FF6B8B]"}>
            Liquid Aperture
          </span>
          <span className="h-2.5 w-px bg-[#F5ECEE]/25" />
          <span className="text-[#C4B1B8]/85">Study No. 01</span>
        </div>
        <div className="hidden text-right font-mono text-[9px] leading-relaxed tracking-[0.2em] text-[#C4B1B8]/70 uppercase sm:block">
          <div>Form &amp; Dimension</div>
          <div className={revealed ? "text-[#FBBF24]/90" : "text-[#96818A]"}>
            Beneath the Surface
          </div>
        </div>
      </div>

      {/* Monumental title */}
      <div className="relative z-10 mx-auto flex w-full max-w-5xl flex-col items-center py-10 text-center sm:py-14">
        <div
          className={cn(
            "mb-5 h-px w-14",
            revealed
              ? "bg-gradient-to-r from-transparent via-[#FBBF24] to-transparent"
              : "bg-gradient-to-r from-transparent via-[#FF6B8B]/70 to-transparent"
          )}
        />
        <h1 className="text-depth-shadow flex flex-col items-center leading-[0.9] tracking-tight">
          <span
            className={cn(
              "font-editorial text-[clamp(3.2rem,10.5vw,8.6rem)] font-light italic transition-colors duration-700",
              revealed ? "text-[#FBBF24]" : "text-[#F5ECEE]/55"
            )}
          >
            Beneath
          </span>
          <span
            className={cn(
              "font-geometric mt-1 text-[clamp(1.85rem,6.8vw,5.9rem)] font-bold tracking-[-0.03em] uppercase transition-all duration-700",
              revealed ? "text-[#F5ECEE]" : "text-outline"
            )}
          >
            the Surface
          </span>
        </h1>

        <p
          className={cn(
            "text-depth-shadow mt-6 min-h-[3.25rem] max-w-md font-sans text-sm leading-relaxed font-light transition-colors duration-500 sm:text-base",
            revealed ? "text-[#F5ECEE]/92" : "text-[#C4B1B8]"
          )}
        >
          {revealed
            ? HERO_HIDDEN_LINE
            : "Somewhere between imagination and structure, a second layer waits beneath the visible."}
        </p>

        <button
          type="button"
          onClick={() => scrollToElement("studies")}
          className="mt-7 inline-flex items-center gap-2.5 rounded-full border border-[#F5ECEE]/20 bg-[#0D0A0B]/40 px-4 py-2 font-mono text-[9px] tracking-[0.22em] text-[#F5ECEE]/85 uppercase backdrop-blur-md transition-colors hover:border-[#FBBF24]/60 hover:text-[#FBBF24]"
        >
          Explore the studies
          <ArrowDown className="h-3 w-3" />
        </button>
      </div>

      {/* Bottom index row */}
      <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 border-t border-[#F5ECEE]/12 pt-3.5 font-mono text-[9px] tracking-[0.2em] text-[#96818A] uppercase">
        <span className="max-w-[16rem] leading-relaxed">
          An exploration of perception, form &amp; hidden light
        </span>
        <span
          className={cn(
            "hidden items-center gap-2 sm:flex",
            revealed ? "text-[#FBBF24]" : "text-[#C4B1B8]/80"
          )}
        >
          <span className="h-1 w-1 rounded-full bg-current" />
          Aperture live · move to reveal
        </span>
        <span className="tabular-nums">X 50.0 / Y 46.0</span>
      </div>
    </div>
  );
};

export const LiquidHero: React.FC = React.memo(() => (
  <section
    id="origin"
    aria-label="Beneath the Surface — liquid cursor reveal introduction"
    className="relative z-10 min-h-[100svh] w-full overflow-hidden"
  >
    <LiquidReveal
      base={<HeroLayer revealed={false} />}
      reveal={<HeroLayer revealed />}
      ariaLabel="Interactive opening study: move the pointer to trail random shapes across the surface and reveal the luminous layer beneath."
      shape="trail"
      radius={96}
      trail={18}
      autoDrift
      glow="mixed"
      hint="Move to leave a trail"
      hintPosition="bottom-center"
      className="min-h-[100svh]"
    />

    {/* Side rail microtype */}
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 left-3 z-20 hidden -translate-y-1/2 rotate-180 font-mono text-[8px] tracking-[0.32em] text-[#C4B1B8]/50 uppercase lg:block"
      style={{ writingMode: "vertical-rl" }}
    >
      Reveal the layer beneath
    </span>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute top-1/2 right-3 z-20 hidden -translate-y-1/2 font-mono text-[8px] tracking-[0.32em] text-[#C4B1B8]/50 uppercase lg:block"
      style={{ writingMode: "vertical-rl" }}
    >
      Liquid studies · 2026
    </span>
  </section>
));

LiquidHero.displayName = "LiquidHero";
