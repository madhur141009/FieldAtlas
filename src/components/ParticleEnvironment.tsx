import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { SCENES } from "@/data/scenes";
import { scrollStore } from "@/hooks/useScrollProgress";
import { useIsMobile, useReducedMotion } from "@/hooks/useReducedMotion";
import { canUseWebGL, clamp, lerp } from "@/lib/utils";

class CanvasErrorBoundary extends Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  componentDidCatch() {
    // Gracefully fallback to ambient DOM/SVG layers without noisy crashes
  }
  render() {
    if (this.state.hasError) return null;
    return this.props.children;
  }
}

interface FlythroughSceneProps {
  isMobile: boolean;
  prefersReducedMotion: boolean;
}

const FlythroughSculpture: React.FC<FlythroughSceneProps> = ({
  isMobile,
  prefersReducedMotion,
}) => {
  const { camera } = useThree();

  const rootRef = useRef<THREE.Group>(null);
  const knotRef = useRef<THREE.Mesh>(null);
  const innerCoreRef = useRef<THREE.Mesh>(null);
  const ringARef = useRef<THREE.Mesh>(null);
  const ringBRef = useRef<THREE.Mesh>(null);
  const ringCRef = useRef<THREE.Mesh>(null);
  const satellitesRef = useRef<THREE.Group>(null);
  const particlesRef = useRef<THREE.Points>(null);

  const keyLightRef = useRef<THREE.PointLight>(null);
  const rimLightRef = useRef<THREE.PointLight>(null);

  const knotMatRef = useRef<THREE.MeshPhysicalMaterial>(null);
  const coreMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringAMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringBMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const ringCMatRef = useRef<THREE.MeshStandardMaterial>(null);
  const particleMatRef = useRef<THREE.PointsMaterial>(null);

  const smoothState = useRef({
    sceneFloat: 0,
    camX: 0,
    camY: 0.1,
    camZ: 6.2,
    opacity: 0.92,
    scale: 1,
    px: 0,
    py: 0,
  });

  // Procedural soft circular particle sprite texture
  const particleTexture = useMemo(() => {
    const size = 64;
    const c = document.createElement("canvas");
    c.width = size;
    c.height = size;
    const ctx = c.getContext("2d");
    if (ctx) {
      const grad = ctx.createRadialGradient(
        size / 2,
        size / 2,
        0,
        size / 2,
        size / 2,
        size / 2
      );
      grad.addColorStop(0, "rgba(255,250,245,1)");
      grad.addColorStop(0.35, "rgba(251,191,36,0.65)");
      grad.addColorStop(0.7, "rgba(255,107,139,0.18)");
      grad.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
    }
    const tex = new THREE.CanvasTexture(c);
    tex.needsUpdate = true;
    return tex;
  }, []);

  // Deterministic ambient depth particle field
  const particleData = useMemo(() => {
    const count = isMobile ? 160 : 440;
    const positions = new Float32Array(count * 3);
    const basePositions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);

    const palette = [
      new THREE.Color("#F5ECEE"),
      new THREE.Color("#FBBF24"),
      new THREE.Color("#FF6B8B"),
      new THREE.Color("#C4B1B8"),
    ];

    let seed = 1337;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };

    for (let i = 0; i < count; i++) {
      const radius = 2.4 + rand() * 8.8;
      const theta = rand() * Math.PI * 2;
      const phi = Math.acos(2 * rand() - 1);

      const x = radius * Math.sin(phi) * Math.cos(theta);
      const y = radius * Math.sin(phi) * Math.sin(theta) * 0.72;
      const z = (rand() - 0.5) * 14.0;

      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;

      basePositions[i * 3] = x;
      basePositions[i * 3 + 1] = y;
      basePositions[i * 3 + 2] = z;

      const c = palette[i % palette.length];
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }

    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    return { geometry, basePositions, count };
  }, [isMobile]);

  const satelliteConfigs = useMemo(
    () => [
      { pos: [-2.65, 1.15, -0.6] as const, scale: 0.14, speed: 0.6 },
      { pos: [2.75, -0.95, -0.4] as const, scale: 0.16, speed: 0.45 },
      { pos: [2.1, 1.55, -1.5] as const, scale: 0.1, speed: 0.8 },
      { pos: [-2.25, -1.45, -1.2] as const, scale: 0.12, speed: 0.7 },
      { pos: [0.3, 2.35, -1.9] as const, scale: 0.09, speed: 0.5 },
      { pos: [-0.8, -2.2, -1.4] as const, scale: 0.11, speed: 0.65 },
    ],
    []
  );

  const satMaterials = useMemo(() => {
    const amber = new THREE.MeshStandardMaterial({
      color: "#FBBF24",
      emissive: "#FBBF24",
      emissiveIntensity: 0.25,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0.55,
    });
    const rose = new THREE.MeshStandardMaterial({
      color: "#FF6B8B",
      emissive: "#FF6B8B",
      emissiveIntensity: 0.25,
      metalness: 0.85,
      roughness: 0.22,
      transparent: true,
      opacity: 0.55,
    });
    return { amber, rose };
  }, []);

  // Dispose GPU resources cleanly on unmount
  useEffect(() => {
    return () => {
      particleData.geometry.dispose();
      particleTexture.dispose();
      satMaterials.amber.dispose();
      satMaterials.rose.dispose();
    };
  }, [particleData, particleTexture, satMaterials]);

  useFrame((state, rawDelta) => {
    const delta = Math.min(rawDelta, 0.05);
    const t = prefersReducedMotion ? 1.2 : state.clock.elapsedTime;
    const s = smoothState.current;

    s.sceneFloat = lerp(s.sceneFloat, scrollStore.sceneFloat, 0.075);
    s.px = lerp(s.px, prefersReducedMotion ? 0 : scrollStore.pointerX, 0.05);
    s.py = lerp(s.py, prefersReducedMotion ? 0 : scrollStore.pointerY, 0.05);

    const idxA = clamp(Math.floor(s.sceneFloat), 0, SCENES.length - 1);
    const idxB = clamp(idxA + 1, 0, SCENES.length - 1);
    const frac = clamp(s.sceneFloat - idxA, 0, 1);

    const camA = SCENES[idxA].camera;
    const camB = SCENES[idxB].camera;

    const mobileZOffset = isMobile ? 3.2 : 0;
    const mobileScaleFactor = isMobile ? 0.62 : 1;
    const mobileOpacityFactor = isMobile ? 0.68 : 1;

    s.camX = lerp(s.camX, lerp(camA.x, camB.x, frac) + s.px * 0.48, 0.08);
    s.camY = lerp(s.camY, lerp(camA.y, camB.y, frac) + s.py * 0.34, 0.08);
    s.camZ = lerp(
      s.camZ,
      lerp(camA.z, camB.z, frac) + mobileZOffset,
      0.08
    );
    s.opacity = lerp(
      s.opacity,
      lerp(camA.sculptureOpacity, camB.sculptureOpacity, frac) *
        mobileOpacityFactor,
      0.08
    );
    s.scale = lerp(
      s.scale,
      lerp(camA.sculptureScale, camB.sculptureScale, frac) * mobileScaleFactor,
      0.08
    );

    camera.position.set(s.camX, s.camY, s.camZ);
    camera.lookAt(0, 0, 0);

    // Transformation intensity peak in Scene 09 (index 8)
    const transformPeak = Math.exp(-Math.pow((s.sceneFloat - 8.0) * 1.35, 2));
    const scrollProgress = scrollStore.progress;
    const velBoost = clamp(Math.abs(scrollStore.velocity) * 0.008, 0, 0.4);

    if (rootRef.current) {
      rootRef.current.scale.setScalar(s.scale * (1 + transformPeak * 0.25));
      // Push sculpture slightly lower or centered cleanly behind typography
      rootRef.current.position.y =
        Math.sin(t * 0.55) * 0.09 + (isMobile ? -0.35 : 0);
      rootRef.current.rotation.y = scrollProgress * Math.PI * 2.6 + s.px * 0.22;
      rootRef.current.rotation.x =
        Math.sin(scrollProgress * Math.PI * 2) * 0.25 + s.py * 0.14;
    }

    if (knotRef.current) {
      knotRef.current.rotation.x += delta * (0.14 + velBoost * 0.8);
      knotRef.current.rotation.y += delta * (0.21 + velBoost);
      knotRef.current.rotation.z = Math.sin(t * 0.3) * 0.15;
    }

    if (innerCoreRef.current) {
      innerCoreRef.current.rotation.y -= delta * (0.3 + transformPeak * 1.2);
      innerCoreRef.current.rotation.x += delta * 0.18;
      const pulse = 0.82 + Math.sin(t * 1.1) * 0.04 + transformPeak * 0.45;
      innerCoreRef.current.scale.setScalar(pulse);
    }

    if (ringARef.current) {
      ringARef.current.rotation.z = t * 0.18 + scrollProgress * 4.5;
      ringARef.current.rotation.x = 1.15 + Math.sin(t * 0.25) * 0.18;
      ringARef.current.scale.setScalar(1 + transformPeak * 0.32);
    }

    if (ringBRef.current) {
      ringBRef.current.rotation.y = -t * 0.15 - scrollProgress * 3.8;
      ringBRef.current.rotation.x = -0.85 + Math.cos(t * 0.22) * 0.2;
      ringBRef.current.scale.setScalar(1 + transformPeak * 0.48);
    }

    if (ringCRef.current) {
      ringCRef.current.rotation.z = -t * 0.1 + scrollProgress * 2.2;
      ringCRef.current.rotation.y = 0.65;
    }

    if (satellitesRef.current) {
      satellitesRef.current.rotation.y = t * 0.1 + scrollProgress * 2.4;
      satellitesRef.current.scale.setScalar(1 + transformPeak * 0.65);
    }

    if (knotMatRef.current) {
      knotMatRef.current.opacity = s.opacity * 0.92;
    }
    if (coreMatRef.current) {
      coreMatRef.current.opacity = s.opacity * 0.42;
    }
    if (ringAMatRef.current) {
      ringAMatRef.current.opacity = s.opacity * 0.58;
    }
    if (ringBMatRef.current) {
      ringBMatRef.current.opacity = s.opacity * 0.46;
    }
    if (ringCMatRef.current) {
      ringCMatRef.current.opacity = s.opacity * 0.28;
    }
    satMaterials.amber.opacity = s.opacity * 0.58;
    satMaterials.rose.opacity = s.opacity * 0.54;

    if (keyLightRef.current) {
      keyLightRef.current.position.set(
        Math.cos(t * 0.35 + scrollProgress * 4) * 5.2,
        2.6 + Math.sin(t * 0.3) * 1.1,
        4.2
      );
      keyLightRef.current.intensity = 16 + transformPeak * 12;
    }

    if (rimLightRef.current) {
      rimLightRef.current.position.set(
        -Math.sin(t * 0.3 + scrollProgress * 3.5) * 5.4,
        -2.2,
        3.6
      );
      rimLightRef.current.intensity = 14 + transformPeak * 10;
    }

    // 3D particle flythrough & spark expansion during Scene 09
    if (particlesRef.current) {
      particlesRef.current.rotation.y = t * 0.03 + scrollProgress * 1.4;
      particlesRef.current.rotation.x = Math.sin(scrollProgress * Math.PI) * 0.22;
      particlesRef.current.position.z =
        ((scrollProgress * 6.5) % 4.0) - 1.5 + transformPeak * 1.6;
      const spread = 1 + transformPeak * 0.42;
      particlesRef.current.scale.set(spread, spread, spread);
    }

    if (particleMatRef.current) {
      particleMatRef.current.opacity =
        (0.32 + transformPeak * 0.34) * (isMobile ? 0.65 : 1);
    }
  });

  return (
    <>
      <ambientLight intensity={0.28} color="#2E2027" />
      <directionalLight position={[4, 6, 5]} intensity={1.15} color="#F5ECEE" />
      <pointLight
        ref={keyLightRef}
        position={[4.5, 2.6, 4.2]}
        color="#FBBF24"
        intensity={16}
        distance={18}
        decay={2}
      />
      <pointLight
        ref={rimLightRef}
        position={[-4.5, -2.2, 3.6]}
        color="#FF6B8B"
        intensity={14}
        distance={18}
        decay={2}
      />

      {/* Central Abstract 3D Sculpture (evolves across scroll flythrough) */}
      <group ref={rootRef}>
        <mesh ref={knotRef}>
          <torusKnotGeometry
            args={[1.18, 0.32, isMobile ? 96 : 168, isMobile ? 20 : 32, 2, 3]}
          />
          <meshPhysicalMaterial
            ref={knotMatRef}
            color="#22181D"
            emissive="#2E2027"
            emissiveIntensity={0.28}
            metalness={0.72}
            roughness={0.18}
            clearcoat={0.9}
            clearcoatRoughness={0.14}
            transparent
            opacity={0.9}
          />
        </mesh>

        {/* Delicate wireframe inner geometric heart */}
        <mesh ref={innerCoreRef}>
          <icosahedronGeometry args={[0.92, 1]} />
          <meshStandardMaterial
            ref={coreMatRef}
            color="#FBBF24"
            emissive="#FF6B8B"
            emissiveIntensity={0.22}
            wireframe
            transparent
            opacity={0.38}
          />
        </mesh>

        {/* Three concentric metallic orbital hairlines */}
        <mesh ref={ringARef}>
          <torusGeometry args={[2.05, 0.012, 12, 120]} />
          <meshStandardMaterial
            ref={ringAMatRef}
            color="#FBBF24"
            emissive="#FBBF24"
            emissiveIntensity={0.35}
            metalness={0.9}
            roughness={0.2}
            transparent
            opacity={0.55}
          />
        </mesh>

        <mesh ref={ringBRef}>
          <torusGeometry args={[2.42, 0.01, 12, 120]} />
          <meshStandardMaterial
            ref={ringBMatRef}
            color="#FF6B8B"
            emissive="#FF6B8B"
            emissiveIntensity={0.3}
            metalness={0.85}
            roughness={0.25}
            transparent
            opacity={0.44}
          />
        </mesh>

        <mesh ref={ringCRef}>
          <torusGeometry args={[2.86, 0.007, 10, 128]} />
          <meshStandardMaterial
            ref={ringCMatRef}
            color="#F5ECEE"
            metalness={0.8}
            roughness={0.3}
            transparent
            opacity={0.25}
          />
        </mesh>

        {/* Spatially arranged depth satellites */}
        <group ref={satellitesRef}>
          {satelliteConfigs.map((sat, idx) => (
            <mesh
              key={idx}
              position={[sat.pos[0], sat.pos[1], sat.pos[2]]}
              scale={sat.scale}
              rotation={[idx * 0.6, idx * 1.1, 0]}
              material={idx % 2 === 0 ? satMaterials.amber : satMaterials.rose}
            >
              {idx % 2 === 0 ? (
                <octahedronGeometry args={[1, 0]} />
              ) : (
                <sphereGeometry args={[0.85, 20, 20]} />
              )}
            </mesh>
          ))}
        </group>
      </group>

      {/* Ambient spatial dust field */}
      <points ref={particlesRef} geometry={particleData.geometry}>
        <pointsMaterial
          ref={particleMatRef}
          size={isMobile ? 0.09 : 0.075}
          map={particleTexture}
          vertexColors
          transparent
          opacity={0.38}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </>
  );
};

