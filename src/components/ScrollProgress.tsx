import React from "react";
import { motion, useScroll, useSpring } from "motion/react";
import { SCENES } from "@/data/scenes";
import { useActiveScene } from "@/hooks/useScrollProgress";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { cn } from "@/lib/utils";

export const ScrollProgress: React.FC = React.memo(() => {
  const { scrollYProgress } = useScroll();
  const smoothProgress = useSpring(scrollYProgress, {
    stiffness: 180,
    damping: 32,
    restDelta: 0.0005,
  });
  const activeScene = useActiveScene();
  const { scrollToElement } = useSmoothScroll();

  return (
    <>
      {/* Desktop right-margin vertical exhibition rail */}
      <aside
        aria-label="Scroll progress"
        className="pointer-events-none fixed top-1/2 right-5 z-50 hidden -translate-y-1/2 flex-col items-center gap-3 lg:flex xl:right-8"
      >
        <span className="font-mono text-[10px] tracking-[0.18em] text-[#F5ECEE]/80">
          {SCENES[activeScene]?.number ?? "01"}
        </span>

        <div className="relative h-40 w-px bg-[#F5ECEE]/14">
          <motion.div
            className="h-full w-full origin-top bg-gradient-to-b from-[#FF6B8B] via-[#FBBF24] to-[#F5ECEE]"
            style={{ scaleY: smoothProgress }}
          />
          {/* Clickable scene tick markers */}
          <div className="pointer-events-auto absolute inset-y-0 -left-2.5 flex w-5 flex-col justify-between">
            {SCENES.map((scene) => {
              const active = scene.index === activeScene;
              return (
                <button
                  key={scene.id}
                  type="button"
                  onClick={() => scrollToElement(scene.id)}
                  aria-label={`Jump to scene ${scene.number}: ${scene.label}`}
                  title={`${scene.number} — ${scene.label}`}
                  className="group flex h-3 w-full items-center justify-center"
                >
                  <span
                    className={cn(
                      "block h-px transition-all duration-300",
                      active
                        ? "w-3.5 bg-[#FBBF24]"
                        : "w-1.5 bg-[#F5ECEE]/25 group-hover:w-3 group-hover:bg-[#FF6B8B]"
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>

        <span className="font-mono text-[10px] tracking-[0.18em] text-[#96818A]">
          10
        </span>
      </aside>

      {/* Mobile & tablet ultra-thin bottom edge progress line */}
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-50 h-[2px] bg-[#F5ECEE]/10 lg:hidden"
      >
        <motion.div
          className="h-full w-full origin-left bg-gradient-to-r from-[#FF6B8B] via-[#FBBF24] to-[#F5ECEE]"
          style={{ scaleX: smoothProgress }}
        />
      </div>
    </>
  );
});

ScrollProgress.displayName = "ScrollProgress";
