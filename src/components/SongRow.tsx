"use client";

import { useApp } from "./AppProvider";
import { usePlayer } from "./PlayerProvider";
import Cover from "./Cover";
import { Icon } from "./icons";
import { fmt, type Song } from "@/lib/types";

export default function SongRow({
  song,
  queue,
  index,
  showCafe = false,
}: {
  song: Song;
  queue: Song[];
  index: number;
  showCafe?: boolean;
}) {
  const { liked, toggleLike, openSheet } = useApp();
  const { current, playing, playQueue } = usePlayer();
  const active = current?.id === song.id;
  const isLiked = liked.includes(song.id);

  return (
    <div
      className={`flex items-center gap-3 rounded-2xl border border-white/25 p-2 transition-colors ${active ? "bg-cream" : "bg-cream/80 active:bg-cream"}`}
    >
      <button
        type="button"
        onClick={() => playQueue(queue, index)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
        aria-label={`Play ${song.title}`}
      >
        <Cover hue={song.hue} className="h-14 w-14 rounded-2xl">
          {active && (
            <span className="absolute inset-0 flex items-center justify-center bg-black/40">
              <span className={`eq flex h-4 items-end gap-0.5 ${playing ? "" : "paused"}`}>
                <span />
                <span />
                <span />
              </span>
            </span>
          )}
        </Cover>
        <span className="min-w-0">
          <span className={`block truncate text-[15px] font-semibold ${active ? "text-navy" : "text-ink"}`}>{song.title}</span>
          <span className="block truncate text-[13px] text-ink/65">
            {song.artist}
            {showCafe ? ` · ${song.cafeName}` : ` · ${fmt(song.duration)}`}
          </span>
        </span>
      </button>
      <button
        type="button"
        onClick={() => toggleLike(song.id)}
        aria-label={isLiked ? "Unlike" : "Like"}
        className={`flex h-10 w-10 items-center justify-center rounded-full ${isLiked ? "text-navy" : "text-ink/55"}`}
      >
        <Icon name="heart" filled={isLiked} className="h-[22px] w-[22px]" />
      </button>
      <button
        type="button"
        onClick={() => openSheet(song)}
        aria-label="More options"
        className="flex h-10 w-8 items-center justify-center text-ink/55"
      >
        <Icon name="more" className="h-5 w-5" />
      </button>
    </div>
  );
}
