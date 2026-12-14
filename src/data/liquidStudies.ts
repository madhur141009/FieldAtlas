import type { LiquidShape } from "@/components/LiquidReveal";

export interface LiquidStudy {
  id: string;
  index: string;
  title: string;
  medium: string;
  hiddenLine: string;
  caption: string;
  image: string;
  accent: "amber" | "rose";
  glow: "amber" | "rose" | "mixed";
  shape: LiquidShape;
  radius: number;
  trail?: number;
}

export const LIQUID_STUDIES: LiquidStudy[] = [
  {
    id: "study-orbit",
    index: "Study I",
    title: "Orbital Torus",
    medium: "Fluid obsidian & amber spheres",
    hiddenLine: "Equilibrium held inside a continuous loop.",
    caption: "A dark ribbon orbited by drifting golden droplets.",
    image: "./images/artifact-organic.jpg",
    accent: "amber",
    glow: "mixed",
    shape: "trail",
    radius: 72,
    trail: 12,
  },
  {
    id: "study-vessel",
    index: "Study II",
    title: "Vessel of Smoke",
    medium: "Blown obsidian & rose glass",
    hiddenLine: "Refraction gathered inside curved shadow.",
    caption: "Thin translucent contours holding quiet light.",
    image: "./images/artifact-glass.jpg",
    accent: "rose",
    glow: "rose",
    shape: "blob",
    radius: 125,
  },
  {
    id: "study-meridian",
    index: "Study III",
    title: "Folded Meridian",
    medium: "Brushed plum-bronze foil",
    hiddenLine: "A single ribbon creased along tension planes.",
    caption: "Matte shadow meeting a warm metallic edge.",
    image: "./images/artifact-metal.jpg",
    accent: "amber",
    glow: "amber",
    shape: "trail",
    radius: 62,
    trail: 10,
  },
];

export const HERO_HIDDEN_LINE =
  "Light remembers every contour left inside the dark.";

export const CLOSING_LINE = "Stillness after motion.";
