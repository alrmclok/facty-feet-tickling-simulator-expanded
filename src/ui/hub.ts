import { bus } from '../core/bus'
import { places } from '../core/content'
import { state } from '../core/state'
import { placeOpen, playPlace } from '../core/story'
import { h } from './dom'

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
        return h('button', {
          class: 'hub-spot' + (done ? ' done' : ''),
          style: `left:${p.x}%;top:${p.y}%`,
          type: 'button',
          disabled: done || !open,
          text: done ? `✓ ${p.name}` : open ? p.name : 'Locked',
          onclick: () => playPlace(p),
        })
      }),
    )
  }
  bus.on('change', render)
  render()
}
