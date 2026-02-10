import { useDecks, useDeleteDeck } from "@/hooks/use-decks";
import { CreateDeckDialog } from "@/components/CreateDeckDialog";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { Presentation, MoreVertical, Trash2, Edit, Play, Calendar } from "lucide-react";
import { format } from "date-fns";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

export default function Home() {
  const { data: decks, isLoading, error } = useDecks();
  const deleteDeck = useDeleteDeck();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <Loader2 className="h-8 w-8 animate-spin text-primary opacity-50" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-slate-50 gap-4">
        <p className="text-destructive font-medium">Failed to load decks</p>
        <Button variant="outline" onClick={() => window.location.reload()}>Retry</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50/50 p-8 md:p-12 lg:p-16">
      <div className="max-w-7xl mx-auto space-y-12">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl md:text-5xl font-display font-bold text-slate-900 tracking-tight">
              Your Decks
            </h1>
            <p className="text-lg text-muted-foreground font-light max-w-2xl">
              Create and manage professional pitch decks. Impress investors with clean, minimalist slides.
            </p>
          </div>
          <CreateDeckDialog />
        </div>

        {/* Deck Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {decks?.length === 0 ? (
            <div className="col-span-full py-20 text-center bg-white rounded-3xl border border-dashed border-slate-200">
              <Presentation className="h-12 w-12 mx-auto text-slate-300 mb-4" />
              <h3 className="text-xl font-medium text-slate-900">No decks yet</h3>
              <p className="text-slate-500 mt-2 mb-6">Create your first pitch deck to get started.</p>
              <CreateDeckDialog />
            </div>
          ) : (
            decks?.map((deck) => (
              <Card key={deck.id} className="group hover:shadow-xl hover:-translate-y-1 transition-all duration-300 border-border/60 bg-white overflow-hidden rounded-2xl">
                <div className={cn("h-3 bg-gradient-to-r", 
                  deck.theme === 'blue' ? "from-blue-500 to-indigo-600" :
                  deck.theme === 'green' ? "from-emerald-500 to-teal-600" :
                  deck.theme === 'violet' ? "from-violet-500 to-purple-600" :
                  "from-slate-500 to-zinc-600"
                )} />
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start">
                    <div className="space-y-1">
                      <CardTitle className="font-display text-xl leading-tight group-hover:text-primary transition-colors">
                        {deck.title}
                      </CardTitle>
                      <CardDescription className="font-medium text-xs uppercase tracking-wider">
                        {deck.companyName}
                      </CardDescription>
                    </div>
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon" className="-mr-2 h-8 w-8 text-muted-foreground hover:text-foreground">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end" className="w-40 rounded-xl">
                        <DropdownMenuItem className="text-destructive focus:text-destructive cursor-pointer" onClick={() => deleteDeck.mutate(deck.id)}>
                          <Trash2 className="mr-2 h-4 w-4" /> Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </CardHeader>
                <CardContent className="pb-6">
                  <div className="flex items-center text-xs text-muted-foreground gap-2">
                    <Calendar className="h-3 w-3" />
                    <span>Created {format(new Date(deck.createdAt || new Date()), "MMM d, yyyy")}</span>
                  </div>
                </CardContent>
                <CardFooter className="pt-0 gap-3">
                  <Link href={`/deck/${deck.id}/edit`} className="w-full">
                    <Button variant="outline" className="w-full justify-center group-hover:border-primary/30 rounded-lg">
                      <Edit className="mr-2 h-4 w-4" /> Edit
                    </Button>
                  </Link>
                  <Link href={`/deck/${deck.id}/present`}>
                    <Button size="icon" variant="default" className="rounded-lg shadow-md shadow-primary/20 hover:shadow-primary/40">
                      <Play className="h-4 w-4 ml-0.5" />
                    </Button>
                  </Link>
                </CardFooter>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
