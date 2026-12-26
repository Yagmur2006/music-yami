import { NextResponse } from "next/server";
import { sql } from "drizzle-orm";
import { db } from "@/db";
import { ensureDb } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  await ensureDb();
  const res = await db.execute(sql`
    SELECT c.id, c.name, c.tagline, c.location, c.emoji, c.hue,
      (SELECT count(*)::int FROM songs s WHERE s.cafe_id = c.id) AS "songCount"
    FROM cafes c ORDER BY c.id`);
  return NextResponse.json({ cafes: res.rows });
}
