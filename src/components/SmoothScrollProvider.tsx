import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
} from "react";
import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { startGlobalScrollTracker } from "@/hooks/useScrollProgress";

gsap.registerPlugin(ScrollTrigger);

interface SmoothScrollContextValue {
  scrollToElement: (targetId: string) => void;
  scrollToTop: () => void;
  getLenis: () => Lenis | null;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  scrollToElement: (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
  },
  scrollToTop: () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  },
  getLenis: () => null,
});

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

export const SmoothScrollProvider: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const prefersReducedMotion = useReducedMotion();
  const lenisRef = useRef<Lenis | null>(null);

  useEffect(() => {
    const stopTracker = startGlobalScrollTracker();
    return stopTracker;
  }, []);

  useEffect(() => {
    if (prefersReducedMotion) {
      if (lenisRef.current) {
        lenisRef.current.destroy();
        lenisRef.current = null;
      }
      ScrollTrigger.refresh();
      return;
    }

    const lenis = new Lenis({
      duration: 1.15,
      easing: (t: number) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      orientation: "vertical",
      gestureOrientation: "vertical",
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.35,
      syncTouch: false,
    });

    lenisRef.current = lenis;

    lenis.on("scroll", () => {
      ScrollTrigger.update();
    });

    const tickerCallback = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(tickerCallback);
    gsap.ticker.lagSmoothing(0);

    const refreshTimeout = window.setTimeout(() => {
      ScrollTrigger.refresh();
    }, 300);

    return () => {
      window.clearTimeout(refreshTimeout);
      gsap.ticker.remove(tickerCallback);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [prefersReducedMotion]);

  const scrollToElement = useCallback(
    (targetId: string) => {
      const el = document.getElementById(targetId);
      if (!el) return;
      if (lenisRef.current && !prefersReducedMotion) {
        lenisRef.current.scrollTo(el, { offset: 0, duration: 1.25 });
      } else {
        el.scrollIntoView({
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    },
    [prefersReducedMotion]
  );

  const scrollToTop = useCallback(() => {
    if (lenisRef.current && !prefersReducedMotion) {
      lenisRef.current.scrollTo(0, { duration: 1.4 });
    } else {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  }, [prefersReducedMotion]);

  const getLenis = useCallback(() => lenisRef.current, []);

  return (
    <SmoothScrollContext.Provider
      value={{ scrollToElement, scrollToTop, getLenis }}
    >
      {children}
    </SmoothScrollContext.Provider>
  );
};
