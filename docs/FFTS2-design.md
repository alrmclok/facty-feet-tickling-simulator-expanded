# Facty Feet Tickling Simulator v2: Design (FFTS2-design.md)

Status: Revision 5. Build step 1 is done (see FFTS2-roadmap.md for where we are). This file is the design. FFTS2-code.md lists the real code (names and signatures). FFTS2-docs.md holds assets, tuning, deploy, save and style notes.

## 0. Revision 5: decisions made while building step 1

These override anything older in this file.

- Prices in the data files are used exactly. `priceScale` stays only as an optional global knob, default 1 (it was 3).
- Clicks are stored as decimals and shown rounded down. Prices are checked against the real value. The click modifier also boosts helper income.
- Helpers earn by timestamp: a hidden tab keeps earning, nothing is earned while the page is closed, and one tick never counts more than 300 seconds.
- Number names stop at `av`, and 1e100 is the end ("MAX").
- A start card (Start, or Continue with a one-line save summary) shows on every load. Its button is the first tap, so it unlocks audio and starts the idle music. Nothing is saved until it is pressed.
- A newly bought tool is equipped right away.
- The hotspot got a `height` (v1 had none). Values are percent of the Facty stage, read as a top-left corner plus size. To be confirmed against v1.
- Test domain: `ffts-test.alrm.my.id` (mostly test locally). The real domain is reused once v2 is satisfying.
- README.md may be replaced when it changes.
- The AI never generates images, SVG or other costly assets unless explicitly asked. Missing images are CSS placeholders.
- The click screen follows the v1 look (Frutiger Aero): full-screen stage, counter and Shop / Phone / gear top-left, tool carousel at the bottom, glass sheets for Shop and Phone. The first plain "flat Metro" version was replaced.
- Documentation is four files: FFTS2-design, FFTS2-roadmap, FFTS2-code, FFTS2-docs (replaces the old ASSETS, TUNING, DEPLOY, CHANGES, STYLE, STORY, SAVE).

## 1. What v2 is

Same cookie-clicker core as v1, rebuilt so a story can sit on top of it. The clicker is the base. Visual novel scenes (VN) and bossfights are layers that open on top and always send you back somewhere safe.

- Stack: Vite 6, TypeScript, Tailwind CSS v4, vanilla CSS animations, lucide icons. No React. Package manager: **npm**.
- Hosting: Vercel, new repo (test deploys on `ffts-test.alrm.my.id`). A `vercel.json` rewrite sends every path to `index.html` so the secret URL does not 404 at the server.
- Path check (client side): only `/`, `/index.html` and `/ForMaau;lgbtq.com` load the game. The check ignores letter case, ignores a trailing slash, and also accepts the encoded form (`%3B`) by decoding the path first. Other paths show the small 404 card.
- Look: Frutiger Aero from v1 (glossy blue, frosted glass, sky and bubbles), no emoji inside the game.
- Font: a Frutiger-style stack: `"Frutiger", "Segoe UI", "Myriad Pro", "Open Sans", system-ui, sans-serif`. Open Sans is bundled through `@fontsource/open-sans` (free license) so every device gets a similar look. Step 1 uses Open Sans only.
- v1 saves are NOT imported. v2 uses a new save key and a clean schema. v2 already contains all of v1 (the clicker, the Yohan bossfight, audio, shop, achievements), so v1 files never need to be sent again, even if asked.
- Delivery: zip with the `/docs` folder, only changed files on updates. README.md may be replaced when it changes. No generated images or SVG (placeholders only) unless asked.

## 2. Main design rules

