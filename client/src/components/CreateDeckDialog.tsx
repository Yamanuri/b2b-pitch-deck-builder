import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertDeckSchema } from "@shared/schema";
import { useCreateDeck } from "@/hooks/use-decks";
import { useState } from "react";
import { Loader2, Plus } from "lucide-react";
import { z } from "zod";

type FormData = z.infer<typeof insertDeckSchema>;

export function CreateDeckDialog() {
  const [open, setOpen] = useState(false);
  const createDeck = useCreateDeck();
  
  const form = useForm<FormData>({
    resolver: zodResolver(insertDeckSchema),
    defaultValues: {
      title: "",
      companyName: "",
      presenterName: "",
      targetAudience: "",
      theme: "blue",
    },
  });

  const onSubmit = (data: FormData) => {
    createDeck.mutate(data, {
      onSuccess: () => {
        setOpen(false);
        form.reset();
      },
    });
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button className="gap-2 shadow-lg hover:shadow-xl transition-all duration-300">
          <Plus className="h-4 w-4" /> New Pitch Deck
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[425px] rounded-xl border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-display">Create Pitch Deck</DialogTitle>
          <DialogDescription>
            Start a new presentation. We'll help you structure it.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={form.handleSubmit(onSubmit)} className="grid gap-4 py-4">
          <div className="grid gap-2">
            <Label htmlFor="title">Deck Title</Label>
            <Input id="title" placeholder="e.g. Q3 Investor Pitch" {...form.register("title")} className="rounded-lg" />
            {form.formState.errors.title && <p className="text-xs text-red-500">{form.formState.errors.title.message}</p>}
          </div>
          
          <div className="grid gap-2">
            <Label htmlFor="company">Company Name</Label>
            <Input id="company" placeholder="e.g. Acme Corp" {...form.register("companyName")} className="rounded-lg" />
            {form.formState.errors.companyName && <p className="text-xs text-red-500">{form.formState.errors.companyName.message}</p>}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="presenter">Presenter Name</Label>
            <Input id="presenter" placeholder="e.g. Jane Doe" {...form.register("presenterName")} className="rounded-lg" />
            {form.formState.errors.presenterName && <p className="text-xs text-red-500">{form.formState.errors.presenterName.message}</p>}
          </div>

          <div className="grid gap-2">
            <Label htmlFor="audience">Target Audience (Optional)</Label>
            <Input id="audience" placeholder="e.g. Angel Investors" {...form.register("targetAudience")} className="rounded-lg" />
          </div>

          <div className="grid gap-2">
            <Label>Visual Theme</Label>
            <Select 
              onValueChange={(val) => form.setValue("theme", val)} 
              defaultValue={form.getValues("theme") ?? "blue"}
            >
              <SelectTrigger className="rounded-lg">
                <SelectValue placeholder="Select a theme" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="blue">Executive Blue</SelectItem>
                <SelectItem value="slate">Minimalist Slate</SelectItem>
                <SelectItem value="green">Eco Green</SelectItem>
                <SelectItem value="violet">Creative Violet</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex justify-end mt-4">
            <Button type="submit" disabled={createDeck.isPending} className="w-full sm:w-auto rounded-lg">
              {createDeck.isPending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Create Deck
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
