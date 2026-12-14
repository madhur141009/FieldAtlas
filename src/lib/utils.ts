import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

export function lerp(start: number, end: number, t: number): number {
  return start + (end - start) * t;
}

export function mapRange(
  value: number,
  inMin: number,
  inMax: number,
  outMin: number,
  outMax: number,
  shouldClamp = true
): number {
  if (inMax === inMin) return outMin;
  const raw = (value - inMin) / (inMax - inMin);
  const t = shouldClamp ? clamp(raw, 0, 1) : raw;
  return outMin + (outMax - outMin) * t;
}

export function easeInOutCubic(t: number): number {
  const x = clamp(t, 0, 1);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutQuart(t: number): number {
  const x = clamp(t, 0, 1);
  return 1 - Math.pow(1 - x, 4);
}

let cachedWebGLSupport: boolean | null = null;

export function canUseWebGL(): boolean {
  if (typeof window === "undefined") return false;
  if (cachedWebGLSupport !== null) return cachedWebGLSupport;
  try {
    const canvas = document.createElement("canvas");
    const gl =
      canvas.getContext("webgl2", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("webgl", { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext("experimental-webgl");
    const supported = Boolean(gl);
    if (gl && "getExtension" in gl) {
      const loseCtx = (gl as WebGLRenderingContext).getExtension(
        "WEBGL_lose_context"
      );
      loseCtx?.loseContext();
    }
    cachedWebGLSupport = supported;
    return supported;
  } catch {
    cachedWebGLSupport = false;
    return false;
  }
}

export function hexToRgbNormalized(hex: string): [number, number, number] {
  const cleaned = hex.replace("#", "");
  const num = parseInt(cleaned, 16);
  return [
    ((num >> 16) & 255) / 255,
    ((num >> 8) & 255) / 255,
    (num & 255) / 255,
  ];
}

export function handleHoloPointerMove(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  const rect = el.getBoundingClientRect();
  const x = ((e.clientX - rect.left) / rect.width) * 100;
  const y = ((e.clientY - rect.top) / rect.height) * 100;
  const angle = 105 + (x / 100) * 70 + (y / 100) * 20;
  el.style.setProperty("--holo-x", `${x.toFixed(1)}%`);
  el.style.setProperty("--holo-y", `${y.toFixed(1)}%`);
  el.style.setProperty("--holo-angle", `${angle.toFixed(1)}deg`);
  el.style.setProperty("--holo-opacity", "1");
}

export function handleHoloPointerLeave(e: React.PointerEvent<HTMLElement>) {
  const el = e.currentTarget;
  el.style.setProperty("--holo-opacity", "0");
}
