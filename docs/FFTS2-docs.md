# FFTS2 working notes (FFTS2-docs.md)

Assets, tuning, deploy, save, style and story hooks in one file. Tables here are generated from the data files at the end of each step.

Contents: Assets, Tuning, Deploy and debug, Save data, Style, Story hooks.

---

## Assets

Every image and sound is optional. A missing file shows a CSS placeholder (images) or stays silent (sounds), so the game always runs.
Put files in `public/`. Nothing in this project generates images.

### Folder layout

```
public/
  images/
    feet.png                      clickable feet (sits inside the hotspot)
    characters/facty.png          Facty on the click stage
    backgrounds/click-mobile.png, click-desktop.png              optional stage background
    items/<name>.png              one per tool (table below)
    helpers/<name>.png            one per helper (table below)
    minigames/                    later build steps
    icons/<place id>.png          map icons (hub-1..hub-4, reveal), square
    cg/<name>.png                 event CGs for the `cg` command
    backgrounds/boss-<id>-mobile.png, boss-<id>-desktop.png      fight backgrounds (noyah, evilmaau)
  sounds/
    idle.mp3                      idle music (loops)
    click.wav  done.mp3  beep.wav  wrong.mp3
```

Stage paths live in `src/config/ui.ts`, sounds in `src/config/audio.ts`. Each tool and helper has its own `img` line in its data file, so a filename that does not match is a one-line change.

### Tool images (`public/images/items/`)

| Tool | File |
|---|---|
| None | `none.png` |
| Feather | `feather.png` |
| Brush | `brush.png` |
| Boop Finger | `boop.png` |
| Spaghetti Fork | `spaghetti.png` |
| Lightbulb | `lightbulb.png` |
| Ashley Bat | `bat.png` |
| Angry Roomba | `roomba.png` |
| Yohan's Scarf | `scarf.png` |
| Judge's Paw | `paw.png` |
| Macro USB | `usb.png` |
| Hospital Rose | `rose.png` |
| Ashwagandha Leaf | `ashwagandha.png` |
| Zacharie's Mask | `mask.png` |
| 6-7 Relic | `six-seven.png` |
| Mothership Ray | `mothership.png` |
| Death's Scythe | `scythe.png` |
| Purification Halo | `halo.png` |
| Touch Grass | `grass.png` |

### Helper images (`public/images/helpers/`)

| Helper | File |
|---|---|
| Helper Hands | `helper-hands.png` |
| Roomba Pal | `roomba-pal.png` |
| Rubber Glove Crew | `glove-crew.png` |
| Cardboard Facty | `cardboard-facty.png` |
| Mothership Crew | `mothership-crew.png` |

### Notes

- The tool trail uses the equipped tool's image. None has no trail.
- Fonts come from the `@fontsource/open-sans` package, so nothing external is loaded.
- Browsers only play sound after a tap, so music starts when you press Start or Continue.

---

## Tuning

All numbers are placeholders you can change. One entry per file in `src/data/`, global numbers in `src/config/`.

### Where things are

| What | File |
|---|---|
| Tool power, price, tier, act lock | `src/data/items/<tool>.ts` |
| Helper share, price, act lock | `src/data/helpers/<helper>.ts` |
| Click modifier numbers, price scale, tick, 67,000 goal, max value | `src/config/economy.ts` |
| Encounter chance | `src/config/encounter.ts` |
| Feet hotspot rectangle | `src/config/hotspot.ts` |
| Toasts, trail, texts, image paths | `src/config/ui.ts` |
| Volumes and sound files | `src/config/audio.ts` |

### How the numbers work

- Click value = equipped tool power x (1 + modifier level x 1.25%).
- Helper income per second = each helper's share x click value. Helpers keep earning while the tab is hidden, but nothing is earned while the page is closed. One tick never counts more than 300 seconds.
- Clicks are stored as decimals and shown rounded down. Prices are checked against the real value.
- Price shown = data file price x `priceScale` (default 1, so your prices are used exactly).
- Click modifier price = 300 x 1.18 ^ level.
- A newly bought tool is equipped right away. Equip any owned tool, including None, from the shop.
- The shop lists every owned entry plus the next two not owned yet. A locked entry shows its Act.

### Tools

| Tool | Power | Price | Tier | Act lock |
|---|---|---|---|---|
| None | 1 | 0 | early | - |
| Feather | 3 | 25 | early | - |
| Brush | 7 | 90 | early | - |
| Boop Finger | 12 | 220 | early | - |
| Spaghetti Fork | 20 | 550 | early | - |
| Lightbulb | 35 | 1,200 | early | - |
| Ashley Bat | 60 | 2,500 | grind | - |
| Angry Roomba | 105 | 4,800 | grind | - |
| Yohan's Scarf | 180 | 8,800 | grind | - |
| Judge's Paw | 300 | 15,000 | grind | - |
| Macro USB | 480 | 23,000 | grind | - |
| Hospital Rose | 750 | 32,000 | grind | - |
| Ashwagandha Leaf | 2,200 | 175,000 | post | - |
| Zacharie's Mask | 3,800 | 290,000 | post | - |
| 6-7 Relic | 6,700 | 450,000 | post | - |
| Mothership Ray | 11,000 | 670,000 | post | - |
| Death's Scythe | 18,000 | 1,000,000 | post | - |
| Purification Halo | 30,000 | 1,500,000 | post | - |
| Touch Grass | 50,000 | 2,500,000 | post | - |

