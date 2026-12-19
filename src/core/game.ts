import { economy } from '../config/economy'
import { encounter as enc } from '../config/encounter'
import { achievements, helperById, helpers, itemById, items, modifierUpgrade } from './content'
import { bus } from './bus'
import { notify } from './notifications'
import { addClicks, changed, spend, state } from './state'

// ---------- values ----------
export const modifierMult = () =>
  1 + state.modLevel * (modifierUpgrade ? economy.modifier.bonusPerLevel : 0)

export const toolPower = () => itemById(state.equipped)?.power ?? 1

/** Clicks gained per tap. */
export const clickValue = () => toolPower() * modifierMult()

/** Clicks gained per second from all owned helpers. */
export const perSecond = () => {
  let share = 0
  for (const id of state.helpers) share += helperById(id)?.share ?? 0
  return share * clickValue()
}

export const scaled = (price: number) => Math.ceil(price * economy.priceScale)
export const itemPrice = (id: string) => scaled(itemById(id)?.price ?? 0)
export const helperPrice = (id: string) => scaled(helperById(id)?.price ?? 0)
export const modifierPrice = () =>
  Math.ceil(economy.modifier.basePrice * Math.pow(economy.modifier.growth, state.modLevel))

export const actOk = (actReq?: number) => state.act >= (actReq ?? 1)

// ---------- actions ----------
export function buyItem(id: string): boolean {
  const it = itemById(id)
  if (!it || state.itemsOwned.includes(id) || !actOk(it.act_req)) return false
  if (!spend(itemPrice(id))) return false
  state.itemsOwned.push(id)
  state.equipped = id // a new tool is equipped right away
  bus.emit('bought')
  changed()
  return true
}

export function equipItem(id: string) {
  if (!state.itemsOwned.includes(id)) return
  state.equipped = id
  changed()
}

export function buyHelper(id: string): boolean {
  const h = helperById(id)
  if (!h || state.helpers.includes(id) || !actOk(h.act_req)) return false
  if (!spend(helperPrice(id))) return false
  state.helpers.push(id)
  bus.emit('bought')
  changed()
  return true
}

export function buyModifier(): boolean {
  if (!spend(modifierPrice())) return false
  state.modLevel += 1
  bus.emit('bought')
  changed()
  return true
}

// ---------- encounter chance (step 1: logic only, fires an event) ----------
let encTaps = 0
export const encounterInfo = () => ({
  taps: encTaps,
  chance: Math.min(enc.cap, enc.start + enc.step * Math.max(0, encTaps - 1)),
})

export function encounterActive(): boolean {
  return (
    state.baseView === 'clicker' &&
    state.itemsOwned.includes('lightbulb') &&
    !state.flags.noyahBeaten &&
    !state.flags.actTwoReached
  )
}

export function resetEncounter() {
  encTaps = 0
}

function rollEncounter() {
  if (!encounterActive()) return
  encTaps += 1
  const { chance } = encounterInfo()
  if (encTaps >= enc.pityTaps || Math.random() * 100 < chance) {
    encTaps = 0
    console.info('[encounter] fired (the Noyah story arrives in a later build step)')
    bus.emit('encounter')
  }
}

/** One tap on the feet. Returns the clicks gained. */
export function tap(): number {
  const gained = clickValue()
  addClicks(gained)
  state.taps += 1
  rollEncounter()
  return gained
}

// ---------- passive income ----------
export function startTicker() {
  let last = Date.now()
  window.setInterval(() => {
    const now = Date.now()
    const dt = Math.min((now - last) / 1000, economy.maxTickSeconds)
    last = now
    const ps = perSecond()
    if (ps > 0 && dt > 0) addClicks(ps * dt)
  }, economy.tickMs)
}

// ---------- achievements ----------
export function checkAchievements() {
  let awarded = false
  for (const a of achievements) {
    if (state.achievements.includes(a.id)) continue
    if (a.check(state)) {
      state.achievements.push(a.id)
      notify({ kind: 'toast', title: 'Achievement: ' + a.name, text: a.desc })
      awarded = true
    }
  }
  if (awarded) changed()
}

export const totalBuyableTools = () => items.filter((i) => i.id !== 'none').length
export const totalHelpers = () => helpers.length