export const ParticleEnvironment: React.FC = React.memo(() => {
  const isMobile = useIsMobile(768);
  const prefersReducedMotion = useReducedMotion();
  const [supported, setSupported] = useState(false);

  useEffect(() => {
    setSupported(canUseWebGL());
  }, []);

  if (!supported) {
    // Graceful non-WebGL ambient sculptural aura behind content
    return (
      <div
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[1] flex items-center justify-center overflow-hidden opacity-45"
      >
        <div
          className="h-[46vw] max-h-[520px] w-[46vw] max-w-[520px] rounded-full border border-[#FBBF24]/20 animate-slow-spin"
          style={{
            boxShadow:
              "inset 0 0 80px rgba(255,107,139,0.12), 0 0 120px rgba(251,191,36,0.08)",
          }}
        />
      </div>
    );
  }

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[1] overflow-hidden"
    >
      <CanvasErrorBoundary>
        <Canvas
          dpr={[1, isMobile ? 1.25 : 1.75]}
          camera={{ position: [0, 0.1, isMobile ? 9.4 : 6.2], fov: 42, near: 0.1, far: 45 }}
          gl={{
            alpha: true,
            antialias: !isMobile,
            powerPreference: "high-performance",
            stencil: false,
          }}
          style={{ pointerEvents: "none" }}
          onCreated={({ gl }) => {
            gl.domElement.addEventListener(
              "webglcontextlost",
              (e) => {
                e.preventDefault();
                setSupported(false);
              },
              false
            );
          }}
        >
          <FlythroughSculpture
            isMobile={isMobile}
            prefersReducedMotion={prefersReducedMotion}
          />
        </Canvas>
      </CanvasErrorBoundary>
    </div>
  );
});

ParticleEnvironment.displayName = "ParticleEnvironment";
