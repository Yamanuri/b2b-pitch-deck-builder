import { db } from "./db";
import {
  decks,
  slides,
  type Deck,
  type InsertDeck,
  type Slide,
  type InsertSlide,
  type DeckWithSlides
} from "@shared/schema";
import { eq, asc, inArray } from "drizzle-orm";

export interface IStorage {
  // Decks
  getDecks(): Promise<Deck[]>;
  getDeck(id: number): Promise<DeckWithSlides | undefined>;
  createDeck(deck: InsertDeck): Promise<Deck>;
  updateDeck(id: number, updates: Partial<InsertDeck>): Promise<Deck>;
  deleteDeck(id: number): Promise<void>;

  // Slides
  createSlide(slide: InsertSlide): Promise<Slide>;
  updateSlide(id: number, updates: Partial<InsertSlide>): Promise<Slide>;
  deleteSlide(id: number): Promise<void>;
  reorderSlides(deckId: number, slideIds: number[]): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getDecks(): Promise<Deck[]> {
    return await db.select().from(decks).orderBy(decks.createdAt);
  }

  async getDeck(id: number): Promise<DeckWithSlides | undefined> {
    const deck = await db.select().from(decks).where(eq(decks.id, id));
    if (deck.length === 0) return undefined;

    const deckSlides = await db
      .select()
      .from(slides)
      .where(eq(slides.deckId, id))
      .orderBy(asc(slides.order));

    return { ...deck[0], slides: deckSlides };
  }

  async createDeck(insertDeck: InsertDeck): Promise<Deck> {
    const [deck] = await db.insert(decks).values(insertDeck).returning();
    return deck;
  }

  async updateDeck(id: number, updates: Partial<InsertDeck>): Promise<Deck> {
    const [updated] = await db
      .update(decks)
      .set(updates)
      .where(eq(decks.id, id))
      .returning();
    return updated;
  }

  async deleteDeck(id: number): Promise<void> {
    await db.delete(slides).where(eq(slides.deckId, id));
    await db.delete(decks).where(eq(decks.id, id));
  }

  async createSlide(insertSlide: InsertSlide): Promise<Slide> {
    const [slide] = await db.insert(slides).values(insertSlide).returning();
    return slide;
  }

  async updateSlide(id: number, updates: Partial<InsertSlide>): Promise<Slide> {
    const [updated] = await db
      .update(slides)
      .set(updates)
      .where(eq(slides.id, id))
      .returning();
    return updated;
  }

  async deleteSlide(id: number): Promise<void> {
    await db.delete(slides).where(eq(slides.id, id));
  }

  async reorderSlides(deckId: number, slideIds: number[]): Promise<void> {
    // In a real app, this should be a transaction
    for (let i = 0; i < slideIds.length; i++) {
      await db
        .update(slides)
        .set({ order: i })
        .where(eq(slides.id, slideIds[i]));
    }
  }
}

export const storage = new DatabaseStorage();
