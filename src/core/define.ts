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
