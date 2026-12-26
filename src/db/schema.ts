import { integer, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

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

export type Cafe = typeof cafes.$inferSelect;
export type Song = typeof songs.$inferSelect;
