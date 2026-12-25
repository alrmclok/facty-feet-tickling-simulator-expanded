# FFTS2 code map (FFTS2-code.md)

Generated from the real source by `tools/gen-code-doc.py` (current: v2.0.0, step 5b). Purpose: a chat can use these names and signatures without the files being pasted. If a change needs the body of a file, ask for that exact file. Regenerate this file at the end of every step (`python3 tools/gen-code-doc.py` writes `docs/FFTS2-code.md`).

Stack: Vite 6, TypeScript (strict, noUnusedLocals), Tailwind CSS v4 (via `@tailwindcss/vite`, mostly unused; the look is hand-written CSS), `lucide` (vanilla), `@fontsource/open-sans`. No framework: DOM is built with the `h()` helper.

## 1. File tree

```
src/  main.ts
src/config/  audio.ts, economy.ts, encounter.ts, hotspot.ts, paths.ts, ui.ts, vn.ts
src/core/  audio.ts, bus.ts, content.ts, define.ts, game.ts, layers.ts, notifications.ts, numberFormat.ts, orient.ts, save.ts, state.ts, story.ts, vnParse.ts
src/data/  credits.ts
src/data/achievements/  (12 files, one entry each): beat-evilmaau, beat-noyah, ending-evilmaau, ending-good, ending-true, first-tickle, foot-fanatic, owned-everything, perfect-phase, six-seven, tickle-legend, warming-up
src/data/bosses/  (2 files, one entry each): evilmaau, noyah
src/data/characters/  (14 files, one entry each): batter, bigron, dealer, evilmaau, facty, ibu, judge, maau, noyah, shaded, shrek, verity, yohan, zacharie
src/data/events/  (3 files, one entry each): act-two, defeat-noyah, free-facty
src/data/helpers/  (5 files, one entry each): cardboard-facty, glove-crew, helper-hands, mothership-crew, roomba-pal
src/data/items/  (19 files, one entry each): angry-roomba, ashley-bat, ashwagandha, autoclicker-usb, boop, brush, deaths-scythe, feather, grass, judge-paw, lightbulb, mothership-beam, none, purification, red-rose, six-seven, spaghetti-fork, yohan-scarf, zacharie-mask
src/data/lines/  (2 files, one entry each): evilmaau, noyah
src/data/places/  (5 files, one entry each): hub-1, hub-2, hub-3, hub-4, reveal
src/data/upgrades/  (1 files, one entry each): click-modifier
src/debug/  debug.ts
src/layers/  boss.ts, vn.ts
src/minigames/  alternate.ts, dodge.ts, index.ts, math.ts, popups.ts, spam.ts, types.ts, whack.ts
src/ui/  background.ts, dom.ts, gallery.ts, hub.ts, hud.ts, loading.ts, notFound.ts, phone.ts, sheets.ts, shop.ts, stage.ts, start.ts, toasts.ts, toolbar.ts, visible.ts
src/style.css, index.html, vite.config.ts, vercel.json, tsconfig.json, package.json, tools/gen-code-doc.py
```

## 2. Screen layout and boot order (src/main.ts)

Layout (one full-screen `.screen`): `.hud` top-left (counter, per-tap line, Shop / Phone / gear buttons), `.stage-area` in the middle (`.stage` with Facty + `.hotspot`, and the `.fx` layer), `.toolbar` carousel at the bottom. Shop and Phone are glass sheets (`.sheet`) opened over a `.scrim`.

1. `isAllowedPath(location.pathname)` false: `showNotFound()` and stop.
2. `layers.consumeRefreshFlags()` (logs a mid-layer refresh), `loadSave()`.
3. Build: `.screen`, `mountBackdrop(screen)` (optional image), `initSheets()`, `mountShop()` and `mountPhone()` (each returns `{ open }`), `mountHud(screen, { shop, phone, settings })`, `.stage-area` + `mountStage(area)`, `mountToolbar(screen)`, `mountToasts()`, `mountDebug()` only with `?debug`.
4. `bus.on('change', checkAchievements)`, `changed()`.
5. `await showStart()`. Then `startAutosave()`, `audio.unlock()`, `audio.playMusic('idle')`, `startTicker()`.

