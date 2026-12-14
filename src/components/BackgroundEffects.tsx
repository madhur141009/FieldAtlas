import React, { useEffect, useRef, useState } from "react";
import { SCENES } from "@/data/scenes";
import { scrollStore } from "@/hooks/useScrollProgress";
import { useReducedMotion } from "@/hooks/useReducedMotion";
import { canUseWebGL, clamp, hexToRgbNormalized, lerp } from "@/lib/utils";

const VERTEX_SHADER = `
  attribute vec2 a_position;
  varying vec2 v_uv;
  void main() {
    v_uv = a_position * 0.5 + 0.5;
    gl_Position = vec4(a_position, 0.0, 1.0);
  }
`;

const FRAGMENT_SHADER = `
  precision mediump float;
  varying vec2 v_uv;

  uniform float u_time;
  uniform float u_scroll;
  uniform float u_glow;
  uniform vec2 u_resolution;
  uniform vec2 u_pointer;
  uniform vec3 u_base;
  uniform vec3 u_surface;
  uniform vec3 u_accentA;
  uniform vec3 u_accentB;

  // Smooth value noise & FBM for ShaderGradient organic morphing
  float hash(vec2 p) {
    return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
  }

  float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    return mix(
      mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
      mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
      u.y
    );
  }

  float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
      v += a * noise(p);
      p = rot * p * 2.02 + vec2(1.7, 9.2);
      a *= 0.5;
    }
    return v;
  }

  void main() {
    vec2 aspect = vec2(u_resolution.x / max(u_resolution.y, 1.0), 1.0);
    vec2 uv = (v_uv - 0.5) * aspect + 0.5;

    float t = u_time * 0.14;
    vec2 flow = vec2(
      fbm(uv * 1.65 + vec2(t * 0.6, u_scroll * 1.4)),
      fbm(uv * 1.55 + vec2(-t * 0.45, -u_scroll * 1.1 + 4.2))
    );

    vec2 warped = uv + (flow - 0.5) * 0.42;

    // Subtle secondary surface wave (plum espresso / slate mauve)
    float surfaceMask = smoothstep(0.18, 0.85, fbm(warped * 1.9 + vec2(0.0, u_scroll * 0.8)));
    vec3 color = mix(u_base, u_surface, surfaceMask * 0.72);

    // Diffused rose coral & warm amber radial lights (controlled, never neon-flooded)
    vec2 orbA = vec2(
      0.5 + sin(t * 0.7 + u_scroll * 3.8) * 0.28 + u_pointer.x * 0.06,
      0.56 + cos(t * 0.55 + u_scroll * 2.6) * 0.22 + u_pointer.y * 0.05
    );
    vec2 orbB = vec2(
      0.48 + cos(t * 0.5 - u_scroll * 3.1) * 0.32 - u_pointer.x * 0.04,
      0.38 + sin(t * 0.65 + u_scroll * 2.2) * 0.24 - u_pointer.y * 0.04
    );

    float dA = length((warped - orbA) * vec2(1.0, 1.15));
    float dB = length((warped - orbB) * vec2(1.1, 0.95));

    float glowA = exp(-dA * dA * 4.6) * 0.19 * u_glow;
    float glowB = exp(-dB * dB * 5.2) * 0.16 * u_glow;

    // Gentle diagonal silk ribbon sheen
    float ribbon = smoothstep(0.42, 0.52, sin((warped.x * 2.4 - warped.y * 1.8) + u_scroll * 6.0 + t * 0.9) * 0.5 + 0.5);
    float ribbonFade = exp(-pow((v_uv.y - 0.5) * 2.0, 2.0) * 1.4);

    color += u_accentA * glowA;
    color += u_accentB * glowB;
    color = mix(color, u_surface * 1.25 + u_accentB * 0.06, ribbon * ribbonFade * 0.11 * u_glow);

    // Cinematic edge vignette for grounded depth
    float vig = length((v_uv - 0.5) * vec2(1.35, 1.45));
    color *= smoothstep(1.32, 0.24, vig * 0.78);

    // Fine organic film grain (ShaderGradient aesthetic)
    float grain = (hash(v_uv * u_resolution + fract(u_time) * 100.0) - 0.5) * 0.032;
    color = clamp(color + grain, 0.0, 1.0);

    gl_FragColor = vec4(color, 1.0);
  }
`;

