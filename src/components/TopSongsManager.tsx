"use client";

import { useEffect, useState } from "react";
import { useApp } from "./AppProvider";
import Cover from "./Cover";
import { Icon } from "./icons";
import { useFetch } from "@/lib/useFetch";
import { fmt, MAX_TOP_SONGS, type Song } from "@/lib/types";

export default function TopSongsManager({ songs }: { songs: Song[] }) {
  const { showToast } = useApp();
  const { data, loading, error, reload } = useFetch<{ topSongIds: number[] }>("/api/manage/top-songs");
  const [selected, setSelected] = useState<number[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (data) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSelected(data.topSongIds);
    }
  }, [data]);

  const toggle = (id: number) => {
    if (loading || saving) return;
    const exists = selected.includes(id);
    if (!exists && selected.length >= MAX_TOP_SONGS) {
      showToast(`Choose up to ${MAX_TOP_SONGS} top songs`);
      return;
    }
    setSelected(exists ? selected.filter((songId) => songId !== id) : [...selected, id]);
  };

  const save = async () => {
    setSaving(true);
    try {
      const res = await fetch("/api/manage/top-songs", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ songIds: selected }),
      });
      const result = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(result.error ?? "Could not save top songs");
      showToast("Top songs updated");
      await reload();
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Could not save top songs");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div id="top-songs" className="mt-5 border-t border-white/10 pt-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="text-lg font-bold">Top songs</h3>
          <p className="mt-1 text-xs leading-relaxed text-cream/55">
            Choose up to {MAX_TOP_SONGS} songs. Your selections appear on the home page.
          </p>
        </div>
        <span className="glass-subtle shrink-0 rounded-full border border-white/15 px-3 py-1 text-xs font-bold text-cream/70">
          {selected.length}/{MAX_TOP_SONGS}
        </span>
      </div>

      {loading ? (
        <div className="mt-4 flex flex-col gap-2">
          {[0, 1, 2].map((i) => <div key={i} className="glass h-16 animate-pulse rounded-2xl" />)}
        </div>
      ) : error ? (
        <div className="glass-subtle mt-4 rounded-2xl border border-white/15 p-4 text-sm text-cream/65">
          <p>Couldn’t load your top songs.</p>
          <button type="button" onClick={() => void reload()} className="mt-2 font-bold text-coral underline">
            Try again
          </button>
        </div>
      ) : (
        <>
          <div className="mt-4 flex flex-col gap-2">
            {songs.map((song) => {
              const position = selected.indexOf(song.id);
              const active = position >= 0;
              return (
                <button
                  key={song.id}
                  type="button"
                  aria-pressed={active}
                  disabled={saving}
                  onClick={() => toggle(song.id)}
                  className={`flex items-center gap-3 rounded-2xl border p-2 text-left transition-colors ${active ? "border-coral/60 bg-coral/10 backdrop-blur-md" : "glass-subtle border-white/10"}`}
                >
                  <Cover hue={song.hue} className="h-12 w-12 rounded-xl" />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-[15px] font-semibold">{song.title}</span>
                    <span className="block truncate text-xs text-cream/55">{song.artist} · {fmt(song.duration)}</span>
                  </span>
                  <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-sm font-bold ${active ? "border border-white/40 bg-coral text-ink backdrop-blur-md" : "glass-subtle border border-white/15 text-cream/60"}`}>
                    {active ? position + 1 : <Icon name="plus" className="h-4 w-4" />}
                  </span>
                </button>
              );
            })}
            {!songs.length && <p className="py-4 text-center text-sm text-cream/50">Add songs to your cafe playlist first.</p>}
          </div>
          <button
            type="button"
            onClick={save}
            disabled={saving || loading}
            className="btn-primary mt-4 h-12 w-full rounded-full text-base font-bold"
          >
            {saving ? "Saving…" : "Save top songs"}
          </button>
        </>
      )}
    </div>
  );
}
