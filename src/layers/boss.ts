import { createElement, OctagonX, TriangleAlert } from 'lucide'
import { audio } from '../core/audio'
import type { BossDef, GameId } from '../core/define'
import { layers } from '../core/layers'
import { setFight } from '../core/orient'
import { changed, state } from '../core/state'
import { miniGames } from '../minigames'
import { watchBackground } from '../ui/background'
import { gameImg, h } from '../ui/dom'

type Mode = 'intro' | 'safe' | 'orange' | 'red' | 'card' | 'game'

const rand = ([a, b]: number[]) => a + Math.random() * (b - a)
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]
const MIN_GAMES = 3 // mini-games to finish before an opening-spam phase can be cleared
const FLOOR = 0.1 // HP share the boss keeps until then
const LABEL = { intro: 'Get ready', safe: 'TAP!', orange: 'Careful..', red: 'DO NOT TAP', card: 'Next..', game: 'GO!' }

// Noyah's warning tape: CSS picks the warning or stop label and the direction
const tape = (side: 'a' | 'b') => {
  const item = () =>
    h('span', { class: 'tape-item' },
      h('span', { class: 'tape-warn' }, createElement(TriangleAlert), 'WARNING'),
      h('span', { class: 'tape-stop' }, createElement(OctagonX), 'STOP'),
    )
  const run = h('div', { class: 'tape-run' }, ...Array.from({ length: 24 }, item))
  return h('div', { class: 'boss-tape ' + side, 'aria-hidden': 'true' }, h('div', { class: 'tape-move' }, run))
}

