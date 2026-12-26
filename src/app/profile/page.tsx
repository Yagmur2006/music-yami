"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useApp } from "@/components/AppProvider";
import Cover from "@/components/Cover";
import { Icon } from "@/components/icons";

const AVATARS = ["😎", "🎧", "🦊", "🐼", "🌴", "🎸", "🪩", "🐙", "🌈", "🎾", "☕", "🦋"];

export default function ProfilePage() {
  const { profile, setProfile, liked, playlist, owner, logout, showToast } = useApp();
  const router = useRouter();
  const [name, setName] = useState(profile.name);

  const save = () => {
    const n = name.trim() || "Guest";
    setProfile({ ...profile, name: n });
    setName(n);
    showToast("Profile saved");
  };

  return (
    <div className="px-5 pt-[max(1.25rem,env(safe-area-inset-top))]">
      <h1 className="relative">
        <span className="poster text-[3.4rem] text-ink">Profile</span>
      </h1>

      <section className="glass mt-6 rounded-[2rem] p-5">
        <div className="flex items-center gap-4">
          <div className="flex h-20 w-20 items-center justify-center rounded-full border border-white/40 bg-gradient-to-br from-coral to-poster text-4xl shadow-lg backdrop-blur-md">
            {profile.avatar}
          </div>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xl font-bold">{profile.name}</p>
            <p className="text-sm text-cream/60">{owner ? "Listener & cafe owner" : "Guest listener"}</p>
          </div>
        </div>

        <div className="mt-5 grid grid-cols-2 gap-3">
          <Link href="/library" className="glass-subtle rounded-2xl border border-white/15 p-3 text-center">
            <p className="poster text-3xl text-coral">{liked.length}</p>
            <p className="mt-1 text-xs text-cream/60">Liked songs</p>
          </Link>
          <Link href="/library" className="glass-subtle rounded-2xl border border-white/15 p-3 text-center">
            <p className="poster text-3xl text-coral">{playlist.length}</p>
            <p className="mt-1 text-xs text-cream/60">In my playlist</p>
          </Link>
        </div>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-widest text-cream/50">Display name</label>
        <div className="mt-2 flex gap-2">
          <input className="input" value={name} maxLength={24} onChange={(e) => setName(e.target.value)} />
          <button type="button" onClick={save} className="btn-primary shrink-0 rounded-2xl px-5 font-bold">
            Save
          </button>
        </div>

        <label className="mt-5 block text-xs font-semibold uppercase tracking-widest text-cream/50">Avatar</label>
        <div className="mt-2 grid grid-cols-6 gap-2">
          {AVATARS.map((a) => (
            <button
              key={a}
              type="button"
              onClick={() => setProfile({ ...profile, avatar: a })}
              className={`flex aspect-square items-center justify-center rounded-2xl text-2xl ${profile.avatar === a ? "border border-white/50 bg-gradient-to-br from-coral to-poster backdrop-blur-md" : "glass-subtle border border-white/15"}`}
            >
              {a}
            </button>
          ))}
        </div>
      </section>

      {owner ? (
        <section className="glass-light mt-5 overflow-hidden rounded-[2rem] p-4 text-ink">
          <p className="script text-sm opacity-70">Your cafe</p>
          <div className="mt-2 flex items-center gap-3">
            <Cover hue={owner.hue} emoji={owner.emoji} className="h-16 w-16 rounded-2xl" />
            <div className="min-w-0">
              <p className="poster truncate text-2xl">{owner.name}</p>
              <p className="truncate text-xs opacity-60">{owner.email}</p>
            </div>
          </div>
          <Link href="/manage" className="btn-primary mt-4 flex h-12 items-center justify-center gap-2 rounded-full font-bold">
            <Icon name="settings" className="h-5 w-5" /> Manage cafe profile
          </Link>
          <Link href="/manage#top-songs" className="mt-3 block text-center text-xs font-bold text-poster underline">
            Choose top songs
          </Link>
        </section>
      ) : (
        <section className="glass mt-5 rounded-[2rem] p-5">
          <p className="script text-sm text-cream/70">Own a cafe?</p>
          <p className="mt-1 text-lg font-bold">Upload your own playlist</p>
          <p className="mt-1 text-sm text-cream/60">Partner cafes manage their songs and guests listen to them in the app.</p>
          <button type="button" onClick={() => router.push("/login")} className="btn-cream mt-4 flex h-12 w-full items-center justify-center gap-2 rounded-full font-bold">
            Login as cafe owner
          </button>
        </section>
      )}

      <button
        type="button"
        onClick={async () => {
          await logout();
          router.push("/");
        }}
        className="glass mt-5 flex h-12 w-full items-center justify-center gap-2 rounded-full font-semibold text-cream/80"
      >
        <Icon name="logout" className="h-5 w-5" /> {owner ? "Sign out" : "Leave guest mode"}
      </button>
    </div>
  );
}
