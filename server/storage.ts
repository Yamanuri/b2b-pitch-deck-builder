import {
  type Deck,
  type InsertDeck,
  type Slide,
  type InsertSlide,
  type DeckWithSlides,
} from "@shared/schema";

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

class InMemoryStorage implements IStorage {
  private decks: Deck[] = [];
  private slides: Slide[] = [];
  private nextDeckId = 1;
  private nextSlideId = 1;

  async getDecks(): Promise<Deck[]> {
    return this.decks.slice().sort((a, b) => {
      const aTime = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const bTime = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return aTime - bTime;
    });
  }

  async getDeck(id: number): Promise<DeckWithSlides | undefined> {
    const deck = this.decks.find((d) => d.id === id);
    if (!deck) return undefined;

    const deckSlides = this.slides
      .filter((s) => s.deckId === id)
      .sort((a, b) => a.order - b.order);

    return { ...deck, slides: deckSlides };
  }

  async createDeck(insertDeck: InsertDeck): Promise<Deck> {
    const deck: Deck = {
      id: this.nextDeckId++,
      createdAt: new Date(),
      ...insertDeck,
    };
    this.decks.push(deck);
    return deck;
  }

  async updateDeck(id: number, updates: Partial<InsertDeck>): Promise<Deck> {
    const index = this.decks.findIndex((d) => d.id === id);
    if (index === -1) {
      throw new Error("Deck not found");
    }
    this.decks[index] = { ...this.decks[index], ...updates };
    return this.decks[index];
  }

  async deleteDeck(id: number): Promise<void> {
    this.slides = this.slides.filter((s) => s.deckId !== id);
    this.decks = this.decks.filter((d) => d.id !== id);
  }

  async createSlide(insertSlide: InsertSlide): Promise<Slide> {
    const slide: Slide = {
      id: this.nextSlideId++,
      ...insertSlide,
    };
    this.slides.push(slide);
    return slide;
  }

  async updateSlide(id: number, updates: Partial<InsertSlide>): Promise<Slide> {
    const index = this.slides.findIndex((s) => s.id === id);
    if (index === -1) {
      throw new Error("Slide not found");
    }
    this.slides[index] = { ...this.slides[index], ...updates };
    return this.slides[index];
  }

  async deleteSlide(id: number): Promise<void> {
    this.slides = this.slides.filter((s) => s.id !== id);
  }

  async reorderSlides(deckId: number, slideIds: number[]): Promise<void> {
    for (let i = 0; i < slideIds.length; i++) {
      const slide = this.slides.find(
        (s) => s.id === slideIds[i] && s.deckId === deckId,
      );
      if (slide) {
        slide.order = i;
      }
    }
  }
}

export const storage: IStorage = new InMemoryStorage();
