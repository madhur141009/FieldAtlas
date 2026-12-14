import React from "react";
import { ScreenAnchor } from "./FlythroughCanvas";
import { STATIONS, StationMilestone } from "@/data/editionsData";

interface BlueprintOverlayProps {
  anchors: ScreenAnchor[];
  activeStation: StationMilestone;
  wireframeMode: boolean;
  onSelectStation: (stationId: string) => void;
}

export const BlueprintOverlay: React.FC<BlueprintOverlayProps> = React.memo(
  ({ anchors, activeStation, wireframeMode, onSelectStation }) => {
    // Map station callouts to visible 2D projected anchors
    const anchorMap = new Map(anchors.map((a) => [a.id, a]));

    return (
      <div className="pointer-events-none fixed inset-0 z-10 hidden overflow-hidden xl:block">
        {/* SVG layer for dynamic technical leader lines connecting screen points to 3D world */}
        <svg className="h-full w-full absolute inset-0">
          <defs>
            <marker
              id="dot-marker-cyan"
              viewBox="0 0 10 10"
              refX="5"
              refY="5"
              markerWidth="4"
              markerHeight="4"
            >
              <circle cx="5" cy="5" r="3.5" fill="#00f0ff" />
            </marker>
            <marker
              id="dot-marker-purple"
              viewBox="0 0 10 10"
              refX="5"
              refY="5"
              markerWidth="4"
              markerHeight="4"
            >
              <circle cx="5" cy="5" r="3.5" fill="#bc47ff" />
            </marker>
          </defs>

          {STATIONS.map((station) => {
            const anchor = anchorMap.get(station.id);
            if (!anchor || !anchor.visible) return null;

            // Box origin offset (callout card placed slightly offset from 3D projected point)
            const isLeft = anchor.x < window.innerWidth * 0.45;
            const boxX = isLeft ? Math.max(180, anchor.x - 160) : Math.min(window.innerWidth - 300, anchor.x + 80);
            const boxY = Math.max(120, Math.min(window.innerHeight - 180, anchor.y - 45));

            // Elbow connector line like Shopify Editions technical schematics
            const midX = isLeft ? boxX + 140 : boxX - 20;

            return (
              <g key={station.id} className="transition-opacity duration-300 opacity-90">
                {/* Connecting polyline */}
                <path
                  d={`M ${anchor.x} ${anchor.y} L ${midX} ${boxY + 20} L ${isLeft ? boxX + 120 : boxX} ${boxY + 20}`}
                  fill="none"
                  stroke={station.id === activeStation.id ? "#00f0ff" : "rgba(255, 255, 255, 0.45)"}
                  strokeWidth="1.2"
                  strokeDasharray={station.id === activeStation.id ? "none" : "3 3"}
                  markerStart={station.id === activeStation.id ? "url(#dot-marker-cyan)" : "url(#dot-marker-purple)"}
                />

                {/* Concentric pulse circle at target point */}
                <circle
                  cx={anchor.x}
                  cy={anchor.y}
                  r="6"
                  fill="none"
                  stroke={station.id === activeStation.id ? "#00f0ff" : "rgba(255, 255, 255, 0.4)"}
                  strokeWidth="1.2"
                />
                <circle
                  cx={anchor.x}
                  cy={anchor.y}
                  r="12"
                  fill="none"
                  stroke={station.id === activeStation.id ? "rgba(0, 240, 255, 0.35)" : "rgba(255, 255, 255, 0.15)"}
                  strokeWidth="0.8"
                />
              </g>
            );
          })}
        </svg>

        {/* Floating Callout Boxes aligned to projected 3D anchors */}
        {STATIONS.map((station) => {
          const anchor = anchorMap.get(station.id);
          if (!anchor || !anchor.visible) return null;

          const isLeft = anchor.x < window.innerWidth * 0.45;
          const boxX = isLeft ? Math.max(180, anchor.x - 160) : Math.min(window.innerWidth - 300, anchor.x + 80);
          const boxY = Math.max(120, Math.min(window.innerHeight - 180, anchor.y - 45));

          const isActive = station.id === activeStation.id;

          return (
            <div
              key={`box-${station.id}`}
              style={{
                transform: `translate3d(${boxX}px, ${boxY}px, 0)`,
              }}
              className="pointer-events-auto absolute top-0 left-0 transition-all duration-300"
            >
              <button
                type="button"
                onClick={() => onSelectStation(station.id)}
                className={`group flex flex-col text-left max-w-[240px] p-3 rounded-lg border backdrop-blur-md transition-all ${
                  isActive
                    ? "bg-[#0b143a]/85 border-[#00f0ff] shadow-[0_0_25px_rgba(0,240,255,0.25)]"
                    : "bg-[#0d0a1a]/75 border-white/20 hover:border-white/50"
                }`}
              >
                <div className="flex items-center justify-between gap-2 text-[9px] font-mono tracking-[0.2em] uppercase">
                  <span className={isActive ? "text-[#00f0ff]" : "text-white/60"}>
                    {station.index} · {station.megaTitle}
                  </span>
                  <span className="text-white/40">{station.startMeters}m</span>
                </div>
                <div className="mt-1 text-sm font-semibold text-white tracking-tight leading-snug group-hover:text-[#00f0ff] transition-colors">
                  {station.callout.label}
                </div>
                <div className="mt-0.5 text-[11px] text-white/70 font-light leading-tight">
                  {station.callout.sublabel}
                </div>
              </button>
            </div>
          );
        })}

        {/* Ambient Technical Blueprint Coordinate Overlay */}
        <div className="pointer-events-none absolute inset-0 z-0 p-6 flex flex-col justify-between font-mono text-[9px] tracking-[0.22em] text-white/25 uppercase select-none">
          <div className="flex justify-between items-start">
            <div className="space-y-1">
              <div>FLIGHT PATH: FIVE CONNECTED LANDSCAPES</div>
              <div>PERSPECTIVE: FROM SEA TO SKY</div>
            </div>
            <div className="text-right space-y-1">
              <div>FIELD STUDY / GLOBAL</div>
              <div>VIEW: {wireframeMode ? "TERRAIN WIREFRAME" : "LANDSCAPE"}</div>
            </div>
          </div>
          <div className="flex justify-between items-end pb-12">
            <div>FIELD ATLAS: FIVE CONNECTED ENVIRONMENTS</div>
            <div className="text-right">THE LIVING PLANET · AN IMMERSIVE JOURNEY</div>
          </div>
        </div>
      </div>
    );
  }
);

BlueprintOverlay.displayName = "BlueprintOverlay";