## 3. Game state (src/core/state.ts)

`state` is `export let` and is replaced by `setState()` (load, import, reset). Import it as `import { state }` and read `state.x` at use time. Never copy it into a variable that outlives a reset.

```ts
export interface GameState {
  version: number
  act: 1 | 2 | 3
  baseView: 'clicker' | 'hub'
  clicks: number
  lifetime: number
  taps: number
  itemsOwned: string[]
  equipped: string
  modLevel: number
  helpers: string[]
  events: Record<string, EventStatus>
  flags: Record<string, boolean>
  bond: { won: string[]; lost: number }
  gallery: string[]
  endings: string[]
  achievements: string[]
  stats: {
    attempts: number
    wins: number
    bestTimes: Record<string, number>
    wrongAttacks: number
    bestCps: number
    perfectPhases: number
  }
  settings: { master: number; music: number; sfx: number; trail: boolean; numbers: boolean; calm: boolean }
}
```

Helpers in state.ts: `freshState()`, `setState(s)`, `changed()` (batches one `change` event per animation frame), `addClicks(n)` (adds to `clicks` and `lifetime`, clamps at 1e100), `spend(n): boolean`. `SAVE_VERSION = 1`.

## 4. Data file shapes (src/core/define.ts)

```ts
import type { GameState } from './state'

export type Tier = 'early' | 'grind' | 'post'

export interface ItemDef {
  id: string
  order: number
  name: string
  power: number
  price: number
  tier: Tier
  act_req?: number // missing = unlockable from Act 1
  img?: string
  desc?: string
}

export interface HelperDef {
  id: string
  order: number
  name: string
  share: number // share of the equipped tool's click power, per second
  price: number
  act_req?: number
  img?: string
  desc?: string
}

export interface UpgradeDef {
  id: string
  order: number
  name: string
  desc: string
}

export interface AchievementDef {
  id: string
  order: number
  name: string
  desc: string
  check: (s: GameState) => boolean
}

export type EventStatus = 'hidden' | 'new' | 'available' | 'done'

export interface EventDef {
  id: string
  order: number
  name: string
  desc: string
  initial: EventStatus
}

export interface CharacterDef {
  id: string
  name: string
  slot: 'left' | 'center' | 'right'
}

export const defineCharacter = (d: CharacterDef) => d
export interface BossPhase {
  hp: number
  time: number
  // warning cycle (Noyah)
  safe?: number[]
  orange?: number
  red?: number[]
  block?: number[] // seconds between screen blocks
  // mini-game rounds (EvilMaau). Leave out for a warning-cycle phase
  games?: GameId[]
  spamUntil?: number // plain tapping until HP drops to this share, e.g. 0.5
  byCount?: boolean // rounds end by count limit or time cap, not by bars
}

export type GameId = 'spam' | 'whack' | 'popups' | 'dodge' | 'math' | 'alternate'

export interface MiniCfg {
  bars: number[] // round length in bars when not byCount
  cap: number // seconds, time cap when byCount
  card: number // seconds the transition card stays
  chip: number // boss damage for each dodged object
  whackHits: number
  popupHits: number
  alternatePresses: number
}

export interface BossLines {
  start: string[]
  phase2: string[]
  healed: string[]
  orange?: string[]
  red?: string[]
  block?: string[]
}

export interface BossDef {
  id: string
  name: string
  music: 'noyah' | 'evilmaau'
  lines: BossLines
  mini?: MiniCfg
  bpm: number
  offset: number
  damage: number
  heal: number
  phases: BossPhase[]
}

export const defineBoss = (d: BossDef) => d
export const defineItem = (d: ItemDef) => d
export const defineHelper = (d: HelperDef) => d
export const defineUpgrade = (d: UpgradeDef) => d
export const defineAchievement = (d: AchievementDef) => d
export const defineEvent = (d: EventDef) => d
```

