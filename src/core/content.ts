import type { AchievementDef, CharacterDef, EventDef, HelperDef, ItemDef, UpgradeDef } from './define'

// Every file in a data folder is found automatically and sorted by `order`.
function load<T extends { order: number }>(mods: Record<string, unknown>): T[] {
  return Object.values(mods)
    .map((m) => (m as { default: T }).default)
    .filter(Boolean)
    .sort((a, b) => a.order - b.order)
}

export const items = load<ItemDef>(import.meta.glob('../data/items/*.ts', { eager: true }))
export const helpers = load<HelperDef>(import.meta.glob('../data/helpers/*.ts', { eager: true }))
export const upgrades = load<UpgradeDef>(import.meta.glob('../data/upgrades/*.ts', { eager: true }))
export const achievements = load<AchievementDef>(
  import.meta.glob('../data/achievements/*.ts', { eager: true }),
)
export const events = load<EventDef>(import.meta.glob('../data/events/*.ts', { eager: true }))

export interface PlaceDef {
  id: string // also the scene file name
  order: number
  name: string
  final?: boolean
  img?: string // map icon, default /images/icons/<id>.png
  x: number // spot on the map, percent
  y: number
}
export const places = load<PlaceDef>(import.meta.glob('../data/places/*.ts', { eager: true }))

export const characters = Object.values(
  import.meta.glob('../data/characters/*.ts', { eager: true }),
).map((m) => (m as { default: CharacterDef }).default)

export const itemById = (id: string) => items.find((i) => i.id === id)
export const helperById = (id: string) => helpers.find((h) => h.id === id)
export const modifierUpgrade = upgrades.find((u) => u.id === 'click-modifier')
