import { useDeck } from "@/hooks/use-decks";
import { Link, useRoute } from "wouter";
import { useState, useEffect, useCallback } from "react";
import { SlidePreview } from "@/components/SlidePreview";
import { Loader2, X, ChevronRight, ChevronLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { AnimatePresence, motion } from "framer-motion";

export default function PresentationMode() {
  const [, params] = useRoute("/deck/:id/present");
  const deckId = Number(params?.id);
  const { data: deck, isLoading } = useDeck(deckId);
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  const slides = deck?.slides.sort((a, b) => a.order - b.order) || [];
  const currentSlide = slides[currentSlideIndex];
  const hasNext = currentSlideIndex < slides.length - 1;
  const hasPrev = currentSlideIndex > 0;

  const nextSlide = useCallback(() => {
    if (hasNext) setCurrentSlideIndex(prev => prev + 1);
  }, [hasNext]);

  const prevSlide = useCallback(() => {
    if (hasPrev) setCurrentSlideIndex(prev => prev - 1);
  }, [hasPrev]);

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "Space") {
        nextSlide();
      } else if (e.key === "ArrowLeft") {
        prevSlide();
      } else if (e.key === "Escape") {
        // Optional: navigate back logic
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [nextSlide, prevSlide]);

  if (isLoading) return <div className="h-screen w-screen bg-black flex items-center justify-center"><Loader2 className="text-white animate-spin" /></div>;
  if (!deck || !currentSlide) return <div className="h-screen w-screen bg-black flex items-center justify-center text-white">Deck not found or empty</div>;

  return (
    <div className="fixed inset-0 bg-black overflow-hidden flex flex-col">
      {/* Controls Overlay (Fades out) */}
      <div className="absolute top-4 right-4 z-50 flex gap-2 opacity-0 hover:opacity-100 transition-opacity duration-300">
        <Link href={`/deck/${deck.id}/edit`}>
          <Button variant="secondary" size="sm" className="bg-white/10 text-white hover:bg-white/20 backdrop-blur-md border-none">
            <X className="h-4 w-4 mr-2" /> Exit
          </Button>
        </Link>
      </div>

      <div className="flex-1 relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={currentSlide.id}
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: "easeOut" }}
            className="w-full h-full"
          >
            <SlidePreview slide={currentSlide} deck={deck} className="w-full h-full rounded-none border-none" />
          </motion.div>
        </AnimatePresence>
        
        {/* Navigation Areas */}
        <div className="absolute inset-y-0 left-0 w-24 z-10 flex items-center justify-start pl-4 opacity-0 hover:opacity-100 transition-opacity cursor-pointer" onClick={prevSlide}>
          {hasPrev && <Button size="icon" variant="ghost" className="text-black/50 hover:text-black hover:bg-black/5 rounded-full h-12 w-12"><ChevronLeft className="h-8 w-8" /></Button>}
        </div>
        <div className="absolute inset-y-0 right-0 w-24 z-10 flex items-center justify-end pr-4 opacity-0 hover:opacity-100 transition-opacity cursor-pointer" onClick={nextSlide}>
          {hasNext && <Button size="icon" variant="ghost" className="text-black/50 hover:text-black hover:bg-black/5 rounded-full h-12 w-12"><ChevronRight className="h-8 w-8" /></Button>}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/10 z-20">
        <motion.div 
          className="h-full bg-primary" 
          initial={{ width: "0%" }}
          animate={{ width: `${((currentSlideIndex + 1) / slides.length) * 100}%` }}
          transition={{ duration: 0.3 }}
        />
      </div>
    </div>
  );
}