/** Runs a boss fight. Resolves true on a win. `only` is for testing one mini-game. */
export function playBoss(boss: BossDef, only?: GameId): Promise<boolean> {
  const lines = boss.lines
  const debug = new URLSearchParams(location.search).has('debug')
  const title = h('div', { class: 'boss-name' })
  const fill = h('div', { class: 'boss-fill' })
  const trail = h('div', { class: 'boss-trail' })
  const bar = h('div', { class: 'boss-bar' }, trail, fill)
  const wrongFlash = h('div', { class: 'boss-wrong' })
  const stats = h('div', { class: 'boss-stats' })
  const need = h('div', { class: 'boss-need' })
  const say = h('div', { class: 'boss-say' })
  const status = h('div', { class: 'boss-status', 'aria-live': 'polite' })
  const target = h(
    'button',
    { class: 'boss-target', type: 'button', 'aria-label': 'Attack ' + boss.name },
    h('div', { class: 'boss-bop' }, gameImg(`/images/characters/${boss.id}.webp`, boss.name, 'boss-img')),
  )
  const blocker = h('div', { class: 'boss-block' })
  const stage = h('div', { class: 'mg' })
  const card = h('div', { class: 'mg-card' })
  const arena = h('div', { class: 'boss-arena' }, target, stage, blocker, card, tape('a'), tape('b'))
  const root = h(
    'div',
    { class: 'boss' },
    h('div', { class: 'boss-spikes' }),
    h('div', { class: 'boss-top' }, title, bar, stats, need),
    say,
    arena,
    status,
    h('div', { class: 'boss-fuse', 'aria-hidden': 'true' }),
    h('div', { class: 'boss-dim' }),
    h('div', { class: 'boss-edge' }),
    h('div', { class: 'boss-slam', 'aria-hidden': 'true', text: boss.name }),
    wrongFlash,
  )
  root.style.setProperty('--beat', 60 / boss.bpm + 's')
  root.style.setProperty('--offset', boss.offset + 's')

  return new Promise((resolve) => {
    let index = 0
    let hp = 0
    let mode: Mode = 'intro'
    let modeEnd = 0
    let phaseEnd = 0
    let blockAt = Infinity
    let blocked = 0 // buttons still to press
    let wrong = 0
    let started = performance.now()
    let pausedAt = 0
    let over = false // the result screen is up
    let timer = 0
    const now = () => performance.now() / 1000
    const phase = () => boss.phases[index]
    const rounds = () => !!phase().games
    let game: GameId | null = null
    let stopGame = () => {}
    let round = 0 // stale callbacks from an old round are ignored
    let bag: GameId[] = []
    let played = 0 // finished mini-games in this phase

    // damage numbers where the finger landed
    let spot = { x: 0, y: 0, at: -1000 }
    root.addEventListener('pointerdown', (e) => (spot = { x: e.clientX, y: e.clientY, at: performance.now() }), true)
    const pop = (text: string, kind: 'dmg' | 'heal') => {
      if (performance.now() - spot.at > 150) return // not caused by a tap
      const el = h('div', { class: 'boss-pop ' + kind, 'aria-hidden': 'true' }, h('b', { text }))
      el.style.left = spot.x + 'px'
      el.style.top = spot.y + 'px'
      root.append(el)
      window.setTimeout(() => el.remove(), 600)
    }

    // big word in the middle: 3, 2, 1, TAP! or GO!
    const word = h('div', { class: 'boss-count', 'aria-hidden': 'true' })
    root.append(word)
    let counted = 0
    const slam = (text: string) => {
      word.textContent = text
      word.classList.remove('on')
      void word.offsetWidth
      word.classList.add('on')
    }

    const endGame = () => {
      round += 1
      stopGame()
      stopGame = () => {}
      stage.replaceChildren()
      card.classList.remove('on')
      root.classList.remove('mg-on')
    }

    // every game appears once before any repeats, never the same twice in a row
    const draw = (): GameId => {
      if (only) return only
      if (!bag.length) bag = [...phase().games!].sort(() => Math.random() - 0.5)
      if (bag.length > 1 && bag[0] === game) bag.push(bag.shift()!)
      return bag.shift()!
    }

    const nextRound = () => {
      if (mode === 'game') played += 1
      endGame()
      game = draw()
      const seconds = boss.mini!.card
      // optional picture per mini-game: public/images/minigames/<id>.webp
      const art = h('img', { class: 'mg-card-art', alt: '' })
      art.onerror = () => art.remove()
      art.src = `/images/minigames/${game}.webp`
      const text = h('div', { class: 'mg-card-text' }, h('b', { text: miniGames[game].name }), h('span', { text: miniGames[game].how }))
      // the TV box takes the picture's own shape, so nothing gets cropped
      const tv = h('div', { class: 'mg-tv' }, art, text)
      art.onload = () => tv.style.setProperty('--ratio', String(art.naturalWidth / art.naturalHeight))
      card.replaceChildren(tv)
      card.classList.add('on')
      audio.playSfx('tv')
      phaseEnd += seconds // the clock waits while the card is up
      setMode('card', seconds)
    }

    const startGame = () => {
      const cfg = boss.mini!
      const id = game!
      card.classList.remove('on')
      root.classList.toggle('mg-on', id !== 'spam')
      const byCount = !!phase().byCount
      const bar = 240 / boss.bpm
      setMode('game', byCount ? cfg.cap : Math.round(rand(cfg.bars)) * bar)
      const mine = ++round
      const live = (fn: () => void) => () => {
        if (mine === round) fn()
      }
      stopGame = miniGames[id].start({
        area: stage,
        cfg,
        byCount,
        hit: (share = 1) => live(() => damage(boss.damage * share))(),
        heal: live(() => heal()),
        chip: live(() => damage(cfg.chip)),
        done: live(() => nextRound()),
      })
    }

    const damage = (amount: number) => {
      const locked = !only && !!phase().spamUntil && played < MIN_GAMES
      const before = hp
      hp = Math.max(locked ? phase().hp * FLOOR : 0, hp - amount)
      if (before > hp) pop('-' + Math.ceil(before - hp), 'dmg')
      audio.playSfx('attack')
      target.classList.remove('hit')
      void target.offsetWidth
      target.classList.add('hit')
      if (hp === 0) clearPhase()
    }

    const heal = () => {
      pop('+' + Math.ceil(Math.min(boss.heal, phase().hp - hp)), 'heal')
      hp = Math.min(phase().hp, hp + boss.heal)
      wrong += 1
      if (!state.settings.calm) navigator.vibrate?.(60)
      state.stats.wrongAttacks += 1
      audio.playSfx('wrong')
      say.textContent = pick(lines.healed)
      // restart the red flash and shake
      root.classList.remove('wrong')
      void root.offsetWidth
      root.classList.add('wrong')
    }

    const setMode = (m: Mode, seconds: number) => {
      const reopened = mode === 'red' && m === 'safe' // tapping is allowed again
      const from = mode
      mode = m
      root.classList.toggle('go', from === 'intro' && m !== 'intro')
      if (m === 'intro') {
        counted = 0
        word.classList.remove('on')
        root.style.setProperty('--intro', seconds + 's')
      }
      if (m === 'game') slam('GO!')
      else if (m === 'safe' && from === 'intro') slam('TAP!')
      modeEnd = now() + seconds
      root.dataset.mode = m
      audio.muffle(m === 'red')
      if (m !== 'intro') root.classList.remove('enter')
      status.textContent = LABEL[m]
      if (m === 'orange') {
        audio.playSfx('orange')
        say.textContent = pick(lines.orange!)
      }
      if (m === 'red') {
        audio.playSfx('stop')
        say.textContent = pick(lines.red!)
      }
      if (m === 'safe') say.textContent = ''
      if (reopened) audio.playSfx('open')
      root.classList.toggle('reopen', reopened)
    }

    const startPhase = (i: number) => {
      endGame()
      game = null
      bag = []
      played = 0
      index = i
      hp = phase().hp
      wrong = 0
      blocked = 0
      blocker.replaceChildren()
      blocker.classList.remove('on')
      root.classList.toggle('p2', i > 0)
      title.textContent = `${boss.name} | Phase ${i + 1}`
      setMode('intro', i === 0 ? 8.727 : 3.636)
      root.classList.remove('enter')
      if (i === 0) {
        void root.offsetWidth // restart the entrance on Retry
        root.classList.add('enter')
      }
      say.textContent = pick(i ? lines.phase2 : lines.start)
      phaseEnd = modeEnd + phase().time
      const block = phase().block
      blockAt = block ? modeEnd + rand(block) : Infinity
    }

    // switching apps must not cost the fight: freeze every clock until Resume
    const panel = h('div', { class: 'boss-panel', role: 'dialog' })
    const button = (text: string, onclick: () => void, cls = 'btn big') => h('button', { class: cls, type: 'button', text, onclick })
    const show = (...kids: Node[]) => {
      panel.replaceChildren(...kids)
      root.append(panel)
      panel.querySelector('button')?.focus()
    }
    const resume = () => {
      const gap = now() - pausedAt
      modeEnd += gap
      phaseEnd += gap
      blockAt += gap
      started += gap * 1000
      pausedAt = 0
      panel.remove()
      root.classList.remove('paused')
      audio.resumeMusic()
    }
    const onHidden = () => {
      if (!document.hidden || pausedAt || over) return
      pausedAt = now()
      root.classList.add('paused')
      audio.pauseMusic()
      show(h('h2', { text: 'Paused' }), button('Resume', resume))
    }

    const finish = (won: boolean) => {
      if (over) return
      over = true
      audio.muffle(false)
      root.classList.remove('enter')
      window.clearInterval(timer)
      endGame()
      const secs = Math.round((performance.now() - started) / 100) / 10
      if (won && !only) {
        state.stats.wins += 1
        const best = state.stats.bestTimes[boss.id]
        if (!best || secs < best) state.stats.bestTimes[boss.id] = secs
      }
      if (!only && !state.gallery.includes('boss-' + boss.id)) state.gallery.push('boss-' + boss.id)
      if (only) return leave(won)
      changed()
      const best = state.stats.bestTimes[boss.id]
      root.dataset.mode = 'card'
      word.classList.remove('on')
      audio.muffle(true)
      show(
        h('h2', { text: won ? 'You win!' : 'You lost' }),
        h('p', { text: `Time: ${secs.toFixed(1)} s` }),
        h('p', { text: best ? `Best win: ${best.toFixed(1)} s` : 'No win yet' }),
        ...(won ? [] : [button('Retry', retry)]),
        button('Continue', () => leave(won), won ? 'btn big' : 'btn ghost'),
      )
    }

    const retry = () => {
      over = false
      panel.remove()
      root.classList.remove('wrong')
      state.stats.attempts += 1
      changed()
      started = performance.now()
      audio.stopMusic() // the track restarts so the beat lines up again
      audio.playMusic(boss.music)
      timer = window.setInterval(tick, 50)
      startPhase(0)
      tick()
    }

    const leave = (won: boolean) => {
      audio.muffle(false)
      document.removeEventListener('visibilitychange', onHidden)
      stopBackground()
      root.remove()
      layers.setBossLive(false)
      layers.pop()
      setFight(false)
      changed()
      resolve(won)
    }

    const clearPhase = () => {
      if (!wrong) state.stats.perfectPhases += 1
      if (index + 1 < boss.phases.length) startPhase(index + 1)
      else finish(true)
    }

    const block = () => {
      blocked = 3
      say.textContent = pick(lines.block!)
      blocker.classList.add('on')
      // one button per horizontal third, so they never overlap
      for (let i = 0; i < 3; i++) {
        const b = h('button', { class: 'btn', type: 'button', text: 'Unlock' })
        b.style.left = 4 + i * 32 + rand([0, 4]) + '%'
        b.style.top = rand([8, 75]) + '%'
        b.onclick = () => {
          b.remove()
          if (--blocked) return
          blocker.classList.remove('on')
          const next = phase().block
          blockAt = next ? now() + rand(next) : Infinity
        }
        blocker.append(b)
      }
    }

    const attack = () => {
      if (over || pausedAt || mode === 'intro' || mode === 'card' || blocked) return
      if (mode === 'red') heal()
      else damage(boss.damage)
    }

    const tick = () => {
      if (pausedAt) return
      if (mode === 'intro') {
        // count the last three beats of the music
        const n = Math.ceil((modeEnd - now()) / (60 / boss.bpm))
        if (n >= 1 && n <= 3 && n !== counted) slam(String((counted = n)))
      }
      const t = now()
      if (mode !== 'intro' && mode !== 'card' && t >= phaseEnd) return finish(false)
      const p = phase()
      if (rounds()) {
        // opening spam section: ends on HP, not on time
        const opening = mode === 'safe' && !only
        if (opening && hp <= p.hp * p.spamUntil!) nextRound()
        else if (mode === 'intro' && t >= modeEnd) {
          if (p.spamUntil && !only) setMode('safe', Infinity)
          else nextRound()
        } else if (mode === 'card' && t >= modeEnd) startGame()
        else if (mode === 'game' && t >= modeEnd) nextRound()
      } else if (t >= modeEnd) {
        if (mode === 'safe') setMode('orange', p.orange!)
        else if (mode === 'orange') setMode('red', rand(p.red!))
        else setMode('safe', rand(p.safe!))
      }
      if (mode === 'safe' && !blocked && t >= blockAt) block()
      const left = Math.max(0, mode === 'intro' ? phase().time : phaseEnd - t)
      const pct = (hp / phase().hp) * 100
      const before = parseFloat(fill.style.width || '0')
      if (pct !== before) bar.classList.toggle('healing', pct > before)
      fill.style.width = trail.style.width = pct + '%'
      stats.textContent = `HP ${Math.ceil(hp)} | ${left.toFixed(1)} s`
      if (debug && !rounds()) {
        const p = phase()
        const avg = (r: number[]) => (r[0] + r[1]) / 2
        const open = (avg(p.safe!) + p.orange!) / (avg(p.safe!) + p.orange! + avg(p.red!))
        need.textContent = `needs ${(hp / boss.damage / Math.max(1, left * open)).toFixed(1)} taps/s`
      }
    }

    target.addEventListener('pointerdown', attack)
    target.addEventListener('click', (e) => e.detail === 0 && attack()) // keyboard
    if (debug) {
      const skip = (text: string, fn: () => void) => h('button', { class: 'btn ghost small', type: 'button', text, onclick: fn })
      root.append(h('div', { class: 'boss-debug' }, skip('Clear phase', clearPhase), skip('Lose', () => finish(false))))
    }

    if (!only) state.stats.attempts += 1
    changed()
    layers.setBossLive(true)
    layers.push('boss')
    setFight(true)
    document.body.append(root)
    const stopBackground = watchBackground('boss-' + boss.id, (url) => {
      // the red gradient sits under the picture and stays if there is none
      root.style.backgroundImage = url ? `url('${url}'), var(--fight-bg)` : 'var(--fight-bg)'
    })
    audio.playMusic(boss.music)
    document.addEventListener('visibilitychange', onHidden)
    timer = window.setInterval(tick, 50)
    startPhase(0)
    tick()
  })
}
