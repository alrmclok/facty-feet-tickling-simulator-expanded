import { gameImg, h } from '../ui/dom'
import { randomInt, tapButton, type MiniGame } from './types'

const TITLES = ['YOU WON A SOCK', 'Hot slides near you', 'Maau misses you?', '67 NEW MESSAGES', 'Update later?']

export const popups: MiniGame = {
  name: 'POP-UPS',
  how: 'Close every pop-up, then tap EvilMaau.',
  start(ctx) {
    let open = 0
    let hits = 0
    let stopped = false
    const center = tapButton('mg-center', '', () => {
      if (open) return
      ctx.hit()
      if (ctx.byCount && ++hits >= ctx.cfg.popupHits) return ctx.done()
      spawn()
    })
    center.append(gameImg('/images/characters/evilmaau.png', 'EvilMaau', 'boss-img'))
    const spawn = () => {
      if (stopped) return
      open = 3
      for (let i = 0; i < 3; i++) {
        const box = h('div', { class: 'mg-popup' }, h('span', { text: TITLES[randomInt(TITLES.length)] }))
        box.style.left = 4 + randomInt(44) + '%'
        box.style.top = 8 + i * 25 + randomInt(8) + '%'
        box.append(
          tapButton('mg-close', 'X', () => {
            box.remove()
            open -= 1
          }),
        )
        ctx.area.append(box)
      }
    }
    ctx.area.append(center)
    spawn()
    return () => {
      stopped = true
    }
  },
}
