import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { cafes } from "@/db/schema";
import { ensureDb, hashPassword, setSession } from "@/lib/server";

const EMOJIS = ["☕", "🍰", "🥐", "🍵", "🎧", "🧁", "🌿", "🍕"];

export async function POST(req: Request) {
  await ensureDb();
  const body = await req.json().catch(() => ({}));
  const name = String(body.name ?? "").trim();
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");
  if (name.length < 2) return NextResponse.json({ error: "Enter your cafe name" }, { status: 400 });
  if (!/^\S+@\S+\.\S+$/.test(email)) return NextResponse.json({ error: "Enter a valid email" }, { status: 400 });
  if (password.length < 6) return NextResponse.json({ error: "Password needs 6+ characters" }, { status: 400 });
  const [exists] = await db.select({ id: cafes.id }).from(cafes).where(eq(cafes.email, email));
  if (exists) return NextResponse.json({ error: "Email already registered" }, { status: 409 });
  const [cafe] = await db
    .insert(cafes)
    .values({
      name,
      email,
      passwordHash: hashPassword(password),
      tagline: "Our own playlist",
      emoji: EMOJIS[Math.floor(Math.random() * EMOJIS.length)],
      hue: Math.floor(Math.random() * 360),
    })
    .returning();
  await setSession(cafe.id);
  return NextResponse.json({ ok: true });
}
