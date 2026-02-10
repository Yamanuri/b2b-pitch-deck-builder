import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { api, buildUrl, type CreateDeckRequest, type CreateSlideRequest, type UpdateDeckRequest, type UpdateSlideRequest, type ReorderSlidesRequest } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

// ============================================
// DECKS
// ============================================

export function useDecks() {
  return useQuery({
    queryKey: [api.decks.list.path],
    queryFn: async () => {
      const res = await fetch(api.decks.list.path);
      if (!res.ok) throw new Error("Failed to fetch decks");
      return api.decks.list.responses[200].parse(await res.json());
    },
  });
}

export function useDeck(id: number) {
  return useQuery({
    queryKey: [api.decks.get.path, id],
    queryFn: async () => {
      const url = buildUrl(api.decks.get.path, { id });
      const res = await fetch(url);
      if (res.status === 404) return null;
      if (!res.ok) throw new Error("Failed to fetch deck");
      return api.decks.get.responses[200].parse(await res.json());
    },
    enabled: !isNaN(id),
  });
}

export function useCreateDeck() {
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  return useMutation({
    mutationFn: async (data: CreateDeckRequest) => {
      const res = await fetch(api.decks.create.path, {
        method: api.decks.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.message || "Failed to create deck");
      }
      return api.decks.create.responses[201].parse(await res.json());
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.decks.list.path] });
      toast({ title: "Success", description: "Deck created successfully" });
    },
    onError: (error) => {
      toast({ title: "Error", description: error.message, variant: "destructive" });
    }
  });
}

export function useUpdateDeck() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, ...updates }: { id: number } & UpdateDeckRequest) => {
      const url = buildUrl(api.decks.update.path, { id });
      const res = await fetch(url, {
        method: api.decks.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update deck");
      return api.decks.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.decks.list.path] });
      queryClient.invalidateQueries({ queryKey: [api.decks.get.path, data.id] });
      toast({ title: "Saved", description: "Deck updated" });
    },
  });
}

export function useDeleteDeck() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (id: number) => {
      const url = buildUrl(api.decks.delete.path, { id });
      const res = await fetch(url, { method: api.decks.delete.method });
      if (!res.ok) throw new Error("Failed to delete deck");
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [api.decks.list.path] });
      toast({ title: "Deleted", description: "Deck removed successfully" });
    },
  });
}

// ============================================
// SLIDES
// ============================================

export function useCreateSlide() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ deckId, ...data }: { deckId: number } & Omit<CreateSlideRequest, "deckId">) => {
      const url = buildUrl(api.slides.create.path, { deckId });
      const res = await fetch(url, {
        method: api.slides.create.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!res.ok) throw new Error("Failed to create slide");
      return api.slides.create.responses[201].parse(await res.json());
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: [api.decks.get.path, data.deckId] });
      toast({ title: "Success", description: "Slide added" });
    },
  });
}

export function useUpdateSlide() {
  const queryClient = useQueryClient();
  
  return useMutation({
    mutationFn: async ({ id, deckId, ...updates }: { id: number, deckId: number } & UpdateSlideRequest) => {
      const url = buildUrl(api.slides.update.path, { id });
      const res = await fetch(url, {
        method: api.slides.update.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updates),
      });
      if (!res.ok) throw new Error("Failed to update slide");
      return api.slides.update.responses[200].parse(await res.json());
    },
    onSuccess: (data) => {
      // Need deckId to invalidate the correct deck query
      queryClient.invalidateQueries({ queryKey: [api.decks.get.path, data.deckId] });
    },
  });
}

export function useDeleteSlide() {
  const queryClient = useQueryClient();
  const { toast } = useToast();

  return useMutation({
    mutationFn: async ({ id, deckId }: { id: number, deckId: number }) => {
      const url = buildUrl(api.slides.delete.path, { id });
      const res = await fetch(url, { method: api.slides.delete.method });
      if (!res.ok) throw new Error("Failed to delete slide");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.decks.get.path, variables.deckId] });
      toast({ title: "Deleted", description: "Slide removed" });
    },
  });
}

export function useReorderSlides() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ deckId, slideIds }: { deckId: number } & ReorderSlidesRequest) => {
      const url = buildUrl(api.slides.reorder.path, { deckId });
      const res = await fetch(url, {
        method: api.slides.reorder.method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slideIds }),
      });
      if (!res.ok) throw new Error("Failed to reorder slides");
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: [api.decks.get.path, variables.deckId] });
    },
  });
}
