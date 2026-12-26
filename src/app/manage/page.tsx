"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import { usePlayer } from "@/components/PlayerProvider";
import Cover from "@/components/Cover";
import TopSongsManager from "@/components/TopSongsManager";
import BulkSongUpload from "@/components/BulkSongUpload";
import { Icon } from "@/components/icons";
import { useFetch } from "@/lib/useFetch";
import { fmt, type CafeCard, type Song } from "@/lib/types";

const EMOJIS = ["☕", "🍰", "🥐", "🍵", "🎾", "🍹", "🍷", "🍕", "🎧", "🌿", "🧁", "🏃"];

export default function ManagePage() {
  const router = useRouter();
  const { owner, refreshOwner, showToast } = useApp();
  const { playQueue } = usePlayer();
  const { data, reload } = useFetch<{ cafe: CafeCard; songs: Song[] }>(owner ? `/api/cafes/${owner.id}` : null);

  const [form, setForm] = useState({ name: "", tagline: "", location: "", emoji: "☕", hue: 200 });
  const [savingCafe, setSavingCafe] = useState(false);

  useEffect(() => {
    if (owner) {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setForm({ name: owner.name, tagline: owner.tagline, location: owner.location, emoji: owner.emoji, hue: owner.hue });
    }
  }, [owner]);

  // upload state
  const fileRef = useRef<HTMLInputElement>(null);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [artist, setArtist] = useState("");
  const [url, setUrl] = useState("");
  const [duration, setDuration] = useState(180);
  const [uploading, setUploading] = useState(false);
  const [err, setErr] = useState("");

  if (!owner) {
    return (
      <div className="px-6 pt-28 text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-[1.6rem] glass text-4xl">🔒</div>
        <h1 className="poster mt-6 text-4xl text-ink">Owners only</h1>
        <p className="mt-3 text-ink/70">Login as a cafe owner to upload your own playlist.</p>
        <button onClick={() => router.push("/login")} className="btn-primary mt-6 h-14 w-full rounded-full text-base font-bold">
          Login as cafe owner
        </button>
      </div>
    );
  }

  const songs = data?.songs ?? [];

  const pickFile = (f: File | null) => {
    setFile(f);
    if (!f) return;
    if (!title) setTitle(f.name.replace(/\.[^.]+$/, "").replace(/[_-]+/g, " "));
    const a = new Audio();
    const obj = URL.createObjectURL(f);
    a.src = obj;
    a.onloadedmetadata = () => {
      if (Number.isFinite(a.duration)) setDuration(Math.round(a.duration));
      URL.revokeObjectURL(obj);
    };
  };

  const saveCafe = async () => {
    setSavingCafe(true);
    const res = await fetch("/api/manage/cafe", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    setSavingCafe(false);
    if (res.ok) {
      await refreshOwner();
      reload();
      showToast("Cafe profile updated");
    } else showToast("Could not save");
  };

  const upload = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    setUploading(true);
    const fd = new FormData();
    fd.set("title", title);
    fd.set("artist", artist);
    fd.set("duration", String(duration));
    if (file) fd.set("file", file);
    else fd.set("url", url);
    try {
      const res = await fetch("/api/manage/songs", { method: "POST", body: fd });
      const d = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(d.error ?? "Upload failed");
      setFile(null);
      setTitle("");
      setArtist("");
      setUrl("");
      if (fileRef.current) fileRef.current.value = "";
      showToast("Song added to your cafe playlist");
      reload();
    } catch (e2) {
      setErr(e2 instanceof Error ? e2.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  const remove = async (s: Song) => {
    if (!confirm(`Delete “${s.title}” from your cafe playlist?`)) return;
    await fetch(`/api/manage/songs/${s.id}`, { method: "DELETE" });
    showToast("Song deleted");
    reload();
  };

  return (
    <div className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <p className="script text-base text-ink/70">Cafe dashboard</p>
      <h1 className="poster mt-1 break-words text-[2.8rem] text-ink">{owner.name}</h1>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <div className="glass-light rounded-[1.6rem] p-4 text-ink">
          <p className="poster text-4xl text-poster">{songs.length}</p>
          <p className="mt-1 text-xs font-semibold opacity-60">Songs in cafe playlist</p>
        </div>
        <div className="glass rounded-[1.6rem] p-4">
          <p className="poster text-4xl text-coral">{fmt(songs.reduce((a, s) => a + s.duration, 0))}</p>
          <p className="mt-1 text-xs font-semibold text-cream/60">Total length</p>
        </div>
      </div>

      <BulkSongUpload onUploaded={reload} />

      {/* upload */}
      <section className="glass mt-6 rounded-[2rem] p-5">
        <h2 className="text-lg font-bold">Add a single song</h2>
        <form onSubmit={upload} className="mt-3 flex flex-col gap-3">
          <label className="glass-subtle flex cursor-pointer flex-col items-center gap-1 rounded-2xl border border-dashed border-white/30 px-4 py-5 text-center">
            <Icon name="upload" className="h-7 w-7 text-coral" />
            <span className="max-w-full truncate text-sm font-semibold">{file ? file.name : "Choose an audio file"}</span>
            <span className="text-xs text-cream/50">mp3, wav, m4a, ogg · up to 30MB</span>
            <input ref={fileRef} type="file" accept="audio/*" className="hidden" onChange={(e) => pickFile(e.target.files?.[0] ?? null)} />
          </label>
          {!file && <input className="input" type="url" inputMode="url" placeholder="…or paste a direct audio link" value={url} onChange={(e) => setUrl(e.target.value)} />}
          <input className="input" placeholder="Song title" value={title} onChange={(e) => setTitle(e.target.value)} required />
          <input className="input" placeholder="Artist" value={artist} onChange={(e) => setArtist(e.target.value)} required />
          {err && <p className="rounded-xl bg-poster/25 px-3 py-2 text-sm font-medium backdrop-blur-md">{err}</p>}
          <button type="submit" disabled={uploading || (!file && !url)} className="btn-primary h-14 rounded-full text-base font-bold">
            {uploading ? "Uploading…" : "Add one song to cafe playlist"}
          </button>
        </form>
      </section>

      {/* playlist */}
      <section className="mt-6">
        <h2 className="mb-2 text-lg font-bold">Cafe playlist</h2>
        <div className="flex flex-col gap-2">
          {songs.map((s, i) => (
            <div key={s.id} className="glass flex items-center gap-3 rounded-2xl p-2">
              <button type="button" onClick={() => playQueue(songs, i)} className="flex min-w-0 flex-1 items-center gap-3 text-left">
                <Cover hue={s.hue} className="h-12 w-12 rounded-xl" />
                <span className="min-w-0">
                  <span className="block truncate text-[15px] font-semibold">{s.title}</span>
                  <span className="block truncate text-xs text-cream/55">{s.artist} · {fmt(s.duration)}</span>
                </span>
              </button>
              <button type="button" onClick={() => remove(s)} aria-label={`Delete ${s.title}`} className="flex h-10 w-10 items-center justify-center rounded-full text-poster">
                <Icon name="trash" className="h-5 w-5" />
              </button>
            </div>
          ))}
          {songs.length === 0 && <p className="py-4 text-center text-sm text-cream/50">No songs yet. Upload your first one above.</p>}
        </div>
      </section>

      {/* cafe profile */}
      <section className="glass mt-6 rounded-[2rem] p-5">
        <h2 className="text-lg font-bold">Cafe profile</h2>
        <div className="mt-3 flex items-center gap-4">
          <Cover hue={form.hue} emoji={form.emoji} className="h-20 w-20 rounded-3xl" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-widest text-cream/50">Card colour</p>
            <input type="range" min={0} max={360} value={form.hue} onChange={(e) => setForm({ ...form, hue: Number(e.target.value) })} className="hue-slider mt-3" />
          </div>
        </div>
        <div className="mt-4 grid grid-cols-6 gap-2">
          {EMOJIS.map((e) => (
            <button key={e} type="button" onClick={() => setForm({ ...form, emoji: e })} className={`flex aspect-square items-center justify-center rounded-2xl text-xl ${form.emoji === e ? "border border-white/50 bg-gradient-to-br from-coral to-poster backdrop-blur-md" : "glass-subtle border border-white/15"}`}>
              {e}
            </button>
          ))}
        </div>
        <div className="mt-4 flex flex-col gap-3">
          <input className="input" placeholder="Cafe name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          <input className="input" placeholder="Tagline" value={form.tagline} onChange={(e) => setForm({ ...form, tagline: e.target.value })} />
          <input className="input" placeholder="Location" value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} />
          <button type="button" onClick={saveCafe} disabled={savingCafe} className="btn-cream h-14 rounded-full text-base font-bold">
            {savingCafe ? "Saving…" : "Save cafe profile"}
          </button>
        </div>
        <TopSongsManager songs={songs} />
      </section>
    </div>
  );
}
