import type { CSSProperties, ReactNode } from "react";
import { Icon } from "./icons";

export function coverStyle(hue: number): CSSProperties {
  return {
    backgroundImage: [
      "repeating-radial-gradient(circle at 78% 24%, rgba(255,255,255,0.16) 0 2px, transparent 2px 11px)",
      `radial-gradient(circle at 25% 15%, hsl(${hue} 95% 72%) 0%, transparent 55%)`,
      `linear-gradient(145deg, hsl(${hue} 85% 52%), hsl(${(hue + 55) % 360} 75% 24%))`,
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
    <div className={`relative flex shrink-0 items-center justify-center overflow-hidden ${className}`} style={coverStyle(hue)}>
      {emoji ? (
        <span className="select-none drop-shadow-[0_6px_10px_rgba(0,0,0,0.35)]" style={{ fontSize: "clamp(1.5rem, 40%, 6rem)" }}>
          {emoji}
        </span>
      ) : (
        <Icon name="music" className="h-1/2 w-1/2 text-white/70" />
      )}
      {children}
    </div>
  );
}
