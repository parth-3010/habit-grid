import { useState } from "react";
import { CircleAlert, Plus } from "lucide-react";

import * as HabitLogic from "@logic";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";

export function AddHabitForm({ onAdd }) {
  const [name, setName] = useState("");
  const [color, setColor] = useState(HabitLogic.PALETTE[0]);
  const [error, setError] = useState("");

  const handleSubmit = (event) => {
    event.preventDefault();
    try {
      onAdd(name, color);
      setName("");
      setError("");
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <Card className="gap-0 p-4 shadow-sm">
      <form onSubmit={handleSubmit} noValidate>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <Input
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              if (error) setError("");
            }}
            maxLength={40}
            placeholder="e.g. Read 20 pages"
            aria-label="Habit name"
            className="h-10 flex-1"
          />

          <div className="flex items-center justify-between gap-3 sm:justify-start">
            <div
              role="group"
              aria-label="Habit color"
              className="flex items-center gap-2"
            >
              {HabitLogic.PALETTE.map((swatchColor, index) => {
                const selected = color === swatchColor;
                return (
                  <button
                    key={swatchColor}
                    type="button"
                    aria-label={`Color ${index + 1}`}
                    aria-pressed={selected}
                    onClick={() => {
                      setColor(swatchColor);
                      setError("");
                    }}
                    className={cn(
                      "size-7 rounded-full transition-transform duration-100 hover:scale-110 focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60",
                      selected &&
                        "ring-2 ring-foreground ring-offset-2 ring-offset-card"
                    )}
                    style={{ backgroundColor: swatchColor }}
                  />
                );
              })}
            </div>

            <Button type="submit" size="lg" className="h-10">
              <Plus className="size-4" />
              Add habit
            </Button>
          </div>
        </div>

        {error && (
          <p
            role="alert"
            className="mt-2.5 flex items-center gap-1.5 text-sm text-destructive"
          >
            <CircleAlert className="size-4 shrink-0" />
            {error}
          </p>
        )}
      </form>
    </Card>
  );
}
