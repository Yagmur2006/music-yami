import { NextResponse } from "next/server";
import { and, asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { cafeTopSongs, cafes, songs } from "@/db/schema";
import { ensureDb } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDb();
  const rows = await db
    .select({
      id: songs.id,
      cafeId: songs.cafeId,
      title: songs.title,
      artist: songs.artist,
      duration: songs.duration,
      audioUrl: songs.audioUrl,
      hue: songs.hue,
      cafeName: cafes.name,
      cafeEmoji: cafes.emoji,
    })
    .from(cafeTopSongs)
    .innerJoin(
      songs,
      and(eq(songs.id, cafeTopSongs.songId), eq(songs.cafeId, cafeTopSongs.cafeId)),
    )
    .innerJoin(cafes, eq(cafes.id, cafeTopSongs.cafeId))
    .orderBy(asc(cafeTopSongs.position), asc(cafes.id), asc(cafeTopSongs.id));

  return NextResponse.json({ songs: rows });
}
