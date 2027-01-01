import { CheckCircle2, Flame, ListChecks, Target } from "lucide-react";

import * as HabitLogic from "@logic";
import { Card } from "@/components/ui/card";

export function StatsRow({ state, today }) {
  const todayKey = HabitLogic.toDateKey(today);

  let totalCheckIns = 0;
  let bestStreak = 0;
  let rateSum = 0;

  for (const habit of state.habits) {
    const checks = HabitLogic.habitChecks(state, habit.id);
    totalCheckIns += Object.keys(checks).length;
    bestStreak = Math.max(bestStreak, HabitLogic.currentStreak(checks, todayKey));
    rateSum += HabitLogic.completionRate(checks, todayKey);
  }

  const averageRate =
    state.habits.length > 0 ? Math.round((rateSum / state.habits.length) * 100) : 0;

  const stats = [
    { label: "Active habits", value: String(state.habits.length), Icon: ListChecks },
    { label: "Check-ins", value: String(totalCheckIns), Icon: CheckCircle2 },
    { label: "Best streak", value: `${bestStreak}d`, Icon: Flame },
    { label: "Consistency", value: `${averageRate}%`, Icon: Target },
  ];

  return (
    <div className="mb-6 grid grid-cols-2 gap-3 lg:grid-cols-4">
      {stats.map(({ label, value, Icon }) => (
        <Card key={label} className="gap-0 p-4 shadow-sm">
          <div className="flex items-center gap-3">
            <span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
              <Icon className="size-[1.05rem]" />
            </span>
            <div className="min-w-0">
              <p className="text-xl font-semibold leading-none tracking-tight tabular-nums">
                {value}
              </p>
              <p className="mt-1.5 truncate text-xs text-muted-foreground">{label}</p>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
}