Files in `src/data/<folder>/*.ts` are auto-loaded by `core/content.ts` (`items`, `helpers`, `upgrades`, `achievements`, `events`, sorted by `order`) with helpers `itemById`, `helperById`, `modifierUpgrade`. Each file is `export default defineX({...})`.

## 5. Exported API

### Core (src/core)

**src/core/audio.ts**
- `audio` object: `unlock()`, `playSfx(key: keyof typeof audioCfg.sfx, rate = 1)`, `playMusic(key: keyof typeof audioCfg.music)`, `muffle(on: boolean)`, `pauseMusic()`, `resumeMusic()`, `stopMusic()`, `setPitch(rate: number)`, `refreshVolume()`

**src/core/bus.ts**
- `bus` object: `on(name: string, fn: Fn)`, `emit(name: string, data?: unknown)`

**src/core/content.ts**
- `const items = load<ItemDef>(import.meta.glob('../data/items/*.ts', { eager: true }))`
- `const helpers = load<HelperDef>(import.meta.glob('../data/helpers/*.ts', { eager: true }))`
- `const upgrades = load<UpgradeDef>(import.meta.glob('../data/upgrades/*.ts', { eager: true }))`
- `const achievements = load<AchievementDef>(`
- `const events = load<EventDef>(import.meta.glob('../data/events/*.ts', { eager: true }))`
- `interface PlaceDef`
- `const places = load<PlaceDef>(import.meta.glob('../data/places/*.ts', { eager: true }))`
- `const characters = Object.values(`
- `const itemById = (id: string) => items.find((i) => i.id === id)`
- `const helperById = (id: string) => helpers.find((h) => h.id === id)`
- `const modifierUpgrade = upgrades.find((u) => u.id === 'click-modifier')`

**src/core/define.ts**
- `type Tier = 'early' | 'grind' | 'post'`
- `interface ItemDef`
- `interface HelperDef`
- `interface UpgradeDef`
- `interface AchievementDef`
- `type EventStatus = 'hidden' | 'new' | 'available' | 'done'`
- `interface EventDef`
- `interface CharacterDef`
- `const defineCharacter = (d: CharacterDef) => d`
- `interface BossPhase`
- `type GameId = 'spam' | 'whack' | 'popups' | 'dodge' | 'math' | 'alternate'`
- `interface MiniCfg`
- `interface BossLines`
- `interface BossDef`
- `const defineBoss = (d: BossDef) => d`
- `const defineItem = (d: ItemDef) => d`
- `const defineHelper = (d: HelperDef) => d`
- `const defineUpgrade = (d: UpgradeDef) => d`
- `const defineAchievement = (d: AchievementDef) => d`
- `const defineEvent = (d: EventDef) => d`

**src/core/game.ts**
- `const modifierMult = () =>`
- `const toolPower = () => itemById(state.equipped)?.power ?? 1`
- `const clickValue = () => toolPower() * modifierMult()`
- `const perSecond = () =>`
- `const scaled = (price: number) => Math.ceil(price * economy.priceScale)`
- `const itemPrice = (id: string) => scaled(itemById(id)?.price ?? 0)`
- `const helperPrice = (id: string) => scaled(helperById(id)?.price ?? 0)`
- `const modifierPrice = () =>`
- `const actOk = (actReq?: number) => state.act >= (actReq ?? 1)`
- `function buyItem(id: string): boolean`
- `function equipItem(id: string)`
- `function buyHelper(id: string): boolean`
- `function buyModifier(): boolean`
- `const encounterInfo = () => (`
- `function encounterActive(): boolean`
- `function resetEncounter()`
- `function tap(): number`
- `function startTicker()`
- `function checkAchievements()`
- `const totalBuyableTools = () => items.filter((i) => i.id !== 'none').length`
- `const totalHelpers = () => helpers.length`

**src/core/layers.ts**
- `layers` object: `push(name: string)`, `pop()`, `setBossLive(on: boolean)`, `setVnLive(on: boolean)`, `consumeRefreshFlags()`

**src/core/notifications.ts**
- `interface Notice`
- `function notify(n: Notice)`
- `const unreadCount = () => unread`
- `function clearUnread()`

