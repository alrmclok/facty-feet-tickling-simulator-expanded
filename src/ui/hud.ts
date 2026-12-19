import { ui } from '../config/ui'
import { bus } from '../core/bus'
import { clickValue, perSecond } from '../core/game'
import { fmt, fmtRate } from '../core/numberFormat'
import { state } from '../core/state'
import { h } from './dom'

export function mountHud(parent: HTMLElement) {
  const clicks = h('div', { class: 'hud-clicks', text: '0' })
  const perClick = h('span', { text: '' })
  const perSec = h('span', { text: '' })
  parent.append(
    h(
      'header',
      { class: 'hud' },
      h('div', { class: 'hud-title', text: ui.title }),
      h(
        'div',
        { class: 'hud-stats' },
        h('div', { class: 'hud-label', text: 'Clicks' }),
        clicks,
        h('div', { class: 'hud-rates' }, perClick, perSec),
      ),
    ),
  )
  const update = () => {
    clicks.textContent = fmt(state.clicks)
    perClick.textContent = `${fmtRate(clickValue())} per click`
    perSec.textContent = `${fmtRate(perSecond())} per second`
  }
  bus.on('change', update)
  update()
}
