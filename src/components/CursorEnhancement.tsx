import React, { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { cn } from "@/lib/utils";

export const CursorEnhancement: React.FC = React.memo(() => {
  const prefersReducedMotion = useReducedMotion();
  const ringRef = useRef<HTMLDivElement>(null);
  const [label, setLabel] = useState<string>("");
  const [visible, setVisible] = useState(false);
  const [isFinePointer, setIsFinePointer] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(pointer: fine)");
    setIsFinePointer(mql.matches);
    const onChange = (e: MediaQueryListEvent) => setIsFinePointer(e.matches);
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (!isFinePointer || prefersReducedMotion) return;

    let targetX = -100;
    let targetY = -100;
    let currentX = -100;
    let currentY = -100;
    let rafId = 0;

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") return;
      targetX = e.clientX;
      targetY = e.clientY;
      setVisible(true);

      const target = e.target as HTMLElement | null;
      const cursorEl = target?.closest("[data-cursor]") as HTMLElement | null;
      const nextLabel = cursorEl?.getAttribute("data-cursor") ?? "";
      setLabel((prev) => (prev === nextLabel ? prev : nextLabel));
    };

    const onLeave = () => setVisible(false);

    const tick = () => {
      currentX += (targetX - currentX) * 0.16;
      currentY += (targetY - currentY) * 0.16;
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${currentX}px, ${currentY}px, 0) translate(-50%, -50%)`;
      }
      rafId = window.requestAnimationFrame(tick);
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerleave", onLeave, { passive: true });
    rafId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, [isFinePointer, prefersReducedMotion]);

  if (!isFinePointer || prefersReducedMotion) return null;

  const expanded = label.length > 0;

  return (
    <div
      ref={ringRef}
      aria-hidden="true"
      className={cn(
        "pointer-events-none fixed top-0 left-0 z-40 flex items-center justify-center rounded-full border transition-[width,height,border-color,background-color,opacity] duration-300 ease-out will-change-transform",
        visible ? "opacity-100" : "opacity-0",
        expanded
          ? "h-16 w-16 border-[#FBBF24]/70 bg-[#140F11]/75 backdrop-blur-sm"
          : "h-7 w-7 border-[#F5ECEE]/30 bg-transparent"
      )}
    >
      {expanded ? (
        <span className="font-mono text-[8px] font-medium tracking-[0.2em] text-[#F5ECEE] uppercase">
          {label}
        </span>
      ) : (
        <span className="h-1 w-1 rounded-full bg-[#FF6B8B]/80" />
      )}
    </div>
  );
});

CursorEnhancement.displayName = "CursorEnhancement";
