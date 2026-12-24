import { gameImg, h } from '../ui/dom'
import { randomInt, tapButton, type MiniGame } from './types'

// img is optional: public/images/minigames/<img>.webp. Without it the text ad shows.
const ADS = [
  { look: 'retro', bar: 'winner.exe', text: 'YOU WON A SOCK!!', cta: 'CLAIM NOW', img: 'ad-1' },
  { look: 'shady', bar: 'Sponsored', text: 'Hot slides near you', cta: 'MEET SLIDES', img: 'ad-2' },
  { look: 'retro', bar: 'mail.exe', text: '67 NEW MESSAGES', cta: 'OPEN ALL', img: 'ad-3' },
  { look: 'shady', bar: 'Maau', text: 'Maau misses you?', cta: 'REPLY ♥', img: 'ad-4' },
  { look: 'retro', bar: 'update.exe', text: 'Update later?', cta: 'LATER-ER', img: 'ad-5' },
]

function adBox(close: () => void) {
  const ad = ADS[randomInt(ADS.length)]
  const body = h(
    'div',
    { class: 'mg-ad-body' },
    h('b', { text: ad.text }),
    h('span', { class: 'mg-ad-cta', text: ad.cta }), // decoration only
  )
  const img = h('img', { class: 'mg-ad-img', alt: ad.text })
  img.onerror = () => img.remove()
  img.src = `/images/minigames/${ad.img}.webp`
  body.append(img)
  return h(
    'div',
    { class: 'mg-popup ' + ad.look },
    h('div', { class: 'mg-ad-bar' }, h('span', { text: ad.bar }), tapButton('mg-close', 'X', close)),
    body,
  )
}

const OW = ['ow!', 'rude, dear.', 'hey!!', 'my face..', 'stop that~']
const NOPE = ['close them first~', 'nuh uh.', 'ads first, dear.']

export const popups: MiniGame = {
  name: 'POP-UPS',
  how: 'Close every pop-up, then tap EvilMaau.',
  start(ctx) {
    let open = 0
    let hits = 0
    let stopped = false
    let respawn = 0
    const bubble = h('div', { class: 'mg-say' })
    const react = (cls: 'ow' | 'nope', lines: string[]) => {
      center.classList.remove('ow', 'nope')
      void center.offsetWidth // restarts the animation
      center.classList.add(cls)
      bubble.textContent = lines[randomInt(lines.length)]
      bubble.classList.remove('on')
      void bubble.offsetWidth
      bubble.classList.add('on')
    }
    const center = tapButton('mg-center', '', () => {
      if (respawn) return
      if (open) return react('nope', NOPE)
      react('ow', OW)
      ctx.hit()
      if (ctx.byCount && ++hits >= ctx.cfg.popupHits) return ctx.done()
      // a short pause so the reaction is visible
      respawn = window.setTimeout(() => {
        respawn = 0
        spawn()
      }, 300)
    })
    center.append(gameImg('/images/characters/evilmaau.webp', 'EvilMaau', 'boss-img'))
    const spawn = () => {
      if (stopped) return
      open = 3
      for (let i = 0; i < 3; i++) {
        const box: HTMLElement = adBox(() => {
          box.remove()
          open -= 1
        })
        box.style.left = 3 + randomInt(32) + '%'
        box.style.top = 3 + i * 31 + randomInt(4) + '%'
        // box.style.rotate = randomInt(7) - 3 + 'deg'
        ctx.area.append(box)
      }
    }
    ctx.area.append(center, bubble)
    spawn()
    return () => {
      stopped = true
      window.clearTimeout(respawn)
    }
  },
}
