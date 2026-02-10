import { type Slide, type Deck } from "@shared/schema";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

interface SlidePreviewProps {
  slide: Slide;
  deck: Deck;
  className?: string;
  thumbnail?: boolean;
}

export function SlidePreview({ slide, deck, className, thumbnail = false }: SlidePreviewProps) {
  // Theme color mapping
  const themes = {
    blue: "bg-slate-50 text-slate-900",
    slate: "bg-zinc-50 text-zinc-900",
    green: "bg-emerald-50/50 text-emerald-900",
    violet: "bg-violet-50/50 text-violet-900",
  };
  
  const accentColors = {
    blue: "text-blue-700",
    slate: "text-slate-700",
    green: "text-emerald-700",
    violet: "text-violet-700",
  };

  const bgStyle = themes[deck.theme as keyof typeof themes] || themes.blue;
  const accentStyle = accentColors[deck.theme as keyof typeof themes] || accentColors.blue;

  // Slide layout implementations
  const renderContent = () => {
    switch (slide.type) {
      case "intro":
        return (
          <div className="h-full flex flex-col justify-center items-center text-center p-12">
            <h1 className={cn("font-display font-bold mb-6 tracking-tight", thumbnail ? "text-xl" : "text-6xl")}>
              {slide.title}
            </h1>
            <p className={cn("font-medium opacity-80", thumbnail ? "text-xs" : "text-2xl", accentStyle)}>
              {deck.companyName}
            </p>
            <div className={cn("mt-4 h-1 w-24 bg-current opacity-20")} />
            <p className={cn("mt-8 opacity-60 uppercase tracking-widest font-semibold", thumbnail ? "text-[0.5rem]" : "text-sm")}>
              Presented by {deck.presenterName}
            </p>
          </div>
        );

      case "problem":
        return (
          <div className={cn("h-full flex flex-col justify-center p-12", thumbnail ? "p-4" : "p-16", "bg-slate-900 text-white")}>
            <div className="max-w-4xl mx-auto w-full">
              <span className={cn("uppercase tracking-widest font-bold opacity-50", thumbnail ? "text-[0.4rem]" : "text-sm")}>The Problem</span>
              <h2 className={cn("font-display font-bold mt-2 mb-8 leading-tight text-white", thumbnail ? "text-lg" : "text-5xl")}>
                {slide.title}
              </h2>
              <div className={cn("prose prose-invert prose-lg opacity-90 leading-relaxed font-light", thumbnail ? "text-xs" : "text-2xl")}>
                {slide.content}
              </div>
            </div>
          </div>
        );

      case "value":
        return (
          <div className="h-full grid grid-cols-2">
            <div className={cn("p-12 flex flex-col justify-center", thumbnail ? "p-4" : "p-16")}>
              <h2 className={cn("font-display font-bold mb-6", thumbnail ? "text-lg" : "text-4xl", accentStyle)}>
                {slide.title}
              </h2>
              <div className={cn("prose", thumbnail ? "text-xs line-clamp-3" : "text-xl")}>
                {slide.content}
              </div>
            </div>
            <div className={cn("flex items-center justify-center bg-current/5", accentStyle)}>
              <span className={cn("font-display font-bold text-9xl opacity-20", thumbnail ? "text-4xl" : "text-9xl")}>
                %
              </span>
            </div>
          </div>
        );
        
      default: // standard, solution, generic
        return (
          <div className={cn("h-full p-12 flex flex-col", thumbnail ? "p-4" : "p-16")}>
            <div className="flex items-center justify-between mb-8 border-b pb-4 border-current/10">
              <h2 className={cn("font-display font-bold", thumbnail ? "text-lg" : "text-4xl", accentStyle)}>
                {slide.title}
              </h2>
              <span className={cn("font-medium opacity-30", thumbnail ? "text-[0.5rem]" : "text-sm")}>
                {deck.companyName}
              </span>
            </div>
            <div className={cn("prose max-w-none flex-grow", thumbnail ? "text-xs prose-sm" : "text-xl")}>
              <div className="whitespace-pre-wrap">{slide.content}</div>
            </div>
            {slide.imageUrl && (
               <div className="mt-4 h-1/2 w-full bg-slate-100 rounded-lg overflow-hidden bg-cover bg-center" style={{ backgroundImage: `url(${slide.imageUrl})` }} />
            )}
          </div>
        );
    }
  };

  return (
    <div className={cn(
      "w-full aspect-video overflow-hidden shadow-sm border border-border/50 bg-white select-none", 
      bgStyle,
      thumbnail ? "rounded-md" : "rounded-none",
      className
    )}>
      {renderContent()}
    </div>
  );
}
