"use client";

import { useParams, useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { usePlayer } from "@/components/PlayerProvider";
import Cover from "@/components/Cover";
import SongRow from "@/components/SongRow";
import { Icon } from "@/components/icons";
import { useFetch } from "@/lib/useFetch";
import { fmt, type CafeCard, type Song } from "@/lib/types";

export default function CafePage() {
  const { id } = useParams<{ id: string }>();
  const router = useRouter();
  const { addManyToPlaylist } = useApp();
  const { playQueue, shufflePlay, current, playing, toggle } = usePlayer();
  const { data, loading, error } = useFetch<{ cafe: CafeCard; songs: Song[] }>(`/api/cafes/${id}`);

  if (loading) return <div className="p-5 pt-10"><div className="glass h-72 animate-pulse rounded-[2rem]" /></div>;
  if (error || !data) {
    return (
      <div className="p-8 pt-24 text-center">
        <p className="text-lg font-bold">Cafe not found</p>
        <button onClick={() => router.push("/")} className="btn-primary mt-5 rounded-full px-6 py-3 font-bold">Back home</button>
      </div>
    );
  }

  const { cafe, songs } = data;
  const total = songs.reduce((a, s) => a + s.duration, 0);
  const playingHere = !!current && songs.some((s) => s.id === current.id);

  return (
    <div>
      <div className="relative">
        <Cover hue={cafe.hue} emoji={cafe.emoji} className="h-[330px] w-full rounded-none rounded-b-[2.5rem]">
          <div className="absolute inset-0 bg-gradient-to-b from-black/25 via-transparent to-ink/90" />
        </Cover>
        <button
          type="button"
          onClick={() => router.back()}
          aria-label="Back"
          className="glass absolute left-4 top-[max(1.25rem,env(safe-area-inset-top))] flex h-11 w-11 items-center justify-center rounded-full"
        >
          <Icon name="chevron-left" className="h-6 w-6" />
        </button>
        <div className="absolute inset-x-5 bottom-5">
          <p className="script text-base text-cream/85">{cafe.tagline}</p>
          <h1 className="poster mt-1 break-words text-[2.9rem] text-cream">{cafe.name}</h1>
          <p className="mt-3 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-cream/70">
            {cafe.location && (
              <span className="flex items-center gap-1">
                <Icon name="pin" className="h-3.5 w-3.5" /> {cafe.location}
              </span>
            )}
            <span>{songs.length} songs · {fmt(total)}</span>
          </p>
        </div>
      </div>

      <div className="px-5">
        <div className="mt-5 flex items-center gap-3">
          <button
            type="button"
            onClick={() => (playingHere ? toggle() : playQueue(songs, 0))}
            disabled={!songs.length}
            className="btn-primary flex h-14 flex-1 items-center justify-center gap-2 rounded-full text-base font-bold"
          >
            <Icon name={playingHere && playing ? "pause" : "play"} className="h-6 w-6" />
            {playingHere && playing ? "Pause" : "Play playlist"}
          </button>
          <button
            type="button"
            onClick={() => shufflePlay(songs)}
            disabled={!songs.length}
            aria-label="Shuffle play"
            className="glass flex h-14 w-14 items-center justify-center rounded-full"
          >
            <Icon name="shuffle" className="h-6 w-6" />
          </button>
          <button
            type="button"
            onClick={() => addManyToPlaylist(songs.map((s) => s.id))}
            aria-label="Save all to my playlist"
            className="glass flex h-14 w-14 items-center justify-center rounded-full"
          >
            <Icon name="plus" className="h-6 w-6" />
          </button>
        </div>

        <h2 className="mb-2 mt-7 text-lg font-bold tracking-wide text-ink">Playlist</h2>
        <div className="-mx-2">
          {songs.map((s, i) => (
            <SongRow key={s.id} song={s} queue={songs} index={i} />
          ))}
          {!songs.length && <p className="glass-light mx-2 rounded-2xl px-4 py-3 text-center text-sm text-ink">This cafe hasn’t uploaded songs yet.</p>}
        </div>
      </div>
    </div>
  );
}
