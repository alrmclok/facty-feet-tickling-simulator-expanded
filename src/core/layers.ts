// Layer manager (minimal in step 1). Later steps add cutscene, VN, boss and transition layers.
// While any layer is open, the game is not at a base state and notifications wait in a queue.
import { bus } from './bus'

const stack: string[] = []

// Separate small flags (like v1) used to detect a refresh in the middle of a layer.
const BOSS_FLAG = 'ffts2-boss-live'
const VN_FLAG = 'ffts2-vn-live'

export const layers = {
  isBase: () => stack.length === 0,
  push(name: string) {
    stack.push(name)
    bus.emit('layers')
  },
  pop() {
    stack.pop()
    bus.emit('layers')
  },
  setBossLive(on: boolean) {
    on ? localStorage.setItem(BOSS_FLAG, '1') : localStorage.removeItem(BOSS_FLAG)
  },
  setVnLive(on: boolean) {
    on ? localStorage.setItem(VN_FLAG, '1') : localStorage.removeItem(VN_FLAG)
  },
  /** Called at boot: a leftover flag means the page was refreshed mid-layer. */
  consumeRefreshFlags(): { boss: boolean; vn: boolean } {
    const r = {
      boss: localStorage.getItem(BOSS_FLAG) !== null,
      vn: localStorage.getItem(VN_FLAG) !== null,
    }
    localStorage.removeItem(BOSS_FLAG)
    localStorage.removeItem(VN_FLAG)
    return r
  },
}