1. **Content is data, not code.** Items, upgrades, bosses, mini-games, scenes, achievements and events live in data files. New content = new file.
2. **One entry per file.** Each item, upgrade, boss, achievement and so on is its own small file in a folder. The game finds them automatically (Vite glob import), sorted by an `order` number. No giant file with long lines. Dialogue pools are one file per speaker, one line per row.
3. **Layers, not special cases.** Cutscene, VN, Boss and Transition are all layers with `enter()` and `exit()`.
4. **Every layer has a parent.** Refresh or exit always returns to the parent base state.
5. **One boss engine** runs Noyah and EvilMaau (and any future boss). A boss is a definition: music, BPM, phases, rules.
6. **Every mini-game is a small module** with start, stop, a cap, and a damage result.
7. **Save only at safe points.** Never mid-fight, never mid-VN-chapter.
8. **Everything tunable** sits in config (numbers, timings, text), split into small config files by topic.

## 3. States and layers

**Acts:** 1, 2, 3 (saved as the current act).

**Base states** (where the game rests):

- **Clicker** (Act 1 and Act 3).
- **Hub** (Act 2, the Maau/EvilMaau place list).

**Layers** (temporary, on top of a base state):

- Cutscene (typed text on black)
- VN scene
- Boss
- Transition card (between mini-games)

**Refresh rules**

| Layer | If the page refreshes | Saved when |
| --- | --- | --- |
| Boss | Back to parent base state, counts as a loss | On win or loss |
| VN chapter | Back to parent base state, chapter not finished | When the chapter ends |
| Cutscene / Transition | Back to parent base state | Never |

**Phone panel** (always reachable from a base state): Events (quests with a Go button), Gallery, Achievements, Settings, Act switch.

**Act switch:** from Act 2 you can go back to the clicker. It counts as switching to Act 1, canonically before the bossfight, so boss encounters are locked there (the Gallery covers replays). All data is kept. You can switch back to the hub any time.

## 4. Story flow

```
ACT 1: CLICKER
  buy Lightbulb -> random encounter chance turns on
  encounter -> [VN: Maau + Yohan messages] -> [VN: shaded figure + Facty on click bg]
            -> Noyah fades in -> BOSS: Noyah
     WIN  -> Event tab: 'Defeat Noyah' done, new goal: reach 67,000 clicks
             keep clicking (not forced)
             67,000 reached -> pop-up + 1 notification -> [VN: shaded figure frees Facty]
     LOSE -> short good-end VN -> Gallery unlock -> back to clicker, chance resets, retry

ACT 2: HUB (Maau / EvilMaau)
  4 places + 1 locked. Each place = one VN chapter with a choice.
    chapter WIN  -> bond +1, place locked (done)
    chapter LOSE -> place stays open, replay chapter from its start
  all 4 won -> 5th place opens -> [REVEAL] -> [EvilMaau VN] -> real Maau arrives -> dialogue
  -> BOSS: EvilMaau
     WIN  -> VN speech -> Act 3 unlocked -> back to clicker, pop-ups
     LOSE -> VN -> back to hub, only the boss place is open

ACT 3: placeholder
  back to the clicker with the Facty image replaced by Facty-cardboard
  pop-up: Act 3 not made yet, wait for update. Another pop-up for the sequel event.
```

Bond = number of chapters won (max 4).

## 4b. Endings

- Good end: lose to Noyah (story still continues).
- True end: win against EvilMaau.
- EvilMaau end: lose to EvilMaau.
- Sequel: not made yet.

All endings are viewable again from the Gallery.

## 5. Act 1 details

### Click tools

One-time buys, one equipped at a time, can switch back to None. All numbers are placeholders until tuned. Taken from your list; the three tiers decide when an item is shown or buyable.

