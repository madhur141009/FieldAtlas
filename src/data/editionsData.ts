export interface FeatureNode {
  id: string;
  stationId: string;
  title: string;
  tagline: string;
  category: string;
  code: string;
  distance: number;
  side: "left" | "right" | "center";
  coords3D: [number, number, number];
  color: string;
  badge?: string;
  description: string;
  metrics: { label: string; value: string }[];
  tags: string[];
  specs: string[];
  image: string;
  imageAlt: string;
}

export interface StationMilestone {
  id: string;
  index: string;
  title: string;
  subtitle: string;
  megaTitle: string;
  startMeters: number;
  endMeters: number;
  targetZ: number;
  cameraY: number;
  cameraTilt: number;
  primaryColor: string;
  secondaryColor: string;
  themeGradient: string;
  description: string;
  callout: { label: string; sublabel: string; targetCoords: [number, number, number] };
  image: string;
  imageAlt: string;
  location: string;
  fieldNote: string;
  features: FeatureNode[];
}

const photo = (name: string) => `/images/atlas/${name}.jpg`;

export const STATIONS: StationMilestone[] = [
  {
    id: "zone-ocean", index: "01", title: "The Open Ocean", subtitle: "A world beneath the waves",
    megaTitle: "OCEAN", startMeters: 0, endMeters: 800, targetZ: 10, cameraY: 8.5,
    cameraTilt: -0.16, primaryColor: "#123dcb", secondaryColor: "#67d8e8",
    themeGradient: "from-[#123dcb] via-[#0559aa] to-[#06132d]",
    description: "The ocean covers more than 70% of Earth's surface. Its currents move heat across the globe, while the sunlit shallows and deep sea support strikingly different forms of life.",
    image: photo("ocean"), imageAlt: "A humpback whale swimming in deep blue water beneath shafts of sunlight",
    location: "Open water / global", fieldNote: "Follow the light until it disappears into the blue.",
    callout: { label: "Life below the surface", sublabel: "From sunlit reefs to the deep sea", targetCoords: [-4, 2.5, -120] },
    features: [
      { id: "ocean-current", stationId: "zone-ocean", title: "The moving ocean", tagline: "Currents connect distant coasts", category: "Ocean", code: "OCN-01", distance: 140, side: "left", coords3D: [-6, 3.2, -140], color: "#67d8e8", badge: "FIELD NOTE", image: photo("ocean"), imageAlt: "Sunbeams filtering through open ocean water", description: "Ocean currents carry warm and cold water around the planet. Driven by winds, temperature, salinity and Earth's rotation, they influence weather far beyond the shoreline.", metrics: [{ label: "Surface", value: "Over 70%" }, { label: "Setting", value: "Open water" }], tags: ["Currents", "Climate"], specs: ["Warm and cold currents redistribute heat.", "Wind drives many surface currents."] },
      { id: "ocean-depth", stationId: "zone-ocean", title: "Into the deep", tagline: "Where sunlight gives way to darkness", category: "Ocean", code: "OCN-02", distance: 480, side: "right", coords3D: [6, 5, -480], color: "#a3e6ef", image: photo("ocean"), imageAlt: "A whale moving through the blue depths", description: "Sunlight fades with depth. Below the sunlit layer, marine life has evolved remarkable ways to find food, communicate and survive under pressure.", metrics: [{ label: "Environment", value: "Low light" }, { label: "Element", value: "Water" }], tags: ["Deep sea", "Adaptation"], specs: ["Light diminishes as depth increases.", "Many species use bioluminescence."] },
    ],
  },
  {
    id: "zone-forest", index: "02", title: "Living Forests", subtitle: "A network rooted in the earth",
    megaTitle: "FOREST", startMeters: 800, endMeters: 1700, targetZ: -820, cameraY: 12,
    cameraTilt: -0.19, primaryColor: "#4b24c4", secondaryColor: "#9ce6bd",
    themeGradient: "from-[#112a37] via-[#345e50] to-[#130f35]",
    description: "Forests are layered communities. From the soil to the canopy, trees, fungi, insects, birds and mammals shape a habitat that stores carbon and shelters biodiversity.",
    image: photo("forest"), imageAlt: "Sunlight cutting through mist in a lush moss-covered forest",
    location: "Temperate woodland", fieldNote: "Every branch is part of a larger conversation.",
    callout: { label: "A forest of connections", sublabel: "Life from the forest floor to the canopy", targetCoords: [4.5, 11.2, -1180] },
    features: [
      { id: "forest-canopy", stationId: "zone-forest", title: "The canopy above", tagline: "A living ceiling of leaves", category: "Forest", code: "FOR-01", distance: 980, side: "left", coords3D: [-6, 11.5, -980], color: "#9ce6bd", badge: "FIELD NOTE", image: photo("forest"), imageAlt: "Trees and ferns in an illuminated forest", description: "The forest canopy captures sunlight and creates countless habitats. Its shade also changes the temperature, humidity and light on the ground below.", metrics: [{ label: "Layer", value: "Canopy" }, { label: "Element", value: "Sunlight" }], tags: ["Trees", "Biodiversity"], specs: ["Leaves absorb sunlight for photosynthesis.", "Canopy cover shapes the forest microclimate."] },
      { id: "forest-floor", stationId: "zone-forest", title: "Beneath the trees", tagline: "The quiet work of the forest floor", category: "Forest", code: "FOR-02", distance: 1320, side: "right", coords3D: [6, 16.2, -1320], color: "#b6e9bb", image: photo("forest"), imageAlt: "Ferns and moss beneath old-growth trees", description: "Fallen leaves and wood are broken down by fungi and other decomposers. Nutrients return to the soil and help support new growth.", metrics: [{ label: "Layer", value: "Forest floor" }, { label: "Process", value: "Renewal" }], tags: ["Soil", "Fungi"], specs: ["Decomposers recycle organic matter.", "Healthy soil supports plant life."] },
    ],
  },
  {
    id: "zone-desert", index: "03", title: "Desert Light", subtitle: "Life shaped by scarcity",
    megaTitle: "DESERT", startMeters: 1700, endMeters: 2600, targetZ: -1720, cameraY: 21,
    cameraTilt: -0.22, primaryColor: "#873bba", secondaryColor: "#f7c181",
    themeGradient: "from-[#5b289e] via-[#9254ba] to-[#1b1230]",
    description: "Deserts receive very little rainfall, but they are far from empty. Plants and animals conserve water, seek shade or come alive after dark to meet the challenges of an extreme landscape.",
    image: photo("desert"), imageAlt: "Golden sand dunes in Morocco at sunrise",
    location: "North African dunes", fieldNote: "The smallest shadow can become a shelter.",
    callout: { label: "Adaptation in every grain", sublabel: "A landscape defined by water, wind and time", targetCoords: [-4.2, 23.5, -2050] },
    features: [
      { id: "desert-dunes", stationId: "zone-desert", title: "A landscape in motion", tagline: "The wind redraws the dunes", category: "Desert", code: "DES-01", distance: 1880, side: "left", coords3D: [-6.4, 23.5, -1880], color: "#f7c181", badge: "FIELD NOTE", image: photo("desert"), imageAlt: "Sculpted desert sand dunes in warm morning light", description: "Wind lifts and deposits sand, steadily reshaping dune ridges. Their curves record the direction and strength of the winds that formed them.", metrics: [{ label: "Shaping force", value: "Wind" }, { label: "Landscape", value: "Sand dunes" }], tags: ["Wind", "Geology"], specs: ["Sand travels by bouncing and rolling.", "Dune shapes reveal prevailing winds."] },
      { id: "desert-life", stationId: "zone-desert", title: "Life after sunset", tagline: "A different rhythm in the cool of night", category: "Desert", code: "DES-02", distance: 2240, side: "right", coords3D: [6.2, 29.5, -2240], color: "#ffd19d", image: photo("desert"), imageAlt: "Desert dunes fading into evening shadow", description: "Many desert animals avoid midday heat by sheltering in burrows and becoming active when temperatures fall. Survival here is a study in timing.", metrics: [{ label: "Rhythm", value: "Nocturnal" }, { label: "Resource", value: "Water" }], tags: ["Adaptation", "Night"], specs: ["Burrows provide shade and insulation.", "Nighttime activity reduces heat exposure."] },
    ],
  },
  {
    id: "zone-polar", index: "04", title: "The Frozen Edge", subtitle: "A world of ice in motion",
    megaTitle: "POLAR", startMeters: 2600, endMeters: 3400, targetZ: -2620, cameraY: 34,
    cameraTilt: -0.25, primaryColor: "#4e40b4", secondaryColor: "#c4e8f5",
    themeGradient: "from-[#513bb0] via-[#6d68cd] to-[#111c38]",
    description: "Polar regions help regulate Earth's climate. Sea ice changes with the seasons, while glaciers form on land from snow that accumulates and compresses over many years.",
    image: photo("polar"), imageAlt: "Icebergs and dark sea beneath an overcast polar sky",
    location: "Polar coastlines", fieldNote: "Ice is a record of time, weather and change.",
    callout: { label: "The moving ice", sublabel: "Seasonal sea ice and ancient glaciers", targetCoords: [4.8, 38, -2950] },
    features: [
      { id: "polar-seaice", stationId: "zone-polar", title: "Sea ice through the seasons", tagline: "A surface that expands and retreats", category: "Polar", code: "ICE-01", distance: 2780, side: "left", coords3D: [-5.8, 36.5, -2780], color: "#c4e8f5", badge: "FIELD NOTE", image: photo("polar"), imageAlt: "Polar ice floating on dark seawater", description: "Sea ice forms from ocean water and changes with the seasons. Its bright surface reflects sunlight and provides habitat for life adapted to the cold.", metrics: [{ label: "Forms from", value: "Sea water" }, { label: "Cycle", value: "Seasonal" }], tags: ["Sea ice", "Climate"], specs: ["Bright ice reflects incoming sunlight.", "Sea ice is distinct from land-based glaciers."] },
      { id: "polar-glaciers", stationId: "zone-polar", title: "Glaciers in motion", tagline: "Frozen rivers moving over land", category: "Polar", code: "ICE-02", distance: 3120, side: "right", coords3D: [5.6, 42, -3120], color: "#e1f5fa", image: photo("polar"), imageAlt: "Towering blue-white glacial ice at the coast", description: "Glaciers form where more snow falls than melts over time. Though they appear still, their immense weight causes them to flow slowly across the land.", metrics: [{ label: "Forms from", value: "Snow" }, { label: "Motion", value: "Slow flow" }], tags: ["Glaciers", "Time"], specs: ["Compressed snow becomes dense glacial ice.", "Glaciers reshape the landscape beneath them."] },
    ],
  },
  {
    id: "zone-earth", index: "05", title: "One Living Planet", subtitle: "The view that connects it all",
    megaTitle: "EARTH", startMeters: 3400, endMeters: 4200, targetZ: -3420, cameraY: 48,
    cameraTilt: -0.28, primaryColor: "#28135e", secondaryColor: "#f4cf95",
    themeGradient: "from-[#433096] via-[#24206e] to-[#070d23]",
    description: "From above, oceans, clouds, land and ice become one connected system. The journey ends with a simple perspective: every environment we explored belongs to the same planet.",
    image: photo("earth"), imageAlt: "Clouds and the Earth's surface seen from high above",
    location: "A view from above", fieldNote: "Many landscapes. One shared home.",
    callout: { label: "A shared horizon", sublabel: "Oceans, land, ice and atmosphere", targetCoords: [0, 52, -3800] },
    features: [
      { id: "earth-atmosphere", stationId: "zone-earth", title: "The air between us", tagline: "A thin layer around a living world", category: "Earth", code: "ERT-01", distance: 3580, side: "center", coords3D: [0, 50, -3580], color: "#f4cf95", badge: "FIELD NOTE", image: photo("earth"), imageAlt: "Aerial view of cloud systems above the Earth", description: "The atmosphere is a thin envelope of gases surrounding Earth. It makes life possible, carries weather and helps keep surface temperatures within a habitable range.", metrics: [{ label: "Perspective", value: "Planetary" }, { label: "Element", value: "Air" }], tags: ["Atmosphere", "Weather"], specs: ["Weather occurs mainly in the troposphere.", "The atmosphere connects land and sea."] },
      { id: "earth-connected", stationId: "zone-earth", title: "Everything connects", tagline: "Water, land, air and life in conversation", category: "Earth", code: "ERT-02", distance: 3900, side: "left", coords3D: [-5.2, 55.5, -3900], color: "#ffd9a9", image: photo("earth"), imageAlt: "Land and water beneath cloud cover from above", description: "Water evaporates from oceans, moves through the air and returns as rain or snow. This cycle links distant ecosystems and shapes the places we call home.", metrics: [{ label: "System", value: "Water cycle" }, { label: "Scale", value: "Global" }], tags: ["Water cycle", "Connection"], specs: ["Evaporation moves water into the air.", "Precipitation returns water to land and sea."] },
    ],
  },
];

