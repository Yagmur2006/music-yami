import { integer, pgTable, serial, text, timestamp, uniqueIndex } from "drizzle-orm/pg-core";

export const cafes = pgTable("cafes", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  tagline: text("tagline").notNull().default(""),
  location: text("location").notNull().default(""),
  emoji: text("emoji").notNull().default("☕"),
  hue: integer("hue").notNull().default(200),
  email: text("email").unique(),
  passwordHash: text("password_hash"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const songs = pgTable("songs", {
  id: serial("id").primaryKey(),
  cafeId: integer("cafe_id")
    .notNull()
    .references(() => cafes.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  artist: text("artist").notNull(),
  duration: integer("duration").notNull().default(180),
  audioUrl: text("audio_url").notNull(),
  hue: integer("hue").notNull().default(200),
  createdAt: timestamp("created_at").defaultNow().notNull(),
});

export const cafeTopSongs = pgTable(
  "cafe_top_songs",
  {
    id: serial("id").primaryKey(),
    cafeId: integer("cafe_id")
      .notNull()
      .references(() => cafes.id, { onDelete: "cascade" }),
    songId: integer("song_id")
      .notNull()
      .references(() => songs.id, { onDelete: "cascade" }),
    position: integer("position").notNull().default(0),
    createdAt: timestamp("created_at").defaultNow().notNull(),
  },
  (table) => [uniqueIndex("cafe_top_songs_cafe_song_unique").on(table.cafeId, table.songId)],
);

export type Cafe = typeof cafes.$inferSelect;
export type Song = typeof songs.$inferSelect;
export type CafeTopSong = typeof cafeTopSongs.$inferSelect;
