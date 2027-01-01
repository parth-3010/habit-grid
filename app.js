(function () {
  "use strict";

  const L = window.HabitLogic;
  const STATE_KEY = "habitgrid-state-v1";
  const THEME_KEY = "habitgrid-theme";
  const THEME_ORDER = ["auto", "light", "dark"];
  const WEEKDAY_LABELS = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"];

  const els = {
    form: document.getElementById("habit-form"),
    input: document.getElementById("habit-name"),
    palette: document.getElementById("palette"),
    formError: document.getElementById("form-error"),
    empty: document.getElementById("empty"),
    sampleBtn: document.getElementById("sample-btn"),
    list: document.getElementById("list"),
    themeBtn: document.getElementById("theme-btn"),
    exportBtn: document.getElementById("export-btn"),
    importInput: document.getElementById("import-input"),
    clearBtn: document.getElementById("clear-btn")
  };

  let state = loadState();
  let selectedColor = L.PALETTE[0];

  function loadState() {
    try {
      const raw = localStorage.getItem(STATE_KEY);
      return raw ? L.importState(raw) : L.emptyState();
    } catch (error) {
      return L.emptyState();
    }
  }

  function saveState() {
    localStorage.setItem(STATE_KEY, L.exportState(state));
  }

  function applyTheme() {
    const pref = localStorage.getItem(THEME_KEY) || "auto";
    const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
    const effective = pref === "auto" ? (prefersDark ? "dark" : "light") : pref;
    document.documentElement.setAttribute("data-theme", effective);
    els.themeBtn.textContent = "Theme: " + pref;
  }

  function setupTheme() {
    applyTheme();
    els.themeBtn.addEventListener("click", function () {
      const current = localStorage.getItem(THEME_KEY) || "auto";
      const next = THEME_ORDER[(THEME_ORDER.indexOf(current) + 1) % THEME_ORDER.length];
      localStorage.setItem(THEME_KEY, next);
      applyTheme();
    });
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    if (media.addEventListener) {
      media.addEventListener("change", applyTheme);
    } else if (media.addListener) {
      media.addListener(applyTheme);
    }
  }

  function setupPalette() {
    L.PALETTE.forEach(function (color, index) {
      const swatch = document.createElement("button");
      swatch.type = "button";
      swatch.className = "swatch";
      swatch.style.setProperty("--swatch", color);
      swatch.setAttribute("aria-label", "Color " + (index + 1));
      swatch.setAttribute("aria-pressed", String(color === selectedColor));
      swatch.addEventListener("click", function () {
        selectedColor = color;
        els.palette.querySelectorAll(".swatch").forEach(function (node) {
          node.setAttribute("aria-pressed", String(node === swatch));
        });
      });
      els.palette.appendChild(swatch);
    });
  }

  function focusCell(habitId, dateKey) {
    const cells = els.list.querySelectorAll(".cell");
    for (const cell of cells) {
      if (cell.dataset.habit === habitId && cell.dataset.date === dateKey) {
        cell.focus();
        return;
      }
    }
  }

  function renderHabit(habit, days, todayKey) {
    const checks = L.habitChecks(state, habit.id);
    const streak = L.currentStreak(checks, todayKey);
    const rate = Math.round(L.completionRate(checks, todayKey) * 100);

    const card = document.createElement("article");
    card.className = "card";
    card.style.setProperty("--habit", habit.color);

    const head = document.createElement("div");
    head.className = "card-head";

    const dot = document.createElement("span");
    dot.className = "dot";
    dot.setAttribute("aria-hidden", "true");

    const title = document.createElement("h3");
    title.textContent = habit.name;

    const stats = document.createElement("span");
    stats.className = "stats";
    stats.textContent = streak + "d streak · " + rate + "%";

    const remove = document.createElement("button");
    remove.type = "button";
    remove.className = "ghost danger";
    remove.textContent = "Delete";
    remove.setAttribute("aria-label", "Delete " + habit.name);
    remove.addEventListener("click", function () {
      if (window.confirm('Delete "' + habit.name + '" and its history?')) {
        state = L.deleteHabit(state, habit.id);
        saveState();
        render();
      }
    });

    head.append(dot, title, stats, remove);

    const wrap = document.createElement("div");
    wrap.className = "grid-wrap";

    const labels = document.createElement("div");
    labels.className = "day-labels";
    labels.setAttribute("aria-hidden", "true");

    const grid = document.createElement("div");
    grid.className = "grid";

    days.forEach(function (day, index) {
      if (index < 7) {
        const label = document.createElement("span");
        label.textContent = WEEKDAY_LABELS[day.getDay()];
        labels.appendChild(label);
      }
      const dateKey = L.toDateKey(day);
      const checked = Boolean(checks[dateKey]);
      const cell = document.createElement("button");
      cell.type = "button";
      cell.className =
        "cell" + (checked ? " is-checked" : "") + (dateKey === todayKey ? " is-today" : "");
      cell.dataset.habit = habit.id;
      cell.dataset.date = dateKey;
      cell.title = dateKey;
      cell.setAttribute("aria-pressed", String(checked));
      cell.setAttribute("aria-label", habit.name + " on " + dateKey);
      cell.addEventListener("click", function () {
        state = L.toggleCheck(state, habit.id, dateKey);
        saveState();
        render();
        focusCell(habit.id, dateKey);
      });
      grid.appendChild(cell);
    });

    wrap.append(labels, grid);
    card.append(head, wrap);
    return card;
  }

  function render() {
    const today = new Date();
    const todayKey = L.toDateKey(today);
    const days = L.lastNDays(today, L.GRID_DAYS);

    els.list.textContent = "";
    els.empty.hidden = state.habits.length > 0;
    els.list.hidden = state.habits.length === 0;

    state.habits.forEach(function (habit) {
      els.list.appendChild(renderHabit(habit, days, todayKey));
    });
  }

  function setupActions() {
    els.form.addEventListener("submit", function (event) {
      event.preventDefault();
      els.formError.textContent = "";
      try {
        state = L.addHabit(state, els.input.value, selectedColor);
        saveState();
        els.input.value = "";
        render();
      } catch (error) {
        els.formError.textContent = error.message;
      }
    });

    els.sampleBtn.addEventListener("click", function () {
      const samples = [
        ["Read 20 pages", "sample-read"],
        ["Walk 30 minutes", "sample-walk"],
        ["Drink more water", "sample-water"]
      ];
      samples.forEach(function (entry, index) {
        const exists = state.habits.some(function (habit) { return habit.id === entry[1]; });
        if (!exists) {
          state = L.addHabit(state, entry[0], L.PALETTE[index], entry[1]);
        }
      });
      saveState();
      render();
    });

    els.exportBtn.addEventListener("click", function () {
      const blob = new Blob([L.exportState(state)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = "habit-grid-" + L.toDateKey(new Date()) + ".json";
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(url);
    });

    els.importInput.addEventListener("change", function () {
      const file = els.importInput.files && els.importInput.files[0];
      if (!file) return;
      file.text().then(function (text) {
        try {
          const imported = L.importState(text);
          if (state.habits.length && !window.confirm("Replace your current habits with this backup?")) {
            return;
          }
          state = imported;
          saveState();
          render();
        } catch (error) {
          window.alert(error.message);
        }
      }).finally(function () {
        els.importInput.value = "";
      });
    });

    els.clearBtn.addEventListener("click", function () {
      if (state.habits.length && !window.confirm("Delete all habits and history? This cannot be undone.")) {
        return;
      }
      state = L.emptyState();
      saveState();
      render();
    });
  }

  setupTheme();
  setupPalette();
  setupActions();
  render();
})();
