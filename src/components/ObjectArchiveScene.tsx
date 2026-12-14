import React, { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { RotateCw } from "lucide-react";
import { ARCHIVE_ARTIFACTS, type ArchiveArtifact } from "@/data/content";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";
import {
  cn,
  handleHoloPointerLeave,
  handleHoloPointerMove,
} from "@/lib/utils";

gsap.registerPlugin(ScrollTrigger);

interface ArtifactPlateProps {
  artifact: ArchiveArtifact;
  index: number;
}

const ArtifactPlate: React.FC<ArtifactPlateProps> = React.memo(
  ({ artifact, index }) => {
    const [flipped, setFlipped] = useState(false);

    return (
      <article
        className="archive-item group perspective-stage relative flex w-full shrink-0 flex-col md:w-[68vw] md:flex-row md:items-center md:gap-10 lg:w-[58vw] xl:w-[50vw]"
        data-index={index}
      >
        {/* 3D Flipping Artifact Frame with Holographic Foil CSS (perspective directly on button so 3D flip is never flattened) */}
        <button
          type="button"
          onClick={() => setFlipped((prev) => !prev)}
          data-cursor={flipped ? "FRONT" : "FLIP"}
          aria-pressed={flipped}
          aria-label={`Flip ${artifact.title} to inspect ${flipped ? "front sculpture" : "curatorial notes"}`}
          className="perspective-stage relative block aspect-[2/3] w-full max-w-[300px] shrink-0 cursor-pointer bg-transparent text-left md:h-[min(56vh,470px)] md:w-auto md:max-w-none"
        >
          <div
            className={cn(
              "preserve-3d relative h-full w-full transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)]",
              flipped && "[transform:rotateY(180deg)]"
            )}
          >
            {/* Front sculptural face with pure-CSS holographic foil */}
            <div
              onPointerMove={handleHoloPointerMove}
              onPointerLeave={handleHoloPointerLeave}
              className="holo-card backface-hidden absolute inset-0 border border-[#F5ECEE]/16 bg-[#0D0A0B] shadow-[0_30px_90px_-24px_rgba(0,0,0,0.9)] transition-colors duration-300 group-hover:border-[#FBBF24]/50"
            >
              <img
                src={artifact.image}
                alt={`${artifact.title} — ${artifact.medium}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0A0B]/70 via-transparent to-[#0D0A0B]/20" />
              <div className="absolute top-3.5 right-3.5 left-3.5 flex items-center justify-between font-mono text-[9px] tracking-[0.22em] text-[#F5ECEE]/75 uppercase">
                <span>{artifact.code}</span>
                <span className="flex items-center gap-1 text-[#FBBF24]">
                  <RotateCw className="h-3 w-3" />
                  3D
                </span>
              </div>
              <div className="absolute right-3.5 bottom-3.5 left-3.5 flex items-center justify-between font-mono text-[9px] tracking-[0.18em] text-[#C4B1B8]/85 uppercase">
                <span>{artifact.dimensions}</span>
              </div>
            </div>

            {/* Reverse curatorial exhibition plate (3D flip) */}
            <div className="backface-hidden absolute inset-0 flex [transform:rotateY(180deg)] flex-col justify-between border border-[#FBBF24]/25 bg-gradient-to-br from-[#22181D] via-[#140F11] to-[#0D0A0B] p-6">
              <div className="flex items-center justify-between border-b border-[#F5ECEE]/12 pb-3">
                <span className="font-mono text-[9px] tracking-[0.22em] text-[#FBBF24] uppercase">
                  Archive Note · {artifact.numeral}
                </span>
                <RotateCw className="h-3.5 w-3.5 text-[#FF6B8B]" />
              </div>

              <div className="my-auto">
                <svg
                  viewBox="0 0 180 90"
                  aria-hidden="true"
                  className="mb-5 h-16 w-full opacity-70"
                >
                  <ellipse
                    cx="90"
                    cy="45"
                    rx="70"
                    ry="24"
                    fill="none"
                    stroke={artifact.accent === "rose" ? "#FF6B8B" : "#FBBF24"}
                    strokeWidth="0.8"
                  />
                  <line
                    x1="20"
                    y1="45"
                    x2="160"
                    y2="45"
                    stroke="rgba(245,236,238,0.25)"
                    strokeDasharray="3 4"
                  />
                  <circle cx="90" cy="45" r="4" fill="#F5ECEE" />
                </svg>
                <p className="font-editorial text-xl leading-snug font-light text-[#F5ECEE] italic">
                  “{artifact.reverseNote}”
                </p>
              </div>

              <div className="border-t border-[#F5ECEE]/12 pt-3 font-mono text-[9px] tracking-[0.2em] text-[#C4B1B8] uppercase">
                {artifact.medium}
              </div>
            </div>
          </div>
        </button>

        {/* Exhibition metadata positioned cleanly beside the object (never obscured) */}
        <div className="relative z-10 mt-6 flex max-w-xs flex-col md:mt-0">
          <span
            className={cn(
              "font-editorial text-5xl font-light italic lg:text-6xl",
              artifact.accent === "rose"
                ? "text-[#FF6B8B]/85"
                : "text-[#FBBF24]/85"
            )}
          >
            {artifact.numeral}.
          </span>
          <h3 className="mt-2 font-editorial text-3xl leading-tight font-light text-[#F5ECEE] lg:text-4xl">
            {artifact.title}
          </h3>
          <p className="mt-1.5 font-mono text-[10px] tracking-[0.2em] text-[#C4B1B8]/80 uppercase">
            {artifact.medium}
          </p>
          <p className="mt-4 font-sans text-sm leading-relaxed font-light text-[#C4B1B8]">
            {artifact.caption}
          </p>
          <button
            type="button"
            onClick={() => setFlipped((prev) => !prev)}
            className="mt-5 inline-flex w-fit items-center gap-2 border-b border-[#F5ECEE]/25 pb-1 font-mono text-[10px] tracking-[0.2em] text-[#F5ECEE]/85 uppercase transition-colors hover:border-[#FBBF24] hover:text-[#FBBF24]"
          >
            <RotateCw className="h-3 w-3" />
            <span>{flipped ? "Return to Form" : "Inspect Reverse"}</span>
          </button>
        </div>
      </article>
    );
  }
);

ArtifactPlate.displayName = "ArtifactPlate";

/**
 * Scene 04 — Owned strictly by GSAP + ScrollTrigger (pinned horizontal depth stage on desktop).
 * Zero motion/react applied to these pinned elements to guarantee conflict-free choreography.
 */
export const ObjectArchiveScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const pinStageRef = useRef<HTMLDivElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const progressFillRef = useRef<HTMLDivElement>(null);
  const counterRef = useRef<HTMLSpanElement>(null);

  const isMobile = useIsMobile(768);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (isMobile || prefersReducedMotion) return;
    const stage = pinStageRef.current;
    const track = trackRef.current;
    if (!stage || !track) return;

    const ctx = gsap.context(() => {
      const getScrollDistance = () =>
        Math.max(0, track.scrollWidth - window.innerWidth + 140);

      const horizontalTween = gsap.to(track, {
        x: () => -getScrollDistance(),
        ease: "none",
        scrollTrigger: {
          trigger: stage,
          start: "top top",
          end: () => `+=${Math.max(getScrollDistance(), 1200)}`,
          pin: true,
          scrub: 0.75,
          anticipatePin: 1,
          invalidateOnRefresh: true,
          onUpdate: (self) => {
            if (progressFillRef.current) {
              progressFillRef.current.style.transform = `scaleX(${self.progress})`;
            }
            if (counterRef.current) {
              const idx = Math.min(
                ARCHIVE_ARTIFACTS.length,
                Math.floor(self.progress * ARCHIVE_ARTIFACTS.length) + 1
              );
              counterRef.current.textContent = `0${idx} / 0${ARCHIVE_ARTIFACTS.length}`;
            }
          },
        },
      });

      // Individual directional depth rotation as each artifact enters the horizontal exhibition stage
      const items = track.querySelectorAll<HTMLElement>(".archive-item");
      items.forEach((item, i) => {
        const yOffset = i % 2 === 0 ? 46 : -42;
        const rotY = i % 2 === 0 ? 16 : -16;
        gsap.fromTo(
          item,
          { y: yOffset, rotateY: rotY, opacity: i === 0 ? 1 : 0.45, scale: i === 0 ? 1 : 0.92 },
          {
            y: 0,
            rotateY: 0,
            opacity: 1,
            scale: 1,
            ease: "power2.out",
            scrollTrigger: {
              trigger: item,
              containerAnimation: horizontalTween,
              start: "left 92%",
              end: "center 52%",
              scrub: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => {
      ctx.revert();
    };
  }, [isMobile, prefersReducedMotion]);

  return (
    <section
      id="scene-04-archive"
      ref={sectionRef}
      aria-label="Scene 04: The Object Archive"
      className="relative z-10 w-full overflow-x-clip"
    >
      <div
        ref={pinStageRef}
        className={cn(
          "relative flex w-full flex-col justify-between bg-[#0D0A0B]/45 px-5 py-20 backdrop-blur-[2px] sm:px-10 lg:px-14",
          !isMobile && !prefersReducedMotion && "h-screen overflow-hidden py-14"
        )}
      >
        {/* Soft exhibition spotlight glow behind track */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(55% 45% at 50% 50%, rgba(251,191,36,0.06) 0%, rgba(255,107,139,0.04) 40%, transparent 75%)",
          }}
        />

        {/* Exhibition header bar */}
        <div className="relative z-10 flex flex-wrap items-end justify-between gap-4 border-b border-[#F5ECEE]/10 pb-4">
          <div>
            <span className="block font-mono text-[10px] tracking-[0.26em] text-[#FF6B8B] uppercase">
              04 / The Object Archive
            </span>
            <h2 className="mt-1 font-editorial text-3xl font-light text-[#F5ECEE] sm:text-4xl lg:text-5xl">
              Curated <span className="italic text-[#FBBF24]">Digital Artifacts</span>
            </h2>
          </div>
          <div className="flex items-center gap-5">
            <span className="hidden font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase md:inline">
              Hover for Foil · Click to Flip 3D
            </span>
            <span
              ref={counterRef}
              className="font-mono text-xs tracking-[0.22em] text-[#F5ECEE]"
            >
              01 / 04
            </span>
          </div>
        </div>

        {/* Horizontal pinned exhibition rail on desktop; calm vertical gallery on mobile */}
        <div
          ref={trackRef}
          className={cn(
            "relative z-10 my-auto flex will-change-transform",
            isMobile || prefersReducedMotion
              ? "mt-12 flex-col items-center gap-16"
              : "w-max flex-row items-center gap-16 pr-24 pl-4 lg:gap-24"
          )}
        >
          {ARCHIVE_ARTIFACTS.map((artifact, idx) => (
            <ArtifactPlate key={artifact.id} artifact={artifact} index={idx} />
          ))}
        </div>

        {/* Minimal bottom horizontal archive progress bar */}
        <div className="relative z-10 mt-10 flex items-center gap-5 border-t border-[#F5ECEE]/10 pt-4 md:mt-0">
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase">
            Objects of curiosity
          </span>
          <div className="hidden h-px flex-1 bg-[#F5ECEE]/14 md:block">
            <div
              ref={progressFillRef}
              className="h-full w-full origin-left scale-x-0 bg-gradient-to-r from-[#FF6B8B] to-[#FBBF24]"
            />
          </div>
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase">
            {isMobile ? "Vertical Collection" : "Scroll → Lateral Pan"}
          </span>
        </div>
      </div>
    </section>
  );
});

ObjectArchiveScene.displayName = "ObjectArchiveScene";
