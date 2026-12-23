import { h } from '../ui/dom'
import { tapButton, type MiniGame } from './types'

export const alternate: MiniGame = {
  name: 'ALTERNATE',
  how: 'Left, right, left, right. Only the lit side works.',
  start(ctx) {
    let side = 0
    let presses = 0
    const press = (i: number) => {
      if (i !== side) return
      side = 1 - side
      show()
      ctx.hit(0.5)
      if (ctx.byCount && ++presses >= ctx.cfg.alternatePresses) ctx.done()
    }
    const buttons = [tapButton('btn mg-side', 'LEFT', () => press(0)), tapButton('btn mg-side', 'RIGHT', () => press(1))]
    const show = () => buttons.forEach((b, i) => b.classList.toggle('locked', i !== side))
    show()
    ctx.area.append(h('div', { class: 'mg-row mg-sides' }, ...buttons))
    return () => {}
  },
}
