import { economy } from '../config/economy'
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
  void run(async () => {
    const r = await playScene(p.id)
    if (p.final) notify({ kind: 'big', title: 'EvilMaau', text: 'The boss fight arrives in a later update.' })
    else if (r.bond || r.result === 'win') state.bond.won.push(p.id)
    else state.bond.lost += 1
  })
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
