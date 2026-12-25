import { ui } from '../config/ui'
import { fmt } from '../core/numberFormat'
import { hasSave } from '../core/save'
import { state } from '../core/state'
import { h } from './dom'

/** Start card shown on every load. Its button is the first tap, which also unlocks audio. */
export function showStart(): Promise<void> {
  return new Promise((resolve) => {
    const saved = hasSave()
    const btn = h('button', {
      class: 'btn big',
      text: saved ? 'Continue' : 'Start',
      onclick: () => {
        overlay.remove()
        resolve()
      },
    })
    // optional picture: without it the plain gradient shows
    const art = h('img', { class: 'start-art', alt: '' })
    art.onerror = () => art.remove()
    art.src = '/images/backgrounds/start.webp'
    const overlay = h(
      'div',
      { class: 'start', role: 'dialog', 'aria-modal': 'true', 'aria-label': ui.title },
      art,
      h(
        'div',
        { class: 'start-panel' },
        h('h1', { class: 'start-title', text: ui.title }),
        h('p', { class: 'start-blurb', text: ui.blurb }),
        saved
          ? h('p', {
              class: 'start-save',
              text: `Saved game: Act ${state.act}, ${fmt(state.lifetime)} clicks earned in total.`,
            })
          : null,
        btn,
        h('p', { class: 'start-ver', text: ui.version }),
      ),
    )
    document.body.append(overlay)
    btn.focus()
  })
}
