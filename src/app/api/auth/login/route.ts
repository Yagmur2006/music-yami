import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { cafes } from "@/db/schema";
import { ensureDb, setSession, verifyPassword } from "@/lib/server";

export async function POST(req: Request) {
  await ensureDb();
  const body = await req.json().catch(() => ({}));
  const email = String(body.email ?? "").trim().toLowerCase();
  const password = String(body.password ?? "");

  if (!email || !password) {
    return NextResponse.json({ error: "Enter your email and password.", code: "missing" }, { status: 400 });
  }

  const [cafe] = await db.select().from(cafes).where(eq(cafes.email, email));

  // New / unknown account: guide them to buy a package instead of a dead end.
  if (!cafe) {
    return NextResponse.json(
      { error: "We couldn't find a CafeWave account for that email.", code: "no_cafe" },
      { status: 404 },
    );
  }

  if (!verifyPassword(password, cafe.passwordHash)) {
    return NextResponse.json({ error: "Wrong password. Please try again.", code: "bad_password" }, { status: 401 });
  }

  await setSession(cafe.id);
  const { passwordHash: _p, ...safe } = cafe;
  void _p;
  return NextResponse.json({ ok: true, cafe: safe });
}
