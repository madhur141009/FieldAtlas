import { useState } from "react";
import { X, ArrowUpRight } from "lucide-react";
import { STATIONS, type FeatureNode } from "@/data/editionsData";

interface Props { isOpen: boolean; onClose: () => void; onSelectFeature: (f: FeatureNode) => void; onJumpToStation: (id: string) => void; }
export function AllFeaturesModal({ isOpen, onClose, onSelectFeature, onJumpToStation }: Props) {
  const [filter, setFilter] = useState("All");
  if (!isOpen) return null;
  const features = STATIONS.flatMap(s => s.features).filter(f => filter === "All" || f.category === filter);
  return <div role="presentation" onMouseDown={onClose} className="fixed inset-0 z-50 flex items-center justify-center bg-[#030810]/85 p-3 backdrop-blur-xl sm:p-8">
    <section role="dialog" aria-modal="true" aria-label="All field notes" onMouseDown={e => e.stopPropagation()} className="flex max-h-[88dvh] w-full max-w-5xl flex-col overflow-hidden rounded-2xl border border-white/20 bg-[#0b1423] text-white">
      <div className="flex items-start justify-between gap-4 border-b border-white/15 p-5 sm:p-7"><div><p className="font-mono text-[10px] tracking-[.2em] text-[#9de6f0] uppercase">Field atlas / index</p><h2 className="mt-1 font-geometric text-2xl font-semibold sm:text-3xl">Notes from the journey</h2><p className="mt-1 text-sm text-white/65">Explore ten stories from five connected landscapes.</p></div><button type="button" onClick={onClose} aria-label="Close field notes" className="rounded-full border border-white/20 p-2"><X className="h-4 w-4" /></button></div>
      <nav aria-label="Filter by landscape" className="flex gap-2 overflow-x-auto border-b border-white/10 p-4 sm:px-7">{["All", ...STATIONS.map(s => s.features[0].category)].map(name => <button key={name} onClick={() => setFilter(name)} type="button" className={`shrink-0 rounded-full px-3 py-1.5 font-mono text-[10px] ${filter === name ? "bg-[#a9eaf2] text-[#071323]" : "border border-white/20 text-white/70 hover:text-white"}`}>{name}</button>)}</nav>
      <div className="grid grid-cols-1 gap-5 overflow-y-auto p-4 sm:grid-cols-2 sm:p-7">{features.map(f => <article key={f.id} className="group overflow-hidden border-b border-white/15 pb-4"><button type="button" className="w-full text-left" onClick={() => { onSelectFeature(f); onClose(); }}><div className="relative h-32 overflow-hidden sm:h-40"><img src={f.image} alt={f.imageAlt} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" /></div><span className="mt-3 block font-mono text-[10px] tracking-wider text-[#a9eaf2] uppercase">{f.category} / {f.code}</span><span className="mt-1 flex items-center justify-between gap-2 font-geometric text-lg font-semibold">{f.title}<ArrowUpRight className="h-4 w-4 shrink-0" /></span><span className="mt-1 block text-sm text-white/65">{f.tagline}</span></button><button type="button" className="mt-3 font-mono text-[10px] text-white/55 underline hover:text-white" onClick={() => { onJumpToStation(f.stationId); onClose(); }}>Visit landscape</button></article>)}</div>
    </section>
  </div>;
}
