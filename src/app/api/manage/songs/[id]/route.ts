import { NextResponse } from "next/server";
import { and, eq } from "drizzle-orm";
import { db } from "@/db";
import { songs } from "@/db/schema";
import { getSessionCafe } from "@/lib/server";

export async function DELETE(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const cafe = await getSessionCafe();
  if (!cafe) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await ctx.params;
  await db.delete(songs).where(and(eq(songs.id, Number(id)), eq(songs.cafeId, cafe.id)));
  return NextResponse.json({ ok: true });
}
