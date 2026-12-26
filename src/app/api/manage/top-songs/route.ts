import { NextResponse } from "next/server";
import { and, asc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { cafeTopSongs, songs } from "@/db/schema";
import { getSessionCafe } from "@/lib/server";
import { MAX_TOP_SONGS } from "@/lib/types";

export const dynamic = "force-dynamic";

function parseSongIds(value: unknown): number[] | null {
  if (!Array.isArray(value)) return null;
  const ids = value.map((id) => Number(id));
  if (ids.some((id) => !Number.isInteger(id) || id <= 0)) return null;
  return [...new Set(ids)];
}

export async function GET() {
  const cafe = await getSessionCafe();
  if (!cafe) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const rows = await db
    .select({ songId: cafeTopSongs.songId })
    .from(cafeTopSongs)
    .where(eq(cafeTopSongs.cafeId, cafe.id))
    .orderBy(asc(cafeTopSongs.position), asc(cafeTopSongs.id));

  return NextResponse.json({ topSongIds: rows.map((row) => row.songId) });
}

export async function PUT(req: Request) {
  const cafe = await getSessionCafe();
  if (!cafe) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const body = (await req.json().catch(() => null)) as { songIds?: unknown } | null;
  const ids = parseSongIds(body?.songIds);
  if (!ids) return NextResponse.json({ error: "Choose valid songs." }, { status: 400 });
  if (ids.length > MAX_TOP_SONGS) {
    return NextResponse.json({ error: `Choose up to ${MAX_TOP_SONGS} top songs.` }, { status: 400 });
  }

  if (ids.length) {
    const owned = await db
      .select({ id: songs.id })
      .from(songs)
      .where(and(eq(songs.cafeId, cafe.id), inArray(songs.id, ids)));
    if (owned.length !== ids.length) {
      return NextResponse.json({ error: "Top songs must belong to your cafe." }, { status: 400 });
    }
  }

  await db.transaction(async (tx) => {
    await tx.delete(cafeTopSongs).where(eq(cafeTopSongs.cafeId, cafe.id));
    if (ids.length) {
      await tx.insert(cafeTopSongs).values(
        ids.map((songId, position) => ({ cafeId: cafe.id, songId, position })),
      );
    }
  });

  return NextResponse.json({ ok: true, topSongIds: ids });
}
