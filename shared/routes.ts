import { z } from 'zod';
import { insertDeckSchema, insertSlideSchema, decks, slides } from './schema';

// ============================================
// SHARED ERROR SCHEMAS
// ============================================
export const errorSchemas = {
  validation: z.object({
    message: z.string(),
    field: z.string().optional(),
  }),
  notFound: z.object({
    message: z.string(),
  }),
  internal: z.object({
    message: z.string(),
  }),
};

// ============================================
// API CONTRACT
// ============================================
export const api = {
  decks: {
    list: {
      method: 'GET' as const,
      path: '/api/decks' as const,
      responses: {
        200: z.array(z.custom<typeof decks.$inferSelect>()),
      },
    },
    get: {
      method: 'GET' as const,
      path: '/api/decks/:id' as const,
      responses: {
        200: z.custom<typeof decks.$inferSelect & { slides: typeof slides.$inferSelect[] }>(),
        404: errorSchemas.notFound,
      },
    },
    create: {
      method: 'POST' as const,
      path: '/api/decks' as const,
      input: insertDeckSchema,
      responses: {
        201: z.custom<typeof decks.$inferSelect>(),
        400: errorSchemas.validation,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/decks/:id' as const,
      input: insertDeckSchema.partial(),
      responses: {
        200: z.custom<typeof decks.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/decks/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
  slides: {
    create: {
      method: 'POST' as const,
      path: '/api/decks/:deckId/slides' as const,
      input: insertSlideSchema.omit({ deckId: true, order: true }).extend({
        order: z.number().optional(), // Optional, backend handles appending
      }),
      responses: {
        201: z.custom<typeof slides.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    update: {
      method: 'PUT' as const,
      path: '/api/slides/:id' as const,
      input: insertSlideSchema.partial().omit({ deckId: true }),
      responses: {
        200: z.custom<typeof slides.$inferSelect>(),
        404: errorSchemas.notFound,
      },
    },
    delete: {
      method: 'DELETE' as const,
      path: '/api/slides/:id' as const,
      responses: {
        204: z.void(),
        404: errorSchemas.notFound,
      },
    },
    reorder: {
      method: 'PATCH' as const,
      path: '/api/decks/:deckId/reorder' as const,
      input: z.object({ slideIds: z.array(z.number()) }),
      responses: {
        200: z.void(),
        404: errorSchemas.notFound,
      },
    },
  },
};

// ============================================
// REQUIRED: buildUrl helper
// ============================================
export function buildUrl(path: string, params?: Record<string, string | number>): string {
  let url = path;
  if (params) {
    Object.entries(params).forEach(([key, value]) => {
      if (url.includes(`:${key}`)) {
        url = url.replace(`:${key}`, String(value));
      }
    });
  }
  return url;
}

// ============================================
// TYPE HELPERS
// ============================================
export type DeckResponse = z.infer<typeof api.decks.create.responses[201]>;
export type DeckDetailResponse = z.infer<typeof api.decks.get.responses[200]>;