| Order | Id | Name | Power | Price | Tier |
| --- | --- | --- | --- | --- | --- |
| 0 | none | None | 1 | 0 | early |
| 1 | feather | Feather | 3 | 25 | early |
| 2 | brush | Brush | 7 | 90 | early |
| 3 | boop | Boop Finger | 12 | 220 | early |
| 4 | spaghetti_fork | Spaghetti Fork | 20 | 550 | early |
| 5 | lightbulb | Lightbulb | 35 | 1,200 | early (triggers encounters) |
| 6 | ashley_bat | Ashley Bat | 60 | 2,500 | grind |
| 7 | angry_roomba | Angry Roomba | 105 | 4,800 | grind |
| 8 | yohan_scarf | Yohan's Scarf | 180 | 8,800 | grind |
| 9 | judge_paw | Judge's Paw | 300 | 15,000 | grind |
| 10 | autoclicker_usb | Macro USB | 480 | 23,000 | grind |
| 11 | red_rose | Hospital Rose | 750 | 32,000 | grind (the 750 item) |
| 12 | ashwagandha | Ashwagandha Leaf | 2,200 | 175,000 | post |
| 13 | zacharie_mask | Zacharie's Mask | 3,800 | 290,000 | post |
| 14 | six_seven | 6-7 Relic | 6,700 | 450,000 | post |
| 15 | mothership_beam | Mothership Ray | 11,000 | 670,000 | post |
| 16 | deaths_scythe | Death's Scythe | 18,000 | 1,000,000 | post |
| 17 | purification | Purification Halo | 30,000 | 1,500,000 | post |
| 18 | grass | Touch Grass | 50,000 | 2,500,000 | post |

Notes:

- The v1 placeholder item `???` (10 power, 9,999) is removed.
- Each item file has an optional `desc` (short shop tooltip). Your source comments (Fact Attack Adventures, OFF, Buckshot Fantasy, memes) can become one-line jokes there.
- **Act gating (`act_req`):** every item file has an optional `act_req` number. Missing = unlockable from Act 1. An item can be bought when the clicker view's act is at least its `act_req`. Example: `act_req: 3` means it only opens in Act 3. This is separate from price (clicks you have). The clicker only exists as Act 1 (including the Act 1 view you get from the hub) and Act 3, so the useful values are 1 and 3. Nothing is gated by the "Facty is freed" VN: a player who has not pressed that event can buy `post` items in Act 1 if they have the clicks.
- For now all 18 items have no `act_req` (so all open in Act 1). Set it per item file later whenever you want.
- `tier` (early, grind, post) is only a label for grouping and tuning. It gates nothing.
- The shop shows owned items plus the next 2 not owned yet (an entry locked by act shows an "Act 3" tag), so the list never looks like a wall.
- Owned Everything achievement = all 18 buyable tools (None is free and not counted).

### Upgrades (separate list)

**Click modifier:** +1.25% to your click. Stackable levels, price grows per level (placeholder: base 300, x1.18 per level).

### Helpers (passive income)

Helpers are the real version of the old "Helper Hands" placeholder. Accepted as the starting set; numbers still get tuned.

Rules:

- Each helper is **bought once** and then always on.
- Each gives a **share of your equipped tool's click power every second**. Switching tools changes it. Example: tool with 100 per click and a helper with share 0.10 gives 10 per second.
- Shares from all owned helpers add up (all five together: 0.55).
- The click modifier also multiplies helper income. Hidden tabs keep earning, closed pages do not, and one tick is capped at 300 seconds.
- Each helper is its own file in `data/helpers/` and can have `act_req` like items (missing = Act 1).
- Prices are set so a helper pays itself back in roughly 7 to 10 minutes with the tool you would usually own when you can afford it (the reference tool below).

| Order | Id | Name | Share | Price | Reference tool | Passive at reference | Payback | act_req |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | helper_hands | Helper Hands | 0.05 | 900 | Lightbulb (35) | 1.75/s | ~8.6 min | none |
| 2 | roomba_pal | Roomba Pal | 0.05 | 5,000 | Yohan's Scarf (180) | 9/s | ~9.3 min | none |
| 3 | glove_crew | Rubber Glove Crew | 0.10 | 20,000 | Macro USB (480) | 48/s | ~7 min | none |
| 4 | cardboard_facty | Cardboard Facty | 0.15 | 400,000 | 6-7 Relic (6,700) | 1,005/s | ~6.6 min | 3 |
| 5 | mothership_crew | Mothership Crew | 0.20 | 1,500,000 | Death's Scythe (18,000) | 3,600/s | ~7 min | 3 |

