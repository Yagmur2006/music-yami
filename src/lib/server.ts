import crypto from "node:crypto";
import { cookies } from "next/headers";
import { eq, sql } from "drizzle-orm";
import { db, pool } from "@/db";
import { cafes, songs } from "@/db/schema";

const SECRET = process.env.SESSION_SECRET ?? "cafe-wave-dev-secret";

/* ---------- password + session helpers ---------- */
export function hashPassword(password: string) {
  const salt = crypto.randomBytes(16).toString("hex");
  const hash = crypto.scryptSync(password, salt, 32).toString("hex");
  return `${salt}:${hash}`;
}

export function verifyPassword(password: string, stored: string | null) {
  if (!stored) return false;
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const test = crypto.scryptSync(password, salt, 32);
  const real = Buffer.from(hash, "hex");
  return real.length === test.length && crypto.timingSafeEqual(real, test);
}

function sign(value: string) {
  return crypto.createHmac("sha256", SECRET).update(value).digest("hex");
}

export async function setSession(cafeId: number) {
  const jar = await cookies();
  jar.set("cw_session", `${cafeId}.${sign(String(cafeId))}`, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 30,
  });
}

export async function clearSession() {
  const jar = await cookies();
  jar.delete("cw_session");
}

export async function getSessionCafeId(): Promise<number | null> {
  const jar = await cookies();
  const raw = jar.get("cw_session")?.value;
  if (!raw) return null;
  const [id, sig] = raw.split(".");
  if (!id || !sig || sign(id) !== sig) return null;
  return Number(id);
}

export async function getSessionCafe() {
  await ensureDb();
  const id = await getSessionCafeId();
  if (!id) return null;
  const [cafe] = await db.select().from(cafes).where(eq(cafes.id, id));
  return cafe ?? null;
}

/* ---------- schema bootstrap + seed ---------- */
let ready: Promise<void> | null = null;

export function ensureDb() {
  if (!ready) {
    ready = init().catch((e) => {
      ready = null;
      throw e;
    });
  }
  return ready;
}

const SH = (n: number) => `https://www.soundhelix.com/examples/mp3/SoundHelix-Song-${n}.mp3`;

async function init() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS cafes (
      id serial PRIMARY KEY,
      name text NOT NULL,
      tagline text NOT NULL DEFAULT '',
      location text NOT NULL DEFAULT '',
      emoji text NOT NULL DEFAULT '☕',
      hue integer NOT NULL DEFAULT 200,
      email text UNIQUE,
      password_hash text,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS songs (
      id serial PRIMARY KEY,
      cafe_id integer NOT NULL REFERENCES cafes(id) ON DELETE CASCADE,
      title text NOT NULL,
      artist text NOT NULL,
      duration integer NOT NULL DEFAULT 180,
      audio_url text NOT NULL,
      hue integer NOT NULL DEFAULT 200,
      created_at timestamp NOT NULL DEFAULT now()
    );
    CREATE TABLE IF NOT EXISTS cafe_top_songs (
      id serial PRIMARY KEY,
      cafe_id integer NOT NULL REFERENCES cafes(id) ON DELETE CASCADE,
      song_id integer NOT NULL REFERENCES songs(id) ON DELETE CASCADE,
      position integer NOT NULL DEFAULT 0,
      created_at timestamp NOT NULL DEFAULT now(),
      UNIQUE(cafe_id, song_id)
    );
  `);

  const [{ count }] = await db.select({ count: sql<number>`count(*)::int` }).from(cafes);
  if (count > 0) return;

  const pw = hashPassword("demo1234");
  const seed: {
    name: string;
    tagline: string;
    location: string;
    emoji: string;
    hue: number;
    email: string;
    songs: [string, string, number, number][];
  }[] = [
    {
      name: "Blue Bean",
      tagline: "Chill mood & slow brews",
      location: "Downtown · 5th Ave",
      emoji: "☕",
      hue: 205,
      email: "bluebean@demo.cafe",
      songs: [
        ["Midnight Latte", "Sickick", 1, 372],
        ["Foam & Vinyl", "Teflon Sega", 2, 425],
        ["Window Seat", "Ozzie", 3, 345],
        ["Slow Pour", "Ivan Smirnow", 4, 325],
        ["Rainy Espresso", "Luna Park", 5, 295],
      ],
    },
    {
      name: "Court & Coffee",
      tagline: "Tennis season soundtrack",
      location: "Salford Club House",
      emoji: "🎾",
      hue: 8,
      email: "court@demo.cafe",
      songs: [
        ["Match Point", "Salford & Co.", 6, 360],
        ["Deuce", "The Baselines", 7, 310],
        ["Serve & Volley", "Mind Games", 8, 355],
        ["Clay Court Sunday", "Wonderful", 9, 340],
      ],
    },
    {
      name: "Pool Party Bar",
      tagline: "Summer vibes all day",
      location: "Marina Beach",
      emoji: "🍹",
      hue: 330,
      email: "pool@demo.cafe",
      songs: [
        ["Pink Waves", "Cardi V", 10, 280],
        ["Splash Zone", "Bosorkanya", 11, 305],
        ["Sunset Dive", "Travis Scotty", 12, 330],
        ["Float On", "Pool Kings", 13, 290],
      ],
    },
    {
      name: "Night Run Cafe",
      tagline: "NonStop energy for late nights",
      location: "Track Road 7",
      emoji: "🏃",
      hue: 175,
      email: "nightrun@demo.cafe",
      songs: [
        ["Lane Seven", "NonStop", 14, 300],
        ["Last Lap", "Runner's High", 15, 320],
        ["Sprint Finish", "Cadence", 16, 345],
      ],
    },
    {
      name: "Vinyl & Vine",
      tagline: "Wine, jazz & records",
      location: "Old Town Square",
      emoji: "🍷",
      hue: 285,
      email: "vinyl@demo.cafe",
      songs: [
        ["Velvet Hour", "The Cellar Trio", 2, 425],
        ["Dusty Groove", "Wax Poetic", 4, 325],
        ["Cork Pop", "Grape Escape", 6, 360],
      ],
    },
  ];

  for (const c of seed) {
    const [row] = await db
      .insert(cafes)
      .values({
        name: c.name,
        tagline: c.tagline,
        location: c.location,
        emoji: c.emoji,
        hue: c.hue,
        email: c.email,
        passwordHash: pw,
      })
      .returning();
    await db.insert(songs).values(
      c.songs.map(([title, artist, n, duration], i) => ({
        cafeId: row.id,
        title,
        artist,
        duration,
        audioUrl: SH(n),
        hue: (c.hue + i * 37) % 360,
      })),
    );
  }
}
