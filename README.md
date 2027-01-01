# HabitGrid

An offline-first habit tracker with a 12-week contribution-style grid. No account, no backend, no build step — your data lives in `localStorage`, and you can export/import it as JSON.

**Live demo:** https://parth-3010.github.io/habit-grid/

## Features

- **12-week grids** — click any square to toggle a day; today is highlighted
- **Streaks & consistency** — current streak and completion rate for the last 84 days
- **Custom habits & colors** — add habits with a 6-color palette, delete with confirm
- **Offline & private** — all state stays in your browser
- **Backup** — export to JSON, import a backup, reset everything
- **Themes** — auto (follows OS), light, or dark, persisted across visits
- **Accessible** — real buttons with `aria-pressed` and `aria-label`, keyboard focus is restored after toggling, honors `prefers-reduced-motion`
- **Tested core logic** — pure functions in `logic.js` are covered by Node's built-in test runner

## Usage

Open the [live demo](https://parth-3010.github.io/habit-grid/) or run locally:

```bash
git clone https://github.com/parth-3010/habit-grid.git
cd habit-grid
# any static server works, or just open index.html
python -m http.server 8000
```

Click **Add starter habits** to see a populated board, or type your own and pick a color.

## Tests

```bash
node --test
```

Covers date-key handling, day windows, toggling without mutation, streaks, completion rate, habit validation, deletion cleanup, and import sanitization.

## Project layout

```text
index.html      markup
styles.css      light/dark design system, responsive grid
logic.js        pure state + date logic (UMD: browser + Node)
app.js          DOM rendering and event wiring
logic.test.js  unit tests (node:test)
favicon.svg     icon
```

## Data format

```json
{
  "version": 1,
  "habits": [{ "id": "sample-read", "name": "Read 20 pages", "color": "#2f9e6f" }],
  "checks": { "sample-read": { "2027-01-10": true } }
}
```

## License

MIT © 2027 Parth
