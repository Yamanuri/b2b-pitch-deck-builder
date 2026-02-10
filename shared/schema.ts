import { pgTable, text, serial, integer, boolean, timestamp, jsonb } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// === TABLE DEFINITIONS ===
export const decks = pgTable("decks", {
  id: serial("id").primaryKey(),
  title: text("title").notNull(),
  companyName: text("company_name").notNull(),
  presenterName: text("presenter_name").notNull(),
  targetAudience: text("target_audience"), // e.g. "Mid-size companies (50-500 employees)"
  theme: text("theme").default("blue"), // blue, green, slate, violet
  createdAt: timestamp("created_at").defaultNow(),
});

export const slides = pgTable("slides", {
  id: serial("id").primaryKey(),
  deckId: integer("deck_id").notNull(),
  title: text("title").notNull(),
  content: text("content").notNull(), // Markdown or simple text
  type: text("type").notNull(), // intro, problem, solution, value, testimony, team, contact, generic
  order: integer("order").notNull(),
  imageUrl: text("image_url"),
  layout: text("layout").default("standard"), // standard, split, center, full-image
});

// === RELATIONS ===
export const decksRelations = relations(decks, ({ many }) => ({
  slides: many(slides),
}));

export const slidesRelations = relations(slides, ({ one }) => ({
  deck: one(decks, {
    fields: [slides.deckId],
    references: [decks.id],
  }),
}));

// === BASE SCHEMAS ===
export const insertDeckSchema = createInsertSchema(decks).omit({ id: true, createdAt: true });
export const insertSlideSchema = createInsertSchema(slides).omit({ id: true });

// === EXPLICIT API CONTRACT TYPES ===
export type Deck = typeof decks.$inferSelect;
export type InsertDeck = z.infer<typeof insertDeckSchema>;
export type Slide = typeof slides.$inferSelect;
export type InsertSlide = z.infer<typeof insertSlideSchema>;

export type DeckWithSlides = Deck & { slides: Slide[] };

// Request types
export type CreateDeckRequest = InsertDeck;
export type UpdateDeckRequest = Partial<InsertDeck>;
export type CreateSlideRequest = InsertSlide;
export type UpdateSlideRequest = Partial<InsertSlide>;
export type ReorderSlidesRequest = { slideIds: number[] }; // Array of IDs in new order

// Response types
export type DeckResponse = Deck;
export type SlideResponse = Slide;
export type DeckDetailResponse = DeckWithSlides;
