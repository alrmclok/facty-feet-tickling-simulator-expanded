import { ui } from '../config/ui'
import { audio } from '../core/audio'
import { bus } from '../core/bus'
import type { Notice } from '../core/notifications'
import { h } from './dom'

export function mountToasts() {
  const box = h('div', { class: 'toasts', 'aria-live': 'polite' })
  document.body.append(box)
  bus.on('notice', (data) => {
    const n = data as Notice
    while (box.children.length >= ui.maxToasts) box.firstElementChild?.remove()
    const el = h(
      'div',
      { class: 'toast' + (n.kind === 'big' ? ' big' : '') },
      h('div', { class: 'toast-title', text: n.title }),
      n.text ? h('div', { class: 'toast-text', text: n.text }) : null,
    )
    box.append(el)
    audio.playSfx('beep')
    window.setTimeout(() => el.remove(), ui.toastMs)
  })
}
