import { audioCfg } from '../config/audio'
import { events } from './content'
import type { EventStatus } from './define'
import { bus } from './bus'
import { clamp } from './numberFormat'

export const SAVE_VERSION = 1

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
  settings: { master: number; music: number; sfx: number; trail: boolean; numbers: boolean }
}

export function freshState(): GameState {
  const evs: Record<string, EventStatus> = {}
  for (const e of events) evs[e.id] = e.initial
  return {
    version: SAVE_VERSION,
    act: 1,
    baseView: 'clicker',
    clicks: 0,
    lifetime: 0,
    taps: 0,
    itemsOwned: ['none'],
    equipped: 'none',
    modLevel: 0,
    helpers: [],
    events: evs,
    flags: {},
    bond: { won: [], lost: 0 },
    gallery: [],
    endings: [],
    achievements: [],
    stats: { attempts: 0, wins: 0, bestTimes: {}, wrongAttacks: 0, bestCps: 0, perfectPhases: 0 },
    settings: { ...audioCfg.defaultVolume, trail: true, numbers: true },
  }
}

export let state: GameState = freshState()

export function setState(s: GameState) {
  state = s
  changed()
}

// Change notifications are batched to one per animation frame.
let queued = false
export function changed() {
  if (queued) return
  queued = true
  requestAnimationFrame(() => {
    queued = false
    bus.emit('change')
  })
}

export function addClicks(amount: number) {
  if (!(amount > 0)) return
  state.clicks = clamp(state.clicks + amount)
  state.lifetime = clamp(state.lifetime + amount)
  changed()
}

export function spend(amount: number): boolean {
  if (state.clicks < amount) return false
  state.clicks -= amount
  changed()
  return true
}
