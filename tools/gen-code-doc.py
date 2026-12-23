#!/usr/bin/env python3
"""Regenerates docs/FFTS2-code.md from the real source. Run from the project root: python3 tools/gen-code-doc.py
Tree, exports, GameState, define.ts, bus events and config files are read from src/. The notes at the bottom are hand-written below."""
import re, glob, os

def read(p): return open(p).read()
files = sorted(p.replace('\\', '/') for p in glob.glob('src/**/*.ts', recursive=True))

def tree():
    dirs = {}
    for f in files: dirs.setdefault(os.path.dirname(f), []).append(os.path.basename(f))
    out = []
    for d in sorted(dirs):
        names = dirs[d]
        if d.startswith('src/data/'):
            out.append(f"{d}/  ({len(names)} files, one entry each): " + ', '.join(n[:-3] for n in names))
        else:
            out.append(f"{d}/  " + ', '.join(names))
    out.append("src/style.css, index.html, vite.config.ts, vercel.json, tsconfig.json, package.json, tools/gen-code-doc.py")
    return '\n'.join(out)

def exports(path):
    t = read(path).splitlines(); res = []
    for i, l in enumerate(t):
        if re.match(r'^export (default )?(async )?function \w+[(<]', l):
            res.append('- `' + l.replace('export ', '').rstrip(' {') + '`')
        elif re.match(r'^export (const|let) \w+ = \{\s*$', l):
            name = re.match(r'^export (?:const|let) (\w+)', l).group(1); mem = []
            for j in range(i + 1, len(t)):
                if t[j].startswith('}'): break
                m = re.match(r'^  (\w+)\((.*?)\)', t[j])
                if m: mem.append(f"{m.group(1)}({m.group(2)})")
            res.append(f"- `{name}` object: " + ', '.join('`' + x + '`' for x in mem))
        elif re.match(r'^export (const|let) \w+', l):
            res.append('- `' + l.replace('export ', '').rstrip(' {')[:140] + '`')
        elif re.match(r'^export (interface|type) ', l) and 'GameState' not in l:
            res.append('- `' + l.replace('export ', '').rstrip(' {')[:120] + '`')
    return res

api = ''
for d, title in [('src/core', 'Core (src/core)'), ('src/ui', 'UI (src/ui)'), ('src/layers', 'Layers (src/layers)'), ('src/debug', 'Debug (src/debug)'), ('src/minigames', 'Mini-games (src/minigames)')]:
    api += f"\n### {title}\n"
    for f in sorted(glob.glob(d + '/*.ts')):
        ex = exports(f)
        if ex: api += f"\n**{f}**\n" + '\n'.join(ex) + "\n"

evs = {}
for f in files:
    for m in re.finditer(r"bus\.(?:emit|on)\('(\w+)'", read(f)): evs.setdefault(m.group(1), set()).add(f.split('/', 1)[1])
evtxt = '\n'.join(f"- `{n}`: " + ', '.join(sorted(v)) for n, v in sorted(evs.items()))
cfg = ''.join(f"\n**{f}**\n```ts\n{read(f).strip()}\n```\n" for f in sorted(glob.glob('src/config/*.ts')))
state = re.search(r'export interface GameState \{.*?\n\}', read('src/core/state.ts'), re.S).group(0)
define = read('src/core/define.ts').strip()

