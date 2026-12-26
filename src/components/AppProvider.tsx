"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import type { OwnerCafe, Song } from "@/lib/types";

export type Profile = { name: string; avatar: string };

type AppState = {
  hydrated: boolean;
  guest: boolean;
  owner: OwnerCafe | null;
  setOwner: (owner: OwnerCafe | null) => void;
  profile: Profile;
  liked: number[];
  playlist: number[];
  sheetSong: Song | null;
  toast: string | null;
  enterGuest: () => void;
  refreshOwner: () => Promise<void>;
  logout: () => Promise<void>;
  setProfile: (p: Profile) => void;
  toggleLike: (id: number) => void;
  togglePlaylist: (id: number) => void;
  addManyToPlaylist: (ids: number[]) => void;
  openSheet: (s: Song | null) => void;
  download: (s: Song) => void;
  showToast: (msg: string) => void;
};

const Ctx = createContext<AppState | null>(null);

export function useApp() {
  const v = useContext(Ctx);
  if (!v) throw new Error("useApp outside provider");
  return v;
}

function read<T>(key: string, fallback: T): T {
  try {
    const v = localStorage.getItem(key);
    return v ? (JSON.parse(v) as T) : fallback;
  } catch {
    return fallback;
  }
}

export default function AppProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [guest, setGuest] = useState(false);
  const [owner, setOwnerState] = useState<OwnerCafe | null>(null);
  const setOwner = useCallback((next: OwnerCafe | null) => {
    setOwnerState(next);
    if (next && typeof window !== "undefined") {
      // Owner mode and guest mode are separate. Keep the guest playlist in
      // localStorage, but do not carry guest mode into the owner dashboard.
      localStorage.removeItem("cw_guest");
      setGuest(false);
    }
  }, []);
  const [profile, setProfileState] = useState<Profile>({ name: "Guest", avatar: "😎" });
  const [liked, setLiked] = useState<number[]>([]);
  const [playlist, setPlaylist] = useState<number[]>([]);
  const [sheetSong, setSheetSong] = useState<Song | null>(null);
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const refreshOwner = useCallback(async () => {
    try {
      const res = await fetch("/api/auth/me", { cache: "no-store" });
      const data = await res.json();
      setOwner(data.cafe ?? null);
    } catch {
      setOwner(null);
    }
  }, [setOwner]);

  useEffect(() => {
    /* eslint-disable react-hooks/set-state-in-effect */
    setGuest(localStorage.getItem("cw_guest") === "1");
    setProfileState(read<Profile>("cw_profile", { name: "Guest", avatar: "😎" }));
    setLiked(read<number[]>("cw_liked", []));
    setPlaylist(read<number[]>("cw_playlist", []));
    /* eslint-enable react-hooks/set-state-in-effect */
    refreshOwner().finally(() => setHydrated(true));
  }, [refreshOwner]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2200);
  }, []);

  const enterGuest = useCallback(() => {
    localStorage.setItem("cw_guest", "1");
    setGuest(true);
  }, []);

  const logout = useCallback(async () => {
    await fetch("/api/auth/logout", { method: "POST" }).catch(() => {});
    localStorage.removeItem("cw_guest");
    setGuest(false);
    setOwner(null);
  }, [setOwner]);

  const setProfile = useCallback((p: Profile) => {
    setProfileState(p);
    localStorage.setItem("cw_profile", JSON.stringify(p));
  }, []);

  const toggleLike = useCallback(
    (id: number) => {
      const has = liked.includes(id);
      const next = has ? liked.filter((x) => x !== id) : [id, ...liked];
      setLiked(next);
      localStorage.setItem("cw_liked", JSON.stringify(next));
      showToast(has ? "Removed from liked songs" : "Added to liked songs ♥");
    },
    [liked, showToast],
  );

  const togglePlaylist = useCallback(
    (id: number) => {
      const has = playlist.includes(id);
      const next = has ? playlist.filter((x) => x !== id) : [id, ...playlist];
      setPlaylist(next);
      localStorage.setItem("cw_playlist", JSON.stringify(next));
      showToast(has ? "Removed from your playlist" : "Added to your playlist");
    },
    [playlist, showToast],
  );

  const addManyToPlaylist = useCallback(
    (ids: number[]) => {
      const fresh = ids.filter((id) => !playlist.includes(id));
      if (!fresh.length) return showToast("Already in your playlist");
      const next = [...fresh, ...playlist];
      setPlaylist(next);
      localStorage.setItem("cw_playlist", JSON.stringify(next));
      showToast(`Added ${fresh.length} songs to your playlist`);
    },
    [playlist, showToast],
  );

  const download = useCallback(
    (s: Song) => {
      const a = document.createElement("a");
      a.href = `/api/songs/${s.id}/download`;
      a.download = `${s.artist} - ${s.title}.mp3`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      showToast(`Downloading “${s.title}”`);
    },
    [showToast],
  );

  const value = useMemo<AppState>(
    () => ({
      hydrated,
      guest,
      owner,
      setOwner,
      profile,
      liked,
      playlist,
      sheetSong,
      toast,
      enterGuest,
      refreshOwner,
      logout,
      setProfile,
      toggleLike,
      togglePlaylist,
      addManyToPlaylist,
      openSheet: setSheetSong,
      download,
      showToast,
    }),
    [hydrated, guest, owner, setOwner, profile, liked, playlist, sheetSong, toast, enterGuest, refreshOwner, logout, setProfile, toggleLike, togglePlaylist, addManyToPlaylist, download, showToast],
  );

  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
