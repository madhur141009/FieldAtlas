import { useEffect, useMemo, useState } from "react";
import { Search, X, ArrowUpRight } from "lucide-react";
import { STATIONS, type FeatureNode } from "@/data/editionsData";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelectFeature: (feature: FeatureNode) => void;
  onJumpToStation: (id: string) => void;
}

export function SearchModal({ isOpen, onClose, onSelectFeature, onJumpToStation }: Props) {
  const [query, setQuery] = useState("");
  useEffect(() => { if (!isOpen) setQuery(""); }, [isOpen]);
  useEffect(() => { const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", handler); return () => window.removeEventListener("keydown", handler); }, [onClose]);
  const results = useMemo(() => {
    const q = query.toLowerCase().trim();
    return STATIONS.flatMap(s => s.features).filter(f => !q || `${f.title} ${f.category} ${f.description} ${f.tags.join(" ")}`.toLowerCase().includes(q));
  }, [query]);
  if (!isOpen) return null;
  return <div role="presentation" onMouseDown={onClose} className="fixed inset-0 z-50 flex items-start justify-center bg-[#030810]/85 px-4 pt-[10vh] backdrop-blur-xl">
    <section role="dialog" aria-modal="true" aria-label="Search the field atlas" onMouseDown={e => e.stopPropagation()} className="flex max-h-[80vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl border border-white/20 bg-[#0b1423] text-white shadow-2xl">
      <div className="flex items-center gap-3 border-b border-white/15 p-4 sm:p-5"><Search className="h-5 w-5 shrink-0 text-[#9de6f0]" /><input autoFocus value={query} onChange={e => setQuery(e.target.value)} placeholder="Search oceans, forests, ice..." aria-label="Search field notes" className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-white/45 sm:text-base" /><button type="button" aria-label="Close search" onClick={onClose}><X className="h-5 w-5" /></button></div>
      <div className="flex gap-2 overflow-x-auto border-b border-white/10 p-3 scrollbar-none">{STATIONS.map(s => <button key={s.id} type="button" onClick={() => { onJumpToStation(s.id); onClose(); }} className="shrink-0 rounded-full border border-white/20 px-3 py-1.5 font-mono text-[10px] text-white/75 hover:text-white">{s.title}</button>)}</div>
      <div className="overflow-y-auto p-2 sm:p-3">{results.length ? results.map(f => <button key={f.id} type="button" onClick={() => { onSelectFeature(f); onClose(); }} className="group flex w-full items-center gap-4 rounded-xl p-2 text-left hover:bg-white/10"><img src={f.image} alt="" className="h-14 w-16 rounded-md object-cover sm:h-16 sm:w-20" /><span className="min-w-0 flex-1"><span className="block font-mono text-[9px] tracking-wider text-[#9de6f0] uppercase">{f.category} / {f.code}</span><span className="mt-1 block text-sm font-semibold text-white sm:text-base">{f.title}</span><span className="block truncate text-xs text-white/65">{f.tagline}</span></span><ArrowUpRight className="h-4 w-4 text-white/50 group-hover:text-white" /></button>) : <p className="p-7 text-center text-sm text-white/60">No field notes found. Try another place or topic.</p>}</div>
    </section>
  </div>;
}
