"use client";

import { useApp } from "./AppProvider";
import { usePlayer } from "./PlayerProvider";
import Cover, { coverStyle } from "./Cover";
import { Icon } from "./icons";
import { fmt } from "@/lib/types";

export function MiniPlayer() {
  const { current, playing, toggle, next, setFullOpen, time, duration } = usePlayer();
  if (!current) return null;
  const pct = duration ? Math.min(100, (time / duration) * 100) : 0;
  return (
    <div className="fixed bottom-[88px] left-1/2 z-30 w-full max-w-[430px] -translate-x-1/2 px-3">
      <div className="glass-deep relative overflow-hidden rounded-[1.6rem]">
        <div className="flex items-center gap-3 p-2 pr-3">
          <button type="button" onClick={() => setFullOpen(true)} className="flex min-w-0 flex-1 items-center gap-3 text-left" aria-label="Open player">
            <Cover hue={current.hue} className={`h-12 w-12 rounded-2xl ${playing ? "" : ""}`} />
            <span className="min-w-0">
              <span className="block truncate text-[15px] font-semibold">{current.title}</span>
              <span className="block truncate text-xs text-cream/55">{current.artist}</span>
            </span>
          </button>
          <button type="button" onClick={toggle} aria-label={playing ? "Pause" : "Play"} className="flex h-10 w-10 items-center justify-center rounded-full">
            <Icon name={playing ? "pause" : "play"} className="h-6 w-6" />
          </button>
          <button type="button" onClick={next} aria-label="Next" className="flex h-10 w-10 items-center justify-center rounded-full">
            <Icon name="next" className="h-6 w-6" />
          </button>
        </div>
        <div className="absolute inset-x-5 bottom-0 h-[2px] bg-white/10">
          <div className="h-full bg-gradient-to-r from-coral to-poster" style={{ width: `${pct}%` }} />
        </div>
      </div>
    </div>
  );
}

