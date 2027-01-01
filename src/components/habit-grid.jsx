import { useMemo, useRef } from "react";

import * as HabitLogic from "@logic";

const VISIBLE_WEEKDAYS = new Set([1, 3, 5]); // Mon, Wed, Fri
const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];
const WEEK_COUNT = 12;

/**
 * Builds a Sunday-aligned 12-week calendar ending with the current week.
 * Days after today are omitted (their grid tracks still exist via the
 * explicit column/row placement, so alignment is preserved).
 */
function buildCalendar(today) {
  const todayKey = HabitLogic.toDateKey(today);
  const currentSunday = HabitLogic.addDays(today, -today.getDay());
  const start = HabitLogic.addDays(currentSunday, -7 * (WEEK_COUNT - 1));

  const weeks = [];
  for (let weekIndex = 0; weekIndex < WEEK_COUNT; weekIndex += 1) {
    const days = [];
    for (let dayIndex = 0; dayIndex < 7; dayIndex += 1) {
      const date = HabitLogic.addDays(start, weekIndex * 7 + dayIndex);
      const key = HabitLogic.toDateKey(date);
      days.push({ date, key, future: key > todayKey });
    }
    weeks.push(days);
  }
  return { weeks, todayKey };
}

export function HabitGrid({ habit, checks, today, onToggle }) {
  const gridRef = useRef(null);
  const { weeks, todayKey } = useMemo(() => buildCalendar(today), [today]);

  const monthLabels = useMemo(() => {
    const labels = [];
    weeks.forEach((week, index) => {
      const month = week[0].date.getMonth();
      if (index === 0 || month !== weeks[index - 1][0].date.getMonth()) {
        labels.push({
          weekIndex: index,
          label: week[0].date.toLocaleString(undefined, { month: "short" }),
        });
      }
    });
    return labels;
  }, [weeks]);

  const focusCell = (weekIndex, dayIndex) => {
    const node = gridRef.current?.querySelector(
      `[data-week="${weekIndex}"][data-day="${dayIndex}"]`
    );
    node?.focus();
  };

  const handleKeyDown = (event, weekIndex, dayIndex) => {
    let nextWeek = weekIndex;
    let nextDay = dayIndex;

    switch (event.key) {
      case "ArrowLeft":
        nextWeek -= 1;
        break;
      case "ArrowRight":
        nextWeek += 1;
        break;
      case "ArrowUp":
        nextDay -= 1;
        break;
      case "ArrowDown":
        nextDay += 1;
        break;
      default:
        return;
    }

    event.preventDefault();
    focusCell(nextWeek, nextDay);
  };

  return (
    <div className="hg-scroll">
      <div
        ref={gridRef}
        className="hg-grid"
        role="group"
        aria-label={`${habit.name} activity grid for the last 12 weeks`}
        style={{ "--habit": habit.color }}
      >
        {monthLabels.map(({ weekIndex, label }) => (
          <span
            key={`month-${weekIndex}`}
            className="hg-month"
            style={{ gridColumn: weekIndex + 2, gridRow: 1 }}
            aria-hidden="true"
          >
            {label}
          </span>
        ))}

        {WEEKDAY_LABELS.map((label, dayIndex) =>
          VISIBLE_WEEKDAYS.has(dayIndex) ? (
            <span
              key={`weekday-${dayIndex}`}
              className="hg-weekday"
              style={{ gridColumn: 1, gridRow: dayIndex + 2 }}
              aria-hidden="true"
            >
              {label}
            </span>
          ) : null
        )}

        {weeks.map((week, weekIndex) =>
          week.map((cell, dayIndex) => {
            if (cell.future) return null;
            const checked = Boolean(checks[cell.key]);
            const isToday = cell.key === todayKey;
            return (
              <button
                key={cell.key}
                type="button"
                className="hg-cell"
                data-week={weekIndex}
                data-day={dayIndex}
                data-date={cell.key}
                data-checked={checked}
                data-today={isToday}
                title={cell.key}
                aria-pressed={checked}
                aria-label={`${habit.name} on ${cell.key} — ${
                  checked ? "done" : "not done"
                }`}
                style={{
                  gridColumn: weekIndex + 2,
                  gridRow: dayIndex + 2,
                }}
                onClick={() => onToggle(habit.id, cell.key)}
                onKeyDown={(event) =>
                  handleKeyDown(event, weekIndex, dayIndex)
                }
              />
            );
          })
        )}
      </div>
    </div>
  );
}
