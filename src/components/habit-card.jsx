import { useState } from "react";
import { Flame, MoreHorizontal, Trash2 } from "lucide-react";

import * as HabitLogic from "@logic";
import { HabitGrid } from "@/components/habit-grid";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

export function HabitCard({ habit, state, today, onToggle, onDelete }) {
  const [confirmOpen, setConfirmOpen] = useState(false);

  const todayKey = HabitLogic.toDateKey(today);
  const checks = HabitLogic.habitChecks(state, habit.id);
  const streak = HabitLogic.currentStreak(checks, todayKey);
  const rate = Math.round(HabitLogic.completionRate(checks, todayKey) * 100);
  const totalCheckIns = Object.keys(checks).length;

  return (
    <Card className="gap-0 overflow-hidden py-0 shadow-sm transition-shadow hover:shadow-md">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2 px-5 pt-5">
        <span
          className="flex size-10 shrink-0 items-center justify-center rounded-xl"
          style={{
            backgroundColor: `color-mix(in oklab, ${habit.color} 14%, transparent)`,
            color: habit.color,
          }}
          aria-hidden="true"
        >
          <Flame className="size-5" />
        </span>

        <div className="min-w-0 flex-1 basis-40">
          <h3 className="truncate text-base font-semibold leading-tight tracking-tight">
            {habit.name}
          </h3>
          <p className="mt-1 text-xs text-muted-foreground">
            {totalCheckIns} {totalCheckIns === 1 ? "check-in" : "check-ins"} all
            time
          </p>
        </div>

        <div className="flex items-center gap-1.5">
          <Badge
            variant="secondary"
            className="gap-1 rounded-full font-medium tabular-nums"
          >
            <Flame className="size-3.5 text-orange-500" />
            {streak}d streak
          </Badge>
          <Badge
            variant="outline"
            className="rounded-full font-medium tabular-nums"
          >
            {rate}%
          </Badge>

          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label={`Actions for ${habit.name}`}
              >
                <MoreHorizontal className="size-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                className="text-destructive focus:text-destructive"
                onSelect={(event) => {
                  event.preventDefault();
                  setConfirmOpen(true);
                }}
              >
                <Trash2 className="size-4" />
                Delete habit
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>

      <div className="px-5 pb-5 pt-4">
        <HabitGrid
          habit={habit}
          checks={checks}
          today={today}
          onToggle={onToggle}
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-[11px] text-muted-foreground">
          <span>Last 12 weeks · click a square to toggle</span>
          <span className="flex items-center gap-3">
            <span className="flex items-center gap-1.5">
              <span className="size-2.5 rounded-[3px] bg-muted ring-1 ring-inset ring-border" />
              Missed
            </span>
            <span className="flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-[3px]"
                style={{ backgroundColor: habit.color }}
              />
              Done
            </span>
          </span>
        </div>
      </div>

      <AlertDialog open={confirmOpen} onOpenChange={setConfirmOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete “{habit.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              This removes the habit and its entire history ({totalCheckIns}{" "}
              {totalCheckIns === 1 ? "check-in" : "check-ins"}). This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/30"
              onClick={() => onDelete(habit.id)}
            >
              <Trash2 className="size-4" />
              Delete habit
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
}
