const test = require("node:test");
const assert = require("node:assert/strict");
const L = require("./logic.js");

test("date keys round-trip in local time", () => {
  const date = new Date(2027, 0, 5);
  assert.equal(L.toDateKey(date), "2027-01-05");
  assert.equal(L.toDateKey(L.parseDateKey("2027-01-05")), "2027-01-05");
});

test("addDays handles month and year boundaries", () => {
  assert.equal(L.toDateKey(L.addDays(new Date(2026, 11, 31), 1)), "2027-01-01");
  assert.equal(L.toDateKey(L.addDays(new Date(2027, 0, 1), -1)), "2026-12-31");
});

test("lastNDays returns chronological window ending today", () => {
  const days = L.lastNDays(new Date(2027, 0, 10), 84);
  assert.equal(days.length, 84);
  assert.equal(L.toDateKey(days[0]), "2026-10-19");
  assert.equal(L.toDateKey(days[83]), "2027-01-10");
});

test("toggleCheck flips a day without mutating the original state", () => {
  const initial = L.emptyState();
  const withHabit = L.addHabit(initial, "Read", L.PALETTE[0], "h1");
  const checked = L.toggleCheck(withHabit, "h1", "2027-01-10");
  assert.equal(L.isChecked(checked, "h1", "2027-01-10"), true);
  assert.equal(L.isChecked(withHabit, "h1", "2027-01-10"), false);
  const unchecked = L.toggleCheck(checked, "h1", "2027-01-10");
  assert.equal(L.isChecked(unchecked, "h1", "2027-01-10"), false);
});

test("currentStreak counts consecutive days and tolerates an unchecked today", () => {
  const checks = {
    "2027-01-10": true,
    "2027-01-09": true,
    "2027-01-08": true,
    "2027-01-06": true
  };
  assert.equal(L.currentStreak(checks, "2027-01-10"), 3);
  const noToday = { "2027-01-09": true, "2027-01-08": true };
  assert.equal(L.currentStreak(noToday, "2027-01-10"), 2);
  assert.equal(L.currentStreak({}, "2027-01-10"), 0);
});

test("completionRate measures the requested window", () => {
  const checks = { "2027-01-10": true, "2027-01-09": true, "2027-01-04": true };
  assert.equal(L.completionRate(checks, "2027-01-10", 7), 3 / 7);
  assert.equal(L.completionRate({}, "2027-01-10", 84), 0);
});

test("addHabit validates and normalizes input", () => {
  const state = L.emptyState();
  const next = L.addHabit(state, "  Read   daily  ", "#3b82f6", "h1");
  assert.equal(next.habits[0].name, "Read daily");
  assert.equal(next.habits[0].color, "#3b82f6");
  assert.deepEqual(next.checks.h1, {});
  assert.equal(state.habits.length, 0);
  assert.throws(() => L.addHabit(state, "   "), /required/);
  assert.throws(() => L.addHabit(state, "x".repeat(41)), /40 characters/);
  const fallbackColor = L.addHabit(state, "Stretch", "not-a-color", "h2");
  assert.ok(L.PALETTE.includes(fallbackColor.habits[0].color));
});

test("deleteHabit removes the habit and its check history", () => {
  let state = L.addHabit(L.emptyState(), "Read", L.PALETTE[0], "h1");
  state = L.addHabit(state, "Walk", L.PALETTE[1], "h2");
  state = L.toggleCheck(state, "h1", "2027-01-10");
  const next = L.deleteHabit(state, "h1");
  assert.deepEqual(next.habits.map((habit) => habit.id), ["h2"]);
  assert.equal("h1" in next.checks, false);
});

test("export and import round-trip sanitized state", () => {
  let state = L.addHabit(L.emptyState(), "Read", L.PALETTE[0], "h1");
  state = L.toggleCheck(state, "h1", "2027-01-10");
  const restored = L.importState(L.exportState(state));
  assert.deepEqual(restored, state);
});

test("importState rejects malformed input and filters bad entries", () => {
  assert.throws(() => L.importState("not json"), /valid JSON/);
  assert.throws(() => L.importState("[]"), /Unexpected backup format/);
  const messy = JSON.stringify({
    habits: [
      { id: "a", name: "Ok", color: "#123456" },
      { id: "a", name: "Duplicate" },
      { id: 7, name: "Bad id" },
      null
    ],
    checks: { a: { "2027-01-10": true, "bad-key": true, "2027-01-11": false }, ghost: { "2027-01-10": true } }
  });
  const cleaned = L.importState(messy);
  assert.equal(cleaned.habits.length, 1);
  assert.equal(cleaned.habits[0].name, "Ok");
  assert.deepEqual(cleaned.checks, { a: { "2027-01-10": true } });
});
