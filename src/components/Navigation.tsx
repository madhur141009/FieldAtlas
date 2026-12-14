import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, X } from "lucide-react";
import { SCENES } from "@/data/scenes";
import { useActiveScene } from "@/hooks/useScrollProgress";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import { CINEMATIC_EASE, EDITORIAL_EASE } from "@/lib/animations";
import { cn } from "@/lib/utils";

export const Navigation: React.FC = React.memo(() => {
  const [menuOpen, setMenuOpen] = useState(false);
  const activeScene = useActiveScene();
  const { scrollToElement, scrollToTop, getLenis } = useSmoothScroll();
  const current = SCENES[activeScene] ?? SCENES[0];

  useEffect(() => {
    const lenis = getLenis();
    if (!menuOpen) {
      lenis?.start();
      return;
    }
    lenis?.stop();
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      getLenis()?.start();
    };
  }, [menuOpen, getLenis]);

  const handleSelectScene = (id: string) => {
    setMenuOpen(false);
    window.setTimeout(() => scrollToElement(id), 120);
  };

  return (
    <>
      <header
        className="pointer-events-none fixed inset-x-0 top-0 z-50 flex items-center justify-between px-5 py-5 sm:px-8 lg:px-12"
        role="banner"
      >
        {/* Minimal abstract monograph indicator */}
        <button
          type="button"
          onClick={scrollToTop}
          data-cursor="ORIGIN"
          aria-label="Return to opening scene"
          className="pointer-events-auto group flex items-center gap-3 text-left transition-opacity hover:opacity-100"
        >
          <span className="relative flex h-2 w-2 items-center justify-center">
            <span className="h-2 w-2 rounded-full bg-[#FBBF24] transition-transform duration-300 group-hover:scale-125" />
          </span>
          <span className="font-mono text-[11px] tracking-[0.22em] text-[#F5ECEE]/90 uppercase">
            Study <span className="text-[#C4B1B8]/70">01—10</span>
          </span>
        </button>

        {/* Subtle current scene context (hidden on narrow mobile to keep header calm) */}
        <div
          aria-live="polite"
          className="hidden items-center gap-3 rounded-full border border-[#F5ECEE]/10 bg-[#0D0A0B]/55 px-4 py-1.5 backdrop-blur-md md:flex"
        >
          <span className="font-mono text-[10px] tracking-[0.2em] text-[#FF6B8B]">
            {current.number}
          </span>
          <span className="h-2.5 w-px bg-[#F5ECEE]/20" />
          <span className="font-mono text-[10px] tracking-[0.18em] text-[#F5ECEE]/85 uppercase">
            {current.label}
          </span>
        </div>

        {/* Minimal animated Index button */}
        <button
          type="button"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-expanded={menuOpen}
          aria-controls="scene-index-drawer"
          aria-label={menuOpen ? "Close scene index" : "Open scene index"}
          data-cursor={menuOpen ? "CLOSE" : "INDEX"}
          className="pointer-events-auto group flex items-center gap-3 rounded-full border border-[#F5ECEE]/15 bg-[#0D0A0B]/60 px-4 py-2 backdrop-blur-md transition-colors duration-300 hover:border-[#FBBF24]/50 hover:bg-[#22181D]/80"
        >
          <span className="font-mono text-[10px] tracking-[0.22em] text-[#F5ECEE] uppercase">
            {menuOpen ? "Close" : "Index"}
          </span>
          <span className="relative flex h-3 w-4 flex-col justify-between py-[2px]">
            <span
              className={cn(
                "block h-px w-full bg-[#F5ECEE] transition-transform duration-300",
                menuOpen && "translate-y-[3.5px] rotate-45 bg-[#FBBF24]"
              )}
            />
            <span
              className={cn(
                "block h-px w-full bg-[#F5ECEE] transition-transform duration-300",
                menuOpen && "-translate-y-[3.5px] -rotate-45 bg-[#FBBF24]"
              )}
            />
          </span>
        </button>
      </header>

      {/* Full-screen editorial scene index overlay */}
      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            id="scene-index-drawer"
            data-lenis-prevent
            aria-label="Scene index navigation"
            initial={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            animate={{ opacity: 1, clipPath: "inset(0 0 0% 0)" }}
            exit={{ opacity: 0, clipPath: "inset(0 0 100% 0)" }}
            transition={{ duration: 0.65, ease: CINEMATIC_EASE }}
            className="fixed inset-0 z-50 flex flex-col justify-between overflow-y-auto bg-[#0D0A0B]/95 px-6 py-6 backdrop-blur-2xl sm:px-10 lg:px-16"
          >
            {/* Top bar inside drawer */}
            <div className="flex items-center justify-between border-b border-[#F5ECEE]/10 pb-5">
              <span className="font-mono text-[11px] tracking-[0.24em] text-[#C4B1B8] uppercase">
                Spatial Sequence · Ten Chapters
              </span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="flex h-10 w-10 items-center justify-center rounded-full border border-[#F5ECEE]/20 text-[#F5ECEE] transition-colors hover:border-[#FF6B8B] hover:text-[#FF6B8B]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* 10 Scene list in balanced 2-column editorial spread */}
            <div className="mx-auto my-auto grid w-full max-w-5xl grid-cols-1 gap-x-14 gap-y-2 py-8 md:grid-cols-2">
              {SCENES.map((scene, idx) => {
                const isActive = scene.index === activeScene;
                return (
                  <motion.button
                    key={scene.id}
                    type="button"
                    onClick={() => handleSelectScene(scene.id)}
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -10 }}
                    transition={{
                      duration: 0.45,
                      delay: 0.06 + idx * 0.03,
                      ease: EDITORIAL_EASE,
                    }}
                    className={cn(
                      "group flex w-full items-baseline justify-between border-b border-[#F5ECEE]/10 py-3.5 text-left transition-colors hover:border-[#FBBF24]/50",
                      isActive && "border-[#FF6B8B]/60"
                    )}
                  >
                    <div className="flex items-baseline gap-4">
                      <span
                        className={cn(
                          "font-mono text-[11px] tracking-[0.2em]",
                          isActive ? "text-[#FF6B8B]" : "text-[#96818A]"
                        )}
                      >
                        {scene.number}
                      </span>
                      <div>
                        <div
                          className={cn(
                            "font-editorial text-2xl font-light tracking-tight transition-transform duration-300 group-hover:translate-x-1.5 sm:text-3xl",
                            isActive ? "text-[#FBBF24] italic" : "text-[#F5ECEE]"
                          )}
                        >
                          {scene.label}
                        </div>
                        <div className="font-mono text-[10px] tracking-[0.16em] text-[#C4B1B8]/70 uppercase">
                          {scene.subtitle}
                        </div>
                      </div>
                    </div>
                    <ArrowUpRight
                      className={cn(
                        "h-4 w-4 shrink-0 transition-all duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-0.5",
                        isActive
                          ? "text-[#FBBF24]"
                          : "text-[#96818A] group-hover:text-[#F5ECEE]"
                      )}
                    />
                  </motion.button>
                );
              })}
            </div>

            {/* Quiet abstract footnote */}
            <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#F5ECEE]/10 pt-5 font-mono text-[10px] tracking-[0.2em] text-[#96818A] uppercase">
              <span>An exploration of form, dimension and visual rhythm</span>
              <span>Scroll-Driven Monograph</span>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
});

Navigation.displayName = "Navigation";
