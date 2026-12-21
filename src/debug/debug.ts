import { Bug } from 'lucide'
import { bus } from '../core/bus'
import { encounterInfo } from '../core/game'
import { resetSave } from '../core/save'
import { addClicks, changed, state } from '../core/state'
import { h, icon } from '../ui/dom'

/** Debug panel. Only appears when the address ends in ?debug */
export function mountDebug() {
  const info = h('div', { class: 'dbg-info' })
  const body = h('div', { class: 'dbg-body' })
  const give = (n: number, label: string) =>
    h('button', { class: 'btn ghost small', type: 'button', text: label, onclick: () => addClicks(n) })
  const act = (n: 1 | 2 | 3) =>
    h('button', {
      class: 'btn ghost small',
      type: 'button',
      text: 'Act ' + n,
      onclick: () => {
        state.act = n
        changed()
      },
    })

  body.append(
    info,
    h('div', { class: 'dbg-row' }, give(1000, '+1K'), give(100000, '+100K'), give(1e7, '+10M'), give(1e12, '+1T')),
    h('div', { class: 'dbg-row' }, act(1), act(2), act(3)),
    h(
      'div',
      { class: 'dbg-row' },
      h('button', {
        class: 'btn ghost small',
        type: 'button',
        text: 'Show hotspot',
        onclick: () => document.body.classList.toggle('debug-hotspot'),
      }),
      h('button', {
        class: 'btn ghost small',
        type: 'button',
        text: 'Force encounter',
        onclick: () => bus.emit('encounter'),
      }),
      h('button', {
        class: 'btn danger small',
        type: 'button',
        text: 'Reset',
        onclick: () => resetSave(),
      }),
    ),
  )

  const wrap = h(
    'aside',
    { class: 'dbg collapsed' },
    h(
      'button',
      { class: 'dbg-head', type: 'button', onclick: () => wrap.classList.toggle('collapsed') },
      icon(Bug, 16),
      'Debug',
    ),
    body,
  )
  document.body.append(wrap)

  const refresh = () => {
    const e = encounterInfo()
    info.textContent = `Act ${state.act} | taps ${state.taps} | encounter ${e.chance.toFixed(2)}% (tap ${e.taps})`
  }
  bus.on('change', refresh)
  bus.on('encounter', () => {
    info.textContent = 'Encounter fired (no scene yet)'
  })
  refresh()
}
