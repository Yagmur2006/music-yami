"use client";

import { useApp } from "./AppProvider";
import { usePlayer } from "./PlayerProvider";
import Cover from "./Cover";
import { Icon, type IconName } from "./icons";
import Link from "next/link";

export default function SongSheet() {
  const { sheetSong: s, openSheet, liked, playlist, toggleLike, togglePlaylist, download } = useApp();
  const { playQueue } = usePlayer();

  const open = !!s;
  const isLiked = !!s && liked.includes(s.id);
  const inList = !!s && playlist.includes(s.id);

  const items: { icon: IconName; label: string; on: () => void; active?: boolean }[] = s
    ? [
        { icon: "heart", label: isLiked ? "Remove like" : "Like this song", on: () => toggleLike(s.id), active: isLiked },
        { icon: inList ? "check" : "plus", label: inList ? "In your playlist" : "Add to my playlist", on: () => togglePlaylist(s.id), active: inList },
        { icon: "download", label: "Download", on: () => download(s) },
        { icon: "play", label: "Play this song", on: () => playQueue([s], 0) },
      ]
    : [];

  return (
    <div className={`fixed inset-0 z-[60] ${open ? "" : "pointer-events-none"}`} aria-hidden={!open}>
      <div
        onClick={() => openSheet(null)}
        className={`absolute inset-0 bg-black/60 transition-opacity duration-200 ${open ? "opacity-100" : "opacity-0"}`}
      />
      <div
        className={`glass-deep safe-b absolute bottom-0 left-1/2 w-full max-w-[430px] -translate-x-1/2 rounded-t-[2rem] px-5 pt-3 transition-transform duration-300 ease-out ${open ? "translate-y-0" : "translate-y-full"}`}
      >
        <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-white/25" />
        {s && (
          <>
            <div className="mb-3 flex items-center gap-3">
              <Cover hue={s.hue} className="h-16 w-16 rounded-2xl" />
              <div className="min-w-0">
                <p className="truncate text-lg font-bold">{s.title}</p>
                <p className="truncate text-sm text-cream/60">{s.artist}</p>
                <Link href={`/cafe/${s.cafeId}`} onClick={() => openSheet(null)} className="text-xs font-semibold text-coral">
                  {s.cafeEmoji} {s.cafeName} →
                </Link>
              </div>
            </div>
            <div className="divide-y divide-white/5">
              {items.map((it) => (
                <button
                  key={it.label}
                  type="button"
                  onClick={() => {
                    it.on();
                    openSheet(null);
                  }}
                  className="flex w-full items-center gap-4 py-3.5 text-left text-[15px] font-medium"
                >
                  <span className={it.active ? "text-poster" : "text-cream/80"}>
                    <Icon name={it.icon} filled={it.active && it.icon === "heart"} className="h-5 w-5" />
                  </span>
                  {it.label}
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
