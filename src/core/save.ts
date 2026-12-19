import { freshState, SAVE_VERSION, setState, state, type GameState } from './state'
import { bus } from './bus'

export const SAVE_KEY = 'ffts2-save'

// Migration steps for later updates: migrations[n] upgrades version n to n + 1.
const migrations: Record<number, (raw: Record<string, unknown>) => Record<string, unknown>> = {}

function migrate(raw: Record<string, unknown>): Record<string, unknown> {
  let v = typeof raw.version === 'number' ? raw.version : 1
  while (v < SAVE_VERSION) {
    const step = migrations[v]
    if (!step) break
    raw = step(raw)
    v += 1
    raw.version = v
  }
  return raw
}

/** Merge saved data over a fresh state so new fields always exist. */
function merge(raw: Record<string, unknown>): GameState {
  const base = freshState()
  const r = raw as Partial<GameState>
  return {
    ...base,
    ...r,
    events: { ...base.events, ...(r.events ?? {}) },
    flags: { ...(r.flags ?? {}) },
    bond: { ...base.bond, ...(r.bond ?? {}) },
    stats: { ...base.stats, ...(r.stats ?? {}) },
    settings: { ...base.settings, ...(r.settings ?? {}) },
    itemsOwned: r.itemsOwned?.includes('none') ? r.itemsOwned : ['none', ...(r.itemsOwned ?? [])],
    version: SAVE_VERSION,
  }
}

export function hasSave(): boolean {
  try {
    return localStorage.getItem(SAVE_KEY) !== null
  } catch {
    return false
  }
}

export function loadSave(): boolean {
  try {
    const text = localStorage.getItem(SAVE_KEY)
    if (!text) return false
    setState(merge(migrate(JSON.parse(text))))
    return true
  } catch (e) {
    console.warn('Save could not be read, starting fresh.', e)
    return false
  }
}

export function writeSave() {
  try {
    localStorage.setItem(SAVE_KEY, JSON.stringify(state))
  } catch (e) {
    console.warn('Save failed.', e)
  }
}

export function resetSave() {
  try {
    localStorage.removeItem(SAVE_KEY)
  } catch {
    /* ignore */
  }
  setState(freshState())
}

export function exportSave(): string {
  return JSON.stringify(state, null, 2)
}

export function importSave(text: string): boolean {
  try {
    const raw = JSON.parse(text)
    if (typeof raw !== 'object' || raw === null) return false
    setState(merge(migrate(raw)))
    writeSave()
    return true
  } catch {
    return false
  }
}

/** Debounced autosave (every few seconds after a change) and on page hide. */
export function startAutosave() {
  let dirty = false
  let timer = 0
  bus.on('change', () => {
    dirty = true
    if (!timer) {
      timer = window.setTimeout(() => {
        timer = 0
        if (dirty) {
          dirty = false
          writeSave()
        }
      }, 3000)
    }
  })
  const flush = () => {
    if (dirty) {
      dirty = false
      writeSave()
    }
  }
  window.addEventListener('beforeunload', flush)
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'hidden') flush()
  })
}