Why these: helpers 1 to 3 are the Act 1 grind helpers. Helpers 4 and 5 are late flex helpers, and Cardboard Facty matches the Facty-cardboard image of Act 3. Roomba Pal and the Mothership Crew echo items of the same theme. Optional later idea: each owned helper shows as a small sprite around Facty (placeholder art until you have images).

Pacing check:

- Active tapping beats passive income by a lot. At 4 taps per second with the Hospital Rose (750), tapping gives about 3,000 per second, while all three Act 1 helpers give about 150 per second. So helpers matter mostly for idle and AFK play, which is a fine role.
- The same maths means the whole Act 1 grind (about 88,000 of tool prices plus the 67,000 goal) probably takes under about 10 minutes at casual speed. If you want it longer, raise `priceScale` in `config/economy.ts` (default 1 = prices exactly as written in the data files) to scale every tool and helper price at once.

### Two counters

`clicks` (spendable) and `lifetime` (stats and achievements).

### 5b. Encounter chance (v1 values carried over)

Only after buying Lightbulb, never in the Act 1 view of Act 2, and never again once Noyah is beaten. Not saved across reloads. Resets on a loss.

- Start 1%, step +0.25% per tap, cap 10%, guaranteed (pity) at 120 taps. Values are percent.

Recheck notes:

- With these numbers the encounter usually fires about 20 taps after buying the Lightbulb (median). The cap is hit at tap 36, so the pity at 120 is almost never reached.
- Fine if you want a quick surprise. For a slow dread, try start 0.2%, step 0.1, cap 5, pity 200.

### 5c. Number format

- Below 1,000: whole number.
- Suffixes: K, M, B, T, Qa, Qi, Sx, Sp, Oc, No, Dc, then aa, ab, ... up to av (the list ends where the 1e100 clamp is).
- Clicks are stored as decimals and shown rounded down.
- Three significant digits: 1.23K, 12.3K, 123K.
- Overflow guard: `clicks` and `lifetime` are clamped at 1e100 and shown as "MAX". This keeps numbers well below the point where JavaScript turns into Infinity.

### 5d. Other Act 1 rules

**Pre-boss VN:** plays in full the first time, skippable on retries. Maau turns Yohan into Noyah on purpose. On a win, Noyah is knocked out and turns back into Yohan (not killed).

**The 67,000 goal:** counts spendable clicks. Reaching 67,000 at any moment triggers it once, and it stays unlocked even if you spend afterward (latched). It shows as a pop-up and one notification, and it does not force anything: the player can keep grinding and start the event from the Events tab when ready. The goal only exists after the Noyah fight is won. If a player reaches 67,000 before that, nothing pops up and nothing shows in the Events tab. Once the Noyah event is done, the goal appears, and if the balance is already 67,000 or more it triggers right away.

Note: the Hospital Rose costs 32,000, so a player who buys it needs to earn 67,000 again after buying. That is fine, but it is worth knowing when tuning.

## 6. Act 2: the hub

- 5 places on screen, one chapter each. The 5th starts locked.
- Each chapter is a VN with one bond choice. Right pick = bond +1 and the place locks as done. Wrong pick = Facty reacts, the chapter ends as a loss, the place stays open, and you replay that chapter from its start.
- All 4 won opens the 5th place: the reveal, then EvilMaau's story, then the real Maau and the boss.
- After a boss loss, the four finished places stay locked and only the boss place is open (no replaying the others).

## 7. Bosses

### Boss engine

A boss definition holds: name, music, BPM, beat offset, phases (HP, time limit, rules), heal cap, text lines, sounds. The engine runs the cycle and the mini-game rounds. Timers use real timestamps.

**BPM clock:** each boss song has its own `bpm` and `offset` (where beat 1 lands). Limits can be set in beats or bars so they stay in sync with the song.

### Noyah

Starting numbers come from v1 (the Yohan fight) and get tuned.

