# Facty Feet Tickling Simulator v2

A tickle clicker. Vite + TypeScript + Tailwind CSS v4, no framework. This is build step 1 (core and clicker).

```
npm install
npm run dev
```

Open `http://localhost:5173` and press Start. Add `?debug` for the debug panel.

## Structure

```
src/
  config/   numbers, paths, hotspot, texts, audio (edit by hand)
  data/     one entry per file: items, helpers, upgrades, achievements, events
  core/     state, save, game logic, number format, audio, notifications, layers
  ui/       start card, header, stage, shop, phone, toasts
  debug/    debug panel
public/     images and sounds (all optional, see docs/ASSETS.md)
docs/       assets, tuning, deploy, save, style, story, changes
```

Adding a tool or helper means adding one file in `src/data/`. It appears in the shop automatically.
