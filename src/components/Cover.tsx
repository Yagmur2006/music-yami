import type { CSSProperties, ReactNode } from "react";
import { Icon } from "./icons";

const COVER_PALETTES = [
  ["#ffb3d1", "#f06aac", "#8e4bc2"],
  ["#e7a6ff", "#a855c7", "#4c3fb5"],
  ["#a9c5ff", "#5b7fe8", "#3d3ba5"],
  ["#ffc0d9", "#e77bb5", "#9b4db7"],
] as const;

export function coverStyle(hue: number): CSSProperties {
  const palette = COVER_PALETTES[Math.abs(Math.round(hue)) % COVER_PALETTES.length] ?? COVER_PALETTES[0];
  const [light, middle, dark] = palette;
  return {
    backgroundImage: [
      "repeating-radial-gradient(circle at 78% 24%, rgba(255,255,255,0.22) 0 2px, transparent 2px 11px)",
      `radial-gradient(circle at 25% 15%, ${light} 0%, transparent 58%)`,
      `linear-gradient(145deg, ${middle}, ${dark})`,
    ].join(","),
  };
}

export default function Cover({
  hue,
  emoji,
  className = "h-14 w-14 rounded-2xl",
  children,
}: {
  hue: number;
  emoji?: string;
  className?: string;
  children?: ReactNode;
}) {
  return (
    <div className={`relative flex shrink-0 items-center justify-center overflow-hidden border border-white/30 shadow-inner ${className}`} style={coverStyle(hue)}>
      <span className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-white/5" />
      {emoji ? (
        <span className="relative z-10 select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)]" style={{ fontSize: "clamp(1.5rem, 40%, 6rem)" }}>
          {emoji}
        </span>
      ) : (
        <Icon name="music" className="relative z-10 h-1/2 w-1/2 text-white/70" />
      )}
      {children}
    </div>
  );
}