export function FullPlayer() {
  const p = usePlayer();
  const { liked, playlist, toggleLike, togglePlaylist, download } = useApp();
  const { current, playing, time, duration, shuffle, repeat, fullOpen, upNext } = p;
  const open = fullOpen && !!current;
  const isLiked = !!current && liked.includes(current.id);
  const inList = !!current && playlist.includes(current.id);
  const pct = duration ? Math.min(100, (time / duration) * 100) : 0;

  return (
    <div
      className={`fixed inset-0 z-50 mx-auto w-full max-w-[430px] overflow-hidden bg-ink/80 backdrop-blur-2xl transition-transform duration-300 ease-out ${open ? "translate-y-0" : "pointer-events-none translate-y-full"}`}
      aria-hidden={!open}
    >
      {current && (
        <>
          {/* full-bleed artwork */}
          <div className="absolute inset-x-0 top-0 h-[72%]" style={coverStyle(current.hue)}>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className={`${playing ? "spin-slow" : "spin-slow [animation-play-state:paused]"} flex h-64 w-64 items-center justify-center rounded-full border border-white/20 bg-black/20 shadow-2xl backdrop-blur-md`}>
                <div className="flex h-44 w-44 items-center justify-center rounded-full border border-white/20 text-[5.5rem] drop-shadow-xl backdrop-blur-md" style={coverStyle((current.hue + 40) % 360)}>
                  <span className="-rotate-12">{current.cafeEmoji}</span>
                </div>
              </div>
            </div>
            <div className="absolute inset-0 bg-gradient-to-b from-black/30 via-transparent to-ink" />
          </div>

          {/* top bar */}
          <div className="absolute inset-x-0 top-0 flex items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
            <button type="button" onClick={() => p.setFullOpen(false)} aria-label="Close player" className="flex h-11 w-11 items-center justify-center rounded-full">
              <Icon name="chevron-down" className="h-7 w-7" />
            </button>
            <div className="text-center">
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-cream/60">Playing from</p>
              <p className="text-sm font-bold">
                {current.cafeEmoji} {current.cafeName}
              </p>
            </div>
            <button type="button" onClick={() => toggleLike(current.id)} aria-label="Like" className={`flex h-11 w-11 items-center justify-center rounded-full ${isLiked ? "text-poster" : ""}`}>
              <Icon name="heart" filled={isLiked} className="h-6 w-6" />
            </button>
          </div>

          {/* vertical glass toolbar */}
          <div className="glass absolute right-4 top-[22%] flex flex-col items-center gap-1 rounded-[1.4rem] p-1.5">
            <span className="flex h-11 w-11 items-center justify-center text-coral">
              <Icon name="hd" className="h-6 w-6" />
            </span>
            <button type="button" onClick={() => togglePlaylist(current.id)} aria-label="Add to my playlist" className={`flex h-11 w-11 items-center justify-center rounded-full ${inList ? "text-coral" : "text-cream/80"}`}>
              <Icon name={inList ? "check" : "plus"} className="h-6 w-6" />
            </button>
            <button type="button" onClick={() => download(current)} aria-label="Download" className="flex h-11 w-11 items-center justify-center rounded-full text-cream/80">
              <Icon name="download" className="h-6 w-6" />
            </button>
          </div>

          {/* glass player card */}
          <div className="glass-deep safe-b absolute inset-x-3 bottom-3 rounded-[2rem] p-5 pb-6">
            <div className="flex items-start justify-between gap-3">
              <div className="w-14 pt-1 text-xs text-cream/50">
                <span className="block text-[10px] uppercase tracking-wider">Next</span>
                <span className="block truncate font-medium text-cream/70">{upNext ? upNext.title : shuffle ? "Shuffle" : "—"}</span>
              </div>
              <div className="min-w-0 flex-1 text-center">
                <h2 className="truncate text-2xl font-bold">{current.title}</h2>
                <p className="truncate text-sm text-cream/55">{current.artist}</p>
              </div>
              <button type="button" onClick={() => toggleLike(current.id)} aria-label="Like" className={`flex h-9 w-14 items-start justify-end pt-1 ${isLiked ? "text-poster" : "text-cream/50"}`}>
                <Icon name="heart" filled={isLiked} className="h-6 w-6" />
              </button>
            </div>

            <div className="mt-4">
              <input
                type="range"
                className="slider"
                min={0}
                max={duration || 1}
                step={0.1}
                value={Math.min(time, duration || 1)}
                onChange={(e) => p.seek(Number(e.target.value))}
                style={{ ["--p" as string]: `${pct}%` }}
                aria-label="Seek"
              />
              <div className="mt-0.5 flex justify-between text-[11px] text-cream/50">
                <span>{fmt(time)}</span>
                <span>{fmt(duration)}</span>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <button type="button" onClick={p.toggleShuffle} aria-label="Shuffle" className={`flex h-11 w-11 items-center justify-center ${shuffle ? "text-coral" : "text-cream/50"}`}>
                <Icon name="shuffle" className="h-5 w-5" />
              </button>
              <button type="button" onClick={p.prev} aria-label="Previous" className="flex h-12 w-12 items-center justify-center text-cream">
                <Icon name="prev" className="h-7 w-7" />
              </button>
              <button type="button" onClick={p.toggle} aria-label={playing ? "Pause" : "Play"} className="btn-primary flex h-[72px] w-[72px] items-center justify-center rounded-full">
                <Icon name={playing ? "pause" : "play"} className="h-9 w-9" />
              </button>
              <button type="button" onClick={p.next} aria-label="Next" className="flex h-12 w-12 items-center justify-center text-cream">
                <Icon name="next" className="h-7 w-7" />
              </button>
              <button type="button" onClick={p.cycleRepeat} aria-label="Repeat" className={`flex h-11 w-11 items-center justify-center ${repeat !== "off" ? "text-coral" : "text-cream/50"}`}>
                <Icon name={repeat === "one" ? "repeat-one" : "repeat"} className="h-5 w-5" />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
