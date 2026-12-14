export interface SceneMeta {
  index: number;
  number: string;
  id: string;
  label: string;
  subtitle: string;
  transitionOut?: string;
  /** RGB hex stops driving the continuous ShaderGradient & lighting engine */
  palette: {
    base: string;
    surface: string;
    accentA: string;
    accentB: string;
    glowIntensity: number;
  };
  /** Target camera coordinates for the unified 3D flythrough stage */
  camera: {
    x: number;
    y: number;
    z: number;
    sculptureOpacity: number;
    sculptureScale: number;
  };
}

export const SCENES: SceneMeta[] = [
  {
    index: 0,
    number: "01",
    id: "scene-01-opening",
    label: "Form Studies",
    subtitle: "Immersive 3D Opening",
    transitionOut: "Particle Dissolution & Ember Burst",
    palette: {
      base: "#0D0A0B",
      surface: "#22181D",
      accentA: "#FF6B8B",
      accentB: "#FBBF24",
      glowIntensity: 0.52,
    },
    camera: { x: 0, y: 0.1, z: 6.2, sculptureOpacity: 0.95, sculptureScale: 1.08 },
  },
  {
    index: 1,
    number: "02",
    id: "scene-02-regeneration",
    label: "Fragment No. 01",
    subtitle: "Particle Regeneration",
    transitionOut: "Layered Reconstruction & SVG Blueprint",
    palette: {
      base: "#0D0A0B",
      surface: "#140F11",
      accentA: "#FBBF24",
      accentB: "#FF6B8B",
      glowIntensity: 0.36,
    },
    camera: { x: 1.6, y: -0.4, z: 8.8, sculptureOpacity: 0.28, sculptureScale: 0.85 },
  },
  {
    index: 2,
    number: "03",
    id: "scene-03-typography",
    label: "The Art of Composition",
    subtitle: "Typographic Playground",
    transitionOut: "Horizontal Lateral Pan & Sliding Shutters",
    palette: {
      base: "#140F11",
      surface: "#2E2027",
      accentA: "#FF6B8B",
      accentB: "#FBBF24",
      glowIntensity: 0.44,
    },
    camera: { x: -2.1, y: 0.5, z: 9.6, sculptureOpacity: 0.24, sculptureScale: 0.78 },
  },
  {
    index: 3,
    number: "04",
    id: "scene-04-archive",
    label: "The Object Archive",
    subtitle: "Abstract 3D Collection",
    transitionOut: "Expanding Radial Iris & Energy Ring",
    palette: {
      base: "#0D0A0B",
      surface: "#22181D",
      accentA: "#FBBF24",
      accentB: "#2E2027",
      glowIntensity: 0.4,
    },
    camera: { x: 0.4, y: 0.2, z: 10.2, sculptureOpacity: 0.22, sculptureScale: 0.9 },
  },
  {
    index: 4,
    number: "05",
    id: "scene-05-keepsakes",
    label: "Digital Keepsakes",
    subtitle: "Museum Vitrine Choreography",
    transitionOut: "Glass-Panel Separation & Torn-Paper Reveal",
    palette: {
      base: "#0D0A0B",
      surface: "#22181D",
      accentA: "#FF6B8B",
      accentB: "#FBBF24",
      glowIntensity: 0.48,
    },
    camera: { x: -0.5, y: 0.0, z: 9.4, sculptureOpacity: 0.2, sculptureScale: 0.88 },
  },
  {
    index: 5,
    number: "06",
    id: "scene-06-layered",
    label: "Material Stories",
    subtitle: "Layered Paper & Glass",
    transitionOut: "Fluid Transformation & Full-Screen Image Mask",
    palette: {
      base: "#140F11",
      surface: "#2E2027",
      accentA: "#FBBF24",
      accentB: "#FF6B8B",
      glowIntensity: 0.42,
    },
    camera: { x: 1.8, y: 0.6, z: 10.4, sculptureOpacity: 0.18, sculptureScale: 0.8 },
  },
  {
    index: 6,
    number: "07",
    id: "scene-07-motion-lab",
    label: "Visual Experiments",
    subtitle: "Experimental Motion Lab",
    transitionOut: "3D Perspective Tilt & Fragment Assembly",
    palette: {
      base: "#0D0A0B",
      surface: "#22181D",
      accentA: "#FF6B8B",
      accentB: "#FBBF24",
      glowIntensity: 0.56,
    },
    camera: { x: 0.0, y: -0.3, z: 7.8, sculptureOpacity: 0.48, sculptureScale: 1.0 },
  },
  {
    index: 7,
    number: "08",
    id: "scene-08-gallery",
    label: "Spatial Explorations",
    subtitle: "Immersive Depth Gallery",
    transitionOut: "Luminous Energy Wave & Fire-Ember Burst",
    palette: {
      base: "#140F11",
      surface: "#22181D",
      accentA: "#2E2027",
      accentB: "#FBBF24",
      glowIntensity: 0.34,
    },
    camera: { x: -1.4, y: 0.3, z: 10.8, sculptureOpacity: 0.16, sculptureScale: 0.72 },
  },
  {
    index: 8,
    number: "09",
    id: "scene-09-transformation",
    label: "Beyond Dimensions",
    subtitle: "Cinematic World Transformation",
    transitionOut: "Particle Reconstitution & Calm Horizon",
    palette: {
      base: "#140F11",
      surface: "#2E2027",
      accentA: "#FF6B8B",
      accentB: "#FBBF24",
      glowIntensity: 0.72,
    },
    camera: { x: 0.0, y: 0.0, z: 4.9, sculptureOpacity: 0.78, sculptureScale: 1.3 },
  },
  {
    index: 9,
    number: "10",
    id: "scene-10-finale",
    label: "Final Impressions",
    subtitle: "Cinematic Closing Signature",
    palette: {
      base: "#0D0A0B",
      surface: "#22181D",
      accentA: "#FBBF24",
      accentB: "#FF6B8B",
      glowIntensity: 0.44,
    },
    camera: { x: 0.0, y: 0.05, z: 6.6, sculptureOpacity: 0.88, sculptureScale: 1.0 },
  },
];
