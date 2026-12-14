import { useEffect, useState } from "react";
import { SCENES } from "@/data/scenes";
import { clamp } from "@/lib/utils";

export interface GlobalScrollState {
  progress: number;
  scrollY: number;
  velocity: number;
  activeSceneIndex: number;
  /** Fractional scene index (0.0 -> 9.0) for continuous ShaderGradient & 3D flythrough interpolation */
  sceneFloat: number;
  pointerX: number;
  pointerY: number;
}

/** Mutable shared store read inside rAF/WebGL loops to avoid React re-renders */
export const scrollStore: GlobalScrollState = {
  progress: 0,
  scrollY: 0,
  velocity: 0,
  activeSceneIndex: 0,
  sceneFloat: 0,
  pointerX: 0,
  pointerY: 0,
};

type Listener = (sceneIndex: number) => void;
const sceneListeners = new Set<Listener>();
let trackerActive = false;

function computeActiveScene(): { index: number; float: number } {
  const viewportMid = window.innerHeight * 0.48;
  let activeIdx = 0;
  let floatVal = 0;

  for (let i = 0; i < SCENES.length; i++) {
    const el = document.getElementById(SCENES[i].id);
    if (!el) continue;
    const rect = el.getBoundingClientRect();
    const nextEl =
      i < SCENES.length - 1 ? document.getElementById(SCENES[i + 1].id) : null;
    const nextTop = nextEl ? nextEl.getBoundingClientRect().top : rect.bottom;

    if (rect.top <= viewportMid) {
      activeIdx = i;
      const span = Math.max(nextTop - rect.top, 1);
      const localProgress = clamp((viewportMid - rect.top) / span, 0, 1);
      floatVal = i + (i < SCENES.length - 1 ? localProgress : 0);
    }
  }

  return { index: activeIdx, float: clamp(floatVal, 0, SCENES.length - 1) };
}

export function startGlobalScrollTracker(): () => void {
  if (typeof window === "undefined" || trackerActive) {
    return () => {};
  }
  trackerActive = true;

  let rafId = 0;
  let lastY = window.scrollY;
  let lastScene = -1;

  const onPointerMove = (e: PointerEvent) => {
    if (e.pointerType !== "mouse") return;
    scrollStore.pointerX = (e.clientX / Math.max(window.innerWidth, 1)) * 2 - 1;
    scrollStore.pointerY =
      -((e.clientY / Math.max(window.innerHeight, 1)) * 2 - 1);
  };

  const tick = () => {
    const y = window.scrollY;
    const maxScroll = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const delta = y - lastY;
    lastY = y;

    scrollStore.scrollY = y;
    scrollStore.progress = clamp(y / maxScroll, 0, 1);
    scrollStore.velocity = scrollStore.velocity * 0.82 + delta * 0.18;

    const { index, float } = computeActiveScene();
    scrollStore.activeSceneIndex = index;
    scrollStore.sceneFloat = float;

    if (index !== lastScene) {
      lastScene = index;
      sceneListeners.forEach((cb) => cb(index));
    }

    rafId = window.requestAnimationFrame(tick);
  };

  window.addEventListener("pointermove", onPointerMove, { passive: true });
  rafId = window.requestAnimationFrame(tick);

  return () => {
    trackerActive = false;
    window.cancelAnimationFrame(rafId);
    window.removeEventListener("pointermove", onPointerMove);
  };
}

/** Reactive hook that only triggers React re-renders when the active scene (0-9) changes */
export function useActiveScene(): number {
  const [sceneIndex, setSceneIndex] = useState<number>(
    scrollStore.activeSceneIndex
  );

  useEffect(() => {
    const listener: Listener = (idx) => setSceneIndex(idx);
    sceneListeners.add(listener);
    setSceneIndex(scrollStore.activeSceneIndex);
    return () => {
      sceneListeners.delete(listener);
    };
  }, []);

  return sceneIndex;
}