export const TOTAL_RUNWAY_METERS = 4200;
export const STATION_GAP_PX = 1900;
export const FINALE_SCROLL_ID = "finale";

/** Document height of the five-chapter flight track; the finale + footer flow after it. */
export const FLIGHT_TRACK_PX = STATIONS.length * STATION_GAP_PX;

const TRACK: ReadonlyArray<readonly [number, number]> = [
  ...STATIONS.map(
    (station, i) => [i * STATION_GAP_PX, station.startMeters] as const
  ),
  [FLIGHT_TRACK_PX, TOTAL_RUNWAY_METERS] as const,
];

/**
 * Piecewise-linear map: scroll offset (px) → runway meters.
 * Keeps chapter labels, camera position and the HUD badge in agreement.
 */
export function metersFromScrollY(y: number): number {
  const first = TRACK[0];
  const last = TRACK[TRACK.length - 1];
  if (y <= first[0]) return first[1];
  if (y >= last[0]) return last[1];
  for (let i = 0; i < TRACK.length - 1; i++) {
    const [y0, m0] = TRACK[i];
    const [y1, m1] = TRACK[i + 1];
    if (y <= y1) return m0 + ((y - y0) / (y1 - y0)) * (m1 - m0);
  }
  return last[1];
}

/** Inverse map: runway meters → scroll offset. */
export function scrollYFromMeters(m: number): number {
  const first = TRACK[0];
  const last = TRACK[TRACK.length - 1];
  if (m <= first[1]) return first[0];
  if (m >= last[1]) return last[0];
  for (let i = 0; i < TRACK.length - 1; i++) {
    const [y0, m0] = TRACK[i];
    const [y1, m1] = TRACK[i + 1];
    if (m <= m1) return m0 === m1 ? y0 : y0 + ((m - m0) / (m1 - m0)) * (y1 - y0);
  }
  return last[0];
}
