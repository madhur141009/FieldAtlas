import { useMemo, useRef } from "react";

export type AtlasFx = "bubbles" | "spores" | "sand" | "snow" | "stars" | null;

interface InteractiveImageProps {
  src: string;
  alt: string;
  className?: string;
  eager?: boolean;
  fx?: AtlasFx;
  kenburns?: boolean;
}

interface FxParticle {
  left: number;
  size: number;
  delay: number;
  duration: number;
  opacity: number;
  width?: number;
}

function useParticles(fx: AtlasFx, count: number): FxParticle[] {
  return useMemo(() => {
    if (!fx) return [];
    // Deterministic pseudo-random so SSR/CSR stay stable-ish and cheap
    let seed = fx.length * 977 + count * 131;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    return Array.from({ length: count }, () => ({
      left: rand() * 100,
      size:
        fx === "bubbles"
          ? 5 + rand() * 13
          : fx === "spores"
            ? 3 + rand() * 6
            : fx === "sand"
              ? 2 + rand() * 3
              : fx === "snow"
                ? 3 + rand() * 7
                : 1.5 + rand() * 2.8,
      width: fx === "sand" ? 60 + rand() * 150 : undefined,
      delay: rand() * -18,
      duration:
        fx === "bubbles"
          ? 7 + rand() * 8
          : fx === "spores"
            ? 9 + rand() * 9
            : fx === "sand"
              ? 3.5 + rand() * 4
              : fx === "snow"
                ? 8 + rand() * 9
                : 2 + rand() * 4,
      opacity: 0.35 + rand() * 0.65,
    }));
  }, [fx, count]);
}

/** Pointer-position light + gentle lens parallax + ambient particle life. No per-frame React state. */
export function InteractiveImage({
  src,
  alt,
  className = "",
  eager = false,
  fx = null,
  kenburns = true,
}: InteractiveImageProps) {
  const frame = useRef<HTMLDivElement>(null);
  const image = useRef<HTMLImageElement>(null);

  const count =
    fx === "stars" ? 46 : fx === "sand" ? 16 : fx === "bubbles" ? 26 : fx === "snow" ? 34 : fx === "spores" ? 24 : 0;
  const particles = useParticles(fx, count);

  const move = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.pointerType !== "mouse" || !frame.current || !image.current) return;
    const rect = frame.current.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) return;
    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;
    frame.current.style.setProperty("--light-x", `${(x * 100).toFixed(1)}%`);
    frame.current.style.setProperty("--light-y", `${(y * 100).toFixed(1)}%`);
    image.current.style.transform = `translate3d(${((x - 0.5) * -20).toFixed(1)}px, ${((y - 0.5) * -20).toFixed(1)}px, 0) scale(1.06)`;
  };

  const leave = () => {
    if (image.current) image.current.style.transform = "translate3d(0,0,0) scale(1.015)";
  };

  return (
    <div
      ref={frame}
      onPointerMove={move}
      onPointerLeave={leave}
      className={`atlas-image absolute inset-0 isolate overflow-hidden bg-[#0a1327] ${className}`}
      style={{ "--light-x": "50%", "--light-y": "50%" } as React.CSSProperties}
    >
      <div className={`absolute inset-0 ${kenburns ? "atlas-kenburns" : ""}`}>
        <img
          ref={image}
          src={src}
          alt={alt}
          loading={eager ? "eager" : "lazy"}
          decoding="async"
          className="absolute inset-0 h-full w-full object-cover"
          style={{ transform: "translate3d(0,0,0) scale(1.015)", transition: "transform 420ms cubic-bezier(.2,.7,.2,1)" }}
        />
      </div>
      <div className="atlas-image-light pointer-events-none absolute inset-0 z-[1]" />
      {fx && particles.length > 0 && (
        <div aria-hidden="true" className={`atlas-fx fx-${fx}`}>
          {particles.map((p, i) => (
            <span
              key={i}
              style={{
                left: `${p.left}%`,
                width: p.width ? `${p.width}px` : `${p.size}px`,
                height: `${p.size}px`,
                opacity: p.opacity,
                animationDelay: `${p.delay.toFixed(2)}s`,
                animationDuration: `${p.duration.toFixed(2)}s`,
                ...(fx === "stars" ? { top: `${(p.left * 7.3 + i * 13) % 100}%` } : {}),
                ...(fx === "sand" ? { top: `${8 + ((i * 37) % 84)}%` } : {}),
                ...(fx === "spores" ? { bottom: "-6%" } : {}),
              }}
            />
          ))}
        </div>
      )}
    </div>
  );
}
