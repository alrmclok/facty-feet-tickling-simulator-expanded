import { economy } from '../config/economy'
import evilMaauBoss from '../data/bosses/evilmaau'
import noyahBoss from '../data/bosses/noyah'
import { playBoss } from '../layers/boss'
import { playScene } from '../layers/vn'
import { closeSheet } from '../ui/sheets'
import { audio } from './audio'
import { bus } from './bus'
import { places, type PlaceDef } from './content'
import { resetEncounter } from './game'
import { layers } from './layers'
import { askLandscape, fightNotice } from './orient'
import { notify } from './notifications'
import { writeSave } from './save'
import { changed, state } from './state'

let busy = false

/** Runs a story sequence: locks the clicker, then saves at the end. */
async function run(steps: () => Promise<void>) {
  if (busy || !layers.isBase()) return
  busy = true
  closeSheet()
  const screen = document.querySelector('.screen')
  screen?.setAttribute('inert', '')
  layers.setVnLive(true)
  layers.push('story') // keeps notifications waiting between scenes
  try {
    await steps()
    writeSave()
  } finally {
    layers.setVnLive(false)
    screen?.removeAttribute('inert')
    audio.playMusic('idle')
    busy = false
    layers.pop()
    changed()
  }
}

// Replays never change progress or stats. Only achievements and seen marks may stay.
export function replayScene(id: string) {
  void run(async () => {
    const flags = { ...state.flags }
    await playScene(id)
    state.flags = flags
  })
}

export function replayBoss(id: 'noyah' | 'evilmaau') {
  void run(async () => {
    const stats = { ...state.stats, bestTimes: { ...state.stats.bestTimes } }
    await fightNotice()
    await playBoss(id === 'noyah' ? noyahBoss : evilMaauBoss)
    // a first perfect phase still counts for its achievement
    if (!stats.perfectPhases && state.stats.perfectPhases) stats.perfectPhases = 1
    state.stats = stats
  })
}

const noyah = () =>
  run(async () => {
    await playScene('act1-alarm')
    await playScene('act1-shaded')
    await fightNotice()
    if (await playBoss(noyahBoss)) {
      await playScene('noyah-win')
      state.flags.noyahBeaten = true
      state.events['defeat-noyah'] = 'done'
    } else {
      await playScene('noyah-lose')
      if (!state.endings.includes('good')) state.endings.push('good')
      resetEncounter()
    }
  })

export const placeOpen = (p: PlaceDef) =>
  !p.final || places.filter((x) => !x.final).every((x) => state.bond.won.includes(x.id))

export function playPlace(p: PlaceDef) {
  if (!placeOpen(p) || state.bond.won.includes(p.id)) return
  if (p.final) return void run(evilMaau)
  void run(async () => {
    const r = await playScene(p.id)
    if (r.bond || r.result === 'win') state.bond.won.push(p.id)
    else state.bond.lost += 1
  })
}

async function evilMaau() {
  // after a first try, skip the long reveal
  await playScene(state.flags.revealSeen ? 'evilmaau-retry' : 'reveal')
  state.flags.revealSeen = true
  writeSave()
  await fightNotice()
  if (await playBoss(evilMaauBoss)) {
    await playScene('evilmaau-win')
    const first = !state.flags.evilBeaten
    state.flags.evilBeaten = true
    if (!state.endings.includes('true')) state.endings.push('true')
    state.act = 3
    state.baseView = 'clicker'
    if (first) {
      notify({ kind: 'big', title: 'Act 3', text: 'Act 3 is not made yet. Wait for an update!' })
      notify({ kind: 'big', title: 'Sequel?', text: 'Something else may be coming..' })
    }
  } else {
    await playScene('evilmaau-lose')
    if (!state.endings.includes('evilmaau')) state.endings.push('evilmaau')
  }
}

export function enterHub() {
  askLandscape(openHub)
}

function openHub() {
  state.act = 2
  state.baseView = 'hub'
  state.flags.actTwoReached = true
  state.events['act-two'] = 'done'
  closeSheet()
  audio.playMusic('idle')
  writeSave()
  changed()
}

export function startEvent(id: string) {
  if (state.events[id] === 'done') return
  if (id === 'act-two') return enterHub()
  if (id !== 'free-facty') return
  void run(async () => {
    await playScene('facty-freed')
    state.flags.factyFreed = true
    state.events[id] = 'done'
  })
}

function checkGoal() {
  if (state.flags.factyFreed && !state.flags.actTwoReached && state.events['act-two'] === 'hidden') {
    state.events['act-two'] = 'new'
    notify({ kind: 'big', title: 'Facty is free!', text: 'Open Events when you are ready for Act 2.' })
    changed()
  }
  if (!state.flags.noyahBeaten || state.flags.goalReached || state.clicks < economy.goalClicks) return
  state.flags.goalReached = true
  state.events['free-facty'] = 'new'
  notify({ kind: 'big', title: '67,000 clicks!', text: 'Open Events when you are ready.' })
  changed()
}

export function mountStory() {
  bus.on('encounter', () => {
    if (!state.flags.noyahBeaten && state.baseView === 'clicker') void noyah()
  })
  bus.on('change', checkGoal)
}
