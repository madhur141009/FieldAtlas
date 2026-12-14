import React from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { ArrowDownRight } from "lucide-react";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";

const SECTIONS = [
  { id: "origin", label: "Origin", code: "01" },
  { id: "studies", label: "Studies", code: "02" },
  { id: "close", label: "Close", code: "03" },
];

export const SiteHeader: React.FC = React.memo(() => {
  const { scrollToElement } = useSmoothScroll();
  const { scrollYProgress } = useScroll();
  const progress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 30,
    restDelta: 0.001,
  });

  return (
    <header className="pointer-events-none fixed inset-x-0 top-0 z-50">
      <div className="pointer-events-auto flex items-center justify-between gap-4 border-b border-[#F5ECEE]/10 bg-[#0D0A0B]/55 px-5 py-3.5 backdrop-blur-md sm:px-8 sm:py-4 lg:px-12">
        <button
          type="button"
          onClick={() => scrollToElement("origin")}
          aria-label="Return to the origin"
          className="group flex items-center gap-3 text-left"
        >
          <span className="relative flex h-6 w-6 items-center justify-center">
            <span className="absolute inset-0 rounded-full border border-[#F5ECEE]/25 transition-colors group-hover:border-[#FBBF24]/70" />
            <span className="h-1.5 w-1.5 rounded-full bg-[#FF6B8B] shadow-[0_0_10px_rgba(255,107,139,0.8)]" />
          </span>
          <span className="flex flex-col leading-none">
            <span className="font-editorial text-base tracking-tight text-[#F5ECEE] italic sm:text-lg">
              Beneath the Surface
            </span>
            <span className="mt-1 font-mono text-[8px] tracking-[0.26em] text-[#96818A] uppercase">
              A liquid aperture study
            </span>
          </span>
        </button>

        <div className="hidden items-center gap-1 rounded-full border border-[#F5ECEE]/10 bg-[#140F11]/60 p-1 md:flex">
          {SECTIONS.map((section) => (
            <button
              key={section.id}
              type="button"
              onClick={() => scrollToElement(section.id)}
              className="group rounded-full px-3.5 py-1.5 font-mono text-[9px] tracking-[0.2em] text-[#C4B1B8] uppercase transition-colors hover:bg-[#2E2027]/70 hover:text-[#F5ECEE]"
            >
              <span className="mr-1.5 text-[#FF6B8B]/70">{section.code}</span>
              {section.label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-3">
          <span className="hidden font-mono text-[9px] tracking-[0.2em] text-[#96818A] uppercase lg:inline">
            Move the light
          </span>
          <button
            type="button"
            onClick={() => scrollToElement("studies")}
            className="group flex items-center gap-2 rounded-full border border-[#FBBF24]/30 bg-[#22181D]/60 px-3.5 py-1.5 font-mono text-[9px] tracking-[0.2em] text-[#F5ECEE] uppercase transition-colors hover:border-[#FBBF24]/70 hover:text-[#FBBF24]"
          >
            <span className="md:hidden">Studies</span>
            <span className="hidden md:inline">Reveal</span>
            <ArrowDownRight className="h-3 w-3 transition-transform group-hover:translate-x-0.5 group-hover:translate-y-0.5" />
          </button>
        </div>
      </div>

      <div className="h-px w-full bg-[#F5ECEE]/8">
        <motion.div
          style={{ scaleX: progress }}
          className="h-full w-full origin-left bg-gradient-to-r from-[#FF6B8B] via-[#FBBF24] to-[#F5ECEE]"
        />
      </div>
    </header>
  );
});

SiteHeader.displayName = "SiteHeader";