**src/core/numberFormat.ts**
- `function fmt(n: number): string`
- `function clamp(n: number): number`
- `function fmtRate(n: number): string`

**src/core/orient.ts**
- `function setFight(on: boolean)`
- `async function syncOrientation()`
- `function askLandscape(then: () => void)`
- `function fightNotice(): Promise<void>`
- `function mountOrientation()`

**src/core/save.ts**
- `const SAVE_KEY = 'ffts2-save'`
- `function hasSave(): boolean`
- `function loadSave(): boolean`
- `function writeSave()`
- `function resetSave()`
- `function exportSave(): string`
- `function importSave(text: string): boolean`
- `function startAutosave()`

**src/core/state.ts**
- `const SAVE_VERSION = 1`
- `function freshState(): GameState`
- `let state: GameState = freshState()`
- `function setState(s: GameState)`
- `function changed()`
- `function addClicks(amount: number)`
- `function spend(amount: number): boolean`

**src/core/story.ts**
- `function replayScene(id: string)`
- `function replayBoss(id: 'noyah' | 'evilmaau')`
- `const placeOpen = (p: PlaceDef) =>`
- `function playPlace(p: PlaceDef)`
- `function enterHub()`
- `function startEvent(id: string)`
- `function mountStory()`

**src/core/vnParse.ts**
- `type Cmd =`
- `function parseScript(file: string, src: string, known: string[])`

### UI (src/ui)

**src/ui/background.ts**
- `function watchBackground(name: string, apply: (url: string | null) => void)`

**src/ui/dom.ts**
- `function h<K extends keyof HTMLElementTagNameMap>(`
- `function icon(node: IconNode, size = 18): SVGElement`
- `function gameImg(src: string | undefined, label: string, cls = ''): HTMLElement`
- `const clear = (el: HTMLElement) => el.replaceChildren()`

**src/ui/gallery.ts**
- `function renderGallery(body: HTMLElement)`

**src/ui/hub.ts**
- `function mountHub(screen: HTMLElement)`

**src/ui/hud.ts**
- `interface HudActions`
- `function mountHud(parent: HTMLElement, actions: HudActions)`

**src/ui/loading.ts**
- `async function preload()`

**src/ui/notFound.ts**
- `function showNotFound()`

**src/ui/phone.ts**
- `type PhoneTab = 'events' | 'gallery' | 'achievements' | 'settings' | 'act' | 'credits'`
- `function mountPhone(): { open: (tab?: PhoneTab) => void }`

**src/ui/sheets.ts**
- `function initSheets()`
- `function openSheet(el: HTMLElement)`
- `function closeSheet()`

**src/ui/shop.ts**
- `function mountShop(): { open: () => void }`

**src/ui/stage.ts**
- `function mountStage(parent: HTMLElement)`
- `function mountBackdrop(parent: HTMLElement)`

**src/ui/start.ts**
- `function showStart(): Promise<void>`

**src/ui/toasts.ts**
- `function mountToasts()`

**src/ui/toolbar.ts**
- `function mountToolbar(parent: HTMLElement)`

**src/ui/visible.ts**
- `function visible<T extends { id: string }>(all: T[], owned: string[]): T[]`

### Layers (src/layers)

**src/layers/boss.ts**
- `function playBoss(boss: BossDef, only?: GameId): Promise<boolean>`

**src/layers/vn.ts**
- `const scripts = new Map(`
- `const scriptErrors = () => [...scripts.values()].flatMap((s) => s.errors)`
- `type VnResult = { result: 'win' | 'lose' | null; bond: boolean }`
- `function playScene(id: string): Promise<VnResult>`

### Debug (src/debug)

**src/debug/debug.ts**
- `function mountDebug()`

### Mini-games (src/minigames)

**src/minigames/alternate.ts**
- `const alternate: MiniGame =`

**src/minigames/dodge.ts**
- `const dodge: MiniGame =`

**src/minigames/index.ts**
- `const miniGames: Record<GameId, MiniGame> = { spam, whack, popups, dodge, math, alternate }`

**src/minigames/math.ts**
- `const math: MiniGame =`

