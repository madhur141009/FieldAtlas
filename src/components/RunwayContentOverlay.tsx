import React, { useEffect, useRef, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  ChevronDown,
  Compass,
  RotateCcw,
  Sparkles,
} from "lucide-react";
import {
  STATIONS,
  STATION_GAP_PX,
  FLIGHT_TRACK_PX,
  FINALE_SCROLL_ID,
  type FeatureNode,
} from "@/data/editionsData";
import { InteractiveImage, type AtlasFx } from "@/components/InteractiveImage";
import { SiteFooter } from "@/components/SiteFooter";

interface RunwayContentOverlayProps {
  onSelectFeature: (feature: FeatureNode) => void;
  onJumpToStation: (id: string) => void;
  onResetToOrigin: () => void;
  onOpenIndex: () => void;
  onOpenSearch: () => void;
}

const FX_BY_STATION: Record<string, AtlasFx> = {
  "zone-ocean": "bubbles",
  "zone-forest": "spores",
  "zone-desert": "sand",
  "zone-polar": "snow",
  "zone-earth": "stars",
};

/* ---------- scroll-triggered reveal primitives ---------- */

function useShown<T extends HTMLElement>(threshold = 0.3) {
  const ref = useRef<T>(null);
  const [shown, setShown] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setShown(true);
      return;
    }
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setShown(true);
          io.disconnect();
        }
      },
      { threshold, rootMargin: "0px 0px -8% 0px" }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [threshold]);
  return { ref, shown };
}

const Reveal: React.FC<{
  children: React.ReactNode;
  delay?: number;
  className?: string;
}> = ({ children, delay = 0, className = "" }) => {
  const { ref, shown } = useShown<HTMLDivElement>(0.25);
  return (
    <div
      ref={ref}
      className={`reveal-hidden ${shown ? "reveal-shown" : ""} ${className}`}
      style={{ transitionDelay: `${delay}ms` }}
    >
      {children}
    </div>
  );
};

const RevealTitle: React.FC<{ text: string; className?: string }> = ({ text, className = "" }) => {
  const { ref, shown } = useShown<HTMLHeadingElement>(0.35);
  return (
    <h1 ref={ref} className={className} aria-label={text}>
      {text.split("").map((ch, i) => (
        <span
          key={i}
          aria-hidden="true"
          className="inline-block transition-all duration-700 ease-[cubic-bezier(.2,.7,.2,1)]"
          style={{
            transitionDelay: `${i * 45}ms`,
            opacity: shown ? 1 : 0,
            transform: shown ? "translate3d(0,0,0) rotate(0deg)" : "translate3d(0,.5em,0) rotate(3deg)",
          }}
        >
          {ch === " " ? "\u00A0" : ch}
        </span>
      ))}
    </h1>
  );
};

