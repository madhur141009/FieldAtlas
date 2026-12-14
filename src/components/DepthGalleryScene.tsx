import React, { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useScroll, useTransform } from "motion/react";
import { Maximize2, X } from "lucide-react";
import { GALLERY_PLATES, type GalleryPlate } from "@/data/content";
import { ParallaxElement } from "@/components/ParallaxElement";
import { TextReveal } from "@/components/TextReveal";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { useSmoothScroll } from "@/components/SmoothScrollProvider";
import {
  handleHoloPointerLeave,
  handleHoloPointerMove,
} from "@/lib/utils";
import { CINEMATIC_EASE } from "@/lib/animations";

export const DepthGalleryScene: React.FC = React.memo(() => {
  const sectionRef = useRef<HTMLElement>(null);
  const fullBleedRef = useRef<HTMLDivElement>(null);
  const [selectedPlate, setSelectedPlate] = useState<GalleryPlate | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const { getLenis } = useSmoothScroll();

  const { scrollYProgress: sectionProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  // Plate 01: Lateral slide + curtain reveal
  const plate1X = useTransform(sectionProgress, [0.05, 0.35], [-56, 0]);
  const plate1Clip = useTransform(
    sectionProgress,
    [0.05, 0.34],
    ["inset(0 28% 0 0)", "inset(0 0% 0 0)"]
  );

  // Plate 02: 3D scroll-controlled rotation
  const plate2RotY = useTransform(sectionProgress, [0.1, 0.42], [-22, 0]);
  const plate2RotX = useTransform(sectionProgress, [0.1, 0.42], [12, 0]);

  // Plate 03: Panoramic expansion toward full-bleed cinema scale
  const { scrollYProgress: expandProgress } = useScroll({
    target: fullBleedRef,
    offset: ["start end", "center center"],
  });
  const expandScale = useTransform(expandProgress, [0, 1], [0.82, 1]);
  const expandInset = useTransform(
    expandProgress,
    [0, 1],
    ["inset(8% 10% 8% 10%)", "inset(0% 0% 0% 0%)"]
  );

  useEffect(() => {
    const lenis = getLenis();
    if (!selectedPlate) {
      lenis?.start();
      return;
    }
    lenis?.stop();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedPlate(null);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      getLenis()?.start();
    };
  }, [selectedPlate, getLenis]);

  const [plateA, plateB, plateC, plateD] = GALLERY_PLATES;

  return (
    <section
      id="scene-08-gallery"
      ref={sectionRef}
      aria-label="Scene 08: Spatial Explorations — Immersive Depth Gallery"
      className="relative z-10 w-full overflow-x-clip px-5 py-24 sm:px-10 sm:py-32 lg:px-14"
    >
      <div className="mx-auto max-w-7xl">
        {/* Editorial header */}
        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#F5ECEE]/10 pb-4">
          <div>
            <span className="font-mono text-[10px] tracking-[0.26em] text-[#FF6B8B] uppercase">
              08 / Spatial Explorations
            </span>
            <h2 className="mt-2 font-editorial text-[clamp(2.5rem,5.2vw,4.8rem)] leading-[0.98] font-light text-[#F5ECEE]">
              <TextReveal mode="mask" as="span">
                Distance as composition.
              </TextReveal>
            </h2>
          </div>
          <p className="max-w-xs font-sans text-xs leading-relaxed text-[#C4B1B8] sm:text-sm">
            Asymmetrical plates moving on independent depth planes. Select any
            frame to examine its study note.
          </p>
        </div>

        {/* Asymmetrical Pair 1: Plate A (Lateral curtain slide) + Plate B (3D Perspective rotation) */}
        <div className="mt-16 grid grid-cols-1 items-start gap-12 md:grid-cols-12 lg:gap-10">
          <div className="md:col-span-6 lg:col-span-5">
            <motion.button
              type="button"
              onClick={() => setSelectedPlate(plateA)}
              onPointerMove={handleHoloPointerMove}
              onPointerLeave={handleHoloPointerLeave}
              data-cursor="INSPECT"
              style={
                prefersReducedMotion
                  ? undefined
                  : { x: plate1X, clipPath: plate1Clip }
              }
              className="holo-card group block w-full overflow-hidden border border-[#F5ECEE]/15 bg-[#0D0A0B] text-left shadow-2xl"
            >
              <div className="aspect-[2/3] w-full overflow-hidden">
                <img
                  src={plateA.image}
                  alt={`${plateA.title} — ${plateA.subtitle}`}
                  loading="lazy"
                  className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                />
              </div>
              <div className="flex items-center justify-between border-t border-[#F5ECEE]/10 bg-[#140F11]/90 px-4 py-3.5">
                <div>
                  <span className="block font-mono text-[9px] tracking-[0.22em] text-[#FBBF24] uppercase">
                    {plateA.plate} · {plateA.study}
                  </span>
                  <span className="font-editorial text-2xl font-light text-[#F5ECEE]">
                    {plateA.title}
                  </span>
                </div>
                <Maximize2 className="h-4 w-4 text-[#96818A] transition-colors group-hover:text-[#F5ECEE]" />
              </div>
            </motion.button>
          </div>

          <div className="perspective-stage md:col-span-6 md:mt-28 lg:col-span-5 lg:col-start-8 lg:mt-36">
            <ParallaxElement offsetY={[48, -42]}>
              <motion.button
                type="button"
                onClick={() => setSelectedPlate(plateB)}
                onPointerMove={handleHoloPointerMove}
                onPointerLeave={handleHoloPointerLeave}
                data-cursor="INSPECT"
                style={
                  prefersReducedMotion
                    ? undefined
                    : { rotateY: plate2RotY, rotateX: plate2RotX }
                }
                className="holo-card group block w-full overflow-hidden border border-[#FBBF24]/22 bg-[#0D0A0B] text-left shadow-2xl will-change-transform"
              >
                <div className="aspect-[2/3] w-full overflow-hidden">
                  <img
                    src={plateB.image}
                    alt={`${plateB.title} — ${plateB.subtitle}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-[#F5ECEE]/10 bg-[#140F11]/90 px-4 py-3.5">
                  <div>
                    <span className="block font-mono text-[9px] tracking-[0.22em] text-[#FF6B8B] uppercase">
                      {plateB.plate} · {plateB.study}
                    </span>
                    <span className="font-editorial text-2xl font-light text-[#F5ECEE]">
                      {plateB.title}
                    </span>
                  </div>
                  <Maximize2 className="h-4 w-4 text-[#96818A] transition-colors group-hover:text-[#F5ECEE]" />
                </div>
              </motion.button>
            </ParallaxElement>
          </div>
        </div>

        {/* Plate C: Full-Width Expanding Panoramic Frame */}
        <div ref={fullBleedRef} className="mt-24 sm:mt-32">
          <motion.button
            type="button"
            onClick={() => setSelectedPlate(plateC)}
            data-cursor="INSPECT"
            style={
              prefersReducedMotion
                ? undefined
                : { scale: expandScale, clipPath: expandInset }
            }
            className="group relative block w-full overflow-hidden border border-[#F5ECEE]/18 bg-[#0D0A0B] text-left shadow-[0_36px_120px_rgba(0,0,0,0.92)] will-change-transform"
          >
            <div className="aspect-[16/9] w-full overflow-hidden">
              <img
                src={plateC.image}
                alt={`${plateC.title} — ${plateC.subtitle}`}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-1000 ease-out group-hover:scale-[1.03]"
              />
            </div>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#0D0A0B]/80 via-transparent to-transparent" />
            <div className="absolute right-5 bottom-5 left-5 flex flex-wrap items-end justify-between gap-4 sm:right-8 sm:bottom-7 sm:left-8">
              <div>
                <span className="font-mono text-[10px] tracking-[0.24em] text-[#FBBF24] uppercase">
                  {plateC.plate} · Panoramic Expansion
                </span>
                <h3 className="mt-1 font-editorial text-3xl font-light text-[#F5ECEE] italic sm:text-5xl">
                  {plateC.title}
                </h3>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full border border-[#F5ECEE]/25 bg-[#0D0A0B]/70 px-4 py-1.5 font-mono text-[9px] tracking-[0.2em] text-[#F5ECEE] uppercase backdrop-blur-md">
                <Maximize2 className="h-3 w-3" />
                Examine Plate
              </span>
            </div>
          </motion.button>
        </div>

        {/* Asymmetrical Offset Plate D + Poetic Counterpoint */}
        <div className="mt-24 grid grid-cols-1 items-center gap-10 md:grid-cols-12">
          <div className="order-2 md:order-1 md:col-span-5 md:col-start-2">
            <span className="font-mono text-[10px] tracking-[0.24em] text-[#96818A] uppercase">
              {plateD.plate} · Counter-Parallax
            </span>
            <p className="mt-4 font-editorial text-3xl leading-snug font-light text-[#F5ECEE] italic sm:text-4xl">
              “Every interval of empty space carries as much weight as the
              sculpture held inside it.”
            </p>
            <p className="mt-4 font-sans text-sm leading-relaxed font-light text-[#C4B1B8]">
              {plateD.description}
            </p>
          </div>

          <div className="order-1 md:order-2 md:col-span-4 md:col-start-8">
            <ParallaxElement offsetY={[-32, 38]}>
              <button
                type="button"
                onClick={() => setSelectedPlate(plateD)}
                onPointerMove={handleHoloPointerMove}
                onPointerLeave={handleHoloPointerLeave}
                data-cursor="INSPECT"
                className="holo-card group block w-full overflow-hidden border border-[#F5ECEE]/15 bg-[#0D0A0B] text-left shadow-2xl"
              >
                <div className="aspect-[2/3] w-full overflow-hidden">
                  <img
                    src={plateD.image}
                    alt={`${plateD.title} — ${plateD.subtitle}`}
                    loading="lazy"
                    className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-[1.04]"
                  />
                </div>
                <div className="flex items-center justify-between border-t border-[#F5ECEE]/10 bg-[#140F11]/90 px-4 py-3">
                  <span className="font-editorial text-xl font-light text-[#F5ECEE]">
                    {plateD.title}
                  </span>
                  <span className="font-mono text-[9px] tracking-[0.2em] text-[#FBBF24] uppercase">
                    {plateD.plate}
                  </span>
                </div>
              </button>
            </ParallaxElement>
          </div>
        </div>
      </div>

      {/* Minimal Museum Plate Lightbox Modal */}
      <AnimatePresence>
        {selectedPlate && (
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label={selectedPlate.title}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={() => setSelectedPlate(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-[#0D0A0B]/92 p-5 backdrop-blur-xl sm:p-10"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 16 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              transition={{ duration: 0.45, ease: CINEMATIC_EASE }}
              data-lenis-prevent
              onClick={(e) => e.stopPropagation()}
              className="relative grid max-h-[88vh] w-full max-w-4xl grid-cols-1 overflow-y-auto border border-[#F5ECEE]/18 bg-[#140F11] md:grid-cols-12"
            >
              <button
                type="button"
                onClick={() => setSelectedPlate(null)}
                aria-label="Close plate viewer"
                className="absolute top-4 right-4 z-10 flex h-9 w-9 items-center justify-center rounded-full border border-[#F5ECEE]/20 bg-[#0D0A0B]/80 text-[#F5ECEE] transition-colors hover:border-[#FF6B8B] hover:text-[#FF6B8B]"
              >
                <X className="h-4 w-4" />
              </button>

              <div className="bg-[#0D0A0B] md:col-span-7">
                <img
                  src={selectedPlate.image}
                  alt={selectedPlate.title}
                  className="max-h-[68vh] w-full object-contain"
                />
              </div>

              <div className="flex flex-col justify-between p-6 sm:p-8 md:col-span-5">
                <div>
                  <span className="font-mono text-[10px] tracking-[0.24em] text-[#FBBF24] uppercase">
                    {selectedPlate.plate} · {selectedPlate.study}
                  </span>
                  <h3 className="mt-3 font-editorial text-4xl font-light text-[#F5ECEE]">
                    {selectedPlate.title}
                  </h3>
                  <p className="mt-1 font-mono text-[10px] tracking-[0.18em] text-[#FF6B8B] uppercase">
                    {selectedPlate.subtitle}
                  </p>
                  <p className="mt-6 font-sans text-sm leading-relaxed font-light text-[#C4B1B8]">
                    {selectedPlate.description}
                  </p>
                </div>
                <div className="mt-8 border-t border-[#F5ECEE]/10 pt-4 font-mono text-[9px] tracking-[0.2em] text-[#96818A] uppercase">
                  Motion · {selectedPlate.mechanism}
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
});

DepthGalleryScene.displayName = "DepthGalleryScene";
