export type Song = {
  id: number;
  cafeId: number;
  title: string;
  artist: string;
  duration: number;
  audioUrl: string;
  hue: number;
  cafeName: string;
  cafeEmoji: string;
};

export type CafeCard = {
  id: number;
  name: string;
  tagline: string;
  location: string;
  emoji: string;
  hue: number;
  songCount?: number;
};

export type OwnerCafe = CafeCard & { email: string | null };

export const MAX_TOP_SONGS = 5;
export const MAX_SONGS_PER_BATCH = 200;

export function fmt(sec: number) {
  if (!Number.isFinite(sec) || sec < 0) return "0:00";
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${m}:${s.toString().padStart(2, "0")}`;
}