| | Phase 1 | Phase 2 |
| --- | --- | --- |
| HP | 3,000 | 4,000 |
| Time limit | 40 s | 60 s |
| Safe window | 4 to 6 s | 3 to 5 s |
| Orange warning | 1 s | 0.5 s |
| Red (do not click) | 2 to 3 s | 2 to 3 s |
| Rules | safe (hit), orange warning, red (clicking heals) | same cycle plus a random block event |
| Block event | none | A screen covers the attack area. Click 3 scattered buttons to unlock attacking again. Timer keeps running. Rare (about every 8 to 12 s), tunable. |

Shared: damage per hit 25, heal per wrong click 50. Song tempo 120 BPM (spikes and Noyah bop once per beat).

Recheck notes (worth a playtest):

- Phase 1 needs 120 hits. You can only attack about 60% of the time, so that is roughly 5 taps per second during safe windows. Phase 2 needs 200 hits at about 57% attack time, roughly 6 taps per second. That is hard for casual phone players, and one wrong click undoes 2 hits.
- The new block event takes attack time away in phase 2.
- Suggestion: damage 30, or phase 2 HP 4,000, or phase 2 time 70 s. Pick after the first playtest. A debug readout of "needed taps per second" will help.
- **Boss damage is fixed** (the config number), not tied to your tool's power, so the 1,200 Lightbulb and the 32,000 Rose fight the same (confirmed).
- At 120 BPM one beat is 0.5 s. The orange warning at 0.75 s lands off the beat. Suggestion: orange = 2 beats = 1.0 s in phase 1, so the warning matches the music. Timings stay in seconds in config, with an option to write them in beats.
- Dialogue keys are renamed from Yohan to Noyah. The line text is kept as is (typos like "chalenge" included, since they read as voice).

### EvilMaau

Has its own song and BPM.

**Phase 1:** spam click. At half HP, play random mini-game rounds, each lasting 2 to 4 bars (random).

**Phase 2:** random mini-game rounds with the list below, each ends by count limit or time cap.

| Mini-game | How it works | Limit | Result |
| --- | --- | --- | --- |
| Spam click | Tap as before | time cap | each tap damages |
| Whack-a-mole | 9 holes, tap moles | Phase 1: bars. Phase 2: click count (e.g. 10), plus a time cap | each hit damages |
| Pop-ups | Close all pop-ups, then tap EvilMaau in the center | Phase 2: 5 hits on EvilMaau, plus time cap | the center hit damages like spam |
| Dodge (Phase 1 only) | 3 or more vertical lanes, left and right buttons below, dodge falling objects | bars | hit = heals EvilMaau, dodged object = small chip damage |
| Math quiz (Phase 2 only) | 4 answer buttons: 1 correct, 2 wrong, 1 obviously wrong decoy shown as a random image (picked from a folder, or reusing images already in public/; a shiny 67 button is also allowed) | time cap, then skip | correct = damage, wrong or decoy = heal |
| Alternate buttons (Phase 2 only) | Left and right buttons. After you press one, that side locks and the other opens (shown visually) | 10 clicks, plus time cap | each press = half damage, so a left + right pair = one full hit |

**Mini-game rules**

- Every mini-game has a cap so AFK cannot stall the fight.
- Round order uses a shuffle bag: every game appears once before any repeats, never the same twice in a row.
- Mobile friendly: big tap targets, no keyboard typing.
- Damage numbers get set after the songs exist.

### Transition card

Between mini-games: a flat color card with the NAME of the next gameplay in text, plus an analog TV channel-change sound. Pure CSS (no webp file). Length: about one beat by default (the text needs time to be read), at least 0.4 s, tunable. With reduced motion on, it is a flat card with no flicker.

## 8. Replay, Gallery, achievements

