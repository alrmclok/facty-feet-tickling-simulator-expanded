import { BedDouble, createElement, Fish, Landmark, Lock, MapPin, TowerControl, Utensils } from 'lucide'
import { bus } from '../core/bus'
import { places, type PlaceDef } from '../core/content'
import { state } from '../core/state'
import { placeOpen, playPlace } from '../core/story'
import { h } from './dom'

// used when a place has no PNG
const fallback: Record<string, typeof MapPin> = {
  'hub-1': Landmark,
  'hub-2': Fish,
  'hub-3': Utensils,
  'hub-4': TowerControl,
  reveal: BedDouble,
}

function placeIcon(p: PlaceDef, open: boolean) {
  const box = h('span', { class: 'hub-icon' })
  // locked places show only a lock, so the art is not spoiled
  if (!open) {
    box.append(createElement(Lock))
    return box
  }
  const img = document.createElement('img')
  img.alt = ''
  img.onerror = () => box.replaceChildren(createElement(fallback[p.id] ?? MapPin))
  img.src = p.img ?? `/images/icons/${p.id}.png`
  box.append(img)
  return box
}

/** Act 2 base screen: the list of places. Replaces the clicker. */
export function mountHub(screen: HTMLElement) {
  const hub = h('main', { class: 'hub' })
  screen.append(hub)
  const render = () => {
    const on = state.baseView === 'hub'
    screen.classList.toggle('in-hub', on)
    if (!on) return
    // rebuild only on progress, so buttons are not replaced under a tap
    const key = state.bond.won.join()
    if (hub.dataset.key === key && hub.childElementCount) return
    hub.dataset.key = key
    const total = places.filter((p) => !p.final).length
    hub.replaceChildren(
      h('p', { class: 'hub-bond', text: `Bond ${state.bond.won.length} / ${total}` }),
      ...places.map((p) => {
        const done = state.bond.won.includes(p.id)
        const open = placeOpen(p)
        return h(
          'button',
          {
            class: 'hub-spot' + (done ? ' done' : ''),
            style: `left:${p.x}%;top:${p.y}%`,
            type: 'button',
            disabled: done || !open,
            onclick: () => playPlace(p),
          },
          placeIcon(p, done || open),
          h('span', { text: done ? `✓ ${p.name}` : open ? p.name : 'Locked' }),
        )
      }),
    )
  }
  bus.on('change', render)
  render()
}
