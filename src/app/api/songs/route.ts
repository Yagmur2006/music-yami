import { NextResponse } from "next/server";
import { desc, eq, inArray } from "drizzle-orm";
import { db } from "@/db";
import { cafes, songs } from "@/db/schema";
import { ensureDb } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  await ensureDb();
  const ids = (new URL(req.url).searchParams.get("ids") ?? "")
    .split(",")
    .map(Number)
    .filter((n) => Number.isInteger(n) && n > 0)
    .slice(0, 200);
  const q = db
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
    .from(songs)
    .innerJoin(cafes, eq(cafes.id, songs.cafeId));
  const rows = ids.length ? await q.where(inArray(songs.id, ids)) : await q.orderBy(desc(songs.id)).limit(14);
  return NextResponse.json({ songs: rows });
}
