# HabitGrid

An offline-first habit tracker with a 12-week contribution-style grid. No
account, no backend — your data stays in your browser.

**Live demo:** https://parth-3010.github.io/habit-grid/

## Features

- **12-week grids** — click any square to toggle a day; today is highlighted
- **Streaks & consistency** — current streak and completion rate for the
  last 84 days
- **Custom habits & colors** — add habits with a 6-color palette, delete
  with a confirmation dialog
- **Offline & private** — all state stays in your browser (same
  `localStorage` key as before)
- **Backup** — export to JSON, import a backup, reset everything
- **Themes** — system, light, or dark, persisted across visits
- **Accessible** — real buttons with `aria-pressed`/`aria-label`, arrow-key
  navigation on the grid, `prefers-reduced-motion` respected
- **shadcn/ui** — the view layer is built with React, Vite, Tailwind CSS v4
  and shadcn/ui primitives

## Tech stack

- **React 19** + **Vite 6** (project pages deploy from `/habit-grid/`)
- **Tailwind CSS v4** with the neutral zinc theme (light + dark)
- **shadcn/ui** components (button, card, badge, dialog, dropdown menu,
  sonner, …)
- **logic.js** — pure state + date logic (ESM), unchanged behavior

## Usage

```bash
git clone https://github.com/parth-3010/habit-grid.git
cd habit-grid
npm install
npm run dev     # Vite dev server (http://localhost:4173/habit-grid/)
```

Or just open the [live demo](https://parth-3010.github.io/habit-grid/).

Click **Add starter habits** to populate the board, or type your own habit
name and pick a color.

## Tests

```bash
npm test        # node --test
```

Covers date-key handling, day windows, toggling without mutation, streaks,
completion rate, habit validation, deletion cleanup, and import
sanitization.

## Project layout

```text
index.html      Vite entry
vite.config.mjs build config (base: /habit-grid/, @ alias)
logic.js        pure state + date logic (ESM, used by both Node and the app)
logic.test.js  unit tests (node:test)
src/            React app (App, hooks, components, shadcn/ui primitives)
.github/workflows  ci.yml (test + build), deploy.yml (GitHub Pages)
```

## Deployment

Pushes to `main` build the app and deploy it to GitHub Pages via
GitHub Actions (the repo's Pages source is set to "GitHub Actions").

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