**src/minigames/popups.ts**
- `const popups: MiniGame =`

**src/minigames/spam.ts**
- `const spam: MiniGame = { name: 'SPAM CLICK', how: 'Tap EvilMaau as fast as you can!', start: () => () => {} }`

**src/minigames/types.ts**
- `interface MiniCtx`
- `interface MiniGame`
- `function tapButton(cls: string, text: string, fn: () => void)`
- `const randomInt = (n: number) => Math.floor(Math.random() * n)`

**src/minigames/whack.ts**
- `const whack: MiniGame =`

`src/ui/dom.ts` also exports `h(tag, props = {}, ...kids)`: element builder. Props: `class`, `text`, `on<event>` handlers, anything else becomes an attribute. Kids are Nodes or strings (null/false skipped).

## 6. Event bus (src/core/bus.ts)

`bus.on(name, fn)` returns an unsubscribe function, `bus.emit(name, data?)`. Names and where they appear:

- `bought`: core/game.ts
- `change`: core/orient.ts, core/save.ts, core/state.ts, core/story.ts, debug/debug.ts, main.ts, ui/hub.ts, ui/hud.ts, ui/phone.ts, ui/shop.ts, ui/stage.ts, ui/toolbar.ts
- `encounter`: core/game.ts, core/story.ts, debug/debug.ts
- `layers`: core/layers.ts, core/notifications.ts, core/orient.ts
- `notice`: core/notifications.ts, ui/toasts.ts
- `unread`: core/notifications.ts, ui/hud.ts

Payloads: `notice` carries a `Notice` (`kind: 'toast' | 'big'`, `title`, `text?`). `encounter` and `bought` have none. `encounter` currently only logs.

## 7. Config files (all values are current)

**src/config/audio.ts**
```ts
// Audio files. All optional: a missing file is silently skipped.
export const audioCfg = {
  music: {
    idle: '/sounds/idle.mp3',
    vn: '/sounds/music-vn.mp3',
    hub: '/sounds/music-hub.mp3',
    bedroom: '/sounds/music-bedroom.mp3',
    aftermath: '/sounds/music-aftermath.mp3',
    noyah: '/sounds/music-boss-noyah.mp3',
    evilmaau: '/sounds/music-boss-evilmaau.mp3',
  },
  crossfadeMs: 1000,
  tvCount: 3,
  sfx: {
    click: '/sounds/click.wav',
    attack: '/sounds/attack.wav',
    orange: '/sounds/orange.wav',
    buy: '/sounds/done.wav',
    beep: '/sounds/beep.wav',
    wrong: '/sounds/wrong.wav',
    stop: '/sounds/stop.wav',
    open: '/sounds/open.wav',
    tv: '/sounds/tv-channel.wav',
  },
  defaultVolume: { master: 0.8, music: 0.6, sfx: 0.8 },
}
```

**src/config/economy.ts**
```ts
// Economy numbers. Everything here is tunable.
export const economy = {
  // Global price multiplier for tools and helpers. 1 = prices exactly as written in the data files.
  priceScale: 1,

  // Click modifier upgrade: +1.25% of your click per level.
  modifier: {
    bonusPerLevel: 0.0125,
    basePrice: 300,
    growth: 1.18,
  },

  // Passive income is processed in ticks. One tick never counts more than maxTickSeconds,
  // so a sleeping laptop cannot grant hours of income at once.
  tickMs: 100,
  maxTickSeconds: 300,

  // Hard ceiling for clicks and lifetime. Shown as "MAX".
  maxValue: 1e100,

  // Story goal (used from a later build step).
  goalClicks: 67000,
}
```

**src/config/encounter.ts**
```ts
// Random encounter chance, carried over from v1. Values are percent.
// Slow dread alternative: start 0.2, step 0.1, cap 5, pity 200.
export const encounter = {
  start: 1,
  step: 0.25,
  cap: 10,
  pityTaps: 120,
}
```

