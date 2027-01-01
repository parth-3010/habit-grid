import { useCallback, useRef, useState } from "react";
import { Trash2 } from "lucide-react";
import { toast } from "sonner";

import * as HabitLogic from "@logic";
import { AddHabitForm } from "@/components/add-habit-form";
import { EmptyState } from "@/components/empty-state";
import { FooterActions } from "@/components/footer-actions";
import { HabitCard } from "@/components/habit-card";
import { SiteHeader } from "@/components/site-header";
import { StatsRow } from "@/components/stats-row";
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
import { Toaster } from "@/components/ui/sonner";
import { useHabits } from "@/hooks/use-habits";
import { useTheme } from "@/hooks/use-theme";

export default function App() {
  const {
    state,
    addHabit,
    toggleDay,
    deleteHabit,
    addSampleHabits,
    replaceAll,
    resetAll,
  } = useHabits();
  const { preference, setPreference, dark } = useTheme();

  const [today] = useState(() => new Date());
  const fileInputRef = useRef(null);
  const [pendingImport, setPendingImport] = useState(null);
  const [resetOpen, setResetOpen] = useState(false);

  const handleExport = useCallback(() => {
    try {
      const blob = new Blob([HabitLogic.exportState(state)], {
        type: "application/json",
      });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `habit-grid-${HabitLogic.toDateKey(new Date())}.json`;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
      toast.success("Backup exported");
    } catch (error) {
      toast.error("Export failed", { description: error.message });
    }
  }, [state]);

  const handleImportFile = useCallback(
    async (event) => {
      const file = event.target.files?.[0];
      // Reset so selecting the same file again still fires change.
      event.target.value = "";
      if (!file) return;

      try {
        const text = await file.text();
        const imported = HabitLogic.importState(text);
        if (state.habits.length > 0) {
          setPendingImport(imported);
        } else {
          replaceAll(imported);
          toast.success("Backup imported");
        }
      } catch (error) {
        toast.error("Could not import backup", {
          description: error.message,
        });
      }
    },
    [state.habits.length, replaceAll]
  );

  const confirmImport = useCallback(() => {
    if (pendingImport) {
      replaceAll(pendingImport);
      toast.success("Backup imported");
    }
    setPendingImport(null);
  }, [pendingImport, replaceAll]);

  const confirmReset = useCallback(() => {
    resetAll();
    setResetOpen(false);
    toast.success("All habits and history cleared");
  }, [resetAll]);

  return (
    <div className="relative min-h-screen">
      {/* Soft dotted backdrop, faded out towards the content. */}
      <div
        aria-hidden="true"
        className="bg-dot-grid pointer-events-none absolute inset-x-0 top-0 h-80 [mask-image:linear-gradient(to_bottom,black,transparent)]"
      />

      <SiteHeader
        preference={preference}
        onPreferenceChange={setPreference}
        dark={dark}
      />

      <main className="relative mx-auto w-full max-w-5xl px-4 pb-16 pt-10 sm:px-6 sm:pt-14">
        <section className="mb-8 max-w-2xl">
          <span className="mb-4 inline-flex items-center gap-2 rounded-full border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-sm">
            <span className="relative flex size-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-500 opacity-60" />
              <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
            </span>
            Offline-first · data stays in your browser
          </span>
          <h1 className="text-4xl font-bold tracking-tight text-balance sm:text-5xl">
            Small wins,{" "}
            <span className="text-muted-foreground">one square at a time.</span>
          </h1>
          <p className="mt-4 max-w-xl text-base leading-relaxed text-muted-foreground sm:text-lg">
            Build consistency with a 12-week contribution grid. Track habits,
            protect your streaks, and take your data with you as JSON — no
            account required.
          </p>
        </section>

        {state.habits.length > 0 && <StatsRow state={state} today={today} />}

        <AddHabitForm onAdd={addHabit} />

        {state.habits.length === 0 ? (
          <EmptyState onAddSamples={addSampleHabits} />
        ) : (
          <section
            aria-label="Your habits"
            className="mt-6 grid grid-cols-1 gap-4"
          >
            {state.habits.map((habit) => (
              <HabitCard
                key={habit.id}
                habit={habit}
                state={state}
                today={today}
                onToggle={toggleDay}
                onDelete={deleteHabit}
              />
            ))}
          </section>
        )}

        <FooterActions
          onExport={handleExport}
          onImportClick={() => fileInputRef.current?.click()}
          onReset={() => setResetOpen(true)}
        />

        <input
          ref={fileInputRef}
          type="file"
          accept="application/json,.json"
          className="hidden"
          onChange={handleImportFile}
          aria-hidden="true"
          tabIndex={-1}
        />
      </main>

      {/* Replace-data confirmation for imports. */}
      <AlertDialog
        open={pendingImport !== null}
        onOpenChange={(open) => {
          if (!open) setPendingImport(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Import this backup?</AlertDialogTitle>
            <AlertDialogDescription>
              This replaces your current {state.habits.length}{" "}
              {state.habits.length === 1 ? "habit" : "habits"} and their history
              with the backup. Export your current data first if you want a
              copy.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmImport}>
              Replace data
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Reset-all confirmation. */}
      <AlertDialog open={resetOpen} onOpenChange={setResetOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Reset everything?</AlertDialogTitle>
            <AlertDialogDescription>
              This deletes all habits and their check-in history from this
              browser. This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-white hover:bg-destructive/90 focus-visible:ring-destructive/30"
              onClick={confirmReset}
            >
              <Trash2 className="size-4" />
              Delete everything
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      <Toaster theme={dark ? "dark" : "light"} position="bottom-right" />
    </div>
  );
}
