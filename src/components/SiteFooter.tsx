import React from "react";
import { ArrowUp, Mail, MapPin, Search } from "lucide-react";
import { STATIONS } from "@/data/editionsData";

interface SiteFooterProps {
  onJumpToStation: (id: string) => void;
  onBackToTop: () => void;
  onOpenIndex: () => void;
  onOpenSearch: () => void;
}

const CONTACT_ROWS = [
  {
    label: "General enquiries",
    value: "hello@fieldatlas.studio",
    href: "mailto:hello@fieldatlas.studio?subject=Field%20Atlas%20enquiry",
  },
  {
    label: "Press & collaborations",
    value: "press@fieldatlas.studio",
    href: "mailto:press@fieldatlas.studio?subject=Field%20Atlas%20press",
  },
  {
    label: "Image credits & corrections",
    value: "credits@fieldatlas.studio",
    href: "mailto:credits@fieldatlas.studio?subject=Photo%20credit",
  },
];

/**
 * Terminal footer for the journey — contact details, chapter index and
 * colophon. Everything here is a real, working control (no dead links).
 */
export const SiteFooter: React.FC<SiteFooterProps> = React.memo(
  ({ onJumpToStation, onBackToTop, onOpenIndex, onOpenSearch }) => (
    <footer
      id="site-footer"
      className="pointer-events-auto relative z-10 w-full border-t border-white/15 bg-[#040812]"
    >
      {/* hairline transition from the finale photograph into the footer */}
      <div aria-hidden="true" className="shimmer-rule h-px w-full" />

      <div className="mx-auto max-w-[1680px] px-5 pt-24 pb-[max(8rem,calc(env(safe-area-inset-bottom)+9rem))] sm:px-9 sm:pt-28 lg:px-14">
        {/* Closing statement + contact block */}
        <div className="grid gap-10 border-b border-white/12 pb-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-6">
            <p className="font-mono text-[10px] tracking-[0.3em] text-[#9de6f0] uppercase">
              Field / Atlas — closing page
            </p>
            <h2 className="mt-4 font-geometric text-[clamp(1.9rem,4.4vw,3.4rem)] leading-[1.02] font-bold tracking-[-0.04em] text-white uppercase">
              The map ends.
              <br />
              <span className="font-editorial font-light text-[#ffd9a9] italic normal-case">
                The looking doesn&rsquo;t.
              </span>
            </h2>
            <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/65">
              Field Atlas is an independent editorial study of Earth&rsquo;s landscapes —
              five ecosystems, ten field notes and one continuous flight. No products,
              no sponsors, no destinations to buy. Only places worth paying attention to.
            </p>
            <p className="mt-5 flex items-center gap-2 font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">
              <MapPin className="h-3.5 w-3.5 text-[#9de6f0]" />
              Open water · woodland · dunes · ice · orbit
            </p>
          </div>

          {/* Contact us */}
          <div className="lg:col-span-6 lg:pl-10">
            <div className="flex items-center gap-2">
              <Mail className="h-3.5 w-3.5 text-[#ffd9a9]" />
              <p className="font-mono text-[10px] tracking-[0.28em] text-white/55 uppercase">
                Contact us
              </p>
            </div>
            <ul className="mt-4 space-y-0">
              {CONTACT_ROWS.map((row) => (
                <li key={row.label}>
                  <a
                    href={row.href}
                    className="group flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-b border-white/12 py-3.5 transition-colors hover:border-[#ffd9a9]/60"
                  >
                    <span className="text-sm text-white/70 transition-colors group-hover:text-white">
                      {row.label}
                    </span>
                    <span className="font-mono text-xs text-[#9de6f0] transition-colors group-hover:text-[#ffd9a9]">
                      {row.value}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
            <p className="mt-4 text-xs leading-relaxed text-white/45">
              We read everything and reply within a few field days. For photo
              attributions or a correction, use the credits address above.
            </p>
          </div>
        </div>

        {/* Chapter index + utility links */}
        <div className="grid gap-10 py-10 md:grid-cols-12 md:gap-8">
          <nav aria-label="Footer chapter index" className="md:col-span-6">
            <p className="font-mono text-[10px] tracking-[0.28em] text-white/55 uppercase">
              Explore the atlas
            </p>
            <ul className="mt-4 flex flex-col">
              {STATIONS.map((station) => (
                <li key={station.id}>
                  <button
                    type="button"
                    onClick={() => onJumpToStation(station.id)}
                    className="group flex w-full items-baseline justify-between gap-4 border-b border-white/10 py-2.5 text-left transition-colors hover:border-[#9de6f0]/60"
                  >
                    <span className="flex items-baseline gap-3">
                      <span className="font-mono text-[10px] text-white/40 transition-colors group-hover:text-[#9de6f0]">
                        {station.index}
                      </span>
                      <span className="text-sm text-white/70 transition-colors group-hover:text-white">
                        {station.title}
                      </span>
                    </span>
                    <span className="font-mono text-[10px] text-white/35 transition-colors group-hover:text-white/70">
                      {station.startMeters.toLocaleString()} m
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          <div className="md:col-span-3">
            <p className="font-mono text-[10px] tracking-[0.28em] text-white/55 uppercase">
              Field desk
            </p>
            <ul className="mt-4 space-y-2.5">
              {[
                { label: "All field notes", action: onOpenIndex, icon: "index" },
                { label: "Search the atlas", action: onOpenSearch, icon: "search" },
                { label: "Return to the ocean", action: onBackToTop, icon: "top" },
              ].map((item) => (
                <li key={item.label}>
                  <button
                    type="button"
                    onClick={item.action}
                    className="group inline-flex items-center gap-2 text-sm text-white/65 transition-colors hover:text-[#9de6f0]"
                  >
                    {item.icon === "search" && (
                      <Search className="h-3.5 w-3.5 opacity-70" />
                    )}
                    {item.icon === "top" && (
                      <ArrowUp className="h-3.5 w-3.5 opacity-70" />
                    )}
                    <span className="border-b border-transparent transition-colors group-hover:border-[#9de6f0]/60">
                      {item.label}
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-3">
            <p className="font-mono text-[10px] tracking-[0.28em] text-white/55 uppercase">
              Colophon
            </p>
            <p className="mt-4 text-xs leading-relaxed text-white/55">
              A scroll-driven WebGL field study. Typeset in Syne, Cormorant
              Garamond, Plus Jakarta Sans and JetBrains Mono.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-white/45">
              Photography via Pexels. Motion honours
              <span className="text-white/70"> prefers-reduced-motion</span>.
            </p>
          </div>
        </div>

        {/* Terminal bar */}
        <div className="flex flex-col gap-4 border-t border-white/12 pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="font-mono text-[9px] leading-relaxed tracking-[0.18em] text-white/40 uppercase">
            © 2026 Field Atlas — an independent editorial field study
          </p>
          <p className="font-mono text-[9px] leading-relaxed tracking-[0.18em] text-white/40 uppercase">
            Desert: F. Ungaro · Polar: J. Cooper · Earth: Nothing Ahead / Pexels
          </p>
          <button
            type="button"
            onClick={onBackToTop}
            className="group inline-flex w-fit items-center gap-2 rounded-full border border-white/25 px-4 py-2 font-mono text-[9px] tracking-[0.2em] text-white/75 uppercase transition-colors hover:border-[#9de6f0] hover:text-[#9de6f0]"
          >
            <ArrowUp className="h-3 w-3 transition-transform group-hover:-translate-y-0.5" />
            Back to top
          </button>
        </div>
      </div>
    </footer>
  )
);

SiteFooter.displayName = "SiteFooter";
