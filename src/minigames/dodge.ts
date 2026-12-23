import { h } from '../ui/dom'
import { randomInt, tapButton, type MiniGame } from './types'

const LANES = 3
const FALL = 1.6 // seconds from top to bottom

export const dodge: MiniGame = {
  name: 'DODGE',
  how: 'Move with the arrows. Getting hit heals her!',
  start(ctx) {
    let lane = 1
    let wait = 0.5
    let last = performance.now()
    let falling: { el: HTMLElement; lane: number; y: number }[] = []
    const field = h('div', { class: 'mg-field' })
    const me = h('div', { class: 'mg-me' })
    const place = (el: HTMLElement, l: number) => (el.style.left = ((l + 0.5) / LANES) * 100 + '%')
    const move = (d: number) => {
      lane = Math.max(0, Math.min(LANES - 1, lane + d))
      place(me, lane)
    }
    field.append(me)
    place(me, lane)
    ctx.area.append(field, h('div', { class: 'mg-row' }, tapButton('btn big', '<', () => move(-1)), tapButton('btn big', '>', () => move(1))))

    const timer = window.setInterval(() => {
      const t = performance.now()
      const dt = Math.min(0.1, (t - last) / 1000)
      last = t
      wait -= dt
      if (wait <= 0) {
        wait = 0.65
        const f = { el: h('div', { class: 'mg-fall' }), lane: randomInt(LANES), y: 0 }
        place(f.el, f.lane)
        field.append(f.el)
        falling.push(f)
      }
      falling = falling.filter((f) => {
        f.y += dt / FALL
        f.el.style.top = f.y * 100 + '%'
        const touching = f.y >= 0.8 && f.y <= 0.95 && f.lane === lane
        if (!touching && f.y < 1) return true
        f.el.remove()
        if (touching) ctx.heal()
        else ctx.chip()
        return false
      })
    }, 33)
    return () => window.clearInterval(timer)
  },
}
