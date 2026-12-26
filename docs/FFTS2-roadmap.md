# FFTS2 roadmap (FFTS2-roadmap.md)

Read this first. It says where the project is. Then read FFTS2-code.md (what exists), then the FFTS2-design.md sections for the next step.

## Rules for the chat

1. Design first: ask what needs to be settled, and write no code until the user says "go".
2. Before editing an existing file, ask the user to paste that exact file. Do not rewrite it from memory.
3. Deliver a zip of changed files with the `/docs` folder. README.md may be replaced when it changes.
4. Never generate images, SVG or other costly assets unless explicitly asked. Use CSS placeholders.
5. At the end of every step: update this roadmap, regenerate FFTS2-code.md with `python3 tools/gen-code-doc.py` (it reads the real source), and update FFTS2-design.md and FFTS2-docs.md if they changed.
6. If anything in an older message or file conflicts with this roadmap or the design's "Revision 5" section, those win.

## Handoff (Dec 24, 2026) - read this first

This section is newer than the table and notes below.

- Done and tested by the user from start to end: Act 1, Act 2, EvilMaau.
- Delivered, still needs test: step 6 gallery and achievements (if not yet checked), Credits tab (names in src/data/credits.ts), music pass, pop-up reactions.
- Now: step 7, tuning and assets.
- Characters are .webp on a 752x1200 canvas. Facty has one image and is they/them.
- Bosses are 165 bpm; phase 1 intro is 8.727 s, phase 2 is 3.636 s (user's edit in layers/boss.ts; keep it, ask for the file before editing).
- Boss MIDI: onlinesequencer.net/3331511, credited, permission not confirmed; user has a backup.
- Ideas not requested: CG gallery section, music-bedroom lines in evilmaau-retry.
- Share preview: public/og.png exists, so the og:image tag in index.html must point to og.png.

## Where we are

Last updated: Dec 23, 2026 (step 5a written, needs playtest). The design's "Revision 6" wins over older text.

| Step | What | Status |
|---|---|---|
| 1 | Core + clicker, new save, phone panel, notifications, start card | Done (v2.0.0) |
| 1b | UI rework to the v1 Frutiger Aero look (full-screen stage, bottom tool carousel, glass sheets) | Done |
| 2 | Layer manager, cutscene, VN engine, Act 1 story scenes | Done |
| 3 | Boss engine + Noyah (with the block event) | Done |
| 4 | Hub + 4 chapters + bond + reveal | Done (dialogue polish left, not blocking) |
| 5a | CG command, map icons, fight backgrounds | Written, needs test |
| 5b | Mini-game modules + EvilMaau (loses by time limit) | Written, needs test |
| 6 | Gallery, replay, achievements, Act 3 placeholder | Not started |
| 7 | Polish and tuning | Not started |

## What step 1 delivered

- UI rework (1b): the click screen is full-screen like v1. Counter and Shop / Phone / gear buttons top-left, Facty in the middle, tool carousel at the bottom (tap to equip or buy). Shop (Tools, Upgrades, Helpers) and Phone are glass sheets over a scrim. Look is Frutiger Aero made only from CSS: glossy blue buttons, frosted glass, sky gradient with bubbles. A background image is optional (`public/images/backgrounds/click.png`).
- Start card, 404 card, secret path check (`/`, `/index.html`, `/ForMaau;lgbtq.com`).
- Tap the feet: tool trail, floating numbers, pop animation, click sound.
- Shop (Tools, Upgrades, Helpers), passive income, click modifier.
- Phone panel: Events, Achievements, Settings. Gallery and Act tabs exist but are disabled.
- Achievements: First Tickle, 6-7, Warming Up, Foot Fanatic, Tickle Legend, Owned Everything.
- Notification queue (toast, badge), save system (export, import, reset, migrations), debug panel at `?debug`.
- Verified by type check, production build and a headless browser run (buy, hire, save, reload, 404, secret path).

## What step 2 delivered

- VN engine (full script format), black-screen text, Act 1 scenes, Win/Lose placeholder fight, 67,000 goal, Go button, debug scene buttons.
- Decided: Maau transforms Yohan on purpose. Noyah is knocked out, not killed. Joke asides show on screen.
- Lines marked `# NEW` in the scripts are drafts to replace.
- Later: tune the hotspot.

## Stubs and known gaps

- Noyah balance and lines are untested drafts.
- A refresh mid-story returns to the clicker with nothing from that sequence saved (loss stats come with step 3).
- `defeat-noyah` event exists as `hidden`. The 67,000 goal event does not exist yet.
- `notify` supports `kind: 'big'` (larger toast) but nothing uses it yet. Story pop-ups (67,000, Act 3) are still to build.
- Not built: Gallery, Act switch, characters data, `config/vn.ts`, bosses, mini-games, other achievements (Perfect Phase, Beat Noyah, Beat EvilMaau, ending achievements).
- The v1 screenshot had a Stats button; step 1 has no stats screen, so the HUD has Shop, Phone and a gear (opens Phone on Settings).
- Hotspot values (left 31, top 50, width 95, height 30) are a guess at what the v1 numbers meant. At these values the box overflows the right side of the stage. Needs a check by the user.
- Item and helper image filenames were chosen by the chat (see FFTS2-docs.md). The user renames files or edits the `img` line if they differ.
- No Facty, feet or item images exist yet. Everything shows CSS placeholders, so the real art may need small CSS tweaks (stage size, hotspot).

## Decisions log (all applied in the design file)

- Prices are exactly the data-file numbers. `priceScale` default 1.
- Clicks are decimals, shown rounded down. Modifier also boosts helper income.
- Helpers earn by timestamp, no offline earnings, tick capped at 300 s.
- Number names end at `av`. 1e100 is MAX.
- Start card on every load unlocks audio. Autosave starts only after it is pressed.
- A bought tool is equipped right away.
- Test domain `ffts-test.alrm.my.id`, reuse the real domain after v2 is satisfying. v1 saves are ignored (new key `ffts2-save`).
- Docs are four md files only.

## Likely points to settle before step 2

These are suggestions from the end of step 1, not decisions.

1. Who writes the first VN scripts (the Noyah intro, the shaded figure scene)? The format is in design section 12. A short draft is enough to test the engine.
2. Pre-boss VN: is the Noyah transformation intended or an accident? (Still open in the design.)
3. Character data: which expressions exist for Facty, Maau, Yohan, Noyah and the shaded figure, and their default slots. Filenames follow design section 14.
4. How the `encounter` event starts the sequence: Maau and Yohan message VN, then shaded figure VN, then Noyah fades in (boss is step 3, so step 2 may end at a placeholder).
5. Layer API: `layers.push/pop` names, and what runs on refresh (flags `ffts2-vn-live`, `ffts2-boss-live`).
6. Cutscene (typed text on black) text source and timing.
7. Whether `config/vn.ts` values (slide 0.4 s, dimming amount, typing speed) need tuning knobs now.
8. Debug panel additions for step 2 (jump to scene, check all scripts button).

## Open questions from the design (needed in later steps)

- The 4 Act 2 chapters: places, the choice in each, what Facty likes.
- Boss songs and BPMs.
- Final helper names and any helper art.
- What the Act 3 clicker does (default: bosses off, items and upgrades keep working).
- Noyah image (separate from yohan.png).
- Per-item `act_req` values (none set so far).

## Fixes before step 6 (needs test)

- Shorter tap guard between chained scenes; 16:9 landscape VN; EvilMaau phase 1 is 3000 HP / 100 s with 3 mini-games required; bubbles removed.
- Changed: style.css, layers/vn.ts, layers/boss.ts, config/vn.ts, data/bosses/evilmaau.ts.
- FFTS2-code.md needs regenerating.

## Step 5a notes

- Changed: vnParse.ts, layers/vn.ts, layers/boss.ts, config/vn.ts, config/ui.ts, core/content.ts, ui/hub.ts, style.css.
- FFTS2-code.md still needs regenerating: `python3 tools/gen-code-doc.py`.

## Step 5b notes

- Numbers in `src/data/bosses/evilmaau.ts` are untested. New scenes (retry, win, lose) are drafts marked `# NEW`.
- The clock pauses on transition cards. A math answer is worth 6 hits.
- Winning sets Act 3 and shows two pop-ups. Gallery and achievements are step 6.

## After 5b

- 5a and 5b playtested: fine.
- Characters moved to WebP; boss.ts now loads `.webp`.
- Pop-up mini-game restyled as retro and shady ads (needs test).
- Next: step 6. FFTS2-code.md needs regenerating.

## Step 6 (written, needs test)

- Gallery (Story, Bosses, Endings; locked show ???), replay without progress or stat changes, 4 new achievements, Act 3 clicker label. This replaces the "Gallery not built" notes above.
- New: src/ui/gallery.ts. Changed: core/story.ts, ui/phone.ts, config/ui.ts.
- Next: playtest, then step 7. Regenerate FFTS2-code.md.

## Credits tab (needs test)

- Phone has a Credits tab; entries are in src/data/credits.ts (placeholders to fill). Changed: ui/phone.ts.

## Music pass (needs test)

- Crossfade, hub track, music off, pitch. Scenes edited: reveal, evilmaau-win.

## Pop-up hit effect

- Replaces the bubble reactions noted above: a pop-up game hit now only uses the normal boss flash (no dialogue, no shake). Needs test.

## Start screen and card art (needs test)

- Full-screen start with optional backgrounds/start.webp (16:9, 1600x900). Mini-game cards take optional minigames/<id>.webp (4:3, 800x600): spam, whack, popups, dodge, math, alternate.
- Not coded yet: wrong-press flash and shake, orange/red warnings, moving pop-ups in phase 2, UI overhaul.

## UI overhaul, zip 1: fights (Dec 25, 2026, needs test)

- Noyah tape warnings and glow, wrong-press flash and shake, trailing HP bar, red-black fight theme, drifting ads in phase 2, 44px close button.
- All literal colors in style.css are now variables in :root (fight colors and timings are named; the rest are --c-<value>).
- Changed: src/layers/boss.ts, src/minigames/popups.ts, src/style.css.
- Next: zip 2 (start, 404, clicker, shop, phone, story, hub, toasts).

## UI overhaul, zip 2 (Dec 25, 2026, needs test)

- Tapes are always horizontal (top and bottom of the arena), stay through red, red dims the screen; new optional sounds/open.wav when tapping reopens.
- TV card follows its picture ratio. CG always contain. No pulsing Start. Restyled clicker, sheets, toasts, story, hub, 404. Color variables renamed by screen.
- Phase 2 intro is 3.636 s (confirmed; older 2 s note is wrong). Pronouns: Facty they/them, Maau and EvilMaau he/him.

- Follow-up: desktop (900px+ wide) shows the tape left and right; pop-up ads follow their picture ratio (no crop). Needs test.

- Added (needs test): fight pause on hidden tab, asset loading bar after Start (list built by vite.config.ts; restart dev server after adding files), result screen with Retry, "Reduce shaking and flashing" setting, wrong-press vibration.

- Added (needs test): muffled music on red, screen-edge tint (glow under Noyah removed), boss entrance with name, damage numbers and sparks, desktop tape on window edges.

- Changed (needs test): sparks removed, click counter back to original, status pill hidden (screen readers only), intro dim + fuse + 3-2-1 + TAP!/GO!, result screen music muffled.

- VN expressions (needs test): <name>-<expr>.webp in images/characters, sticks until changed, resets on a new scene, bg change or re-show after hide; missing file or [neutral] shows the base.

- Backgrounds are now click/boss-noyah/boss-evilmaau with -mobile and -desktop .png (rename the old ones). STOP fades out on reopen. Docs updated. Needs test. Design doc not edited.

## VN positions and characters (Dec 26, 2026, needs test)

- `show` places at once (no spot: center if not on screen). `move` and `hide @spot` slide. Character slots removed.
- Characters live in one file, src/data/characters.ts (run `python3 tools/merge-characters.py` once).
- New: `python3 tools/list-items.py [items|helpers]` lists entries by order.
- FFTS2-code.md needs regenerating.

- `fadeBlack` now fades (needs test). Time: `fadeMs` in src/config/vn.ts.
