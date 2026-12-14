import React, { useEffect, useRef } from "react";
import * as THREE from "three";
import { STATIONS, TOTAL_RUNWAY_METERS, FeatureNode } from "@/data/editionsData";

// Calculate elevation along the curved runway as Z goes negative (meters forward)
export function getRunwayElevation(z: number): number {
  const dist = Math.max(0, -z);
  // Graceful parabolic curve bending upwards into the sky like Shopify Editions
  return (dist * 0.0035) + Math.pow(dist / 4000, 2.15) * 62.0;
}

export function getRunwaySlope(z: number): number {
  const delta = 1.0;
  return (getRunwayElevation(z - delta) - getRunwayElevation(z + delta)) / (2 * delta);
}

export interface ScreenAnchor {
  id: string;
  stationId: string;
  x: number; // in pixels
  y: number; // in pixels
  visible: boolean;
  distanceFromCamera: number;
}

interface FlythroughCanvasProps {
  scrollProgress: number; // 0.0 to 1.0
  velocity: number;
  activeStationIndex: number;
  wireframeMode: boolean;
  onUpdateAnchors: (anchors: ScreenAnchor[]) => void;
  onSelectFeature: (feature: FeatureNode) => void;
}

export const FlythroughCanvas: React.FC<FlythroughCanvasProps> = React.memo(
  ({
    scrollProgress,
    velocity,
    activeStationIndex,
    wireframeMode,
    onUpdateAnchors,
    onSelectFeature,
  }) => {
    const containerRef = useRef<HTMLDivElement>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);

    // Refs for state that updates on rAF without re-creating Three.js scene
    const stateRef = useRef({
      progress: scrollProgress,
      velocity: velocity,
      targetProgress: scrollProgress,
      activeStationIndex,
      wireframe: wireframeMode,
      pointerX: 0,
      pointerY: 0,
    });

    stateRef.current.targetProgress = scrollProgress;
    stateRef.current.velocity = velocity;
    stateRef.current.activeStationIndex = activeStationIndex;
    stateRef.current.wireframe = wireframeMode;

    useEffect(() => {
      const container = containerRef.current;
      const canvas = canvasRef.current;
      if (!container || !canvas) return;

      let animationFrameId = 0;
      let width = container.clientWidth || window.innerWidth;
      let height = container.clientHeight || window.innerHeight;
      const isMobile = () => width < 768;
      const reducedMotion =
        typeof window !== "undefined" &&
        window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;

      // 1. Scene & Renderer setup
      const scene = new THREE.Scene();
      scene.fog = new THREE.FogExp2(0x05030a, 0.0018);

      const baseFov = () => (isMobile() ? 67 : 46);
      const camera = new THREE.PerspectiveCamera(baseFov(), width / height, 0.5, 5200);

      const renderer = new THREE.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: "high-performance",
        stencil: false,
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.15 : 1.6));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.15;
      renderer.setClearColor(0x05030a, 1);

      // 2. Lighting (plus a roaming light that breathes life into the scene)
      const ambientLight = new THREE.AmbientLight(0x221a38, 1.2);
      scene.add(ambientLight);

      const dirLight = new THREE.DirectionalLight(0xffffff, 2.4);
      dirLight.position.set(15, 40, 20);
      scene.add(dirLight);

      const cyanRimLight = new THREE.DirectionalLight(0x00f0ff, 1.8);
      cyanRimLight.position.set(-25, 10, -50);
      scene.add(cyanRimLight);

      const magentaRimLight = new THREE.DirectionalLight(0xbc47ff, 1.6);
      magentaRimLight.position.set(25, 20, -100);
      scene.add(magentaRimLight);

      const orbitLight = new THREE.PointLight(0x38e1ff, 320, 170, 1.8);
      scene.add(orbitLight);

      // 3. Curved Runway Geometry with a living, flowing shader surface
      const RUNWAY_WIDTH = 22;
      const RUNWAY_LENGTH = TOTAL_RUNWAY_METERS + 200;
      const Z_SEGMENTS = isMobile() ? 300 : 520;
      const X_SEGMENTS = 28;

      const runwayGeo = new THREE.PlaneGeometry(RUNWAY_WIDTH, RUNWAY_LENGTH, X_SEGMENTS, Z_SEGMENTS);
      runwayGeo.rotateX(-Math.PI / 2); // Lay horizontal initially

      const posAttr = runwayGeo.attributes.position;
      const colors = new Float32Array(posAttr.count * 3);

      const colorCobalt = new THREE.Color("#0028ff");
      const colorIndigo = new THREE.Color("#2114d6");
      const colorPurple = new THREE.Color("#6c02e8");
      const colorMagenta = new THREE.Color("#9b00db");
      const colorObsidian = new THREE.Color("#120722");

      for (let i = 0; i < posAttr.count; i++) {
        const x = posAttr.getX(i);
        let z = posAttr.getZ(i);

        // Shift so runway starts at z = 30 and stretches back to -4200
        z = 30 - ((z + RUNWAY_LENGTH / 2) / RUNWAY_LENGTH) * RUNWAY_LENGTH;
        posAttr.setZ(i, z);

        const elev = getRunwayElevation(z);
        posAttr.setY(i, elev);

        const progressM = Math.max(0, -z);
        const ratio = progressM / TOTAL_RUNWAY_METERS;
        const c = new THREE.Color();

        if (ratio < 0.22) {
          c.lerpColors(colorCobalt, colorIndigo, ratio / 0.22);
        } else if (ratio < 0.5) {
          c.lerpColors(colorIndigo, colorPurple, (ratio - 0.22) / 0.28);
        } else if (ratio < 0.78) {
          c.lerpColors(colorPurple, colorMagenta, (ratio - 0.5) / 0.28);
        } else {
          c.lerpColors(colorMagenta, colorObsidian, (ratio - 0.78) / 0.22);
        }

        const edgeFactor = 1.0 - Math.pow(Math.abs(x) / (RUNWAY_WIDTH / 2), 2.2) * 0.35;
        c.multiplyScalar(edgeFactor);

        colors[i * 3] = c.r;
        colors[i * 3 + 1] = c.g;
        colors[i * 3 + 2] = c.b;
      }

      runwayGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
      runwayGeo.computeVertexNormals();

      const runwayUniforms = {
        uTime: { value: 0 },
        uSpeed: { value: 0 },
      };

      const runwayMat = new THREE.ShaderMaterial({
        side: THREE.DoubleSide,
        wireframe: false,
        uniforms: runwayUniforms,
        vertexShader: `
          uniform float uTime;
          varying float vDistance;
          varying vec2 vPosition;
          void main() {
            vec3 p = position;
            float vDist = clamp(-p.z / 4200.0, 0.0, 1.0);
            float wave = sin(p.z * 0.045 + uTime * 1.6) * 0.22 + sin(p.x * 0.35 + uTime * 0.9) * 0.1;
            p.y += wave * (0.12 + 0.88 * smoothstep(0.0, 0.2, vDist));
            vDistance = vDist;
            vPosition = position.xz;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uSpeed;
          varying float vDistance;
          varying vec2 vPosition;
          void main() {
            vec3 cobalt = vec3(0.035, 0.16, 0.78);
            vec3 indigo = vec3(0.11, 0.10, 0.62);
            vec3 violet = vec3(0.32, 0.09, 0.62);
            vec3 plum = vec3(0.40, 0.10, 0.46);
            vec3 midnight = vec3(0.07, 0.08, 0.19);
            vec3 color = mix(cobalt, indigo, smoothstep(0.05, 0.27, vDistance));
            color = mix(color, violet, smoothstep(0.28, 0.56, vDistance));
            color = mix(color, plum, smoothstep(0.58, 0.81, vDistance));
            color = mix(color, midnight, smoothstep(0.82, 1.0, vDistance));
            float edge = pow(abs(vPosition.x) / 11.0, 2.0);
            color *= 1.0 - edge * 0.22;
            // static survey grid
            float grid = 1.0 - smoothstep(0.0, 0.025, abs(fract(vPosition.y / 50.0) - 0.5));
            color += grid * vec3(0.04, 0.07, 0.14);
            // travelling light bands rushing toward the camera
            float bands = smoothstep(0.9, 1.0, sin(vDistance * 90.0 - uTime * (2.0 + uSpeed * 8.0)) * 0.5 + 0.5);
            color += bands * vec3(0.10, 0.28, 0.55);
            // breathing center beam
            float center = 1.0 - smoothstep(0.0, 4.5, abs(vPosition.x));
            color += center * (0.08 + 0.07 * sin(uTime * 2.2)) * vec3(0.25, 0.7, 1.0);
            // velocity streak shimmer
            float streak = smoothstep(0.985, 1.0, sin(vPosition.x * 2.1 + uTime * 3.0) * 0.5 + 0.5)
              * smoothstep(0.55, 1.0, sin(vDistance * 140.0 - uTime * (4.0 + uSpeed * 12.0)) * 0.5 + 0.5);
            color += streak * uSpeed * vec3(0.4, 0.8, 1.0);
            // pulsing guard edges (cyan left / magenta right)
            float edgeGlow = smoothstep(7.5, 11.0, abs(vPosition.x)) * (0.3 + 0.22 * sin(uTime * 1.4 + vDistance * 20.0));
            vec3 edgeCol = vPosition.x < 0.0 ? vec3(0.0, 0.55, 0.75) : vec3(0.75, 0.08, 0.6);
            color += edgeGlow * edgeCol * 0.55;
            gl_FragColor = vec4(color, 1.0);
          }
        `,
      });

      const runwayMesh = new THREE.Mesh(runwayGeo, runwayMat);
      scene.add(runwayMesh);

      // Elevated Curbs / Guardrails along sides
      const curbGeoL = new THREE.BufferGeometry();
      const curbGeoR = new THREE.BufferGeometry();
      const curbPtsL: number[] = [];
      const curbPtsR: number[] = [];

      for (let z = 25; z >= -TOTAL_RUNWAY_METERS; z -= 8) {
        const y = getRunwayElevation(z) + 0.25;
        curbPtsL.push(-RUNWAY_WIDTH / 2 - 0.1, y, z);
        curbPtsR.push(RUNWAY_WIDTH / 2 + 0.1, y, z);
      }

      curbGeoL.setAttribute("position", new THREE.Float32BufferAttribute(curbPtsL, 3));
      curbGeoR.setAttribute("position", new THREE.Float32BufferAttribute(curbPtsR, 3));

      const curbMatL = new THREE.LineBasicMaterial({ color: 0x00f0ff, transparent: true, opacity: 0.65 });
      const curbMatR = new THREE.LineBasicMaterial({ color: 0xff00d4, transparent: true, opacity: 0.65 });

      scene.add(new THREE.Line(curbGeoL, curbMatL));
      scene.add(new THREE.Line(curbGeoR, curbMatR));

      // Center dashed guide line
      const centerLinePts: number[] = [];
      for (let z = 20; z >= -TOTAL_RUNWAY_METERS; z -= 14) {
        const y = getRunwayElevation(z) + 0.05;
        centerLinePts.push(0, y, z);
        centerLinePts.push(0, y, z - 8);
      }
      const centerLineGeo = new THREE.BufferGeometry();
      centerLineGeo.setAttribute("position", new THREE.Float32BufferAttribute(centerLinePts, 3));
      const centerLineMat = new THREE.LineBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
      const centerDashes = new THREE.LineSegments(centerLineGeo, centerLineMat);
      scene.add(centerDashes);

      // Milestone crossbars every 250m
      const crossbarGroup = new THREE.Group();
      for (let m = 250; m <= TOTAL_RUNWAY_METERS; m += 250) {
        const z = -m;
        const y = getRunwayElevation(z) + 0.06;
        const barGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(-RUNWAY_WIDTH / 2 + 1, y, z),
          new THREE.Vector3(RUNWAY_WIDTH / 2 - 1, y, z),
        ]);
        const barMat = new THREE.LineBasicMaterial({
          color: m % 1000 === 0 ? 0xffffff : 0x00f0ff,
          transparent: true,
          opacity: m % 1000 === 0 ? 0.75 : 0.35,
        });
        crossbarGroup.add(new THREE.Line(barGeo, barMat));
      }
      scene.add(crossbarGroup);

      // 4. Cosmic Grid Hemisphere / Blueprint Dome (slowly breathing)
      const domeGeo = new THREE.SphereGeometry(2200, 36, 24, 0, Math.PI * 2, 0, Math.PI * 0.6);
      const domeMat = new THREE.MeshBasicMaterial({
        color: 0x221345,
        wireframe: true,
        transparent: true,
        opacity: 0.12,
      });
      const domeMesh = new THREE.Mesh(domeGeo, domeMat);
      domeMesh.position.set(0, -200, -1800);
      scene.add(domeMesh);

      // 5. Starfield Dust Constellation (twinkling)
      const STAR_COUNT = isMobile() ? 450 : 900;
      const starPositions = new Float32Array(STAR_COUNT * 3);
      for (let i = 0; i < STAR_COUNT; i++) {
        const z = -(Math.random() * (TOTAL_RUNWAY_METERS + 500));
        const elev = getRunwayElevation(z);
        const x = (Math.random() - 0.5) * 450;
        const y = elev + 20 + Math.random() * 260;
        starPositions[i * 3] = x;
        starPositions[i * 3 + 1] = y;
        starPositions[i * 3 + 2] = z;
      }
      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute("position", new THREE.BufferAttribute(starPositions, 3));
      const starMat = new THREE.PointsMaterial({
        color: 0x93b4ff,
        size: 2.8,
        transparent: true,
        opacity: 0.5,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const starField = new THREE.Points(starGeo, starMat);
      scene.add(starField);

      // 5b. Drifting dust motes that follow the camera (endless atmosphere)
      const DUST_COUNT = isMobile() ? 170 : 340;
      const dustPos = new Float32Array(DUST_COUNT * 3);
      const dustMeta: { x: number; yOff: number; zRel: number; phase: number; speed: number }[] = [];
      for (let i = 0; i < DUST_COUNT; i++) {
        dustMeta.push({
          x: (Math.random() - 0.5) * 130,
          yOff: Math.random() * 58,
          zRel: -380 + Math.random() * 410,
          phase: Math.random() * Math.PI * 2,
          speed: 0.25 + Math.random() * 0.7,
        });
      }
      const dustGeo = new THREE.BufferGeometry();
      dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));
      const dustMat = new THREE.PointsMaterial({
        color: 0x9fd8ff,
        size: 1.5,
        transparent: true,
        opacity: 0.55,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const dustField = new THREE.Points(dustGeo, dustMat);
      scene.add(dustField);

      // 5c. Warp streaks — velocity-reactive light rails rushing past
      const STREAK_COUNT = isMobile() ? 80 : 150;
      const streakPos = new Float32Array(STREAK_COUNT * 6);
      const streakMeta: { x: number; yOff: number; zRel: number; len: number }[] = [];
      for (let i = 0; i < STREAK_COUNT; i++) {
        streakMeta.push({
          x: (Math.random() - 0.5) * 90,
          yOff: Math.random() * 46,
          zRel: -380 + Math.random() * 405,
          len: 5 + Math.random() * 13,
        });
      }
      const streakGeo = new THREE.BufferGeometry();
      streakGeo.setAttribute("position", new THREE.BufferAttribute(streakPos, 3));
      const streakMat = new THREE.LineBasicMaterial({
        color: 0xbfe9ff,
        transparent: true,
        opacity: 0.25,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const streakField = new THREE.LineSegments(streakGeo, streakMat);
      scene.add(streakField);

      // 5d. Aurora curtains drifting high above the runway
      const makeAuroraTexture = () => {
        const c = document.createElement("canvas");
        c.width = 256;
        c.height = 128;
        const ctx = c.getContext("2d");
        if (!ctx) return null;
        const g = ctx.createLinearGradient(0, 0, 256, 0);
        g.addColorStop(0, "rgba(56,225,255,0)");
        g.addColorStop(0.25, "rgba(56,225,255,0.55)");
        g.addColorStop(0.5, "rgba(168,85,247,0.5)");
        g.addColorStop(0.75, "rgba(45,212,191,0.45)");
        g.addColorStop(1, "rgba(45,212,191,0)");
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, 256, 128);
        const v = ctx.createLinearGradient(0, 0, 0, 128);
        v.addColorStop(0, "rgba(0,0,0,1)");
        v.addColorStop(0.45, "rgba(0,0,0,0)");
        v.addColorStop(1, "rgba(0,0,0,1)");
        ctx.globalCompositeOperation = "destination-out";
        ctx.fillStyle = v;
        ctx.fillRect(0, 0, 256, 128);
        const tex = new THREE.CanvasTexture(c);
        tex.colorSpace = THREE.SRGBColorSpace;
        return tex;
      };
      const auroraTex = makeAuroraTexture();
      const auroras: { mesh: THREE.Mesh; baseX: number; mat: THREE.MeshBasicMaterial; phase: number }[] = [];
      if (auroraTex) {
        const spots: [number, number][] = [
          [-900, 78],
          [-2200, 96],
          [-3400, 118],
        ];
        spots.forEach(([z, h], i) => {
          const mat = new THREE.MeshBasicMaterial({
            map: auroraTex,
            transparent: true,
            opacity: 0.45,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            side: THREE.DoubleSide,
          });
          const mesh = new THREE.Mesh(new THREE.PlaneGeometry(280, 95), mat);
          mesh.position.set(i === 1 ? -30 : 20, getRunwayElevation(z) + h, z);
          scene.add(mesh);
          auroras.push({ mesh, baseX: mesh.position.x, mat, phase: i * 2.1 });
        });
      }

      // 5e. Station light beacons — glowing pillars + expanding rings
      const beaconRings: { mesh: THREE.Mesh; mat: THREE.MeshBasicMaterial; phase: number }[] = [];
      STATIONS.forEach((station, i) => {
        const z = -(station.startMeters + 60);
        const y = getRunwayElevation(z);
        const pillarMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(station.secondaryColor),
          transparent: true,
          opacity: 0.22,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const pillar = new THREE.Mesh(new THREE.CylinderGeometry(0.5, 1.1, 80, 12, 1, true), pillarMat);
        pillar.position.set(i % 2 === 0 ? -13.5 : 13.5, y + 40, z);
        scene.add(pillar);

        const ringMat = new THREE.MeshBasicMaterial({
          color: new THREE.Color(station.secondaryColor),
          transparent: true,
          opacity: 0.5,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          side: THREE.DoubleSide,
        });
        const ring = new THREE.Mesh(new THREE.TorusGeometry(6, 0.14, 8, 48), ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.set(pillar.position.x, y + 0.6, z);
        scene.add(ring);
        beaconRings.push({ mesh: ring, mat: ringMat, phase: i * 1.3 });
      });

      // 5f. Floating rock shards tumbling along the corridor
      const shardGeos = [
        new THREE.TetrahedronGeometry(0.9),
        new THREE.BoxGeometry(1.1, 1.1, 1.1),
        new THREE.OctahedronGeometry(0.75),
      ];
      const shardMats = [0x38e1ff, 0xa855f7, 0xfbbf24].map(
        (c) =>
          new THREE.MeshStandardMaterial({
            color: 0x10142b,
            emissive: c,
            emissiveIntensity: 0.35,
            roughness: 0.35,
            metalness: 0.6,
          })
      );
      const shards: {
        mesh: THREE.Mesh;
        baseY: number;
        phase: number;
        rx: number;
        ry: number;
      }[] = [];
      const SHARD_COUNT = isMobile() ? 34 : 60;
      for (let i = 0; i < SHARD_COUNT; i++) {
        const side = i % 2 === 0 ? -1 : 1;
        const z = 10 - Math.random() * (TOTAL_RUNWAY_METERS + 150);
        const y = getRunwayElevation(z) + 4 + Math.random() * 26;
        const mesh = new THREE.Mesh(
          shardGeos[i % shardGeos.length],
          shardMats[i % shardMats.length]
        );
        mesh.position.set(side * (17 + Math.random() * 38), y, z);
        const s = 0.5 + Math.random() * 1.3;
        mesh.scale.setScalar(s);
        scene.add(mesh);
        shards.push({
          mesh,
          baseY: y,
          phase: Math.random() * Math.PI * 2,
          rx: 0.15 + Math.random() * 0.5,
          ry: 0.2 + Math.random() * 0.6,
        });
      }

      // 6. Station 3D Installations & Landmark Typography
      const interactiveMeshes: { mesh: THREE.Object3D; feature: FeatureNode }[] = [];
      const floaters: { obj: THREE.Object3D; baseY: number; baseRotZ: number; phase: number }[] = [];

      // Helper to generate chunky extruded 3D block letters for titles like "OCEAN"
      const createChunky3DLetter = (char: string, size = 4.2, depth = 1.4) => {
        const group = new THREE.Group();
        const matFront = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          roughness: 0.12,
          metalness: 0.15,
        });
        const matSide = new THREE.MeshStandardMaterial({
          color: 0x111e6c,
          roughness: 0.35,
          metalness: 0.45,
        });

        const addBox = (w: number, h: number, d: number, x: number, y: number) => {
          const geo = new THREE.BoxGeometry(w, h, d);
          const m = new THREE.Mesh(geo, [matSide, matSide, matSide, matSide, matFront, matSide]);
          m.position.set(x, y, 0);
          group.add(m);
        };

        const w = size;
        const h = size * 1.25;
        const thick = size * 0.24;

        if (char === "E") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(w, thick, depth, 0, h / 2 - thick / 2);
          addBox(w * 0.8, thick, depth, -w * 0.1, 0);
          addBox(w, thick, depth, 0, -h / 2 + thick / 2);
        } else if (char === "X") {
          const g1 = new THREE.BoxGeometry(thick, h * 1.12, depth);
          const m1 = new THREE.Mesh(g1, matFront);
          m1.rotation.z = Math.PI / 4;
          const m2 = new THREE.Mesh(g1, matFront);
          m2.rotation.z = -Math.PI / 4;
          group.add(m1, m2);
        } else if (char === "P") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(w * 0.85, thick, depth, 0, h / 2 - thick / 2);
          addBox(thick, h * 0.5, depth, w / 2 - thick / 2, h * 0.25);
          addBox(w * 0.85, thick, depth, 0, 0);
        } else if (char === "O") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(thick, h, depth, w / 2 - thick / 2, 0);
          addBox(w, thick, depth, 0, h / 2 - thick / 2);
          addBox(w, thick, depth, 0, -h / 2 + thick / 2);
        } else if (char === "N") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(thick, h, depth, w / 2 - thick / 2, 0);
          const diag = new THREE.Mesh(new THREE.BoxGeometry(thick, h * 1.15, depth), matFront);
          diag.rotation.z = -Math.PI / 5.2;
          group.add(diag);
        } else if (char === "T") {
          addBox(thick, h, depth, 0, 0);
          addBox(w * 1.1, thick, depth, 0, h / 2 - thick / 2);
        } else if (char === "I") {
          addBox(thick * 1.2, h, depth, 0, 0);
          addBox(w * 0.7, thick, depth, 0, h / 2 - thick / 2);
          addBox(w * 0.7, thick, depth, 0, -h / 2 + thick / 2);
        } else if (char === "A") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(thick, h, depth, w / 2 - thick / 2, 0);
          addBox(w, thick, depth, 0, h / 2 - thick / 2);
          addBox(w, thick, depth, 0, 0);
        } else if (char === "L") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(w, thick, depth, 0, -h / 2 + thick / 2);
        } else if (char === "S") {
          addBox(w, thick, depth, 0, h / 2 - thick / 2);
          addBox(thick, h * 0.45, depth, -w / 2 + thick / 2, h * 0.25);
          addBox(w, thick, depth, 0, 0);
          addBox(thick, h * 0.45, depth, w / 2 - thick / 2, -h * 0.25);
          addBox(w, thick, depth, 0, -h / 2 + thick / 2);
        } else if (char === "D") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(thick, h * 0.75, depth, w / 2 - thick / 2, 0);
          addBox(w * 0.85, thick, depth, 0, h / 2 - thick / 2);
          addBox(w * 0.85, thick, depth, 0, -h / 2 + thick / 2);
        } else if (char === "K") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          const d1 = new THREE.Mesh(new THREE.BoxGeometry(thick, h * 0.75, depth), matFront);
          d1.position.set(w * 0.15, h * 0.22, 0);
          d1.rotation.z = Math.PI / 4.2;
          const d2 = new THREE.Mesh(new THREE.BoxGeometry(thick, h * 0.75, depth), matFront);
          d2.position.set(w * 0.15, -h * 0.22, 0);
          d2.rotation.z = -Math.PI / 4.2;
          group.add(d1, d2);
        } else if (char === "C") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(w, thick, depth, 0, h / 2 - thick / 2);
          addBox(w, thick, depth, 0, -h / 2 + thick / 2);
        } else if (char === "R") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(w * 0.85, thick, depth, 0, h / 2 - thick / 2);
          addBox(thick, h * 0.5, depth, w / 2 - thick / 2, h * 0.25);
          addBox(w * 0.85, thick, depth, 0, 0);
          const leg = new THREE.Mesh(new THREE.BoxGeometry(thick, h * 0.6, depth), matFront);
          leg.position.set(w * 0.2, -h * 0.25, 0);
          leg.rotation.z = -Math.PI / 6;
          group.add(leg);
        } else if (char === "F") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(w, thick, depth, 0, h / 2 - thick / 2);
          addBox(w * 0.8, thick, depth, -w * 0.1, 0);
        } else if (char === "H") {
          addBox(thick, h, depth, -w / 2 + thick / 2, 0);
          addBox(thick, h, depth, w / 2 - thick / 2, 0);
          addBox(w, thick, depth, 0, 0);
        } else {
          addBox(w * 0.8, h, depth, 0, 0);
        }

        return group;
      };

      const createWord3D = (word: string, scale = 1.0) => {
        const wordGroup = new THREE.Group();
        const spacing = 3.6 * scale;
        for (let i = 0; i < word.length; i++) {
          const letter = createChunky3DLetter(word[i], 3.2 * scale, 1.4 * scale);
          letter.position.x = i * spacing;
          wordGroup.add(letter);
        }
        return wordGroup;
      };

      const placeWord = (word: THREE.Group, x: number, z: number, lift: number, tilt: number, phase: number) => {
        const y = getRunwayElevation(z) + lift;
        word.position.set(x, y, z);
        word.rotation.x = -Math.PI / 2 + tilt;
        scene.add(word);
        floaters.push({ obj: word, baseY: y, baseRotZ: word.rotation.z, phase });
      };

      placeWord(createWord3D("OCEAN", 1.15), -10.2, -110, 1.2, 0.35, 0);
      placeWord(createWord3D("FOREST", 1.15), -8.5, -920, 1.8, 0.35, 1.4);
      placeWord(createWord3D("DESERT", 1.05), -9.8, -1740, 2.2, 0.38, 2.6);
      placeWord(createWord3D("POLAR", 1.1), -8.8, -2620, 2.8, 0.4, 3.8);
      placeWord(createWord3D("EARTH", 1.2), -8.8, -3420, 3.4, 0.42, 5.0);

      // Multi-tier stepped 3D platform blocks at Zone 1 (Shopify Editions style)
      const stepMat = new THREE.MeshStandardMaterial({
        color: 0x111e6c,
        roughness: 0.15,
        metalness: 0.2,
      });
      const glassMat = new THREE.MeshPhysicalMaterial({
        color: 0x4287f5,
        transmission: 0.75,
        opacity: 0.85,
        transparent: true,
        roughness: 0.12,
        ior: 1.45,
      });

      for (let s = 0; s < 4; s++) {
        const step = new THREE.Mesh(new THREE.BoxGeometry(7, 1.1, 8), s % 2 === 0 ? stepMat : glassMat);
        step.position.set(-6.5, getRunwayElevation(-145) + s * 1.1 + 0.5, -145 - s * 3);
        scene.add(step);
      }

      // Constellation network clusters (one per zone now, all breathing)
      const createNetworkCluster = (centerX: number, centerZ: number, nodeCount = 14, colorHex = 0x00f0ff) => {
        const clusterGroup = new THREE.Group();
        const yCenter = getRunwayElevation(centerZ) + 3.2;
        clusterGroup.position.set(centerX, yCenter, centerZ);

        const coreGeo = new THREE.IcosahedronGeometry(1.4, 1);
        const coreMat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: colorHex,
          emissiveIntensity: 0.85,
          roughness: 0.1,
        });
        const core = new THREE.Mesh(coreGeo, coreMat);
        clusterGroup.add(core);

        const linePts: number[] = [];
        const satGeo = new THREE.SphereGeometry(0.42, 12, 12);
        const satMat = new THREE.MeshStandardMaterial({
          color: colorHex,
          emissive: colorHex,
          emissiveIntensity: 0.65,
        });

        for (let i = 0; i < nodeCount; i++) {
          const angle = (i / nodeCount) * Math.PI * 2;
          const dist = 3.8 + (i % 3) * 1.8;
          const nx = Math.cos(angle) * dist;
          const ny = Math.sin(angle * 1.5) * 1.4 + ((i % 2) - 0.5) * 1.2;
          const nz = Math.sin(angle) * dist * 0.7;

          const sat = new THREE.Mesh(satGeo, satMat);
          sat.position.set(nx, ny, nz);
          clusterGroup.add(sat);

          linePts.push(0, 0, 0);
          linePts.push(nx, ny, nz);
        }

        const linesGeo = new THREE.BufferGeometry();
        linesGeo.setAttribute("position", new THREE.Float32BufferAttribute(linePts, 3));
        const linesMat = new THREE.LineBasicMaterial({ color: colorHex, transparent: true, opacity: 0.55 });
        clusterGroup.add(new THREE.LineSegments(linesGeo, linesMat));

        scene.add(clusterGroup);
        return clusterGroup;
      };

      const clusters = [
        { g: createNetworkCluster(4.5, -280, 16, 0x00f0ff), baseY: getRunwayElevation(-280) + 3.2, spin: 0.22, phase: 0 },
        { g: createNetworkCluster(-5.2, -1080, 18, 0xbc47ff), baseY: getRunwayElevation(-1080) + 3.2, spin: -0.18, phase: 1.5 },
        { g: createNetworkCluster(5.8, -2040, 14, 0xff00d4), baseY: getRunwayElevation(-2040) + 3.2, spin: 0.25, phase: 3 },
        { g: createNetworkCluster(-5.5, -2900, 15, 0x7dd3fc), baseY: getRunwayElevation(-2900) + 3.2, spin: -0.2, phase: 4.4 },
        { g: createNetworkCluster(4.8, -3650, 16, 0xfbbf24), baseY: getRunwayElevation(-3650) + 3.2, spin: 0.19, phase: 5.6 },
      ];

      // Monolithic portal gate at Zone 5 horizon
      const portalZ = -3800;
      const portalY = getRunwayElevation(portalZ);
      const portalGroup = new THREE.Group();
      portalGroup.position.set(0, portalY, portalZ);

      const pillarGeo = new THREE.BoxGeometry(3, 42, 4);
      const pillarMat = new THREE.MeshStandardMaterial({
        color: 0x1a0a3a,
        roughness: 0.1,
        metalness: 0.8,
      });
      const pLeft = new THREE.Mesh(pillarGeo, pillarMat);
      pLeft.position.set(-RUNWAY_WIDTH / 2 - 1, 21, 0);
      const pRight = new THREE.Mesh(pillarGeo, pillarMat);
      pRight.position.set(RUNWAY_WIDTH / 2 + 1, 21, 0);

      const lintelGeo = new THREE.BoxGeometry(RUNWAY_WIDTH + 6, 4, 4);
      const lintel = new THREE.Mesh(lintelGeo, pillarMat);
      lintel.position.set(0, 42, 0);

      const beamGeo = new THREE.PlaneGeometry(RUNWAY_WIDTH, 40);
      const beamMat = new THREE.MeshBasicMaterial({
        color: 0xfbbf24,
        transparent: true,
        opacity: 0.18,
        side: THREE.DoubleSide,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      const beam = new THREE.Mesh(beamGeo, beamMat);
      beam.position.set(0, 20, 0);

      portalGroup.add(pLeft, pRight, lintel, beam);
      scene.add(portalGroup);

      // Finale arrival platform far past the gate — the flight lands somewhere
      const finaleZ = -4340;
      const finaleY = getRunwayElevation(finaleZ);
      const finaleGroup = new THREE.Group();
      finaleGroup.position.set(0, finaleY, finaleZ);
      scene.add(finaleGroup);

      const discMat = new THREE.MeshBasicMaterial({
        color: 0xffd9a9,
        transparent: true,
        opacity: 0.22,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const disc = new THREE.Mesh(new THREE.CircleGeometry(26, 48), discMat);
      disc.rotation.x = -Math.PI / 2;
      disc.position.y = 0.4;
      finaleGroup.add(disc);

      const finaleRings: THREE.Group[] = [];
      [10, 17, 24].forEach((r, i) => {
        const holder = new THREE.Group();
        const ring = new THREE.Mesh(
          new THREE.TorusGeometry(r, 0.22, 10, 64),
          new THREE.MeshBasicMaterial({
            color: [0xffd9a9, 0x38e1ff, 0xa855f7][i],
            transparent: true,
            opacity: 0.65,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        ring.rotation.x = -Math.PI / 2;
        holder.position.y = 1 + i * 1.6;
        holder.add(ring);
        finaleGroup.add(holder);
        finaleRings.push(holder);
      });

      const columnMat = new THREE.MeshBasicMaterial({
        color: 0xffe9c4,
        transparent: true,
        opacity: 0.16,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      });
      const column = new THREE.Mesh(new THREE.CylinderGeometry(3.2, 5.5, 130, 16, 1, true), columnMat);
      column.position.y = 65;
      finaleGroup.add(column);

      const finaleOrbs: { mesh: THREE.Mesh; angle: number; radius: number; height: number; speed: number }[] = [];
      for (let i = 0; i < 10; i++) {
        const orb = new THREE.Mesh(
          new THREE.SphereGeometry(0.55, 12, 12),
          new THREE.MeshBasicMaterial({
            color: i % 2 === 0 ? 0xffd9a9 : 0x9de6f0,
            transparent: true,
            opacity: 0.9,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
          })
        );
        finaleGroup.add(orb);
        finaleOrbs.push({
          mesh: orb,
          angle: (i / 10) * Math.PI * 2,
          radius: 13 + (i % 3) * 5,
          height: 3 + (i % 4) * 4,
          speed: 0.35 + (i % 3) * 0.14,
        });
      }

      // Floating 3D interactive Feature Cards positioned along runway
      const cardAnims: {
        group: THREE.Group;
        baseY: number;
        baseRotY: number;
        phase: number;
        borderMat: THREE.LineBasicMaterial;
      }[] = [];

      const createFeatureCardMesh = (feat: FeatureNode, cardIndex: number) => {
        const cardGroup = new THREE.Group();
        const [x, , z] = feat.coords3D;
        const groundY = getRunwayElevation(z);
        const y = groundY + (feat.side === "center" ? 5.2 : 4.4);

        cardGroup.position.set(x, y, z);

        const slabGeo = new THREE.BoxGeometry(6.2, 4.4, 0.4);
        const slabMat = new THREE.MeshStandardMaterial({
          color: 0x0c1126,
          roughness: 0.2,
          metalness: 0.4,
        });
        const slab = new THREE.Mesh(slabGeo, slabMat);
        cardGroup.add(slab);

        const borderGeo = new THREE.EdgesGeometry(slabGeo);
        const borderMat = new THREE.LineBasicMaterial({
          color: new THREE.Color(feat.color),
          transparent: true,
          opacity: 0.85,
        });
        const border = new THREE.LineSegments(borderGeo, borderMat);
        cardGroup.add(border);

        const plateGeo = new THREE.PlaneGeometry(5.8, 4.0);
        const plateMat = new THREE.MeshBasicMaterial({
          map: stationTextures.get(feat.stationId),
          color: 0xffffff,
          toneMapped: false,
          side: THREE.DoubleSide,
        });
        const plate = new THREE.Mesh(plateGeo, plateMat);
        plate.position.z = 0.22;
        cardGroup.add(plate);

        const stemGeo = new THREE.BufferGeometry().setFromPoints([
          new THREE.Vector3(0, -2.2, 0),
          new THREE.Vector3(0, -y + groundY + 0.1, 0),
        ]);
        const stemMat = new THREE.LineBasicMaterial({
          color: new THREE.Color(feat.color),
          transparent: true,
          opacity: 0.45,
        });
        cardGroup.add(new THREE.Line(stemGeo, stemMat));

        cardGroup.rotation.x = -getRunwaySlope(z) * 0.8;
        if (feat.side === "left") cardGroup.rotation.y = 0.18;
        if (feat.side === "right") cardGroup.rotation.y = -0.18;

        scene.add(cardGroup);
        interactiveMeshes.push({ mesh: cardGroup, feature: feat });
        cardAnims.push({
          group: cardGroup,
          baseY: y,
          baseRotY: cardGroup.rotation.y,
          phase: cardIndex * 0.9,
          borderMat,
        });
      };

      // The same real-world photographs appear on the physical 3D exhibit panels.
      const textureLoader = new THREE.TextureLoader();
      const stationTextures = new Map<string, THREE.Texture>();
      let cardCounter = 0;
      STATIONS.forEach((station) => {
        const texture = textureLoader.load(station.image);
        texture.colorSpace = THREE.SRGBColorSpace;
        stationTextures.set(station.id, texture);
        station.features.forEach((feat) => createFeatureCardMesh(feat, cardCounter++));
      });

      // Pointer movement listener for parallax look-around
      const onPointerMove = (e: PointerEvent) => {
        const nx = (e.clientX / width) * 2 - 1;
        const ny = -(e.clientY / height) * 2 + 1;
        stateRef.current.pointerX = nx;
        stateRef.current.pointerY = ny;
      };
      window.addEventListener("pointermove", onPointerMove, { passive: true });

      // Click detection on 3D objects using Raycaster
      const raycaster = new THREE.Raycaster();
      const clickCoords = new THREE.Vector2();

      const onPointerDown = (e: MouseEvent) => {
        const target = e.target as HTMLElement;
        if (target && target.closest("button, input, a, nav, [data-interactive]")) return;

        clickCoords.x = (e.clientX / width) * 2 - 1;
        clickCoords.y = -(e.clientY / height) * 2 + 1;

        raycaster.setFromCamera(clickCoords, camera);
        const candidates = interactiveMeshes.map((m) => m.mesh);
        const intersects = raycaster.intersectObjects(candidates, true);

        if (intersects.length > 0) {
          let topObj: THREE.Object3D | null = intersects[0].object;
          while (topObj && topObj.parent && topObj.parent !== scene) {
            topObj = topObj.parent;
          }
          const match = interactiveMeshes.find((item) => item.mesh === topObj);
          if (match) {
            onSelectFeature(match.feature);
          }
        }
      };
      window.addEventListener("click", onPointerDown);

      // Resize handler
      const onResize = () => {
        if (!container) return;
        width = container.clientWidth || window.innerWidth;
        height = container.clientHeight || window.innerHeight;
        camera.aspect = width / height;
        camera.fov = baseFov();
        camera.updateProjectionMatrix();
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobile() ? 1.15 : 1.6));
        renderer.setSize(width, height);
      };
      window.addEventListener("resize", onResize);

      // 7. Smooth Render Loop (60 FPS)
      const mountTime = performance.now();
      let smoothProgress = scrollProgress;
      let smoothSpeed = 0;
      const smoothCam = { x: 0, y: 7.5, z: 20, lookX: 0, lookY: 6.0, lookZ: -60 };
      const vector3 = new THREE.Vector3();
      let lastAnchorUpdate = 0;

      const render = () => {
        animationFrameId = requestAnimationFrame(render);

        const now = performance.now();
        const time = now * 0.001;
        const elapsed = (now - mountTime) * 0.001;
        const t = reducedMotion ? 0 : time;

        // Smoothly interpolate scroll progress
        const target = stateRef.current.targetProgress;
        smoothProgress += (target - smoothProgress) * 0.085;

        const rawSpeed = Math.min(Math.abs(stateRef.current.velocity) / 45, 1);
        smoothSpeed += (rawSpeed - smoothSpeed) * 0.08;

        // Toggle wireframe mode
        runwayMat.wireframe = stateRef.current.wireframe;

        // Living runway surface
        runwayUniforms.uTime.value = t;
        runwayUniforms.uSpeed.value = smoothSpeed;

        // Dynamic Camera Flight Position
        const currentMeters = smoothProgress * TOTAL_RUNWAY_METERS;
        const currentZ = 20 - currentMeters;
        const baseElevation = getRunwayElevation(currentZ);

        const px = stateRef.current.pointerX;
        const py = stateRef.current.pointerY;

        // Cinematic dolly-in on first load
        const introT = reducedMotion ? 0 : Math.max(0, 1 - elapsed / 2.8);
        const introEase = introT * introT;

        const idleX = reducedMotion ? 0 : Math.sin(t * 0.5) * 0.55;
        const idleY = reducedMotion ? 0 : Math.sin(t * 0.7) * 0.38;

        const targetCamX = px * 2.8 + idleX;
        const targetCamY = baseElevation + (isMobile() ? 9 : 5.8) + py * 1.2 + idleY + introEase * 10;
        const targetCamZ = currentZ + introEase * 42;

        const lookAheadDist = 65 + Math.min(Math.abs(stateRef.current.velocity) * 1.5, 30);
        const lookZ = currentZ - lookAheadDist;
        const lookY = getRunwayElevation(lookZ) + 2.2 + py * 0.8;
        const lookX = px * 1.4;

        smoothCam.x += (targetCamX - smoothCam.x) * 0.1;
        smoothCam.y += (targetCamY - smoothCam.y) * 0.1;
        smoothCam.z += (targetCamZ - smoothCam.z) * 0.1;

        smoothCam.lookX += (lookX - smoothCam.lookX) * 0.1;
        smoothCam.lookY += (lookY - smoothCam.lookY) * 0.1;
        smoothCam.lookZ += (lookZ - smoothCam.lookZ) * 0.1;

        // High-velocity cockpit tremor
        const shake = reducedMotion ? 0 : Math.max(0, (Math.abs(stateRef.current.velocity) - 22) / 60) * 0.16;
        const shakeX = shake > 0 ? Math.sin(t * 31) * shake : 0;
        const shakeY = shake > 0 ? Math.cos(t * 37) * shake : 0;

        camera.position.set(smoothCam.x + shakeX, smoothCam.y + shakeY, smoothCam.z);
        camera.lookAt(smoothCam.lookX, smoothCam.lookY, smoothCam.lookZ);

        // Subtle camera roll on lateral movement
        camera.rotation.z = -px * 0.035;

        // Velocity-reactive field of view kick
        const targetFov = baseFov() + smoothSpeed * 10;
        if (Math.abs(camera.fov - targetFov) > 0.05) {
          camera.fov += (targetFov - camera.fov) * 0.08;
          camera.updateProjectionMatrix();
        }

        if (!reducedMotion) {
          // Landmark words drift weightlessly
          for (const f of floaters) {
            f.obj.position.y = f.baseY + Math.sin(t * 0.8 + f.phase) * 0.55;
            f.obj.rotation.z = f.baseRotZ + Math.sin(t * 0.5 + f.phase) * 0.012;
          }

          // Constellation clusters breathe and spin
          for (const c of clusters) {
            c.g.rotation.y = t * c.spin;
            c.g.position.y = c.baseY + Math.sin(t * 0.9 + c.phase) * 0.7;
            const s = 1 + Math.sin(t * 1.3 + c.phase) * 0.045;
            c.g.scale.setScalar(s);
          }

          // Feature cards hover and sway
          for (const c of cardAnims) {
            c.group.position.y = c.baseY + Math.sin(t * 1.2 + c.phase) * 0.38;
            c.group.rotation.y = c.baseRotY + Math.sin(t * 0.6 + c.phase) * 0.06;
            c.borderMat.opacity = 0.7 + 0.3 * Math.sin(t * 1.7 + c.phase);
          }

          // Portal + finale choreography
          beamMat.opacity = 0.15 + 0.08 * Math.sin(t * 1.5);
          columnMat.opacity = 0.13 + 0.07 * Math.sin(t * 1.2);
          discMat.opacity = 0.18 + 0.08 * Math.sin(t * 1.6);
          finaleRings.forEach((holder, i) => {
            holder.rotation.y = t * (0.25 + i * 0.14) * (i % 2 === 0 ? 1 : -1);
          });
          for (const o of finaleOrbs) {
            o.angle += 0.008 * o.speed * (1 + smoothSpeed);
            o.mesh.position.set(
              Math.cos(o.angle) * o.radius,
              o.height + Math.sin(t * 1.4 + o.angle) * 1.2,
              Math.sin(o.angle) * o.radius
            );
          }

          // Tumbling shards
          for (const s of shards) {
            s.mesh.position.y = s.baseY + Math.sin(t * 0.7 + s.phase) * 1.1;
            s.mesh.rotation.x += 0.004 * s.rx * 3;
            s.mesh.rotation.y += 0.005 * s.ry * 3;
          }

          // Beacon rings expand outward in loops
          for (const b of beaconRings) {
            const cycle = (t * 0.5 + b.phase) % 1;
            b.mesh.scale.setScalar(1 + cycle * 1.9);
            b.mat.opacity = 0.6 * (1 - cycle);
          }

          // Aurora drift + breathing
          for (const a of auroras) {
            a.mesh.position.x = a.baseX + Math.sin(t * 0.1 + a.phase) * 20;
            a.mat.opacity = 0.34 + 0.18 * Math.sin(t * 0.3 + a.phase * 2);
          }

          // Dome crawl + star twinkle
          domeMesh.rotation.y += 0.00035;
          starMat.opacity = 0.42 + 0.16 * Math.sin(t * 0.7);
          curbMatL.opacity = 0.55 + 0.2 * Math.sin(t * 1.1);
          curbMatR.opacity = 0.55 + 0.2 * Math.sin(t * 1.1 + Math.PI);

          // Roaming light follows the flight and shifts hue
          orbitLight.position.set(
            smoothCam.x + Math.sin(t * 0.4) * 15,
            smoothCam.y + 11,
            smoothCam.z - 42 + Math.cos(t * 0.3) * 22
          );
          orbitLight.color.setHSL(0.52 + 0.13 * Math.sin(t * 0.12), 1, 0.62);
          orbitLight.intensity = 300 + 120 * Math.sin(t * 0.9);

          // Atmosphere thins slightly at speed
          (scene.fog as THREE.FogExp2).density = 0.0018 - smoothSpeed * 0.00055;

          // Dust motes drift around the camera
          const dPos = dustGeo.attributes.position as THREE.BufferAttribute;
          for (let i = 0; i < DUST_COUNT; i++) {
            const m = dustMeta[i];
            m.zRel += m.speed * 0.35;
            if (m.zRel > 30) {
              m.zRel = -380;
              m.x = (Math.random() - 0.5) * 130;
            }
            const wz = smoothCam.z + m.zRel;
            dPos.setXYZ(
              i,
              m.x + Math.sin(t * 0.4 + m.phase) * 3,
              getRunwayElevation(wz) + m.yOff + Math.sin(t * 0.55 + m.phase) * 1.6,
              wz
            );
          }
          dPos.needsUpdate = true;

          // Warp streaks rush past, stretching with velocity
          const sPos = streakGeo.attributes.position as THREE.BufferAttribute;
          const rush = 1.6 + smoothSpeed * 9;
          for (let i = 0; i < STREAK_COUNT; i++) {
            const m = streakMeta[i];
            m.zRel += rush;
            if (m.zRel > 28) {
              m.zRel = -380 - Math.random() * 40;
              m.x = (Math.random() - 0.5) * 90;
              m.yOff = Math.random() * 46;
            }
            const wz = smoothCam.z + m.zRel;
            const wy = getRunwayElevation(wz) + m.yOff;
            const stretch = m.len * (1 + smoothSpeed * 2.2);
            sPos.setXYZ(i * 2, m.x, wy, wz);
            sPos.setXYZ(i * 2 + 1, m.x, wy, wz + stretch);
          }
          sPos.needsUpdate = true;
          streakMat.opacity = 0.12 + smoothSpeed * 0.55;
        }

        // Render WebGL
        renderer.render(scene, camera);

        // 8. Project 3D feature positions to 2D Screen Anchors for HUD leader lines
        const anchors: ScreenAnchor[] = [];

        STATIONS.forEach((station) => {
          const [cx, cy, cz] = station.callout.targetCoords;
          vector3.set(cx, cy, cz);
          const distToCam = camera.position.distanceTo(vector3);

          vector3.project(camera);

          const isFrontOfCamera = vector3.z < 1.0;
          const screenX = ((vector3.x + 1) * width) / 2;
          const screenY = ((-vector3.y + 1) * height) / 2;

          const inView =
            isFrontOfCamera &&
            screenX >= -100 &&
            screenX <= width + 100 &&
            screenY >= -100 &&
            screenY <= height + 100 &&
            distToCam < 320;

          anchors.push({
            id: station.id,
            stationId: station.id,
            x: screenX,
            y: screenY,
            visible: inView,
            distanceFromCamera: distToCam,
          });
        });

        // Projection data only needs updating a few times per second, not every WebGL frame.
        if (time - lastAnchorUpdate > 0.12) {
          onUpdateAnchors(anchors);
          lastAnchorUpdate = time;
        }
      };

      animationFrameId = requestAnimationFrame(render);

      // Clean up resources on unmount
      return () => {
        cancelAnimationFrame(animationFrameId);
        window.removeEventListener("pointermove", onPointerMove);
        window.removeEventListener("click", onPointerDown);
        window.removeEventListener("resize", onResize);

        runwayGeo.dispose();
        runwayMat.dispose();
        curbGeoL.dispose();
        curbGeoR.dispose();
        curbMatL.dispose();
        curbMatR.dispose();
        domeGeo.dispose();
        domeMat.dispose();
        starGeo.dispose();
        starMat.dispose();
        if (auroraTex) auroraTex.dispose();
        scene.traverse((object) => {
          if (object instanceof THREE.Mesh || object instanceof THREE.Line || object instanceof THREE.Points) {
            object.geometry.dispose();
            const materials = Array.isArray(object.material) ? object.material : [object.material];
            materials.forEach((material) => material.dispose());
          }
        });
        stationTextures.forEach((texture) => texture.dispose());
        renderer.dispose();
      };
    }, []);

    return (
      <div ref={containerRef} className="fixed inset-0 z-0 h-full w-full overflow-hidden bg-[#05030a]">
        <canvas ref={canvasRef} className="h-full w-full block cursor-grab active:cursor-grabbing" />
      </div>
    );
  }
);

FlythroughCanvas.displayName = "FlythroughCanvas";
