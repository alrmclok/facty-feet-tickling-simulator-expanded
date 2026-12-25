import { audio } from '../core/audio'
import type { BossDef, GameId } from '../core/define'
import { layers } from '../core/layers'
import { setFight } from '../core/orient'
import { changed, state } from '../core/state'
import { miniGames } from '../minigames'
import { gameImg, h } from '../ui/dom'

type Mode = 'intro' | 'safe' | 'orange' | 'red' | 'card' | 'game'

const rand = ([a, b]: number[]) => a + Math.random() * (b - a)
const pick = (list: string[]) => list[Math.floor(Math.random() * list.length)]
const MIN_GAMES = 3 // mini-games to finish before an opening-spam phase can be cleared
const FLOOR = 0.1 // HP share the boss keeps until then
const LABEL = { intro: 'Get ready', safe: 'TAP!', orange: 'Careful..', red: 'DO NOT TAP', card: 'Next..', game: 'GO!' }

/** Runs a boss fight. Resolves true on a win. `only` is for testing one mini-game. */
export function playBoss(boss: BossDef, only?: GameId): Promise<boolean> {
  const lines = boss.lines
  const debug = new URLSearchParams(location.search).has('debug')
  const title = h('div', { class: 'boss-name' })
  const fill = h('div', { class: 'boss-fill' })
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
  const arena = h('div', { class: 'boss-arena' }, target, stage, blocker, card)
  const root = h(
    'div',
    { class: 'boss' },
    h('div', { class: 'boss-spikes' }),
    h('div', { class: 'boss-top' }, title, h('div', { class: 'boss-bar' }, fill), stats, need),
    say,
    arena,
    status,
  )
  root.style.setProperty('--beat', 60 / boss.bpm + 's')
  root.style.setProperty('--offset', boss.offset + 's')
  // a missing picture simply shows the red gradient under it
  root.style.backgroundImage = `url('/images/backgrounds/boss-${boss.id}.png'), radial-gradient(circle, #8c1220, #24040a 75%)`

  return new Promise((resolve) => {
    let index = 0
    let hp = 0
    let mode: Mode = 'intro'
    let modeEnd = 0
    let phaseEnd = 0
    let blockAt = Infinity
    let blocked = 0 // buttons still to press
    let wrong = 0
    const started = performance.now()
    const now = () => performance.now() / 1000
    const phase = () => boss.phases[index]
    const rounds = () => !!phase().games
    let game: GameId | null = null
    let stopGame = () => {}
    let round = 0 // stale callbacks from an old round are ignored
    let bag: GameId[] = []
    let played = 0 // finished mini-games in this phase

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
      card.replaceChildren(art, text)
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
      hp = Math.max(locked ? phase().hp * FLOOR : 0, hp - amount)
      audio.playSfx('attack')
      target.classList.remove('hit')
      void target.offsetWidth
      target.classList.add('hit')
      if (hp === 0) clearPhase()
    }

    const heal = () => {
      hp = Math.min(phase().hp, hp + boss.heal)
      wrong += 1
      state.stats.wrongAttacks += 1
      audio.playSfx('wrong')
      say.textContent = pick(lines.healed)
    }

    const setMode = (m: Mode, seconds: number) => {
      mode = m
      modeEnd = now() + seconds
      root.dataset.mode = m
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
      say.textContent = pick(i ? lines.phase2 : lines.start)
      phaseEnd = modeEnd + phase().time
      const block = phase().block
      blockAt = block ? modeEnd + rand(block) : Infinity
    }

    const finish = (won: boolean) => {
      window.clearInterval(timer)
      endGame()
      if (won && !only) {
        state.stats.wins += 1
        const secs = Math.round((performance.now() - started) / 100) / 10
        const best = state.stats.bestTimes[boss.id]
        if (!best || secs < best) state.stats.bestTimes[boss.id] = secs
      }
      if (!only && !state.gallery.includes('boss-' + boss.id)) state.gallery.push('boss-' + boss.id)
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
      if (mode === 'intro' || mode === 'card' || blocked) return
      if (mode === 'red') heal()
      else damage(boss.damage)
    }

    const tick = () => {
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
      fill.style.width = (hp / phase().hp) * 100 + '%'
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
    audio.playMusic(boss.music)
    const timer = window.setInterval(tick, 50)
    startPhase(0)
    tick()
  })
}
