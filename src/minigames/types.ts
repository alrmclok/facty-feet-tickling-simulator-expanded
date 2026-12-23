import type { MiniCfg } from '../core/define'
import { h } from '../ui/dom'

export interface MiniCtx {
  area: HTMLElement // the game draws in here
  cfg: MiniCfg
  byCount: boolean // end after the count limit
  hit: (share?: number) => void // damage the boss, 1 = one full hit
  heal: () => void // a mistake
  chip: () => void // small damage
  done: () => void // the round is over
}

export interface MiniGame {
  name: string
  how: string
  start: (ctx: MiniCtx) => () => void // returns stop()
}

/** A button that reacts on touch-down and still works from a keyboard. */
export function tapButton(cls: string, text: string, fn: () => void) {
  const b = h('button', { class: cls, type: 'button', text })
  b.addEventListener('pointerdown', fn)
  b.addEventListener('click', (e) => e.detail === 0 && fn())
  return b
}

export const randomInt = (n: number) => Math.floor(Math.random() * n)
