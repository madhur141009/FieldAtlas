import { useState } from "react";
import { ArrowDown, ChevronLeft, ChevronRight, Compass, Layers, Search, Volume2, VolumeX } from "lucide-react";
import { STATIONS, TOTAL_RUNWAY_METERS, FINALE_SCROLL_ID, type StationMilestone } from "@/data/editionsData";
import { sound } from "@/lib/audioEngine";

interface FlythroughHUDProps {
  currentMeters: number;
  activeStation: StationMilestone;
  velocity: number;
  wireframeMode: boolean;
  onToggleWireframe: () => void;
  onOpenSearch: () => void;
  onSelectStation: (stationId: string) => void;
  onNextStation: () => void;
  onPrevStation: () => void;
  onOpenDrawerList: () => void;
  hideBottomBar?: boolean;
}

export function FlythroughHUD({ currentMeters, activeStation, wireframeMode, onToggleWireframe, onOpenSearch, onSelectStation, onNextStation, onPrevStation, onOpenDrawerList, hideBottomBar = false }: FlythroughHUDProps) {
  const [muted, setMuted] = useState(sound.getMuted());
  const progress = Math.min(Math.max(currentMeters / TOTAL_RUNWAY_METERS, 0), 1);
  const isFinale = progress > 0.93;
  const shownIndex = isFinale ? "FIN" : activeStation.index;
  const shownTitle = isFinale ? "The Journey Continues" : activeStation.title;

  return (
    <div className="pointer-events-none fixed inset-0 z-30 flex flex-col justify-between text-white">
      <header className="pointer-events-auto flex min-h-16 items-center justify-between gap-2 border-b border-white/15 bg-[#050914]/85 px-4 backdrop-blur-xl sm:px-7 lg:px-10">
        <button type="button" onClick={() => onSelectStation(STATIONS[0].id)} className="flex shrink-0 items-center gap-2.5 text-left" aria-label="Return to first chapter">
          <span className="flex h-7 w-7 items-center justify-center rounded-full border border-[#9cdef0]/50 text-[#9cdef0]"><Compass className="h-4 w-4" /></span>
          <span className="flex flex-col"><span className="font-geometric text-sm font-bold leading-none tracking-[-.03em] sm:text-base">FIELD / ATLAS</span><span className="mt-1 font-mono text-[8px] tracking-[.17em] text-white/55 uppercase">A journey through Earth</span></span>
        </button>
        <nav aria-label="Chapters" className="hidden items-center gap-1 lg:flex">
          {STATIONS.map(station => <button key={station.id} type="button" onClick={() => onSelectStation(station.id)} aria-current={station.id === activeStation.id ? "true" : undefined} className={`rounded-full px-3 py-2 font-mono text-[10px] tracking-[.12em] uppercase transition-colors ${station.id === activeStation.id ? "bg-white/15 text-white" : "text-white/60 hover:text-white"}`}>{station.title}</button>)}
        </nav>
        <div className="flex shrink-0 items-center gap-1 sm:gap-2">
          <button type="button" aria-label="Search field notes" onClick={onOpenSearch} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 hover:border-white/60 hover:text-white"><Search className="h-4 w-4" /></button>
          <button type="button" aria-label={wireframeMode ? "Show solid terrain" : "Show terrain wireframe"} onClick={onToggleWireframe} className={`hidden h-9 w-9 items-center justify-center rounded-full border border-white/20 hover:border-white/60 sm:flex ${wireframeMode ? "text-[#9cdef0]" : "text-white/80"}`}><Layers className="h-4 w-4" /></button>
          <button type="button" aria-label={muted ? "Turn on flight sound" : "Mute flight sound"} onClick={() => { sound.setMuted(!muted); setMuted(!muted); }} className="hidden h-9 w-9 items-center justify-center rounded-full border border-white/20 text-white/80 hover:border-white/60 sm:flex">{muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}</button>
          <button type="button" onClick={onOpenDrawerList} className="ml-1 rounded-full bg-white px-3 py-2.5 font-mono text-[9px] font-semibold tracking-[.09em] text-[#091326] uppercase transition-colors hover:bg-[#a9eaf2] sm:px-4">Field notes</button>
        </div>
      </header>

      <div className="pointer-events-auto absolute top-20 right-4 rounded-full border border-white/15 bg-[#050914]/65 px-3 py-1.5 font-mono text-[10px] text-white/80 backdrop-blur-md sm:right-7 lg:top-24">
        {shownIndex} / 05 <span className="mx-1.5 text-white/30">|</span> {Math.round(currentMeters).toLocaleString()} / 4,200
      </div>

      <aside aria-label="Chapter navigation" className="pointer-events-auto absolute top-1/2 right-5 hidden -translate-y-1/2 flex-col gap-2 rounded-2xl border border-white/15 bg-[#050914]/70 p-2 backdrop-blur-xl xl:flex">
        {STATIONS.map(station => <button key={station.id} type="button" onClick={() => onSelectStation(station.id)} title={station.title} aria-label={`Go to ${station.title}`} className={`flex h-9 w-9 items-center justify-center rounded-xl font-mono text-[10px] transition-colors ${station.id === activeStation.id ? "bg-white text-[#081127]" : "text-white/60 hover:bg-white/10 hover:text-white"}`}>{station.index}</button>)}
      </aside>

      <div
        className={`pointer-events-auto bg-gradient-to-t from-[#050914] via-[#050914]/95 to-transparent px-4 pt-8 pb-[max(16px,env(safe-area-inset-bottom))] transition-all duration-500 ease-out sm:px-7 lg:px-10 ${
          hideBottomBar
            ? "translate-y-6 opacity-0 pointer-events-none"
            : "translate-y-0 opacity-100"
        }`}
        aria-hidden={hideBottomBar}
      >
        <div className="mx-auto max-w-[1240px]">
          <div className="flex items-center justify-between gap-3 pb-4 font-mono text-[9px] tracking-[.16em] text-white/70 uppercase sm:text-[10px]">
            <span>{shownIndex} / 05 &nbsp; {shownTitle}</span>
            <span className="hidden items-center gap-2 text-white/50 sm:flex">Scroll to travel <ArrowDown className="h-3 w-3" /></span>
            <span>{Math.round(progress * 100)}% explored</span>
          </div>
          <div className="relative h-px bg-white/25"><div className="h-full bg-[#a9eaf2]" style={{ width: `${progress * 100}%` }} />
            {STATIONS.map(station => <button key={station.id} type="button" onClick={() => onSelectStation(station.id)} title={station.title} aria-label={`Jump to ${station.title}`} className="absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center" style={{ left: `${station.startMeters / TOTAL_RUNWAY_METERS * 100}%` }}><span className={`h-2 w-2 rounded-full border border-white ${station.id === activeStation.id && !isFinale ? "bg-[#a9eaf2] shadow-[0_0_14px_#a9eaf2]" : "bg-[#091326]"}`} /></button>)}
            <button type="button" onClick={() => onSelectStation(FINALE_SCROLL_ID)} title="Finale" aria-label="Jump to the finale" className="absolute top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center" style={{ left: "100%" }}><span className={`h-2.5 w-2.5 rotate-45 border border-[#ffd9a9] ${isFinale ? "bg-[#ffd9a9] shadow-[0_0_14px_#ffd9a9]" : "bg-[#091326]"}`} /></button>
          </div>
          <div className="mt-4 flex items-center justify-between">
            <button type="button" onClick={onPrevStation} aria-label="Previous chapter" className="flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 font-mono text-[9px] tracking-[.1em] text-white/80 hover:border-white/70"><ChevronLeft className="h-3.5 w-3.5" /><span className="hidden sm:inline">Previous</span></button>
            <span className="font-editorial text-base text-white/70 italic sm:text-lg">{activeStation.fieldNote}</span>
            <button type="button" onClick={onNextStation} aria-label="Next chapter" className="flex items-center gap-1 rounded-full border border-white/20 px-3 py-1.5 font-mono text-[9px] tracking-[.1em] text-white/80 hover:border-white/70"><span className="hidden sm:inline">Next</span><ChevronRight className="h-3.5 w-3.5" /></button>
          </div>
        </div>
      </div>
    </div>
  );
}