- **Gallery** (in the phone): seen VN scenes, endings and bosses. Anything seen can be replayed.
- **Replay rule:** replay never changes story progress, clicks, bond, event state or stats. The only things a replay may write are achievements and the Gallery seen marks.
- **Achievement rule:** every achievement must be earnable and never missable. Story and ending achievements can be earned by replay. Click-based ones are earned in the clicker, which is always reachable.
- Starting list (placeholders): First Tickle (1), 6-7 (67 total clicks), Warming Up (100), Foot Fanatic (1,000), Tickle Legend (10,000), Owned Everything, Perfect Phase, Beat Noyah, Beat EvilMaau, plus one per ending.

## 9. Notifications

- New achievement and new event unlocked show a pop-up. Finishing an event does not.
- Story events (67,000 reached, Act 3, sequel) use a bigger pop-up. Achievements use a small toast.
- While a VN, boss or cutscene is running, notifications wait in a queue and show when you are back at a base state. The phone shows a badge for unread items.

## 10. Save data

Stored in localStorage under a new key (`ffts2-save`), with a `version` number and small migration steps for later updates. Saved debounced, every few seconds, and on unload.

Fields (design level):

- version, act, last base view (clicker or hub)
- clicks (spendable), lifetime
- items owned and equipped, click modifier level, helpers owned (list of ids)
- events (each: hidden, new, available, done), plus story flags (e.g. goal reached, Noyah beaten, Facty freed)
- bond: won chapters and lost attempts
- Gallery seen list, endings seen
- achievements
- stats (attempts, wins, best times, wrong attacks, best CPS, perfect phases)
- settings: master, music and SFX volume, trail on/off, numbers on/off

Separate small flags (like v1): boss live and VN live, used to detect a refresh mid-layer. Export/import/reset stay in Settings.

## 11. Code layout

```
src/
  core/        save, audio, input, layer manager, bpm clock, notifications, number format, content loader
  config/      economy.ts, encounter.ts, noyah.ts, evilmaau.ts, audio.ts, hotspot.ts, paths.ts, ui.ts, vn.ts
  data/
    items/        one file per item (feather.ts, brush.ts, ...) plus order numbers
    upgrades/     click-modifier.ts
    helpers/      one file per helper (helper-hands.ts, roomba-pal.ts, ...)
    lines/        facty.ts, noyah.ts, maau.ts (one line per row)
    characters/   one file per character (id, shown name, default slot, expression images). shaded.ts has name '???'
    bosses/       noyah.ts, evilmaau.ts
    minigames/    one file per mini-game definition
    events/       one file per event
    achievements/ one file per achievement
    scenes/       one plain text VN script per chapter, named like hub-1.vn.txt
  layers/      cutscene, vn, boss, transition
  scenes/      clicker, hub
  minigames/   spam, whack, popups, dodge, math, alternate
  ui/          phone, shop, gallery, settings, toasts
  debug/       debug panel
docs/          FFTS2-design.md, FFTS2-roadmap.md, FFTS2-code.md, FFTS2-docs.md
vercel.json    rewrite everything to index.html
```

An item file looks like this (one entry, short lines):

```ts
export default defineItem({
  id: 'feather',
  order: 1,
  name: 'Feather',
  power: 3,
  price: 25,
  tier: 'early',
  // act_req: 3,   // optional. Missing = unlockable from Act 1
  img: '/images/items/feather.png',
  desc: 'Light, fluffy, deeply unfair.',
})
```

Adding an item = adding one file. The shop, the save and the Owned Everything achievement pick it up automatically.

## 12. VN script format

Plain text scripts (not JSON), one file per chapter or scene in `src/data/scenes/`, named like `hub-1.vn.txt`. They are bundled as raw text and parsed by a small parser when the game starts. A "check all scripts" button in the debug panel lists errors with file name and line number (for example "unknown character Maaau, hub-1.vn.txt line 14"). Lines starting with `#` are comments. Indentation is ignored; blocks end with end words.

### Positions

`offleft`, `left`, `midleft`, `center`, `midright`, `right`, `offright`. `show` places a character at once (no spot: center if not on screen); `move` and `hide @spot` slide. A character stays where it last was and keeps its last expression, so most lines are only `Speaker: "text"`. On phones at most 3 characters are drawn at once; extras shrink or stack.