const CountUp: React.FC<{ value: number; duration?: number; className?: string }> = ({
  value,
  duration = 1500,
  className = "",
}) => {
  const { ref, shown } = useShown<HTMLSpanElement>(0.4);
  const [display, setDisplay] = useState("0");
  useEffect(() => {
    if (!shown) return;
    if (typeof window !== "undefined" && window.matchMedia?.("(prefers-reduced-motion: reduce)").matches) {
      setDisplay(value.toLocaleString());
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      setDisplay(Math.round(eased * value).toLocaleString());
      if (t < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [shown, value, duration]);
  return (
    <span ref={ref} className={className}>
      {display}
    </span>
  );
};

const Marquee: React.FC<{ items: string[] }> = ({ items }) => {
  const row = [...items, ...items, ...items];
  return (
    <div aria-hidden="true" className="pointer-events-none overflow-hidden border-y border-white/20 bg-[#040812]/55 py-2 backdrop-blur-sm">
      <div className="marquee-track gap-0 font-mono text-[10px] tracking-[0.3em] text-white/60 uppercase">
        {[0, 1].map((half) => (
          <div key={half} className="flex shrink-0 items-center">
            {row.map((item, i) => (
              <span key={`${half}-${i}`} className="flex items-center">
                <span className="px-6">{item}</span>
                <span className="text-[#9de6f0]">·</span>
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
};

/* ---------- main overlay ---------- */

export const RunwayContentOverlay: React.FC<RunwayContentOverlayProps> = React.memo(
  ({ onSelectFeature, onJumpToStation, onResetToOrigin, onOpenIndex, onOpenSearch }) => (
    <main className="relative z-20 pointer-events-none w-full">
      {/* The five chapters ride a fixed 9,500px flight runway. */}
      <div className="relative w-full" style={{ height: FLIGHT_TRACK_PX }}>
      {STATIONS.map((station, index) => {
        const next = STATIONS[index + 1];
        const isHome = index === 0;
        return (
          <section
            key={station.id}
            id={station.id}
            aria-label={`${station.index} - ${station.title}`}
            className="atlas-station absolute inset-x-0"
            style={{ top: index * STATION_GAP_PX }}
          >
            <div className="relative min-h-[100svh] overflow-hidden">
              <InteractiveImage
                src={station.image}
                alt={station.imageAlt}
                eager={isHome}
                fx={FX_BY_STATION[station.id] ?? null}
                className="pointer-events-auto absolute inset-0"
              />
              {isHome && (
                <div aria-hidden="true" className="atlas-rays">
                  <span style={{ left: "18%" }} />
                  <span style={{ left: "46%", animationDelay: "-3s", width: "70px" }} />
                  <span style={{ left: "68%", animationDelay: "-6s", width: "160px" }} />
                </div>
              )}
              {index > 0 && (
                <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[26%] bg-gradient-to-b from-[#05030a] to-transparent" />
              )}
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-[#040812] via-[#040812]/50 to-[#040812]/45 sm:via-[#040812]/30" />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-r from-[#040812]/60 via-transparent to-transparent" />

              <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1680px] flex-col justify-between px-5 pt-28 pb-36 sm:px-9 sm:pt-32 sm:pb-40 lg:px-14 lg:pt-36">
                <Reveal className="flex items-center justify-between gap-3 border-t border-white/35 pt-3 font-mono text-[10px] tracking-[.22em] text-white/85 uppercase">
                  <>
                    <span>Field atlas / {station.index} of 05</span>
                    <span className="hidden sm:block">{station.location}</span>
                    <span>{station.startMeters.toLocaleString()} / 4,200</span>
                  </>
                </Reveal>

                <div className="pointer-events-auto relative mt-auto max-w-3xl pb-7 sm:pb-10">
                  {isHome && (
                    <Reveal delay={60} className="mb-5 flex flex-wrap items-center gap-3">
                      <>
                        <span className="inline-flex items-center gap-2 rounded-full border border-[#9de6f0]/45 bg-[#06121f]/70 px-3 py-1.5 font-mono text-[9px] tracking-[0.22em] text-[#c8f2fa] uppercase backdrop-blur-md">
                          <span className="pulse-dot inline-block h-1.5 w-1.5 rounded-full bg-[#5eead4] text-[#5eead4]" />
                          Live expedition · 5 ecosystems
                        </span>
                        <span className="hidden items-center gap-2 font-mono text-[9px] tracking-[0.22em] text-white/60 uppercase sm:inline-flex">
                          <Compass className="spin-slow h-3.5 w-3.5 text-[#9de6f0]" />
                          Charting a living planet
                        </span>
                      </>
                    </Reveal>
                  )}

                  <Reveal delay={isHome ? 140 : 80}>
                    <p className="mb-4 font-mono text-[10px] tracking-[.28em] text-[#b8eaff] uppercase">
                      {station.subtitle}
                    </p>
                  </Reveal>

                  <RevealTitle
                    text={station.megaTitle}
                    className="font-geometric text-[clamp(3.15rem,9vw,9rem)] leading-[.9] font-bold tracking-[-.065em] text-white uppercase drop-shadow-[0_6px_30px_rgba(0,0,0,.4)]"
                  />

                  <Reveal delay={isHome ? 320 : 200}>
                    <p className="mt-5 max-w-xl font-sans text-[clamp(0.95rem,1.35vw,1.15rem)] leading-relaxed text-white/90 drop-shadow-[0_3px_14px_rgba(0,0,0,.7)]">
                      {station.description}
                    </p>
                  </Reveal>
                  <Reveal delay={isHome ? 420 : 300}>
                    <p className="mt-3 font-editorial text-xl text-white/80 italic sm:text-2xl">
                      {station.fieldNote}
                    </p>
                  </Reveal>

                  {isHome && (
                    <Reveal delay={520} className="mt-7 grid max-w-xl grid-cols-3 gap-3">
                      <>
                        {[
                          { v: 70, suffix: "%", label: "Earth is ocean" },
                          { v: 4200, suffix: "m", label: "Runway flight" },
                          { v: 10, suffix: "", label: "Field notes" },
                        ].map((s) => (
                          <div key={s.label} className="rounded-xl border border-white/20 bg-[#050e1c]/60 px-3 py-3 backdrop-blur-md sm:px-4">
                            <p className="font-geometric text-xl font-bold text-white sm:text-2xl">
                              <CountUp value={s.v} />
                              <span className="text-[#9de6f0]">{s.suffix}</span>
                            </p>
                            <p className="mt-1 font-mono text-[8px] tracking-[0.18em] text-white/60 uppercase sm:text-[9px]">
                              {s.label}
                            </p>
                          </div>
                        ))}
                      </>
                    </Reveal>
                  )}

                  <Reveal delay={isHome ? 640 : 380} className="mt-7 flex flex-wrap gap-x-5 gap-y-3">
                    <>
                      {station.features.map((feature) => (
                        <button
                          key={feature.id}
                          type="button"
                          onClick={() => onSelectFeature(feature)}
                          className="group inline-flex items-center gap-2 border-b border-white/45 pb-1 font-mono text-[10px] tracking-[.08em] text-white transition-colors hover:border-[#88e7f5] hover:text-[#88e7f5]"
                        >
                          <span>{feature.title}</span>
                          <ArrowRight className="h-3 w-3 transition-transform group-hover:translate-x-1" />
                        </button>
                      ))}
                    </>
                  </Reveal>
                </div>

                {isHome ? (
                  <div className="mt-6">
                    <Marquee items={["Ocean", "Forest", "Desert", "Polar", "Earth", "One living planet"]} />
                    <div className="mt-4 flex items-end justify-between gap-3 border-t border-white/30 pt-4 font-mono text-[9px] tracking-[.2em] text-white/75 uppercase">
                      <span className="hidden sm:inline">{station.index} / 05 &nbsp; A journey across connected ecosystems</span>
                      <span className="flex items-center gap-3 text-white/85">
                        <span className="hidden md:inline">Scroll to travel</span>
                        <span className="scroll-cue-line hidden md:block" />
                        <ChevronDown className="cue-bounce h-4 w-4 text-[#9de6f0]" />
                      </span>
                      <button
                        type="button"
                        onClick={() => next && onJumpToStation(next.id)}
                        className="pointer-events-auto flex shrink-0 items-center gap-2 text-white transition-colors hover:text-[#88e7f5]"
                      >
                        <span>Next: {next?.megaTitle}</span>
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-end justify-between gap-3 border-t border-white/30 pt-4 font-mono text-[9px] tracking-[.2em] text-white/75 uppercase">
                    <span>{station.index} / 05 &nbsp; A journey across connected ecosystems</span>
                    {next ? (
                      <button
                        type="button"
                        onClick={() => onJumpToStation(next.id)}
                        className="pointer-events-auto flex shrink-0 items-center gap-2 text-white transition-colors hover:text-[#88e7f5]"
                      >
                        <span>Next: {next.megaTitle}</span>
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={() => onJumpToStation(FINALE_SCROLL_ID)}
                        className="pointer-events-auto flex shrink-0 items-center gap-2 text-[#ffd9a9] transition-colors hover:text-white"
                      >
                        <span>Next: Finale</span>
                        <ArrowDown className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </section>
        );
      })}
      </div>

      {/* ---------- FINALE — the true last page of the journey ---------- */}
      <section
        id={FINALE_SCROLL_ID}
        aria-label="Finale - The journey continues"
        className="relative w-full"
      >
        <div className="relative min-h-[100svh] overflow-hidden">
          <InteractiveImage
            src="/images/atlas/earth.jpg"
            alt="Clouds and the Earth's surface seen from high above, glowing at the horizon"
            fx="stars"
            className="pointer-events-auto absolute inset-0"
          />
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 z-[3] h-[26%] bg-gradient-to-b from-[#05030a] to-transparent" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] bg-gradient-to-t from-[#040812] via-[#040812]/55 to-[#040812]/50" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[3] overflow-hidden">
            <span className="aurora-blob left-[8%] top-[22%] h-64 w-64 bg-[#1e6fff]/45" />
            <span className="aurora-blob right-[10%] top-[38%] h-72 w-72 bg-[#a855f7]/40" style={{ animationDelay: "-4s" }} />
            <span className="aurora-blob bottom-[16%] left-[38%] h-56 w-56 bg-[#2dd4bf]/35" style={{ animationDelay: "-7s" }} />
          </div>

          <div className="relative z-10 mx-auto flex min-h-[100svh] max-w-[1680px] flex-col justify-between px-5 pt-28 pb-36 sm:px-9 sm:pt-32 sm:pb-40 lg:px-14 lg:pt-36">
            <Reveal className="flex items-center justify-between gap-3 border-t border-white/35 pt-3 font-mono text-[10px] tracking-[.22em] text-white/85 uppercase">
              <>
                <span>Field atlas / Finale</span>
                <span className="hidden sm:block">A view from above</span>
                <span>4,200 / 4,200</span>
              </>
            </Reveal>

            <div className="pointer-events-auto mx-auto mt-auto flex w-full max-w-4xl flex-col items-center pb-8 text-center">
              <Reveal delay={80}>
                <span className="inline-flex items-center gap-2 rounded-full border border-[#ffd9a9]/50 bg-[#140d04]/70 px-4 py-1.5 font-mono text-[9px] tracking-[0.24em] text-[#ffd9a9] uppercase backdrop-blur-md">
                  <Sparkles className="h-3.5 w-3.5" />
                  Journey complete · 5 of 5 ecosystems
                </span>
              </Reveal>
              <div className="mt-5">
                <RevealTitle
                  text="THE JOURNEY"
                  className="font-geometric text-[clamp(2.6rem,7.5vw,6.5rem)] leading-[.92] font-bold tracking-[-.06em] text-white uppercase drop-shadow-[0_6px_30px_rgba(0,0,0,.45)]"
                />
                <Reveal delay={260}>
                  <p className="font-editorial text-[clamp(2rem,5.5vw,4.5rem)] leading-tight font-light text-[#ffd9a9] italic">
                    continues wherever you look.
                  </p>
                </Reveal>
              </div>
              <Reveal delay={380}>
                <p className="mx-auto mt-5 max-w-xl font-sans text-[clamp(0.95rem,1.35vw,1.1rem)] leading-relaxed text-white/85">
                  From sunlit shallows to desert night, frozen seas to the thin blue atmosphere —
                  every landscape you crossed belongs to one connected, living planet.
                </p>
              </Reveal>

              <Reveal delay={500} className="mt-8 grid w-full max-w-2xl grid-cols-2 gap-3 sm:grid-cols-4">
                <>
                  {[
                    { v: 5, label: "Landscapes" },
                    { v: 10, label: "Field notes" },
                    { v: 4200, label: "Meters flown" },
                    { v: 1, label: "Living planet" },
                  ].map((s) => (
                    <div key={s.label} className="rounded-xl border border-white/20 bg-[#050e1c]/65 px-3 py-4 backdrop-blur-md">
                      <p className="font-geometric text-2xl font-bold text-white sm:text-3xl">
                        <CountUp value={s.v} />
                      </p>
                      <p className="mt-1 font-mono text-[8px] tracking-[0.18em] text-white/60 uppercase sm:text-[9px]">
                        {s.label}
                      </p>
                    </div>
                  ))}
                </>
              </Reveal>

              <Reveal delay={620} className="mt-8 flex flex-wrap items-center justify-center gap-3">
                <>
                  <button
                    type="button"
                    onClick={onResetToOrigin}
                    className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 font-mono text-[10px] font-semibold tracking-[0.14em] text-[#081127] uppercase transition-all hover:bg-[#a9eaf2]"
                  >
                    <RotateCcw className="h-3.5 w-3.5" />
                    Fly the atlas again
                  </button>
                  <button
                    type="button"
                    onClick={onOpenIndex}
                    className="inline-flex items-center gap-2 rounded-full border border-white/35 bg-[#050e1c]/60 px-6 py-3 font-mono text-[10px] tracking-[0.14em] text-white uppercase backdrop-blur-md transition-colors hover:border-white hover:bg-white/10"
                  >
                    <BookOpen className="h-3.5 w-3.5" />
                    All field notes
                  </button>
                </>
              </Reveal>
            </div>

            <div className="mt-6">
              <div className="shimmer-rule h-px w-full" />
              <div className="mt-4 flex items-end justify-between gap-3 font-mono text-[9px] tracking-[.2em] text-white/75 uppercase">
                <span className="hidden sm:inline">Field Atlas · The living planet</span>
                <span className="sm:hidden">Field Atlas</span>
                <button
                  type="button"
                  onClick={() => document.getElementById("site-footer")?.scrollIntoView({ behavior: "smooth", block: "start" })}
                  className="pointer-events-auto flex shrink-0 items-center gap-2 text-[#ffd9a9] transition-colors hover:text-white"
                >
                  <span>Contact &amp; credits</span>
                  <ArrowDown className="h-3 w-3" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Contact us, chapter index and colophon — the journey settles into a real ending. */}
      <SiteFooter
        onJumpToStation={onJumpToStation}
        onBackToTop={onResetToOrigin}
        onOpenIndex={onOpenIndex}
        onOpenSearch={onOpenSearch}
      />
    </main>
  )
);

RunwayContentOverlay.displayName = "RunwayContentOverlay";
