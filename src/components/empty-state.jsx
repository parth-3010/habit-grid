import { CalendarCheck2, Sparkles } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export function EmptyState({ onAddSamples }) {
  return (
    <Card className="mt-6 items-center gap-3 border-dashed px-6 py-14 text-center shadow-none">
      <span className="flex size-14 items-center justify-center rounded-2xl bg-muted text-muted-foreground">
        <CalendarCheck2 className="size-7" />
      </span>
      <h2 className="text-xl font-semibold tracking-tight">No habits yet</h2>
      <p className="max-w-md text-sm leading-relaxed text-muted-foreground">
        Add one above, or start with three simple ones. Each habit gets a
        12-week grid you can fill in with a click.
      </p>
      <Button onClick={onAddSamples} className="mt-1">
        <Sparkles className="size-4" />
        Add starter habits
      </Button>
    </Card>
  );
}