### Commands

```txt
# comment
label start
jump start

bg hub-1
music music-vn
sfx beep

show Maau @offleft [happy] fadein
move Maau @center
hide Maau fadeout
hide Maau @offright        # slides out instead of fading

Facty: "text"
Maau: "stays where last placed, same expression"
narrator: "no portrait, no name box"
shaded: "name box shows ???"

choice:
option "Six seben":
  Facty: "wow you get it right"
  bond +1
option "Twenty one":
  Facty: "oh.., you got it wrong"
choiceend
Facty: "this shows no matter your pick"

setFlag metMaau
if metMaau then
  Facty: "hi again"
else
  Facty: "who are you"
ifend

fadeBlack on
fadeBlack off
shake
flash
startBoss noyah
win
lose
end
```

### Rules

- **Nothing blocks.** `show`, `move`, `hide`, `fadeIn`, `fadeOut`, `fadeBlack`, `shake`, `flash` and `sfx` all run while the next dialogue line is already showing. Example: `show Maau @offleft` followed by `Facty: "i wonder where maau"` shows Maau sliding in while Facty talks.
- **Tapping during a slide or fade** finishes it instantly and the player advances normally.
- **Slide time** is about 0.4 s, set in `config/vn.ts`.
- **Auto-dimming:** characters who are not speaking are drawn slightly darker. No command needed.
- **Speaker** is a character id. The name box shows the `name` from the character's data file. The shaded figure's file says `name: '???'`. After the reveal the script uses `evilmaau:` instead.
- **Quotes** around dialogue are optional. Use `\"` for a quote inside a line.
- **Choice blocks:** `choice:` ... `choiceend`. Each `option "text":` ends at the next `option` or at `choiceend`. Lines after `choiceend` play for every pick.
- **`if` blocks:** `if flag then` ... optional `else` ... `ifend`.
- **`fadeBlack on` / `fadeBlack off`** are quick. Dialogue keeps showing over the black, and characters are hidden until it is off.
- **Skip button** runs all effects instantly and stops at every choice.

### Chapter result (hub chapters only)

- The result is judged when `end` runs. If `bond +1` ran anywhere in that chapter, it is a win: bond goes up, the place locks, the story moves on.
- If `bond +1` never ran, it is a loss: the place stays open and the chapter replays from its start.
- `bond +1` counts only once per chapter.
- Optional `win` and `lose` end the chapter at once with that result.
- Only chapters started from a hub place are judged. Story VNs (the Noyah intro, the reveal, and so on) ignore bond.
- Saving happens when the chapter ends (never mid-chapter).

## 13. Debug panel (`?debug`)

Jump to any act, scene or hub chapter, give clicks, set flags, summon either boss or any single mini-game, skip timers, force the 67,000 event.

Step 1 has a small panel: give clicks, set act, show hotspot outline, force encounter, reset. The rest arrives with later steps.

No hotspot editor. The feet hotspot is set by hand in `config/hotspot.ts` (v1 values: left 31%, top 50%, width 95%). One tiny extra: a "needed taps per second" text readout during boss fights (easy to drop if you want).

## 14. Assets (all optional, missing files show placeholders)

Naming rule: lowercase, dashes or underscores, no spaces.

```
public/
  images/
    characters/   facty.png, facty.png, facty.png, facty.png,
                  facty-cardboard.png, maau.png, evilmaau.png, yohan.png, noyah.png, shaded-figure.png
    backgrounds/  click.png, hub.png, hub-1.png ... hub-5.png, vn-<name>.png, boss-<id>.png
    items/        one file per item, names as listed in section 5 (none.png, feather.png, boop.png, ...)
    minigames/    mole.png, popup.png, falling.png, decoys/ (folder of decoy images)
    feet.png      the clickable feet image (as in v1)
  sounds/
    idle.mp3, boss.mp3, click.wav, beep.wav, attack.wav, wrong.mp3, orange.wav, done.mp3  (the 8 from v1, same names)
    tv-channel.mp3, music-hub.mp3, music-vn.mp3, music-boss-noyah.mp3, music-boss-evilmaau.mp3,
    sfx-<minigame>-<name>.wav
```

