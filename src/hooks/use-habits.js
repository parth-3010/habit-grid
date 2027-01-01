import { useCallback, useEffect, useRef, useState } from "react";

import * as HabitLogic from "@logic";

const STATE_KEY = "habitgrid-state-v1";

const SAMPLE_HABITS = [
  { name: "Read 20 pages", color: HabitLogic.PALETTE[0], id: "sample-read" },
  { name: "Walk 30 minutes", color: HabitLogic.PALETTE[1], id: "sample-walk" },
  { name: "Drink more water", color: HabitLogic.PALETTE[2], id: "sample-water" },
];

function loadInitialState() {
  try {
    const raw = window.localStorage.getItem(STATE_KEY);
    if (raw) return HabitLogic.importState(raw);
  } catch (error) {
    // Corrupt or unavailable storage: start fresh rather than crashing.
  }
  return HabitLogic.emptyState();
}

/**
 * Single source of truth for habit state. Every mutation goes through the
 * pure functions in logic.js, and the result is persisted to the same
 * localStorage key as the original app (data is forward-compatible).
 */
export function useHabits() {
  const [state, setState] = useState(loadInitialState);

  // Always-fresh mirror so synchronous actions (with validation that throws)
  // can compute the next state outside of a setState updater.
  const stateRef = useRef(state);
  stateRef.current = state;

  useEffect(() => {
    try {
      window.localStorage.setItem(STATE_KEY, HabitLogic.exportState(state));
    } catch (error) {
      // Storage full or blocked: the app remains usable in memory.
    }
  }, [state]);

  const addHabit = useCallback((name, color) => {
    const next = HabitLogic.addHabit(stateRef.current, name, color);
    setState(next);
  }, []);

  const toggleDay = useCallback((habitId, dateKey) => {
    setState((current) => HabitLogic.toggleCheck(current, habitId, dateKey));
  }, []);

  const deleteHabit = useCallback((habitId) => {
    setState((current) => HabitLogic.deleteHabit(current, habitId));
  }, []);

  const addSampleHabits = useCallback(() => {
    let next = stateRef.current;
    for (const sample of SAMPLE_HABITS) {
      const exists = next.habits.some((habit) => habit.id === sample.id);
      if (!exists) {
        next = HabitLogic.addHabit(next, sample.name, sample.color, sample.id);
      }
    }
    setState(next);
  }, []);

  const replaceAll = useCallback((nextState) => {
    setState(nextState);
  }, []);

  const resetAll = useCallback(() => {
    setState(HabitLogic.emptyState());
  }, []);

  return {
    state,
    addHabit,
    toggleDay,
    deleteHabit,
    addSampleHabits,
    replaceAll,
    resetAll,
  };
}
