import type { Transition } from "motion/react";

export const EDITORIAL_EASE: [number, number, number, number] = [
  0.22, 1, 0.36, 1,
];

export const CINEMATIC_EASE: [number, number, number, number] = [
  0.16, 1, 0.3, 1,
];

export const SILK_EASE: [number, number, number, number] = [
  0.4, 0, 0.2, 1,
];

export const SCROLL_SPRING = {
  stiffness: 140,
  damping: 28,
  mass: 0.45,
  restDelta: 0.0005,
};

export const TAUT_SPRING = {
  stiffness: 240,
  damping: 32,
  mass: 0.5,
};

export const REVEAL_TRANSITION: Transition = {
  duration: 0.95,
  ease: EDITORIAL_EASE,
};

export const MASK_REVEAL_TRANSITION: Transition = {
  duration: 1.1,
  ease: CINEMATIC_EASE,
};

export const VIEWPORT_ONCE = {
  once: true,
  amount: 0.22 as const,
};

export const VIEWPORT_PARTIAL = {
  once: false,
  amount: 0.15 as const,
};
