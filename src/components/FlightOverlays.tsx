import { useEffect, useState } from "react";

/** Brief cinematic veil so the landing feels alive from the very first frame. */
export function IntroOverlay() {
  const [gone, setGone] = useState(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setGone(true);
      return;
    }
    const t = window.setTimeout(() => setGone(true), 2700);
    return () => window.clearTimeout(t);
  }, []);

  if (gone) return null;

  return (
    <div aria-hidden="true" className="intro-veil pointer-events-none fixed inset-0 z-[60] flex items-center justify-center bg-[#040814]">
      <div className="flex w-[min(420px,82vw)] flex-col items-center text-center">
        <p className="intro-rise font-mono text-[10px] tracking-[0.34em] text-[#9de6f0] uppercase" style={{ animationDelay: ".1s" }}>
          Field / Atlas
        </p>
        <p className="intro-rise mt-3 font-geometric text-3xl font-bold tracking-tight text-white uppercase sm:text-4xl" style={{ animationDelay: ".25s" }}>
          A journey through Earth
        </p>
        <div className="mt-6 h-px w-full overflow-hidden bg-white/15">
          <div className="intro-bar h-full w-full bg-gradient-to-r from-[#38e1ff] via-white to-[#bc47ff]" />
        </div>
        <p className="intro-rise mt-4 font-mono text-[9px] tracking-[0.28em] text-white/50 uppercase" style={{ animationDelay: ".5s" }}>
          Charting oceans · forests · deserts · ice
        </p>
      </div>
    </div>
  );
}

/** Velocity-reactive atmosphere: vignette + rushing lines while flying fast. */
export function SpeedFX({ velocity }: { velocity: number }) {
  const strength = Math.min(Math.abs(velocity) / 55, 1);
  if (strength < 0.04) return null;
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-[5]">
      <div className="speed-vignette absolute inset-0" style={{ opacity: (strength * 0.9).toFixed(2) }} />
      <div className="speed-lines absolute inset-0" style={{ opacity: (strength * 0.75).toFixed(2) }} />
    </div>
  );
}