### Helpers and payback

Payback is price / (share x tool power), in minutes, with the tool named in each column.

| Helper | Share | Price | Act lock | Feather (3) | Lightbulb (35) | Yohan's Scarf (180) | Macro USB (480) |
|---|---|---|---|---|---|---|---|
| Helper Hands | 5% | 900 | - | 100.0 | 8.6 | 1.7 | 0.6 |
| Roomba Pal | 5% | 5,000 | - | 555.6 | 47.6 | 9.3 | 3.5 |
| Rubber Glove Crew | 10% | 20,000 | - | 1111.1 | 95.2 | 18.5 | 6.9 |
| Cardboard Facty | 15% | 400,000 | 3 | 14814.8 | 1269.8 | 246.9 | 92.6 |
| Mothership Crew | 20% | 1,500,000 | 3 | 41666.7 | 3571.4 | 694.4 | 260.4 |

### Encounter chance

Starts at 1% on the first tap after owning the Lightbulb, adds 0.25% per tap, caps at 10%, and always fires by tap 120 (pity). Counters reset after a fire and are not saved. In step 1 an encounter only logs a message and shows in the debug panel. A slower variant is noted in `src/config/encounter.ts`.

### Hotspot

`left` and `top` are the top-left corner and `width` and `height` the size, all in percent of the Facty stage. The v1 numbers (left 31, top 50, width 95) are carried over, with a height added. Open the game with `?debug` and press Show hotspot to see the outline.

---

## Deploy and debug

### Local

```
npm install
npm run dev        # http://localhost:5173
npm run build      # type check + production build into dist/
npm run preview    # serve the build locally
```

Add `?debug` to the address to show the debug panel (top-right, collapsed until you press it) (give clicks, set act, show hotspot, force encounter, reset).

### Secret path

The game loads only on `/`, `/index.html` and `/ForMaau;lgbtq.com`. Case and a trailing slash are ignored, and `%3B` works for the semicolon. Any other path shows the 404 card. The list is in `src/config/paths.ts`.

### Vercel

1. Import the repo. Framework preset: Vite. Build command `npm run build`, output `dist`.
2. `vercel.json` rewrites every path to `index.html`, so the secret path works on a direct visit.

### Domains

- Testing: `ffts-test.alrm.my.id`, but mostly test locally.
- When v2 is satisfying, switch `factyfeetticklingsimulator.alrm.my.id` to this project. The save key is new (`ffts2-save`), so v1 saves are simply ignored.

---

## Save data

- Key: `ffts2-save` in localStorage, JSON, with a `version` field (currently 1).
- Autosave: a few seconds after any change, when the page is hidden, and on close. Nothing is written until Start or Continue is pressed.
- Loading merges the file over a fresh state, so fields added later always exist. Old versions go through `migrations` in `src/core/save.ts`.
- Settings tab: Export save (JSON file), Import save, Reset save (needs two presses).

### Main fields

`act`, `baseView`, `clicks` (spendable), `lifetime` (earned in total), `taps`, `itemsOwned`, `equipped`, `modLevel`, `helpers`, `events`, `flags`, `bond`, `gallery`, `endings`, `achievements`, `stats`, `settings`.

Fields for later steps (`bond`, `gallery`, `endings`, `stats`, `flags`) already exist but stay empty in step 1.

### Refresh flags

Two small separate keys (`ffts2-boss-live`, `ffts2-vn-live`) detect a refresh in the middle of a boss or story scene. They are read and cleared at boot. Nothing sets them yet.

---

## Boss

Noyah numbers: `src/data/bosses/noyah.ts`. Lines: `src/data/lines/noyah.ts`. Optional files: `public/sounds/music-boss-noyah.mp3`, `attack.wav`, `orange.wav`, `public/images/characters/noyah.png`. `?debug` shows needed taps per second, Clear phase and Lose.

---

## Style

Frutiger Aero (the v1 look): glossy blue buttons, frosted glass cards, a plain light blue background, soft white glows. Everything is CSS, no image or SVG files.

| Name | Value | Use |
|---|---|---|
| Ink | `#16264A` | text |
| Muted | `#5A6B8C` | secondary text |
| Accent | `#2F66F0` | buttons, links |
| Accent dark | `#1F4FD8` | counter, titles |
| Gloss | `#86ADFF` to `#2F5FE0` gradient | glossy button and selected tool |
| Glass | white 82% to 55% gradient, blur 6 to 10px | cards, sheets |
| Alert | `#E5484D` | badge, reset, debug |

- Font: Open Sans (400, 600, 800), bundled locally.
- Colors and gradients are CSS variables at the top of `src/style.css`. The background color is `--sky`. Optional click backgrounds cover them.
- Icons come from the `lucide` package. Missing images are CSS placeholders.
- Reduced motion is respected. Keyboard focus is visible.

