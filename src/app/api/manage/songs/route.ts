import { NextResponse } from "next/server";
import { mkdir, writeFile } from "node:fs/promises";
import crypto from "node:crypto";
import path from "node:path";
import { db } from "@/db";
import { songs } from "@/db/schema";
import { getSessionCafe } from "@/lib/server";

const MAX = 30 * 1024 * 1024;
const EXT = [".mp3", ".wav", ".ogg", ".m4a", ".aac", ".flac"];

export async function POST(req: Request) {
  const cafe = await getSessionCafe();
  if (!cafe) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  const form = await req.formData().catch(() => null);
  if (!form) return NextResponse.json({ error: "Bad request" }, { status: 400 });
  const title = String(form.get("title") ?? "").trim().slice(0, 80);
  const artist = String(form.get("artist") ?? "").trim().slice(0, 80);
  const url = String(form.get("url") ?? "").trim();
  const duration = Math.max(1, Math.min(7200, Math.round(Number(form.get("duration")) || 180)));
  const file = form.get("file");
  if (!title || !artist) return NextResponse.json({ error: "Title and artist are required" }, { status: 400 });

  let audioUrl = "";
  if (file instanceof File && file.size > 0) {
    if (file.size > MAX) return NextResponse.json({ error: "File is larger than 30MB" }, { status: 413 });
    const ext = path.extname(file.name).toLowerCase();
    if (!EXT.includes(ext)) return NextResponse.json({ error: "Use an mp3, wav, ogg, m4a, aac or flac file" }, { status: 400 });
    const name = `${crypto.randomUUID()}${ext}`;
    const dir = path.join(process.cwd(), "uploads");
    await mkdir(dir, { recursive: true });
    await writeFile(path.join(dir, name), Buffer.from(await file.arrayBuffer()));
    audioUrl = `/api/files/${name}`;
  } else if (/^https?:\/\//i.test(url)) {
    audioUrl = url;
  } else {
    return NextResponse.json({ error: "Choose an audio file or paste a link" }, { status: 400 });
  }

  const [song] = await db
    .insert(songs)
    .values({ cafeId: cafe.id, title, artist, duration, audioUrl, hue: Math.floor(Math.random() * 360) })
    .returning();
  return NextResponse.json({ song });
}
