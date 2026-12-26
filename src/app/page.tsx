"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useApp } from "@/components/AppProvider";
import Cover from "@/components/Cover";
import SongRow from "@/components/SongRow";
import { Icon } from "@/components/icons";
import { useFetch } from "@/lib/useFetch";
import type { CafeCard, Song } from "@/lib/types";

export default function HomePage() {
  const { profile, owner, playlist } = useApp();
  const [q, setQ] = useState("");
  const cafes = useFetch<{ cafes: CafeCard[] }>("/api/cafes");
  const topSongs = useFetch<{ songs: Song[] }>("/api/top-songs");
  const playlistUrl = !owner && playlist.length ? `/api/songs?ids=${playlist.join(",")}` : null;
  const songs = useFetch<{ songs: Song[] }>(playlistUrl);

  const term = q.trim().toLowerCase();
  const cafeList = useMemo(
    () => (cafes.data?.cafes ?? []).filter((c) => !term || `${c.name} ${c.tagline} ${c.location}`.toLowerCase().includes(term)),
    [cafes.data, term],
  );
  const topSongList = useMemo(
    () => (topSongs.data?.songs ?? []).filter((s) => !term || `${s.title} ${s.artist} ${s.cafeName}`.toLowerCase().includes(term)),
    [topSongs.data, term],
  );
  const songList = useMemo(() => {
    if (owner || !playlist.length) return [];
    const map = new Map((songs.data?.songs ?? []).map((s) => [s.id, s]));
    return playlist
      .map((id) => map.get(id))
      .filter((s): s is Song => !!s)
      .filter((s) => !term || `${s.title} ${s.artist} ${s.cafeName}`.toLowerCase().includes(term));
  }, [songs.data, playlist, term, owner]);

  return (
    <div className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <header className="flex items-center justify-between">
        <div>
          <p className="script text-base text-ink/75">Hello, {owner ? owner.name : profile.name}</p>
          <h1 className="relative mt-1">
            <span className="poster text-[3.4rem] text-ink">Cafes</span>
            <span className="script absolute -bottom-3 left-[52%] -rotate-6 text-[2.6rem] leading-none text-navy drop-shadow-[0_2px_0_rgba(255,243,249,0.35)]">
              Now
            </span>
          </h1>
        </div>
        <Link href="/profile" aria-label="Profile" className="glass flex h-12 w-12 items-center justify-center rounded-full text-2xl">
          {owner ? owner.emoji : profile.avatar}
        </Link>
      </header>

      <div className="glass mt-8 flex items-center gap-3 rounded-full px-4">
        <Icon name="search" className="h-5 w-5 text-cream/75" />
        <input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search cafes or songs"
          className="h-12 w-full bg-transparent text-base text-cream outline-none placeholder:text-cream/70"
        />
      </div>

      <section className="mt-7">
        <h2 className="mb-3 text-lg font-bold tracking-wide text-ink">Cafes on CafeWave</h2>
        <div className="no-scrollbar -mx-5 flex snap-x gap-3.5 overflow-x-auto px-5 pb-4 pt-1">
          {cafes.loading &&
            [0, 1, 2].map((i) => <div key={i} className="glass h-48 w-36 shrink-0 animate-pulse rounded-[1.8rem]" />)}
          {cafeList.map((c) => (
            <Link
              key={c.id}
              href={`/cafe/${c.id}`}
              className="group relative h-48 w-36 shrink-0 snap-start overflow-hidden rounded-[1.8rem] ring-1 ring-white/40 shadow-[0_14px_30px_rgba(41,19,63,0.28)] active:scale-[0.97]"
            >
              <Cover hue={c.hue} emoji={c.emoji} className="absolute inset-0 h-full w-full rounded-none pb-10" />
              <span className="absolute right-3 top-3 flex h-8 w-8 items-center justify-center rounded-full border border-white/70 text-white backdrop-blur-sm">
                <Icon name="play" className="h-4 w-4" />
              </span>
              <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent px-3 pb-3 pt-10">
                <span className="block truncate text-[15px] font-bold leading-tight">{c.name}</span>
                <span className="block text-[11px] text-cream/70">{c.songCount ?? 0} songs</span>
              </span>
            </Link>
          ))}
          {!cafes.loading && cafes.error && (
            <div className="px-1 py-6">
              <p className="text-sm text-ink/70">Couldn’t load cafes.</p>
              <button type="button" onClick={() => void cafes.reload()} className="mt-2 text-sm font-bold text-navy underline">
                Try again
              </button>
            </div>
          )}
          {!cafes.loading && !cafes.error && cafeList.length === 0 && (
            <div className="px-1 py-6">
              <p className="text-sm text-ink/70">
                {term ? `No cafes match “${q}”.` : "No cafes are available yet."}
              </p>
              {!term && (
                <button type="button" onClick={() => void cafes.reload()} className="mt-2 text-sm font-bold text-navy underline">
                  Refresh cafes
                </button>
              )}
            </div>
          )}
        </div>
        {!owner && playlist.length === 0 && (
          <p className="glass-light mt-2 inline-block rounded-xl px-2 py-1 text-[11px] font-medium leading-relaxed text-ink">
            There are no songs in your personal playlist yet. Add a song to get started.
          </p>
        )}
      </section>

      <section className="mt-6">
        <div className="mb-2 flex items-end justify-between gap-3">
          <h2 className="text-lg font-bold tracking-wide text-ink">Top songs</h2>
          <span className="text-[11px] font-semibold text-ink/80">From our cafes</span>
        </div>
        <div className="-mx-2 flex flex-col">
          {topSongs.loading && [0, 1, 2].map((i) => <div key={i} className="glass m-2 h-14 animate-pulse rounded-2xl" />)}
          {topSongList.map((s, i) => (
            <SongRow key={s.id} song={s} queue={topSongList} index={i} showCafe />
          ))}
          {!topSongs.loading && topSongs.error && (
            <div className="px-2 py-5 text-sm text-ink/70">
              <p>Couldn’t load top songs.</p>
              <button type="button" onClick={() => void topSongs.reload()} className="mt-2 font-bold text-navy underline">
                Try again
              </button>
            </div>
          )}
          {!topSongs.loading && !topSongs.error && topSongList.length === 0 && (
            <p className="px-2 py-5 text-sm text-ink/70">
              {term ? `No top songs match “${q}”.` : "No top songs yet. Cafe owners can choose them in Manage."}
            </p>
          )}
        </div>
      </section>

      {!owner && playlist.length > 0 && (
        <section className="mt-6">
          <h2 className="mb-2 text-lg font-bold tracking-wide text-ink">My Playlist</h2>
          <div className="-mx-2 flex flex-col">
            {songs.loading && [0, 1, 2, 3].map((i) => <div key={i} className="glass m-2 h-14 animate-pulse rounded-2xl" />)}
            {songList.map((s, i) => (
              <SongRow key={s.id} song={s} queue={songList} index={i} showCafe />
            ))}
            {!songs.loading && songList.length === 0 && (
              <p className="px-2 py-6 text-sm text-ink/70">
                {term ? `No playlist songs match “${q}”.` : "No songs found in your playlist."}
              </p>
            )}
          </div>
        </section>
      )}
    </div>
  );
}
