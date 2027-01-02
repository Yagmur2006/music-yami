import { NextResponse } from "next/server";
import { getSessionCafe } from "@/lib/server";

export const dynamic = "force-dynamic";

export async function GET() {
  const cafe = await getSessionCafe();
  if (!cafe) return NextResponse.json({ cafe: null });
  const { passwordHash: _p, ...safe } = cafe;
  void _p;
  return NextResponse.json({ cafe: safe });
}
