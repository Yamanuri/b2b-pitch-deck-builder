import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // === Decks ===
  app.get(api.decks.list.path, async (req, res) => {
    const decks = await storage.getDecks();
    res.json(decks);
  });

  app.get(api.decks.get.path, async (req, res) => {
    const deck = await storage.getDeck(Number(req.params.id));
    if (!deck) {
      return res.status(404).json({ message: 'Deck not found' });
    }
    res.json(deck);
  });

  app.post(api.decks.create.path, async (req, res) => {
    try {
      const input = api.decks.create.input.parse(req.body);
      const deck = await storage.createDeck(input);
      res.status(201).json(deck);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.decks.update.path, async (req, res) => {
    try {
      const input = api.decks.update.input.parse(req.body);
      const deck = await storage.updateDeck(Number(req.params.id), input);
      res.json(deck);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      res.status(404).json({ message: 'Deck not found' });
    }
  });

  app.delete(api.decks.delete.path, async (req, res) => {
    await storage.deleteDeck(Number(req.params.id));
    res.status(204).send();
  });

  // === Slides ===
  app.post(api.slides.create.path, async (req, res) => {
    try {
      const deckId = Number(req.params.deckId);
      const deck = await storage.getDeck(deckId);
      if (!deck) return res.status(404).json({ message: 'Deck not found' });

      const input = api.slides.create.input.parse(req.body);
      
      // Auto-assign order if not provided
      const nextOrder = deck.slides.length > 0 
        ? Math.max(...deck.slides.map(s => s.order)) + 1 
        : 0;

      const slide = await storage.createSlide({
        ...input,
        deckId,
        order: input.order ?? nextOrder
      });
      res.status(201).json(slide);
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ message: err.errors[0].message });
      }
      throw err;
    }
  });

  app.put(api.slides.update.path, async (req, res) => {
    try {
      const input = api.slides.update.input.parse(req.body);
      const slide = await storage.updateSlide(Number(req.params.id), input);
      res.json(slide);
    } catch (err) {
      res.status(404).json({ message: 'Slide not found' });
    }
  });

  app.delete(api.slides.delete.path, async (req, res) => {
    await storage.deleteSlide(Number(req.params.id));
    res.status(204).send();
  });

  app.patch(api.slides.reorder.path, async (req, res) => {
    try {
      const input = api.slides.reorder.input.parse(req.body);
      await storage.reorderSlides(Number(req.params.deckId), input.slideIds);
      res.status(200).send();
    } catch (err) {
      res.status(400).json({ message: 'Invalid request' });
    }
  });

  // Seed data if empty
  await seedDatabase();

  return httpServer;
}

async function seedDatabase() {
  const existingDecks = await storage.getDecks();
  if (existingDecks.length === 0) {
    const deck = await storage.createDeck({
      title: "PayrollPro B2B Pitch",
      companyName: "PayrollPro Inc.",
      presenterName: "Alex Jordan",
      targetAudience: "Mid-size Tech Companies (50-500 employees)",
      theme: "blue",
    });

    const slidesData = [
      {
        deckId: deck.id,
        title: "PayrollPro",
        content: "Modern Payroll for the Modern Workforce\n\nAlex Jordan\nHead of Sales",
        type: "intro",
        order: 0,
        layout: "center",
      },
      {
        deckId: deck.id,
        title: "The Problem",
        content: "• Manual payroll takes 15+ hours/month\n• Compliance errors cost avg $50k/year\n• Employees frustrated with opaque payslips\n• Disconnected systems (HR, Accounting, Payroll)",
        type: "problem",
        order: 1,
        layout: "split",
      },
      {
        deckId: deck.id,
        title: "The Solution",
        content: "Automated, Compliant, & Integrated Payroll.\n\n• One-click payroll runs\n• Real-time tax compliance\n• Self-service employee portal\n• Native integration with Xero & QuickBooks",
        type: "solution",
        order: 2,
        layout: "standard",
      },
      {
        deckId: deck.id,
        title: "Business Value",
        content: "ROI in < 3 months.\n\n• Reduce admin time by 80%\n• Eliminate compliance fines\n• Improve employee satisfaction scores\n• Real-time financial visibility",
        type: "value",
        order: 3,
        layout: "standard",
      },
      {
        deckId: deck.id,
        title: "Success Stories",
        content: "\"PayrollPro saved us 20 hours a month and eliminated our tax headaches completely.\"\n- Sarah Jenkins, CFO at TechFlow (120 employees)\n\n\"The employee portal drastically reduced HR support tickets.\"\n- Mike Ross, HR Director at DataCorp",
        type: "testimony",
        order: 4,
        layout: "standard",
      },
      {
        deckId: deck.id,
        title: "Let's Connect",
        content: "Ready to streamline your payroll?\n\nalex@payrollpro.com\nwww.payrollpro.com\n+1 (555) 123-4567",
        type: "contact",
        order: 5,
        layout: "center",
      }
    ];

    for (const s of slidesData) {
      await storage.createSlide(s);
    }
    console.log("Seeded database with sample deck");
  }
}
