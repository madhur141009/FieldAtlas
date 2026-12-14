import { useEffect } from "react";
import { X, ArrowUpRight } from "lucide-react";
import { type FeatureNode } from "@/data/editionsData";

interface Props { feature: FeatureNode | null; onClose: () => void; onJumpToCoordinates: (feature: FeatureNode) => void; }
export function FeatureDrawer({ feature, onClose, onJumpToCoordinates }: Props) {
  useEffect(() => { if (!feature) return; const handler = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); }; window.addEventListener("keydown", handler); return () => window.removeEventListener("keydown", handler); }, [feature, onClose]);
  if (!feature) return null;
  return <div role="presentation" onMouseDown={onClose} className="fixed inset-0 z-50 flex justify-end bg-[#030810]/75 backdrop-blur-md">
    <aside role="dialog" aria-modal="true" aria-label={feature.title} onMouseDown={e => e.stopPropagation()} className="flex h-full w-full max-w-xl flex-col overflow-y-auto border-l border-white/20 bg-[#0b1423] text-white shadow-2xl">
      <div className="relative h-[30vh] min-h-[200px] w-full shrink-0 sm:h-[36vh]"><img src={feature.image} alt={feature.imageAlt} className="h-full w-full object-cover" /><div className="absolute inset-0 bg-gradient-to-t from-[#0b1423] to-transparent" /><button type="button" onClick={onClose} aria-label="Close field note" className="absolute top-5 right-5 rounded-full border border-white/30 bg-[#071423]/70 p-2 backdrop-blur-md"><X className="h-4 w-4" /></button><span className="absolute bottom-4 left-6 font-mono text-[10px] tracking-widest text-white/90 uppercase">Field note / {feature.code}</span></div>
      <div className="flex flex-1 flex-col px-6 pb-8 sm:px-9"><p className="font-mono text-[10px] tracking-[.2em] text-[#a9eaf2] uppercase">{feature.category}</p><h2 className="mt-3 font-geometric text-3xl font-semibold leading-tight sm:text-4xl">{feature.title}</h2><p className="mt-3 font-editorial text-xl text-white/70 italic sm:text-2xl">{feature.tagline}</p><p className="mt-7 text-base leading-relaxed text-white/80">{feature.description}</p><div className="mt-8 flex gap-8 border-y border-white/15 py-5">{feature.metrics.map(m => <div key={m.label}><p className="font-mono text-[9px] tracking-wider text-white/50 uppercase">{m.label}</p><p className="mt-1 font-geometric text-lg text-white">{m.value}</p></div>)}</div><h3 className="mt-8 font-mono text-[10px] tracking-[.2em] text-[#a9eaf2] uppercase">A closer look</h3><ul className="mt-3 space-y-3">{feature.specs.map(s => <li key={s} className="flex gap-3 text-sm leading-relaxed text-white/75"><span className="text-[#a9eaf2]">+</span>{s}</li>)}</ul><button type="button" onClick={() => onJumpToCoordinates(feature)} className="mt-9 flex items-center justify-between border-b border-[#a9eaf2] py-3 font-mono text-xs text-white hover:text-[#a9eaf2]">Continue the journey <ArrowUpRight className="h-4 w-4" /></button></div>
    </aside>
  </div>;
}
