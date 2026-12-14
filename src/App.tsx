import { useState, useEffect, useCallback, useRef } from "react";
import { FlythroughCanvas, ScreenAnchor } from "@/components/FlythroughCanvas";
import { FlythroughHUD } from "@/components/FlythroughHUD";
import { BlueprintOverlay } from "@/components/BlueprintOverlay";
import { SearchModal } from "@/components/SearchModal";
import { FeatureDrawer } from "@/components/FeatureDrawer";
import { AllFeaturesModal } from "@/components/AllFeaturesModal";
import { RunwayContentOverlay } from "@/components/RunwayContentOverlay";
import { IntroOverlay, SpeedFX } from "@/components/FlightOverlays";
import {
  STATIONS,
  TOTAL_RUNWAY_METERS,
  FINALE_SCROLL_ID,
  metersFromScrollY,
  scrollYFromMeters,
  FeatureNode,
} from "@/data/editionsData";
import { sound } from "@/lib/audioEngine";

export function App() {
  const [scrollProgress, setScrollProgress] = useState(0);
  const [velocity, setVelocity] = useState(0);
  const [wireframeMode, setWireframeMode] = useState(false);
  const [anchors, setAnchors] = useState<ScreenAnchor[]>([]);
  const [selectedFeature, setSelectedFeature] = useState<FeatureNode | null>(null);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isAllFeaturesOpen, setIsAllFeaturesOpen] = useState(false);

  const [footerVisible, setFooterVisible] = useState(false);

  const lastScrollYRef = useRef(0);
  const velocityRef = useRef(0);

  // The flight controls retire once the footer arrives, so the closing page
  // reads as a clean ending rather than sitting under the HUD.
  useEffect(() => {
    const footer = document.getElementById("site-footer");
    if (!footer || typeof IntersectionObserver === "undefined") return;
    const io = new IntersectionObserver(
      (entries) => setFooterVisible(entries[0]?.isIntersecting ?? false),
      { threshold: 0.04 }
    );
    io.observe(footer);
    return () => io.disconnect();
  }, []);

  // Global scroll listener driving the runway flythrough
  useEffect(() => {
    let ticking = false;

    const handleScroll = () => {
      if (!ticking) {
        window.requestAnimationFrame(() => {
          const currentY = window.scrollY;

          const delta = currentY - lastScrollYRef.current;
          lastScrollYRef.current = currentY;

          velocityRef.current = velocityRef.current * 0.8 + delta * 0.2;

          // Camera progress follows the runway map, so the 3D flight completes
          // exactly at the finale and stays parked while the footer is read.
          const p = metersFromScrollY(currentY) / TOTAL_RUNWAY_METERS;

          setScrollProgress(p);
          setVelocity(velocityRef.current);

          // Update synthetic flight audio whoosh based on speed
          sound.updateFlightVelocity(velocityRef.current);

          ticking = false;
        });
        ticking = true;
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    handleScroll();

    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Keyboard navigation shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // ⌘K or Ctrl+K opens search
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen((prev) => !prev);
        sound.playBlip("high");
      }

      // 'w' toggles wireframe mode
      if (e.key === "w" && !isSearchOpen && !selectedFeature) {
        setWireframeMode((prev) => !prev);
        sound.playBlip("mid");
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isSearchOpen, selectedFeature]);

  // Compute active station from current runway meters
  const currentMeters = scrollProgress * TOTAL_RUNWAY_METERS;

  const foundIndex = STATIONS.findIndex(
    (st) => currentMeters >= st.startMeters && currentMeters < st.endMeters
  );
  const activeStationIndex =
    foundIndex === -1
      ? currentMeters >= STATIONS[STATIONS.length - 1].startMeters
        ? STATIONS.length - 1
        : 0
      : foundIndex;

  const activeStation = STATIONS[activeStationIndex] || STATIONS[0];

  // Jump camera directly to specific station kilometer mark (or the finale floor)
  const jumpToStation = useCallback((stationId: string) => {
    const maxScroll = Math.max(document.documentElement.scrollHeight - window.innerHeight, 1);
    if (stationId === FINALE_SCROLL_ID) {
      sound.playStationJump();
      const el = document.getElementById(FINALE_SCROLL_ID);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
      else window.scrollTo({ top: maxScroll, behavior: "smooth" });
      return;
    }
    const target = STATIONS.find((s) => s.id === stationId);
    if (!target) return;

    sound.playStationJump();
    window.scrollTo({
      top: scrollYFromMeters(target.startMeters),
      behavior: "smooth",
    });
  }, []);

  const jumpToNextStation = useCallback(() => {
    // From the last ecosystem, "next" glides into the finale instead of stalling.
    if (activeStationIndex >= STATIONS.length - 1) {
      jumpToStation(FINALE_SCROLL_ID);
      return;
    }
    jumpToStation(STATIONS[activeStationIndex + 1].id);
  }, [activeStationIndex, jumpToStation]);

  const jumpToPrevStation = useCallback(() => {
    const prevIdx = Math.max(activeStationIndex - 1, 0);
    jumpToStation(STATIONS[prevIdx].id);
  }, [activeStationIndex, jumpToStation]);

  const resetToOrigin = useCallback(() => {
    sound.playStationJump();
    window.scrollTo({
      top: 0,
      behavior: "smooth",
    });
  }, []);

  const handleSelectFeature = useCallback((feature: FeatureNode) => {
    sound.playBlip("high");
    setSelectedFeature(feature);
  }, []);

  const handleJumpToFeatureCoordinates = useCallback(
    (feature: FeatureNode) => {
      setSelectedFeature(null);
      window.scrollTo({
        top: scrollYFromMeters(Math.max(0, feature.distance - 20)),
        behavior: "smooth",
      });
      sound.playStationJump();
    },
    []
  );

  return (
    <div className="relative min-h-screen bg-[#05030a] text-white selection:bg-[#00f0ff]/30 selection:text-white overflow-x-hidden font-sans">
      <IntroOverlay />
      <SpeedFX velocity={velocity} />

      {/* 1. Main 3D WebGL Flythrough Canvas (Curved Cobalt-to-Purple Runway, Extruded 3D Text, Clusters) */}
      <FlythroughCanvas
        scrollProgress={scrollProgress}
        velocity={velocity}
        activeStationIndex={activeStationIndex}
        wireframeMode={wireframeMode}
        onUpdateAnchors={setAnchors}
        onSelectFeature={handleSelectFeature}
      />

      {/* 2. Technical Blueprint & Dynamic SVG Leader Lines Overlay */}
      <BlueprintOverlay
        anchors={anchors}
        activeStation={activeStation}
        wireframeMode={wireframeMode}
        onSelectStation={jumpToStation}
      />

      {/* 3. Global HUD: Navigation, Category Sidebar, Speedometer, Runway Scrubber */}
      <FlythroughHUD
        currentMeters={currentMeters}
        activeStation={activeStation}
        velocity={velocity}
        wireframeMode={wireframeMode}
        onToggleWireframe={() => setWireframeMode((prev) => !prev)}
        onOpenSearch={() => setIsSearchOpen(true)}
        onSelectStation={jumpToStation}
        onNextStation={jumpToNextStation}
        onPrevStation={jumpToPrevStation}
        onOpenDrawerList={() => setIsAllFeaturesOpen(true)}
        hideBottomBar={footerVisible}
      />

      {/* 4. Scrollable Vertical Track with Station HTML Milestones + Finale */}
      <RunwayContentOverlay
        onSelectFeature={handleSelectFeature}
        onJumpToStation={jumpToStation}
        onResetToOrigin={resetToOrigin}
        onOpenIndex={() => setIsAllFeaturesOpen(true)}
        onOpenSearch={() => setIsSearchOpen(true)}
      />

      {/* 5. Global Search Modal (⌘K) */}
      <SearchModal
        isOpen={isSearchOpen}
        onClose={() => setIsSearchOpen(false)}
        onSelectFeature={handleSelectFeature}
        onJumpToStation={jumpToStation}
      />

      {/* 6. Feature Detail Drawer (Telemetry, Code, Architecture Specs) */}
      <FeatureDrawer
        feature={selectedFeature}
        onClose={() => setSelectedFeature(null)}
        onJumpToCoordinates={handleJumpToFeatureCoordinates}
      />

      {/* 7. All 120+ Features Catalog Modal */}
      <AllFeaturesModal
        isOpen={isAllFeaturesOpen}
        onClose={() => setIsAllFeaturesOpen(false)}
        onSelectFeature={handleSelectFeature}
        onJumpToStation={jumpToStation}
      />
    </div>
  );
}

export default App;