- Tool and helper image filenames are listed in FFTS2-docs.md. Each data file has its own `img` line, so a mismatch is a one-line change.
- The item filenames you listed (boop.png, spaghetti.png, bat.png, usb.png, rose.png, ...) are kept exactly.
- Facty gets 4 expressions; the exact names are set when the VN scripts are written.

## 15. Build order

1. DONE (Dec 19, 2026): Core + clicker (v1 gameplay, now data-driven), new save, phone panel, notifications, start card.
2. Layer manager, cutscene, VN engine, Act 1 story scenes.
3. Boss engine + Noyah (with the block event).
4. Hub + 4 chapters + bond + reveal.
5. Mini-game modules + EvilMaau.
6. Gallery, replay, achievements, Act 3 placeholder.
7. Polish and tuning.

Each step ends with a zip of changed files plus the updated FFTS2 md files (roadmap and code always, design and docs when they changed).

## 16. Still needed from you or your friend

No blockers for step 1. These are needed in later steps:

- The 4 Act 2 chapters: places, the choice in each, what Facty likes.
- VN scripts and dialogue (draft story exists, treat as draft), written in the format of section 12.
- Boss songs and BPMs (for limits and damage tuning).
- Final helper names and any art for them.
- Hotspot: confirm what the v1 numbers (left 31, top 50, width 95) meant. Step 1 reads them as a top-left corner plus size, with an added height of 30.
- What the Act 3 clicker does (default: bosses off, items and upgrades keep working).
- Noyah image (separate from yohan.png).
- Per-item `act_req` values if you want any item locked to Act 3 (none set for now).

## 17. Working with the code chat

- Start a new chat by sending FFTS2-roadmap.md, FFTS2-code.md and FFTS2-design.md (add FFTS2-docs.md when assets or tuning matter). No zip is needed.
- The chat reads the roadmap first, then the code file, then the design sections for the next step. It asks questions before coding and waits for "go".
- Before editing an existing file, the chat asks for that exact file instead of rewriting it from memory.
- Each step ends with a zip of changed files and updated FFTS2 md files. The roadmap and code files are always refreshed.
- Setup stays as built: Vite 6, TypeScript, Tailwind CSS v4, lucide, `@fontsource/open-sans`, npm, Vercel with the rewrite from section 1.

## Revision 6 (Dec 22, 2026), overrides older text

- Hub chapters can be played in any order. A loss stays open, a win locks it. The last place opens after all other chapters are won.
- The phone's Act tab switches between Clicker (Act 1) and Hub once Act 2 has started.
- On touch devices the player is asked once whether to use landscape (hub, story scenes, fights). Saying no lists the limits. It can be changed in Settings.
- The clicker stays upright. A notice and short delay come before a fight turns the screen.

### Maybe list (not decided)

- More or different chapters.
- Story changes and extra cameos. The scene files are the source for the story.

## Step 5a additions (Dec 23, 2026)

- VN command `cg <name>` / `cg off`: hides background and characters behind an event picture, dialogue box slightly see-through, contain in portrait.
- Map icons are PNGs with a lucide fallback.
- EvilMaau (5b): the player loses by time limit.

## Fixes after playtest (Dec 23, 2026), overrides older text

- Phase 1: 3,000 HP, 100 s. It cannot be cleared before 3 mini-games are finished (HP stops at 10%).
- Landscape VN is a 16:9 stage. Plain backgrounds, no bubbles.

## Step 5b choices (Dec 23, 2026)

- Phase 1: 2,000 HP, 75 s. Phase 2: 3,000 HP, 100 s. Damage 25, heal 50, dodge chip 5, math answer 6 hits.
- The phase clock pauses during transition cards, which show a one-line how-to.
- A retry plays a short scene, not the whole reveal.
