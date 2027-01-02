import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { readFile } from "node:fs/promises";
import path from "node:path";
import { db } from "@/db";
import { songs } from "@/db/schema";
import { ensureDb } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET(req: Request, ctx: { params: Promise<{ id: string }> }) {
  await ensureDb();
  const { id } = await ctx.params;
  const [song] = await db.select().from(songs).where(eq(songs.id, Number(id)));
  if (!song) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const filename = `${song.artist} - ${song.title}.mp3`.replace(/[^\w .\-()&']/g, "_");
  const headers = {
    "Content-Type": "audio/mpeg",
    "Content-Disposition": `attachment; filename="${filename}"`,
  };
  try {
    if (song.audioUrl.startsWith("/api/files/")) {
      const name = path.basename(song.audioUrl);
      const buf = await readFile(path.join(process.cwd(), "uploads", name));
      return new Response(new Uint8Array(buf), { headers });
    }
    const upstream = await fetch(song.audioUrl);
    if (!upstream.ok || !upstream.body) throw new Error("upstream");
    return new Response(upstream.body, { headers });
  } catch {
    return NextResponse.redirect(new URL(song.audioUrl, req.url));
  }
}
