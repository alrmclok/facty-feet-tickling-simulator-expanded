import { economy } from '../config/economy'
import noyahBoss from '../data/bosses/noyah'
import { playBoss } from '../layers/boss'
import { playScene } from '../layers/vn'
import { closeSheet } from '../ui/sheets'
import { audio } from './audio'
import { bus } from './bus'
import { resetEncounter } from './game'
import { layers } from './layers'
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

export function startEvent(id: string) {
  if (id !== 'free-facty' || state.events[id] === 'done') return
  void run(async () => {
    await playScene('facty-freed')
    state.flags.factyFreed = true
    state.events[id] = 'done'
    notify({ kind: 'big', title: 'Facty is free!', text: 'Act 2 arrives in a later update.' })
  })
}

function checkGoal() {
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
