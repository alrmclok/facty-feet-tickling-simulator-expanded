import { watchBackground } from './background'
import { hotspot } from '../config/hotspot'
import { ui } from '../config/ui'
import { bus } from '../core/bus'
import { audio } from '../core/audio'
import { itemById } from '../core/content'
import { tap } from '../core/game'
import { fmt, fmtRate } from '../core/numberFormat'
import { state } from '../core/state'
import { gameImg, h } from './dom'

export function mountStage(parent: HTMLElement) {
  const fx = h('div', { class: 'fx' })
  const feet = gameImg(ui.images.feet, 'feet', 'hot-img')
  const spot = h('button', {
    class: 'hotspot',
    type: 'button',
    'aria-label': 'Tickle the feet',
    style: `left:${hotspot.left}%;top:${hotspot.top}%;width:${hotspot.width}%;height:${hotspot.height}%`,
  })
  spot.append(feet)

  const facty = gameImg(ui.images.facty, 'Facty', 'stage-facty')
  const cardboard = gameImg('/images/characters/facty-cardboard.webp', 'Cardboard Facty', 'stage-facty')
  const stage = h('div', { class: 'stage' }, facty, cardboard, spot)
  // after Facty is freed, only the cardboard stays behind
  const swap = () => {
    facty.style.display = state.flags.factyFreed ? 'none' : ''
    cardboard.style.display = state.flags.factyFreed ? '' : 'none'
  }
  bus.on('change', swap)
  swap()

  function spawn(x: number, y: number, gained: number) {
    while (fx.children.length >= ui.trail.maxNodes) fx.firstElementChild?.remove()
    const rotate = (Math.random() * 2 - 1) * ui.trail.rotationRange

    const tool = itemById(state.equipped)
    if (state.settings.trail && tool && tool.id !== 'none') {
      const node = gameImg(tool.img, tool.name.slice(0, 1), 'trail')
      node.style.left = x + 'px'
      node.style.top = y + 'px'
      node.style.setProperty('--rot', rotate + 'deg')
      node.style.setProperty('--fade', ui.trail.fadeMs + 'ms')
      fx.append(node)
      window.setTimeout(() => node.remove(), ui.trail.fadeMs + 50)
    }
    if (state.settings.numbers) {
      const n = h('div', { class: 'float-num', text: '+' + (gained < 1000 ? fmtRate(gained) : fmt(gained)) })
      n.style.left = x + 'px'
      n.style.top = y + 'px'
      fx.append(n)
      window.setTimeout(() => n.remove(), 750)
    }
  }

  function doTap(clientX: number, clientY: number) {
    const gained = tap()
    audio.playSfx('click')
    spot.classList.remove('pop')
    void spot.offsetWidth // restart the animation
    spot.classList.add('pop')
    const r = parent.getBoundingClientRect()
    spawn(clientX - r.left, clientY - r.top, gained)
  }

  spot.addEventListener('pointerdown', (e) => {
    e.preventDefault()
    doTap(e.clientX, e.clientY)
  })
  // Keyboard (Enter or Space) arrives as a click with no pointer detail.
  spot.addEventListener('click', (e) => {
    if (e.detail !== 0) return
    const r = spot.getBoundingClientRect()
    doTap(r.left + r.width / 2, r.top + r.height / 2)
  })

  parent.append(stage, fx)
}

/** Optional full-screen background image: only added if the file exists. */
export function mountBackdrop(parent: HTMLElement) {
  const bg = new Image()
  bg.className = 'screen-bg'
  bg.alt = ''
  bg.draggable = false
  watchBackground('click', (url) => {
    if (!url) return bg.remove()
    bg.src = url
    parent.prepend(bg)
  })
}
