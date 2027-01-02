"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { Song } from "@/lib/types";

export type Repeat = "off" | "all" | "one";

type PlayerState = {
  current: Song | null;
  upNext: Song | null;
  playing: boolean;
  time: number;
  duration: number;
  shuffle: boolean;
  repeat: Repeat;
  fullOpen: boolean;
  playQueue: (songs: Song[], index?: number) => void;
  shufflePlay: (songs: Song[]) => void;
  toggle: () => void;
  next: () => void;
  prev: () => void;
  seek: (t: number) => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  setFullOpen: (v: boolean) => void;
};

const Ctx = createContext<PlayerState | null>(null);

export function usePlayer() {
  const v = useContext(Ctx);
  if (!v) throw new Error("usePlayer outside provider");
  return v;
}

export default function PlayerProvider({ children }: { children: ReactNode }) {
  const audioRef = useRef<HTMLAudioElement>(null);
  const queueRef = useRef<Song[]>([]);
  const indexRef = useRef(-1);
  const shuffleRef = useRef(false);
  const repeatRef = useRef<Repeat>("off");

  const [current, setCurrent] = useState<Song | null>(null);
  const [upNext, setUpNext] = useState<Song | null>(null);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [shuffle, setShuffle] = useState(false);
  const [repeat, setRepeat] = useState<Repeat>("off");
  const [fullOpen, setFullOpen] = useState(false);

  const peek = useCallback(() => {
    const q = queueRef.current;
    if (!q.length) return null;
    if (shuffleRef.current) return null;
    const i = indexRef.current + 1;
    return q[i] ?? (repeatRef.current === "all" ? q[0] : null);
  }, []);

  const start = useCallback(
    (q: Song[], i: number) => {
      const a = audioRef.current;
      if (!a || !q[i]) return;
      queueRef.current = q;
      indexRef.current = i;
      setCurrent(q[i]);
      setTime(0);
      setDuration(q[i].duration);
      a.src = q[i].audioUrl;
      a.play().catch(() => setPlaying(false));
      setUpNext(peek());
      if ("mediaSession" in navigator) {
        navigator.mediaSession.metadata = new MediaMetadata({
          title: q[i].title,
          artist: q[i].artist,
          album: q[i].cafeName,
        });
      }
    },
    [peek],
  );

  const next = useCallback(
    (auto = false) => {
      const q = queueRef.current;
      const a = audioRef.current;
      if (!q.length || !a) return;
      if (auto && repeatRef.current === "one") {
        a.currentTime = 0;
        a.play().catch(() => {});
        return;
      }
      let i: number;
      if (shuffleRef.current && q.length > 1) {
        do {
          i = Math.floor(Math.random() * q.length);
        } while (i === indexRef.current);
      } else {
        i = indexRef.current + 1;
        if (i >= q.length) {
          if (repeatRef.current === "all" || !auto) i = 0;
          else {
            a.pause();
            a.currentTime = 0;
            setPlaying(false);
            return;
          }
        }
      }
      start(q, i);
    },
    [start],
  );

  const prev = useCallback(() => {
    const a = audioRef.current;
    const q = queueRef.current;
    if (!a || !q.length) return;
    if (a.currentTime > 3) {
      a.currentTime = 0;
      return;
    }
    const i = indexRef.current - 1 < 0 ? q.length - 1 : indexRef.current - 1;
    start(q, i);
  }, [start]);

  const toggle = useCallback(() => {
    const a = audioRef.current;
    if (!a || !queueRef.current.length) return;
    if (a.paused) a.play().catch(() => setPlaying(false));
    else a.pause();
  }, []);

  const playQueue = useCallback(
    (songs: Song[], index = 0) => {
      if (!songs.length) return;
      start(songs, index);
    },
    [start],
  );

  const shufflePlay = useCallback(
    (songs: Song[]) => {
      if (!songs.length) return;
      shuffleRef.current = true;
      setShuffle(true);
      start(songs, Math.floor(Math.random() * songs.length));
    },
    [start],
  );

  const seek = useCallback((t: number) => {
    const a = audioRef.current;
    if (!a) return;
    a.currentTime = t;
    setTime(t);
  }, []);

  const toggleShuffle = useCallback(() => {
    shuffleRef.current = !shuffleRef.current;
    setShuffle(shuffleRef.current);
    setUpNext(peek());
  }, [peek]);

  const cycleRepeat = useCallback(() => {
    const n: Repeat = repeatRef.current === "off" ? "all" : repeatRef.current === "all" ? "one" : "off";
    repeatRef.current = n;
    setRepeat(n);
    setUpNext(peek());
  }, [peek]);

  // lock page scroll when the full player is open
  useEffect(() => {
    document.body.style.overflow = fullOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [fullOpen]);

  useEffect(() => {
    if (!("mediaSession" in navigator)) return;
    navigator.mediaSession.setActionHandler("play", () => toggle());
    navigator.mediaSession.setActionHandler("pause", () => toggle());
    navigator.mediaSession.setActionHandler("nexttrack", () => next());
    navigator.mediaSession.setActionHandler("previoustrack", () => prev());
  }, [toggle, next, prev]);

  const value = useMemo<PlayerState>(
    () => ({
      current,
      upNext,
      playing,
      time,
      duration,
      shuffle,
      repeat,
      fullOpen,
      playQueue,
      shufflePlay,
      toggle,
      next: () => next(false),
      prev,
      seek,
      toggleShuffle,
      cycleRepeat,
      setFullOpen,
    }),
    [current, upNext, playing, time, duration, shuffle, repeat, fullOpen, playQueue, shufflePlay, toggle, next, prev, seek, toggleShuffle, cycleRepeat],
  );

  return (
    <Ctx.Provider value={value}>
      {children}
      <audio
        ref={audioRef}
        preload="metadata"
        playsInline
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onTimeUpdate={(e) => setTime(e.currentTarget.currentTime)}
        onLoadedMetadata={(e) => {
          const d = e.currentTarget.duration;
          if (Number.isFinite(d) && d > 0) setDuration(d);
        }}
        onEnded={() => next(true)}
        onError={() => setPlaying(false)}
      />
    </Ctx.Provider>
  );
}
