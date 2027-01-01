(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.HabitLogic = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  const GRID_DAYS = 84;
  const PALETTE = ["#2f9e6f", "#3b82f6", "#8b5cf6", "#ec4899", "#f59e0b", "#ef4444"];

  function pad2(value) {
    return String(value).padStart(2, "0");
  }

  function toDateKey(date) {
    return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
  }

  function parseDateKey(key) {
    const parts = String(key).split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function addDays(date, days) {
    return new Date(date.getFullYear(), date.getMonth(), date.getDate() + days);
  }

  function lastNDays(today, count) {
    const base = new Date(today.getFullYear(), today.getMonth(), today.getDate());
    const days = [];
    for (let offset = count - 1; offset >= 0; offset -= 1) {
      days.push(addDays(base, -offset));
    }
    return days;
  }

  function emptyState() {
    return { version: 1, habits: [], checks: {} };
  }

  function habitChecks(state, habitId) {
    return (state.checks && state.checks[habitId]) || {};
  }

  function isChecked(state, habitId, dateKey) {
    return Boolean(habitChecks(state, habitId)[dateKey]);
  }

  function toggleCheck(state, habitId, dateKey) {
    const next = { ...state, checks: { ...state.checks } };
    const entry = { ...(next.checks[habitId] || {}) };
    if (entry[dateKey]) {
      delete entry[dateKey];
    } else {
      entry[dateKey] = true;
    }
    next.checks[habitId] = entry;
    return next;
  }

  function currentStreak(checks, todayKey) {
    let cursor = parseDateKey(todayKey);
    if (!checks[todayKey]) {
      cursor = addDays(cursor, -1);
    }
    let streak = 0;
    while (checks[toDateKey(cursor)]) {
      streak += 1;
      cursor = addDays(cursor, -1);
    }
    return streak;
  }

  function completionRate(checks, todayKey, days) {
    const total = Math.max(1, days || GRID_DAYS);
    const base = parseDateKey(todayKey);
    let done = 0;
    for (let offset = 0; offset < total; offset += 1) {
      const key = toDateKey(addDays(base, -offset));
      if (checks[key]) done += 1;
    }
    return done / total;
  }

  function newId() {
    if (typeof crypto !== "undefined" && crypto.randomUUID) {
      return crypto.randomUUID();
    }
    return "h-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 8);
  }

  function addHabit(state, name, color, id) {
    const clean = String(name == null ? "" : name).trim().replace(/\s+/g, " ");
    if (!clean) {
      throw new Error("Habit name is required");
    }
    if (clean.length > 40) {
      throw new Error("Habit name must be 40 characters or fewer");
    }
    const chosen = PALETTE.includes(color) ? color : PALETTE[state.habits.length % PALETTE.length];
    const habit = { id: id || newId(), name: clean, color: chosen };
    return {
      ...state,
      habits: [...state.habits, habit],
      checks: { ...state.checks, [habit.id]: state.checks[habit.id] || {} }
    };
  }

  function deleteHabit(state, habitId) {
    const checks = { ...state.checks };
    delete checks[habitId];
    return {
      ...state,
      habits: state.habits.filter(function (habit) { return habit.id !== habitId; }),
      checks: checks
    };
  }

  function exportState(state) {
    return JSON.stringify(state, null, 2);
  }

  function importState(text) {
    let data;
    try {
      data = JSON.parse(text);
    } catch (error) {
      throw new Error("File is not valid JSON");
    }
    if (
      !data ||
      typeof data !== "object" ||
      !Array.isArray(data.habits) ||
      !data.checks ||
      typeof data.checks !== "object"
    ) {
      throw new Error("Unexpected backup format");
    }
    const habits = [];
    const seen = new Set();
    for (const raw of data.habits) {
      if (!raw || typeof raw.id !== "string" || typeof raw.name !== "string" || seen.has(raw.id)) {
        continue;
      }
      seen.add(raw.id);
      const validColor = typeof raw.color === "string" && /^#[0-9a-fA-F]{6}$/.test(raw.color);
      habits.push({
        id: raw.id,
        name: raw.name.slice(0, 40),
        color: validColor ? raw.color : PALETTE[habits.length % PALETTE.length]
      });
    }
    const checks = {};
    for (const habit of habits) {
      const source = data.checks[habit.id];
      const entry = {};
      if (source && typeof source === "object") {
        for (const [key, value] of Object.entries(source)) {
          if (value && /^\d{4}-\d{2}-\d{2}$/.test(key)) {
            entry[key] = true;
          }
        }
      }
      checks[habit.id] = entry;
    }
    return { version: 1, habits: habits, checks: checks };
  }

  return {
    GRID_DAYS,
    PALETTE,
    toDateKey,
    parseDateKey,
    addDays,
    lastNDays,
    emptyState,
    habitChecks,
    isChecked,
    toggleCheck,
    currentStreak,
    completionRate,
    newId,
    addHabit,
    deleteHabit,
    exportState,
    importState
  };
});
