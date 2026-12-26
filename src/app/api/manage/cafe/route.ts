import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { cafes } from "@/db/schema";
import { getSessionCafe } from "@/lib/server";

export async function PATCH(req: Request) {
  const cafe = await getSessionCafe();
  if (!cafe) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const b = await req.json().catch(() => ({}));
  const name = String(b.name ?? cafe.name).trim().slice(0, 60) || cafe.name;
  const tagline = String(b.tagline ?? cafe.tagline).trim().slice(0, 80);
  const location = String(b.location ?? cafe.location).trim().slice(0, 80);
  const emoji = String(b.emoji ?? cafe.emoji).trim().slice(0, 8) || cafe.emoji;
  const hue = Number.isFinite(Number(b.hue)) ? Math.max(0, Math.min(360, Number(b.hue))) : cafe.hue;
  await db.update(cafes).set({ name, tagline, location, emoji, hue }).where(eq(cafes.id, cafe.id));
  return NextResponse.json({ ok: true });
}