const PALETTES_RGB = SCENES.map((s) => ({
  base: hexToRgbNormalized(s.palette.base),
  surface: hexToRgbNormalized(s.palette.surface),
  accentA: hexToRgbNormalized(s.palette.accentA),
  accentB: hexToRgbNormalized(s.palette.accentB),
  glow: s.palette.glowIntensity,
}));

function compileShader(
  gl: WebGLRenderingContext,
  type: number,
  source: string
): WebGLShader | null {
  const shader = gl.createShader(type);
  if (!shader) return null;
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    gl.deleteShader(shader);
    return null;
  }
  return shader;
}

export const BackgroundEffects: React.FC = React.memo(() => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const prefersReducedMotion = useReducedMotion();
  const [shaderActive, setShaderActive] = useState(false);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !canUseWebGL()) {
      setShaderActive(false);
      return;
    }

    const gl = canvas.getContext("webgl", {
      alpha: false,
      antialias: false,
      depth: false,
      stencil: false,
      powerPreference: "low-power",
      preserveDrawingBuffer: false,
    });

    if (!gl) {
      setShaderActive(false);
      return;
    }

    const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SHADER);
    const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER);
    if (!vs || !fs) {
      setShaderActive(false);
      return;
    }

    const program = gl.createProgram();
    if (!program) {
      setShaderActive(false);
      return;
    }
    gl.attachShader(program, vs);
    gl.attachShader(program, fs);
    gl.linkProgram(program);

    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      setShaderActive(false);
      return;
    }

    gl.useProgram(program);

    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(
      gl.ARRAY_BUFFER,
      new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]),
      gl.STATIC_DRAW
    );

    const posLoc = gl.getAttribLocation(program, "a_position");
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const uTime = gl.getUniformLocation(program, "u_time");
    const uScroll = gl.getUniformLocation(program, "u_scroll");
    const uGlow = gl.getUniformLocation(program, "u_glow");
    const uResolution = gl.getUniformLocation(program, "u_resolution");
    const uPointer = gl.getUniformLocation(program, "u_pointer");
    const uBase = gl.getUniformLocation(program, "u_base");
    const uSurface = gl.getUniformLocation(program, "u_surface");
    const uAccentA = gl.getUniformLocation(program, "u_accentA");
    const uAccentB = gl.getUniformLocation(program, "u_accentB");

    const resize = () => {
      // Half-scale internal resolution yields silky-smooth 60fps shader gradients with soft organic grain
      const scale = 0.55;
      const w = Math.max(1, Math.floor(window.innerWidth * scale));
      const h = Math.max(1, Math.floor(window.innerHeight * scale));
      canvas.width = w;
      canvas.height = h;
      gl.viewport(0, 0, w, h);
    };

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setShaderActive(false);
    };

    canvas.addEventListener("webglcontextlost", onContextLost, false);
    window.addEventListener("resize", resize, { passive: true });
    resize();
    setShaderActive(true);

    let rafId = 0;
    const startTime = performance.now();
    let smoothScene = scrollStore.sceneFloat;
    let smoothPx = 0;
    let smoothPy = 0;

    const render = (now: number) => {
      const elapsed = prefersReducedMotion ? 1.5 : (now - startTime) * 0.001;
      smoothScene = lerp(smoothScene, scrollStore.sceneFloat, 0.08);
      smoothPx = lerp(smoothPx, scrollStore.pointerX, 0.05);
      smoothPy = lerp(smoothPy, scrollStore.pointerY, 0.05);

      const idxA = clamp(Math.floor(smoothScene), 0, PALETTES_RGB.length - 1);
      const idxB = clamp(idxA + 1, 0, PALETTES_RGB.length - 1);
      const frac = clamp(smoothScene - idxA, 0, 1);

      const pA = PALETTES_RGB[idxA];
      const pB = PALETTES_RGB[idxB];

      gl.uniform1f(uTime, elapsed);
      gl.uniform1f(uScroll, scrollStore.progress);
      gl.uniform1f(uGlow, lerp(pA.glow, pB.glow, frac));
      gl.uniform2f(uResolution, canvas.width, canvas.height);
      gl.uniform2f(uPointer, smoothPx, smoothPy);
      gl.uniform3f(
        uBase,
        lerp(pA.base[0], pB.base[0], frac),
        lerp(pA.base[1], pB.base[1], frac),
        lerp(pA.base[2], pB.base[2], frac)
      );
      gl.uniform3f(
        uSurface,
        lerp(pA.surface[0], pB.surface[0], frac),
        lerp(pA.surface[1], pB.surface[1], frac),
        lerp(pA.surface[2], pB.surface[2], frac)
      );
      gl.uniform3f(
        uAccentA,
        lerp(pA.accentA[0], pB.accentA[0], frac),
        lerp(pA.accentA[1], pB.accentA[1], frac),
        lerp(pA.accentA[2], pB.accentA[2], frac)
      );
      gl.uniform3f(
        uAccentB,
        lerp(pA.accentB[0], pB.accentB[0], frac),
        lerp(pA.accentB[1], pB.accentB[1], frac),
        lerp(pA.accentB[2], pB.accentB[2], frac)
      );

      gl.drawArrays(gl.TRIANGLES, 0, 6);

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(render);
      }
    };

    rafId = window.requestAnimationFrame(render);

    // If reduced motion is on, re-render softly when user scrolls
    const onScrollReduced = () => {
      if (prefersReducedMotion) {
        window.requestAnimationFrame(render);
      }
    };
    if (prefersReducedMotion) {
      window.addEventListener("scroll", onScrollReduced, { passive: true });
    }

    return () => {
      window.cancelAnimationFrame(rafId);
      window.removeEventListener("resize", resize);
      window.removeEventListener("scroll", onScrollReduced);
      canvas.removeEventListener("webglcontextlost", onContextLost);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    };
  }, [prefersReducedMotion]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-[#0D0A0B]"
    >
      {/* GPU ShaderGradient canvas */}
      <canvas
        ref={canvasRef}
        className="h-full w-full block object-cover transition-opacity duration-700"
        style={{ opacity: shaderActive ? 1 : 0 }}
      />

      {/* Graceful atmospheric CSS gradient fallback when WebGL is disabled/unavailable */}
      {!shaderActive && (
        <div className="absolute inset-0 overflow-hidden">
          <div
            className="animate-gradient-drift absolute -inset-[20%] opacity-90"
            style={{
              background:
                "radial-gradient(46% 42% at 64% 34%, rgba(255,107,139,0.13) 0%, rgba(46,32,39,0.34) 36%, transparent 72%), radial-gradient(44% 40% at 32% 68%, rgba(251,191,36,0.11) 0%, rgba(34,24,29,0.42) 40%, transparent 75%), linear-gradient(155deg, #0D0A0B 0%, #140F11 48%, #22181D 100%)",
            }}
          />
        </div>
      )}

      {/* Subtle architectural guide grid (barely perceptible editorial registration) */}
      <svg
        className="absolute inset-0 h-full w-full opacity-[0.045]"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <pattern
            id="editorial-grid"
            width="160"
            height="160"
            patternUnits="userSpaceOnUse"
          >
            <path
              d="M 160 0 L 0 0 0 160"
              fill="none"
              stroke="#F5ECEE"
              strokeWidth="0.6"
            />
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#editorial-grid)" />
      </svg>

      {/* Subtle tactile film grain */}
      <div className="film-grain absolute inset-0 opacity-[0.045] mix-blend-screen" />
    </div>
  );
});

BackgroundEffects.displayName = "BackgroundEffects";