doc = f"""# FFTS2 code map (FFTS2-code.md)

Generated from the real source by `tools/gen-code-doc.py` (current: v2.0.0, step 5b). Purpose: a chat can use these names and signatures without the files being pasted. If a change needs the body of a file, ask for that exact file. Regenerate this file at the end of every step (`python3 tools/gen-code-doc.py` writes `docs/FFTS2-code.md`).

Stack: Vite 6, TypeScript (strict, noUnusedLocals), Tailwind CSS v4 (via `@tailwindcss/vite`, mostly unused; the look is hand-written CSS), `lucide` (vanilla), `@fontsource/open-sans`. No framework: DOM is built with the `h()` helper.

## 1. File tree

```
{tree()}
```

## 2. Screen layout and boot order (src/main.ts)

Layout (one full-screen `.screen`): `.hud` top-left (counter, per-tap line, Shop / Phone / gear buttons), `.stage-area` in the middle (`.stage` with Facty + `.hotspot`, and the `.fx` layer), `.toolbar` carousel at the bottom. Shop and Phone are glass sheets (`.sheet`) opened over a `.scrim`.

1. `isAllowedPath(location.pathname)` false: `showNotFound()` and stop.
2. `layers.consumeRefreshFlags()` (logs a mid-layer refresh), `loadSave()`.
3. Build: `.screen`, `mountBackdrop(screen)` (optional image), `initSheets()`, `mountShop()` and `mountPhone()` (each returns `{{ open }}`), `mountHud(screen, {{ shop, phone, settings }})`, `.stage-area` + `mountStage(area)`, `mountToolbar(screen)`, `mountToasts()`, `mountDebug()` only with `?debug`.
4. `bus.on('change', checkAchievements)`, `changed()`.
5. `await showStart()`. Then `startAutosave()`, `audio.unlock()`, `audio.playMusic('idle')`, `startTicker()`.

## 3. Game state (src/core/state.ts)

`state` is `export let` and is replaced by `setState()` (load, import, reset). Import it as `import {{ state }}` and read `state.x` at use time. Never copy it into a variable that outlives a reset.

```ts
{state}
```

Helpers in state.ts: `freshState()`, `setState(s)`, `changed()` (batches one `change` event per animation frame), `addClicks(n)` (adds to `clicks` and `lifetime`, clamps at 1e100), `spend(n): boolean`. `SAVE_VERSION = 1`.

## 4. Data file shapes (src/core/define.ts)

```ts
{define}
```

Files in `src/data/<folder>/*.ts` are auto-loaded by `core/content.ts` (`items`, `helpers`, `upgrades`, `achievements`, `events`, sorted by `order`) with helpers `itemById`, `helperById`, `modifierUpgrade`. Each file is `export default defineX({{...}})`.

## 5. Exported API
{api}
`src/ui/dom.ts` also exports `h(tag, props = {{}}, ...kids)`: element builder. Props: `class`, `text`, `on<event>` handlers, anything else becomes an attribute. Kids are Nodes or strings (null/false skipped).

## 6. Event bus (src/core/bus.ts)

`bus.on(name, fn)` returns an unsubscribe function, `bus.emit(name, data?)`. Names and where they appear:

{evtxt}

Payloads: `notice` carries a `Notice` (`kind: 'toast' | 'big'`, `title`, `text?`). `encounter` and `bought` have none. `encounter` currently only logs.

## 7. Config files (all values are current)
{cfg}
## 8. Behavior notes (easy to break)

- Money: `clickValue() = toolPower() * modifierMult()`. `perSecond()` = sum of owned helper shares x `clickValue()`. `itemPrice`, `helperPrice`, `modifierPrice` apply `priceScale` (`scaled()` uses `Math.ceil`).
- `buyItem` equips the new tool. `actOk(act_req)` compares with `state.act`. Shop and toolbar list owned entries plus the next 2 not owned (`ui/visible.ts`).
- Taps use `pointerdown` on `.hotspot`. Keyboard activation arrives as `click` with `detail === 0`. Trail and number positions are relative to `.stage-area` (the parent passed to `mountStage`). The stage has no `overflow: hidden`, so the hotspot can stick out.
- Shop rows and toolbar cards are rebuilt only when their signature changes (owned, equipped, helpers, modLevel, act, tab). Other updates call each row's `refresh()`, so buttons are not replaced under a click.
- Sheets (`ui/sheets.ts`): `openSheet(el)` shows one `.sheet` at a time with the `.scrim`; Escape or a scrim tap closes it. Phone `open(tab?)` clears unread, re-renders and opens.
- Autosave starts only after the start card is dismissed (debounced 3 s, plus `visibilitychange` and `beforeunload`). `loadSave` merges over `freshState()` and runs `migrations[version]` steps.
- Notifications: `notify()` always increments the unread badge (on the HUD Phone button) and queues; the queue flushes only while `layers.isBase()` is true, and again on the `layers` event. Toasts sit at the bottom on phones and at the top on wide screens.
- Achievements are checked on every `change`; an award calls `notify` and `changed()`.
- Encounter: `encounterActive()` needs the lightbulb owned, base view clicker, no `flags.noyahBeaten`, no `flags.actTwoReached`. Counter is in memory only.
- Audio: every file is optional; `audio.unlock()` must run from a user tap before sound plays.
- Images: `gameImg(src, label, cls)` shows a CSS placeholder until the file loads and keeps it if the file is missing. Never create image files; the optional click background is `public/images/backgrounds/click.png`.
- Number display: `fmt` (whole below 1,000, then 3 significant digits, suffixes to `av`, `MAX` at 1e100) and `fmtRate` (small decimals for per-tap and per-second).

## 9. How to add things

- **Tool:** `src/data/items/<id>.ts` with `defineItem({{ id, order, name, power, price, tier, img, desc }})`. Optional `act_req`.
- **Helper:** `src/data/helpers/<id>.ts` with `defineHelper({{ id, order, name, share, price, img, desc }})`.
- **Achievement:** `src/data/achievements/<id>.ts` with `defineAchievement({{ id, order, name, desc, check: (s) => boolean }})`.
- **Event:** `src/data/events/<id>.ts` with `defineEvent({{ id, order, name, desc, initial }})`. Statuses: hidden, new, available, done. The Events tab hides `hidden`.
- **Layer:** `layers.push('name')` on enter and `layers.pop()` on exit; for boss and VN also `setBossLive` / `setVnLive`.
- **Phone tab:** add to `tabDefs` in `src/ui/phone.ts` and a render function used by `render()`. Gallery and Act are stub tabs there (`stub: true`).
- **Sheet:** build an element with class `sheet`, append it to `document.body`, open with `openSheet(el)`.
- **Save field:** add to `GameState` and `freshState()`; `merge()` in `save.ts` fills old saves. Bump `SAVE_VERSION` and add a `migrations` step only when old data must change shape.

## 10. CSS and look (src/style.css)

Frutiger Aero: glossy blue buttons, frosted glass cards, a sky gradient with CSS-drawn bubbles. No image files. Variables in `:root`: `--ink --muted --accent --accent-dark --tint --line --alert --glass --gloss --gloss-border --radius --bubble-rim --bubble-hi`. Main classes: `.screen .screen-bg .hud .counter .count .unit .sub .hud-btns .stage-area .stage .stage-facty .hotspot .fx .trail .float-num .toolbar .tool (.selected .locked .poor) .btn (.ghost .on .lock .danger .small .icon-only .big) .badge .sheet (.open) .scrim .sheet-head .tabs .tab .rows .row .phone .phone-body .toasts .toast .start .nf .dbg (.collapsed)`.
"""
os.makedirs('docs', exist_ok=True)
open('docs/FFTS2-code.md', 'w').write(doc)
print('wrote docs/FFTS2-code.md', len(doc.splitlines()), 'lines')
