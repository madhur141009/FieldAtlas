import React, { useRef } from "react";
import { motion, useScroll, useSpring, useTransform } from "motion/react";
import { cn } from "@/lib/utils";
import { SCROLL_SPRING } from "@/lib/animations";
import { useReducedMotion } from "@/hooks/useReducedMotion";

interface ParallaxElementProps {
  children: React.ReactNode;
  className?: string;
  offsetY?: [number, number];
  offsetX?: [number, number];
  rotate?: [number, number];
  scale?: [number, number];
  smooth?: boolean;
}

export const ParallaxElement: React.FC<ParallaxElementProps> = ({
  children,
  className,
  offsetY = [36, -36],
  offsetX = [0, 0],
  rotate = [0, 0],
  scale = [1, 1],
  smooth = true,
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const progress = useSpring(scrollYProgress, SCROLL_SPRING);
  const driver = smooth ? progress : scrollYProgress;

  const y = useTransform(driver, [0, 1], offsetY);
  const x = useTransform(driver, [0, 1], offsetX);
  const r = useTransform(driver, [0, 1], rotate);
  const s = useTransform(driver, [0, 1], scale);

  if (prefersReducedMotion) {
    return (
      <div ref={ref} className={className}>
        {children}
      </div>
    );
  }

  return (
    <div ref={ref} className={cn("relative", className)}>
      <motion.div
        style={{ x, y, rotate: r, scale: s }}
        className="will-change-transform"
      >
        {children}
      </motion.div>
    </div>
  );
};
