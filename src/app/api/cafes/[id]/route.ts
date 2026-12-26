import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { db } from "@/db";
import { cafes, songs } from "@/db/schema";
import { ensureDb } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  await ensureDb();
  const { id } = await ctx.params;
  const cafeId = Number(id);
  if (!Number.isInteger(cafeId)) return NextResponse.json({ error: "Bad id" }, { status: 400 });
  const [cafe] = await db.select().from(cafes).where(eq(cafes.id, cafeId));
  if (!cafe) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const list = await db.select().from(songs).where(eq(songs.cafeId, cafeId)).orderBy(asc(songs.id));
  return NextResponse.json({
    cafe: { id: cafe.id, name: cafe.name, tagline: cafe.tagline, location: cafe.location, emoji: cafe.emoji, hue: cafe.hue },
    songs: list.map((s) => ({ ...s, cafeName: cafe.name, cafeEmoji: cafe.emoji })),
  });
}
