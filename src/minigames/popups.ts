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
  const box = h(
    'div',
    { class: 'mg-popup ' + ad.look },
    h('div', { class: 'mg-ad-bar' }, h('span', { text: ad.bar }), tapButton('mg-close', 'X', close)),
    body,
  )
  // the window takes the picture's shape, so nothing is cropped
  img.onload = () => {
    box.style.setProperty('--ratio', String(img.naturalWidth / img.naturalHeight))
    box.classList.add('fit')
  }
  return box
}

export const popups: MiniGame = {
  name: 'POP-UPS',
  how: 'Close every pop-up, then tap EvilMaau.',
  start(ctx) {
    let open = 0
    let hits = 0
    let stopped = false
    const center = tapButton('mg-center', '', () => {
      if (open) return
      // same flash as a normal boss hit
      center.classList.remove('hit')
      void center.offsetWidth
      center.classList.add('hit')
      ctx.hit()
      if (ctx.byCount && ++hits >= ctx.cfg.popupHits) return ctx.done()
      spawn()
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
    ctx.area.append(center)
    spawn()

    // phase 2: the ads drift and bounce, and freeze while a finger is down
    const drifts = !!ctx.area.closest('.boss.p2') && !matchMedia('(prefers-reduced-motion: reduce)').matches
    const moves = new WeakMap<HTMLElement, { x: number; y: number; vx: number; vy: number }>()
    const speed = () => (Math.random() < 0.5 ? -1 : 1) * (22 + randomInt(18)) // px per second
    let held = false
    let last = performance.now()
    let frame = 0
    const hold = () => (held = true)
    const release = () => (held = false)
    // one axis: move, and turn around at the edges
    const step = (pos: number, v: number, min: number, max: number, dt: number): [number, number] => {
      const next = pos + v * dt
      if (next < min) return [min, Math.abs(v)]
      if (next > max) return [max, -Math.abs(v)]
      return [next, v]
    }
    const drift = (t: number) => {
      const dt = Math.min(0.05, (t - last) / 1000)
      last = t
      if (!held)
        ctx.area.querySelectorAll<HTMLElement>('.mg-popup').forEach((box) => {
          const m = moves.get(box) ?? { x: 0, y: 0, vx: speed(), vy: speed() }
          moves.set(box, m)
          ;[m.x, m.vx] = step(m.x, m.vx, -box.offsetLeft, ctx.area.clientWidth - box.offsetWidth - box.offsetLeft, dt)
          ;[m.y, m.vy] = step(m.y, m.vy, -box.offsetTop, ctx.area.clientHeight - box.offsetHeight - box.offsetTop, dt)
          box.style.translate = `${m.x}px ${m.y}px`
        })
      frame = requestAnimationFrame(drift)
    }
    if (drifts) {
      ctx.area.addEventListener('pointerdown', hold)
      window.addEventListener('pointerup', release)
      window.addEventListener('pointercancel', release)
      frame = requestAnimationFrame(drift)
    }

    return () => {
      stopped = true
      cancelAnimationFrame(frame)
      ctx.area.removeEventListener('pointerdown', hold)
      window.removeEventListener('pointerup', release)
      window.removeEventListener('pointercancel', release)
    }
  },
}
