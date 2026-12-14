export interface ArchiveArtifact {
  id: string;
  numeral: string;
  code: string;
  title: string;
  medium: string;
  caption: string;
  reverseNote: string;
  dimensions: string;
  image: string;
  accent: "rose" | "amber";
  entryAngle: "left" | "right" | "bottom" | "depth";
}

export interface KeepsakeStep {
  step: string;
  label: string;
  note: string;
}

export interface GalleryPlate {
  id: string;
  plate: string;
  title: string;
  subtitle: string;
  study: string;
  image: string;
  orientation: "portrait" | "landscape";
  mechanism: string;
  description: string;
}

export const ARCHIVE_ARTIFACTS: ArchiveArtifact[] = [
  {
    id: "artifact-01",
    numeral: "I",
    code: "OBJ — 01 / 04",
    title: "Vessel of Smoke",
    medium: "Blown Obsidian & Rose Glass",
    caption: "Suspended contour holding quiet amber refraction inside curved shadow.",
    reverseNote: "Surface study in thin-wall curvature, internal caustic reflection, and weighted stillness.",
    dimensions: "AXIS 18° · TRANSLUCENT",
    image: "./images/artifact-glass.jpg",
    accent: "rose",
    entryAngle: "left",
  },
  {
    id: "artifact-02",
    numeral: "II",
    code: "OBJ — 02 / 04",
    title: "Folded Meridian",
    medium: "Brushed Plum-Bronze & Foil",
    caption: "A single ribbon creased along tension planes to catch grazing light.",
    reverseNote: "Geometry shaped by continuous torsion, moving between matte shadow and warm metallic edge.",
    dimensions: "AXIS 42° · SPECULAR",
    image: "./images/artifact-metal.jpg",
    accent: "amber",
    entryAngle: "bottom",
  },
  {
    id: "artifact-03",
    numeral: "III",
    code: "OBJ — 03 / 04",
    title: "Silent Pavilion",
    medium: "Carved Slate & Frosted Quartz",
    caption: "Miniature architecture sculpted for light passing through dark stone.",
    reverseNote: "Proportional study balancing monolithic mass with an illuminated interior aperture.",
    dimensions: "AXIS 09° · DIFFUSED",
    image: "./images/artifact-monolith.jpg",
    accent: "amber",
    entryAngle: "right",
  },
  {
    id: "artifact-04",
    numeral: "IV",
    code: "OBJ — 04 / 04",
    title: "Orbital Torus",
    medium: "Fluid Obsidian & Amber Spheres",
    caption: "Organic loop surrounded by drifting droplets held in delicate orbit.",
    reverseNote: "Equilibrium experiment exploring continuous loops, surface tension, and radiant balance.",
    dimensions: "AXIS 64° · IRIDESCENT",
    image: "./images/artifact-organic.jpg",
    accent: "rose",
    entryAngle: "depth",
  },
];

export const REGENERATION_STAGES = [
  {
    range: [0, 0.25] as const,
    code: "STAGE 01",
    title: "Dormant Drift",
    caption: "Scattered points awaken across the dark threshold.",
  },
  {
    range: [0.25, 0.55] as const,
    code: "STAGE 02",
    title: "Flowing Vectors",
    caption: "Particles gather momentum along curving spatial currents.",
  },
  {
    range: [0.55, 0.8] as const,
    code: "STAGE 03",
    title: "Geometric Assembly",
    caption: "Hairline trajectories connect fragments into balanced form.",
  },
  {
    range: [0.8, 1.0] as const,
    code: "STAGE 04",
    title: "Structured Resonance",
    caption: "Layered planes settle into a coherent luminous lattice.",
  },
];

export const KEEPSAKE_STEPS: KeepsakeStep[] = [
  { step: "01", label: "Vitrine Emerges", note: "A single glass chamber rises out of obsidian shadow." },
  { step: "02", label: "Edges Illuminate", note: "Fine dust particles trace the four beveled rims." },
  { step: "03", label: "Layers Unfold", note: "The outer enclosure parts into three translucent planes." },
  { step: "04", label: "Keepsakes Surface", note: "Miniature forms drift forward from the inner vault." },
  { step: "05", label: "Axial Rotation", note: "Each specimen turns quietly to catch directional light." },
  { step: "06", label: "Depth Separation", note: "Frosted panes widen along the perspective corridor." },
  { step: "07", label: "Atmosphere Shifts", note: "Ambient illumination warms from mauve to soft amber." },
  { step: "08", label: "Inscription Appears", note: "Poetic notation settles cleanly between floating forms." },
  { step: "09", label: "Constellation", note: "Objects realign into a calm proportional balance." },
  { step: "10", label: "Dissolution", note: "Glass and light release into the next spatial chapter." },
];

export const GALLERY_PLATES: GalleryPlate[] = [
  {
    id: "plate-a",
    plate: "PLATE 01",
    title: "Refracted Threshold",
    subtitle: "Optical Crystal & Matte Stone",
    study: "Study in Chromatic Dispersion",
    image: "./images/gallery-prism.jpg",
    orientation: "portrait",
    mechanism: "Lateral Slide & Curtain Reveal",
    description:
      "Faceted glass intercepts a narrow beam, splitting quiet warmth into rose and amber planes across shadowed slate.",
  },
  {
    id: "plate-b",
    plate: "PLATE 02",
    title: "Concentric Silence",
    subtitle: "Brushed Brass & Frosted Glass",
    study: "Study in Orbital Balance",
    image: "./images/gallery-sphere.jpg",
    orientation: "portrait",
    mechanism: "3D Axial Rotation",
    description:
      "Thin metallic arcs trace invisible trajectories around a matte obsidian core, holding gravity in visual suspension.",
  },
  {
    id: "plate-c",
    plate: "PLATE 03",
    title: "Suspended Veil",
    subtitle: "Translucent Liquid Glass",
    study: "Study in Panoramic Flow",
    image: "./images/gallery-veil.jpg",
    orientation: "landscape",
    mechanism: "Full-Viewport Scale Expansion",
    description:
      "An undulating membrane of warm glass expands across the frame, transforming distance into a continuous horizon of light.",
  },
  {
    id: "plate-d",
    plate: "PLATE 04",
    title: "Deckle Strata",
    subtitle: "Archival Fiber & Smoked Sheet",
    study: "Study in Tactile Relief",
    image: "./images/surface-paper.jpg",
    orientation: "portrait",
    mechanism: "Counter-Parallax Drift",
    description:
      "Handmade dark cotton edges meet translucent glass and a quiet trace of leaf, revealing texture through low raking shadow.",
  },
];

export const MATERIAL_LAYERS = [
  {
    id: "layer-paper",
    label: "LAYER I · DECKLE PAPER",
    title: "Raw Fiber & Shadow",
    note: "Heavy handmade edges absorbing ambient illumination.",
  },
  {
    id: "layer-glass",
    label: "LAYER II · FROSTED GLASS",
    title: "Diffused Aperture",
    note: "Translucent veil softening geometry seated behind.",
  },
  {
    id: "layer-metal",
    label: "LAYER III · BRUSHED ALLOY",
    title: "Warm Specular Line",
    note: "Hairline metallic surface tracing directional highlights.",
  },
];
