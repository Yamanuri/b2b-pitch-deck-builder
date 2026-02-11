import { useDeck, useCreateSlide, useUpdateSlide, useDeleteSlide, useUpdateDeck } from "@/hooks/use-decks";
import { Link, useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { Loader2, Plus, Play, ChevronLeft, Layout, Trash2, ArrowUp, ArrowDown } from "lucide-react";
import { SlidePreview } from "@/components/SlidePreview";
import { useState, useEffect } from "react";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";
import { type Slide } from "@shared/schema";

export default function DeckEditor() {
  const [, params] = useRoute("/deck/:id/edit");
  const deckId = Number(params?.id);
  
  const { data: deck, isLoading } = useDeck(deckId);
  const updateDeck = useUpdateDeck();
  const createSlide = useCreateSlide();
  const updateSlide = useUpdateSlide();
  const deleteSlide = useDeleteSlide();
  const { toast } = useToast();

  const [selectedSlideId, setSelectedSlideId] = useState<number | null>(null);

  // Auto-select first slide on load
  useEffect(() => {
    if (deck?.slides && deck.slides.length > 0 && !selectedSlideId) {
      setSelectedSlideId(deck.slides[0].id);
    }
  }, [deck?.slides, selectedSlideId]);

  const selectedSlide = deck?.slides.find(s => s.id === selectedSlideId);

  const handleCreateSlide = () => {
    if (!deck) return;
    createSlide.mutate({
      deckId: deck.id,
      title: "New Slide",
      content: "Add your content here...",
      type: "generic",
      layout: "standard",
    }, {
      onSuccess: (newSlide) => setSelectedSlideId(newSlide.id)
    });
  };

  const handleUpdateSlide = (updates: Partial<Slide>) => {
    if (!selectedSlide || !deck) return;
    updateSlide.mutate({
      id: selectedSlide.id,
      deckId: deck.id,
      ...updates
    });
  };

  if (isLoading) return <div className="h-screen flex items-center justify-center"><Loader2 className="animate-spin" /></div>;
  if (!deck) return <div className="h-screen flex items-center justify-center">Deck not found</div>;

  return (
    <div className="h-screen flex flex-col bg-slate-50 overflow-hidden">
      {/* Navbar */}
      <header className="h-16 bg-white border-b flex items-center justify-between px-6 shadow-sm z-10 shrink-0">
        <div className="flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="text-muted-foreground hover:text-foreground">
              <ChevronLeft className="h-5 w-5" />
            </Button>
          </Link>
          <div className="flex flex-col">
            <input 
              className="text-sm font-bold bg-transparent border-none p-0 focus:ring-0 w-64 hover:bg-slate-50 rounded px-1 transition-colors"
              value={deck.title}
              onChange={(e) => updateDeck.mutate({ id: deck.id, title: e.target.value })}
            />
            <span className="text-xs text-muted-foreground">{deck.companyName}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Link href={`/deck/${deck.id}/present`}>
            <Button className="rounded-full shadow-lg shadow-primary/20 hover:shadow-primary/30">
              <Play className="h-4 w-4 mr-2 fill-current" /> Present
            </Button>
          </Link>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        
        {/* Slides Sidebar */}
        <aside className="w-64 bg-white border-r flex flex-col shrink-0">
          <div className="p-4 border-b">
            <Button onClick={handleCreateSlide} variant="secondary" className="w-full justify-start gap-2 bg-slate-100 hover:bg-slate-200 text-slate-700">
              <Plus className="h-4 w-4" /> Add Slide
            </Button>
          </div>
          <ScrollArea className="flex-1">
            <div className="p-4 space-y-4">
              {deck.slides.sort((a, b) => a.order - b.order).map((slide, index) => (
                <div 
                  key={slide.id}
                  onClick={() => setSelectedSlideId(slide.id)}
                  className={cn(
                    "group relative cursor-pointer rounded-lg border-2 transition-all duration-200 overflow-hidden",
                    selectedSlideId === slide.id 
                      ? "border-primary ring-2 ring-primary/20 shadow-md scale-[1.02]" 
                      : "border-transparent hover:border-slate-200 hover:shadow-sm"
                  )}
                >
                  <div className="absolute top-2 left-2 z-10 bg-black/50 text-white text-[10px] font-bold px-1.5 py-0.5 rounded backdrop-blur-sm">
                    {index + 1}
                  </div>
                  <div className="pointer-events-none opacity-50 grayscale group-hover:grayscale-0 transition-all">
                    <SlidePreview slide={slide} deck={deck} thumbnail className="aspect-video w-full text-[6px]" />
                  </div>
                </div>
              ))}
            </div>
          </ScrollArea>
        </aside>

        {/* Editor Area */}
        <main className="flex-1 flex flex-col min-w-0 bg-slate-50/50">
          {selectedSlide ? (
            <div className="flex-1 flex">
              {/* Preview Stage */}
              <div className="flex-1 p-8 md:p-12 flex items-center justify-center overflow-auto">
                <div className="w-full max-w-4xl aspect-video shadow-2xl rounded-lg overflow-hidden ring-1 ring-black/5">
                  <SlidePreview slide={selectedSlide} deck={deck} className="h-full w-full" />
                </div>
              </div>

              {/* Properties Panel */}
              <div className="w-80 bg-white border-l p-6 flex flex-col gap-6 shrink-0 overflow-y-auto">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-sm uppercase tracking-wider text-muted-foreground">Slide Properties</h3>
                  <Button 
                    variant="ghost" 
                    size="icon" 
                    className="text-destructive hover:bg-destructive/10 hover:text-destructive h-8 w-8"
                    onClick={() => {
                      if (confirm("Delete this slide?")) {
                        deleteSlide.mutate({ id: selectedSlide.id, deckId: deck.id });
                        setSelectedSlideId(null);
                      }
                    }}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>

                <div className="space-y-4">
                  <div className="grid gap-2">
                    <Label className="text-xs">Type</Label>
                    <Select value={selectedSlide.type} onValueChange={(val) => handleUpdateSlide({ type: val })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="intro">Intro / Title</SelectItem>
                        <SelectItem value="problem">Problem Statement</SelectItem>
                        <SelectItem value="solution">Solution</SelectItem>
                        <SelectItem value="value">Value Prop</SelectItem>
                        <SelectItem value="generic">Standard Content</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <Separator />

                  <div className="grid gap-2">
                    <Label htmlFor="slideTitle" className="text-xs">Headline</Label>
                    <Input 
                      id="slideTitle" 
                      value={selectedSlide.title} 
                      onChange={(e) => handleUpdateSlide({ title: e.target.value })}
                      className="font-medium"
                    />
                  </div>

                  <div className="grid gap-2">
                    <Label htmlFor="slideContent" className="text-xs">Body Content</Label>
                    <Textarea 
                      id="slideContent" 
                      value={selectedSlide.content} 
                      onChange={(e) => handleUpdateSlide({ content: e.target.value })}
                      className="min-h-[150px] resize-y"
                    />
                  </div>
                  
                  <div className="grid gap-2">
                    <Label htmlFor="imageUrl" className="text-xs">Image URL (Optional)</Label>
                    <Input 
                      id="imageUrl" 
                      value={selectedSlide.imageUrl || ""} 
                      onChange={(e) => handleUpdateSlide({ imageUrl: e.target.value })}
                      placeholder="https://..."
                    />
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-muted-foreground gap-4">
              <Layout className="h-16 w-16 opacity-20" />
              <p>Select a slide to edit or create a new one</p>
              <Button onClick={handleCreateSlide} variant="outline">
                Create First Slide
              </Button>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
