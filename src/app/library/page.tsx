"use client";

import { useMemo, useState } from "react";
import { useApp } from "@/components/AppProvider";
import { usePlayer } from "@/components/PlayerProvider";
import SongRow from "@/components/SongRow";
import { Icon } from "@/components/icons";
import { useFetch } from "@/lib/useFetch";
import type { Song } from "@/lib/types";

export default function LibraryPage() {
  const { liked, playlist } = useApp();
  const { playQueue, shufflePlay } = usePlayer();
  const [tab, setTab] = useState<"liked" | "playlist">("playlist");
  const ids = tab === "liked" ? liked : playlist;
  const url = ids.length ? `/api/songs?ids=${ids.join(",")}` : null;
  const { data, loading } = useFetch<{ songs: Song[] }>(url);

  const songs = useMemo(() => {
    const map = new Map((data?.songs ?? []).map((s) => [s.id, s]));
    return ids.map((id) => map.get(id)).filter((s): s is Song => !!s);
  }, [data, ids]);

  return (
    <div className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <h1 className="relative">
        <span className="poster text-[3.4rem] text-ink">Library</span>
        <span className="script absolute -bottom-3 left-[48%] -rotate-6 text-[2.4rem] leading-none text-navy drop-shadow-[0_2px_0_rgba(255,243,249,0.35)]">
          yours
        </span>
      </h1>

      <div className="glass mt-9 flex rounded-full p-1">
        {(["playlist", "liked"] as const).map((t) => (
          <button
            key={t}
            type="button"
            onClick={() => setTab(t)}
            className={`flex-1 rounded-full py-2.5 text-sm font-bold transition-colors ${tab === t ? "btn-primary !shadow-none" : "text-cream/60"}`}
          >
            {t === "playlist" ? `My Playlist (${playlist.length})` : `Liked (${liked.length})`}
          </button>
        ))}
      </div>

      {songs.length > 0 && (
        <div className="mt-5 flex gap-3">
          <button type="button" onClick={() => playQueue(songs, 0)} className="btn-primary flex h-12 flex-1 items-center justify-center gap-2 rounded-full font-bold">
            <Icon name="play" className="h-5 w-5" /> Play all
          </button>
          <button type="button" onClick={() => shufflePlay(songs)} className="glass flex h-12 flex-1 items-center justify-center gap-2 rounded-full font-bold">
            <Icon name="shuffle" className="h-5 w-5" /> Shuffle
          </button>
        </div>
      )}

      <div className="-mx-2 mt-4">
        {ids.length > 0 && loading && [0, 1, 2].map((i) => <div key={i} className="glass m-2 h-14 animate-pulse rounded-2xl" />)}
        {songs.map((s, i) => (
          <SongRow key={s.id} song={s} queue={songs} index={i} showCafe />
        ))}
        {ids.length === 0 && (
          <div className="glass mx-2 mt-6 rounded-[2rem] px-6 py-10 text-center">
            <div className="text-5xl">{tab === "liked" ? "💙" : "🎶"}</div>
            <p className="mt-3 text-lg font-bold">{tab === "liked" ? "No liked songs yet" : "Your playlist is empty"}</p>
            <p className="mt-1 text-sm text-cream/60">
              {tab === "liked" ? "Tap the heart on any song to keep it here." : "Use the + button on a cafe or the ⋯ menu on a song to add it."}
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