**src/config/hotspot.ts**
```ts
// Clickable feet area. Edit by hand.
// Values are percent of the Facty stage: left/top are the top-left corner,
// width and height are the size. v1 values carried over (left 31, top 50, width 95).
export const hotspot = {
  left: 32,
  top: 55,
  width: 55,
  height: 55,
}
```

**src/config/paths.ts**
```ts
// Only these paths load the game. Case is ignored, a trailing slash is ignored,
// and the encoded form (%3B) is decoded first.
export const allowedPaths = ['/', '/index.html', '/ForMaau;lgbtq.com']

export function normalizePath(path: string): string {
  let p = path
  try {
    p = decodeURIComponent(p)
  } catch {
    /* keep raw path */
  }
  p = p.toLowerCase()
  if (p.length > 1 && p.endsWith('/')) p = p.slice(0, -1)
  return p
}

export function isAllowedPath(path: string): boolean {
  const n = normalizePath(path)
  return allowedPaths.some((a) => normalizePath(a) === n)
}
```

**src/config/ui.ts**
```ts
// UI text and asset paths for the clicker.
export const ui = {
  title: 'Facty Feet Tickling Simulator',
  version: 'v2.0.0 (build step 6)',
  blurb: 'Tickle Facty. Buy tools. Hire helpers. See what happens.',
  images: {
    facty: '/images/characters/facty.webp',
    feet: '/images/feet.png',
  },
  trail: {
    maxNodes: 30,
    rotationRange: 80, // degrees, random between -80 and 80
    fadeMs: 700,
  },
  toastMs: 3500,
  maxToasts: 3,
}
```

**src/config/vn.ts**
```ts
export const vn = {
  typeMs: 28, // per character
  beepEvery: 2, // beep on every 2nd non-space character
  slideMs: 400,
  cgFadeMs: 400,
  cgBoxAlpha: 0.65, // dialogue box opacity while a CG is up
  guardMs: 600, // taps are ignored until this long after the last tap on a new scene
  swapGuardMs: 150, // shorter guard when one scene follows another
  chainMs: 800, // a scene starting this soon after the last one counts as following it
  positions: { offleft: -25, left: 25, midleft: 30, center: 50, midright: 70, right: 75, offright: 125 },
}
```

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

- **Tool:** `src/data/items/<id>.ts` with `defineItem({ id, order, name, power, price, tier, img, desc })`. Optional `act_req`.
- **Helper:** `src/data/helpers/<id>.ts` with `defineHelper({ id, order, name, share, price, img, desc })`.
- **Achievement:** `src/data/achievements/<id>.ts` with `defineAchievement({ id, order, name, desc, check: (s) => boolean })`.
- **Event:** `src/data/events/<id>.ts` with `defineEvent({ id, order, name, desc, initial })`. Statuses: hidden, new, available, done. The Events tab hides `hidden`.
- **Layer:** `layers.push('name')` on enter and `layers.pop()` on exit; for boss and VN also `setBossLive` / `setVnLive`.
- **Phone tab:** add to `tabDefs` in `src/ui/phone.ts` and a render function used by `render()`. Gallery and Act are stub tabs there (`stub: true`).
- **Sheet:** build an element with class `sheet`, append it to `document.body`, open with `openSheet(el)`.
- **Save field:** add to `GameState` and `freshState()`; `merge()` in `save.ts` fills old saves. Bump `SAVE_VERSION` and add a `migrations` step only when old data must change shape.

## 10. CSS and look (src/style.css)

Frutiger Aero: glossy blue buttons, frosted glass cards, a sky gradient with CSS-drawn bubbles. No image files. Variables in `:root`: `--ink --muted --accent --accent-dark --tint --line --alert --glass --gloss --gloss-border --radius --bubble-rim --bubble-hi`. Main classes: `.screen .screen-bg .hud .counter .count .unit .sub .hud-btns .stage-area .stage .stage-facty .hotspot .fx .trail .float-num .toolbar .tool (.selected .locked .poor) .btn (.ghost .on .lock .danger .small .icon-only .big) .badge .sheet (.open) .scrim .sheet-head .tabs .tab .rows .row .phone .phone-body .toasts .toast .start .nf .dbg (.collapsed)`.