---

## Story hooks

Story content (the encounter after the Lightbulb, Noyah, Evil Yohan, dialogue, endings) arrives in later build steps.

Act 1 scripts are in `src/data/scenes/` (optional `public/sounds/music-vn.mp3`). Hooks:

- `src/config/encounter.ts` and `encounterActive()` decide when an encounter fires. It emits `encounter`, which `core/story.ts` turns into the Noyah scenes.
- `src/data/events/defeat-noyah.ts` exists as a hidden event for the Events tab.
- `src/core/layers.ts` holds the layer stack that cutscenes and fights will use. Notifications wait while a layer is open.

---

## Act 2 and landscape

- A place = one file in `src/data/places/` plus a `.vn.txt` with the same id in `src/data/scenes/`.
- Landscape code is in `src/core/orient.ts`. Some browsers (iPhone) cannot force it, so a "turn your phone" hint shows instead.
- The hub is a map: each place file has x and y (percent). Background: public/images/backgrounds/hub.png. After Facty is freed the clicker shows facty-cardboard.png.

---

## CG, map icons, fight backgrounds (step 5a)

- `cg <name>` shows `public/images/cg/<name>.png` over the background and characters. `cg off` returns to the scene. Cover in landscape, contain in portrait. Fade and dialogue box opacity: `cgFadeMs`, `cgBoxAlpha` in `src/config/vn.ts`.
- Map icons: a missing PNG falls back to a lucide icon (`src/ui/hub.ts`). Locked places show a lock. A place file can set `img` to use another path.
- Fight background: a missing file shows the red gradient. Fight and clicker backgrounds: see the UI overhaul section.

---

## EvilMaau (step 5b)

Numbers: `src/data/bosses/evilmaau.ts`. Lines: `src/data/lines/evilmaau.ts`. Mini-games: `src/minigames/`, one file each. Optional files: `sounds/music-boss-evilmaau.mp3`, `sounds/tv-channel.mp3`, `images/characters/evilmaau.png`, `images/minigames/mole.png`, `images/minigames/falling.png`, the boss-evilmaau backgrounds. With `?debug`, the `MG:` buttons test one mini-game.

---

## Pop-up ads and WebP

- Characters are `.webp` (752x1200 canvas). Backgrounds and CG are still `.png`.
- Optional ad pictures: `public/images/minigames/ad-1.webp` to `ad-5.webp`, wide shape (about 800x320, cropped to fit). The picture covers the ad text. Edit ads in `ADS` in `src/minigames/popups.ts`.

## Music commands

- `music <key>` (idle, vn, hub, bedroom, aftermath), `music off`, `pitch 0.8` / `pitch 1`.
- New optional files in public/sounds: music-hub.mp3, music-bedroom.mp3, music-aftermath.mp3. Fade: `crossfadeMs` in src/config/audio.ts.

## Asset status (Dec 24, 2026)

Have: boss-noyah and boss-evilmaau backgrounds (rename to -mobile or -desktop); characters batter, evilmaau, facty-cardboard, facty, maau, noyah, shaded-figure, verity, yohan; items brush, feather, lightbulb, none; feet.png; og.png; idle, boss-noyah and boss-evilmaau music.

Needed before release: backgrounds reveal, hub, hub-1 to hub-4; side characters used in scenes (bigron, dealer, ibu, judge, shrek, zacharie); music-vn.mp3; click.wav, attack.wav, orange.wav, beep.wav, done.mp3, wrong.mp3.

Later: click-mobile/desktop.png, other items, helpers, map icons, CG, mole, falling, ad-1 to ad-5, music hub/bedroom/aftermath, tv-channel.mp3.

---

## UI overhaul (Dec 25, 2026)

- **Backgrounds:** `click`, `boss-noyah` and `boss-evilmaau` each take `-mobile.png` and `-desktop.png` in `public/images/backgrounds/`. One missing: the other is used. Both missing: CSS. The old plain names are no longer read. Desktop means at least 900px wide and 501px tall.
- **Colors and timing:** variables in `:root` of `src/style.css` (fight colors, flash, shake, tape size and speed, edge tint).
- **Fights:** intro dim, fuse, 3-2-1 and TAP!/GO!; tapes top and bottom (mobile) or left and right (desktop), fading after STOP; edge tint; muffled music on STOP and results; pause on hidden tab; result screen with Retry; damage numbers. Status text is for screen readers only.
- **Expressions:** `images/characters/<name>-<expr>.webp`, used with `Name [expr]:` or `show name [expr]`. Sticks until changed; resets on a new scene, `bg` change or re-show after `hide`; `[neutral]` or a missing file shows the base.
- **Other:** loading bar after Start (file list built by `vite.config.ts`, restart dev after adding files), "Reduce shaking and flashing" setting, optional `sounds/open.wav`, mini-game card and pop-up ads keep their picture ratio, CG is contain.


---

## Tools and characters

- `python3 tools/list-items.py` (or `helpers`): entries sorted by order.
- Characters: `src/data/characters.ts`, one line each.
