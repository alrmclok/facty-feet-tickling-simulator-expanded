import { h } from '../ui/dom'
import { randomInt, tapButton, type MiniGame } from './types'

export const whack: MiniGame = {
  name: 'WHACK-A-MOLE',
  how: 'Tap the moles. Empty holes heal her!',
  start(ctx) {
    let mole = -1
    let hits = 0
    let timer = 0
    let stopped = false // a hit can end the fight phase under our feet
    const holes = Array.from({ length: 9 }, (_, i) =>
      tapButton('mg-hole', '', () => {
        if (i !== mole) return ctx.heal()
        ctx.hit()
        if (ctx.byCount && ++hits >= ctx.cfg.whackHits) return ctx.done()
        pop()
      }),
    )
    const pop = () => {
      if (stopped) return
      window.clearTimeout(timer)
      const last = mole
      mole = (last + 1 + randomInt(8)) % 9
      holes.forEach((el, i) => el.classList.toggle('up', i === mole))
      timer = window.setTimeout(pop, 900)
    }
    ctx.area.append(h('div', { class: 'mg-grid' }, ...holes))
    pop()
    return () => {
      stopped = true
      window.clearTimeout(timer)
    }
  },
}
