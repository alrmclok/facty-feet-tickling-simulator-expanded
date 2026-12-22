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
  safe: number[]
  orange: number
  red: number[]
  block?: number[] // seconds between screen blocks
}

export interface BossDef {
  id: string
  name: string
  music: 'noyah'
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
