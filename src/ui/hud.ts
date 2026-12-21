import { Settings, ShoppingCart, Smartphone } from 'lucide'
import { bus } from '../core/bus'
import { clickValue, perSecond } from '../core/game'
import { unreadCount } from '../core/notifications'
import { fmt, fmtRate } from '../core/numberFormat'
import { state } from '../core/state'
import { h, icon } from './dom'

export interface HudActions {
  shop: () => void
  phone: () => void
  settings: () => void
}

/** Top-left: the counter and three glossy buttons. */
export function mountHud(parent: HTMLElement, actions: HudActions) {
  const count = h('span', { class: 'count', text: '0' })
  const sub = h('div', { class: 'sub' })
  const badge = h('span', { class: 'badge', text: '0' })

  const btn = (label: string, ic: SVGElement, fn: () => void, extra?: Node) =>
    h('button', { class: 'btn small', type: 'button', onclick: fn }, ic, label ? h('span', { text: label }) : null, extra)

  parent.append(
    h(
      'header',
      { class: 'hud' },
      h('div', { class: 'counter' }, count, h('span', { class: 'unit', text: ' clicks' })),
      sub,
      h(
        'div',
        { class: 'hud-btns' },
        btn('Shop', icon(ShoppingCart, 16), actions.shop),
        btn('Phone', icon(Smartphone, 16), actions.phone, badge),
        h('button', { class: 'btn small icon-only', type: 'button', 'aria-label': 'Settings', onclick: actions.settings }, icon(Settings, 16)),
      ),
    ),
  )

  const update = () => {
    count.textContent = fmt(state.clicks)
    const ps = perSecond()
    sub.textContent = `+${fmtRate(clickValue())} per tap` + (ps > 0 ? `   +${fmtRate(ps)} per second` : '')
  }
  const updateBadge = () => {
    const n = unreadCount()
    badge.textContent = String(n)
    badge.classList.toggle('show', n > 0)
  }
  bus.on('change', update)
  bus.on('unread', updateBadge)
  update()
  updateBadge()
}
