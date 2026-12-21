import { X } from 'lucide'
import { economy } from '../config/economy'
import { audio } from '../core/audio'
import { helpers, items, modifierUpgrade } from '../core/content'
import {
  actOk,
  buyHelper,
  buyItem,
  buyModifier,
  equipItem,
  helperPrice,
  itemPrice,
  modifierMult,
  modifierPrice,
} from '../core/game'
import { bus } from '../core/bus'
import { fmt, fmtRate } from '../core/numberFormat'
import { state } from '../core/state'
import { closeSheet, openSheet } from './sheets'
import { visible } from './visible'
import { gameImg, h, icon } from './dom'

type Tab = 'tools' | 'upgrades' | 'helpers'
interface Row {
  el: HTMLElement
  refresh: () => void
}

let tab: Tab = 'tools'

function row(opts: {
  img?: string
  label: string
  name: string
  desc: string
  stat: string
  button: HTMLButtonElement
  owned?: boolean
}): HTMLElement {
  return h(
    'div',
    { class: 'row' + (opts.owned ? ' owned' : '') },
    gameImg(opts.img, opts.label, 'row-img'),
    h(
      'div',
      { class: 'row-body' },
      h('div', { class: 'row-name', text: opts.name }),
      h('div', { class: 'row-desc', text: opts.desc }),
      h('div', { class: 'row-stat', text: opts.stat }),
    ),
    opts.button,
  )
}

function toolRows(): Row[] {
  return visible(items, state.itemsOwned).map((it) => {
    const btn = h('button', { class: 'btn', type: 'button' })
    const el = row({
      img: it.img,
      label: it.name.slice(0, 1),
      name: it.name,
      desc: it.desc ?? '',
      stat: `Power ${fmt(it.power)}`,
      button: btn,
      owned: state.itemsOwned.includes(it.id),
    })
    const refresh = () => {
      const owned = state.itemsOwned.includes(it.id)
      if (owned) {
        const on = state.equipped === it.id
        btn.textContent = on ? 'Equipped' : 'Equip'
        btn.disabled = on
        btn.className = 'btn ' + (on ? 'on' : 'ghost')
      } else if (!actOk(it.act_req)) {
        btn.textContent = `Act ${it.act_req}`
        btn.disabled = true
        btn.className = 'btn lock'
      } else {
        btn.textContent = fmt(itemPrice(it.id))
        btn.disabled = state.clicks < itemPrice(it.id)
        btn.className = 'btn'
      }
    }
    btn.onclick = () => {
      if (state.itemsOwned.includes(it.id)) equipItem(it.id)
      else if (buyItem(it.id)) audio.playSfx('buy')
      else audio.playSfx('wrong')
    }
    return { el, refresh }
  })
}

function helperRows(): Row[] {
  return visible(helpers, state.helpers).map((hp) => {
    const btn = h('button', { class: 'btn', type: 'button' })
    const el = row({
      img: hp.img,
      label: hp.name.slice(0, 1),
      name: hp.name,
      desc: hp.desc ?? '',
      stat: `${Math.round(hp.share * 100)}% of your click per second`,
      button: btn,
      owned: state.helpers.includes(hp.id),
    })
    const refresh = () => {
      if (state.helpers.includes(hp.id)) {
        btn.textContent = 'Hired'
        btn.disabled = true
        btn.className = 'btn on'
      } else if (!actOk(hp.act_req)) {
        btn.textContent = `Act ${hp.act_req}`
        btn.disabled = true
        btn.className = 'btn lock'
      } else {
        btn.textContent = fmt(helperPrice(hp.id))
        btn.disabled = state.clicks < helperPrice(hp.id)
        btn.className = 'btn'
      }
    }
    btn.onclick = () => {
      if (buyHelper(hp.id)) audio.playSfx('buy')
      else audio.playSfx('wrong')
    }
    return { el, refresh }
  })
}

function upgradeRows(): Row[] {
  if (!modifierUpgrade) return []
  const btn = h('button', { class: 'btn', type: 'button' })
  const stat = h('div', { class: 'row-stat' })
  const el = h(
    'div',
    { class: 'row' },
    gameImg(undefined, 'x', 'row-img'),
    h(
      'div',
      { class: 'row-body' },
      h('div', { class: 'row-name', text: modifierUpgrade.name }),
      h('div', { class: 'row-desc', text: modifierUpgrade.desc }),
      stat,
    ),
    btn,
  )
  const refresh = () => {
    const bonus = Math.round(state.modLevel * economy.modifier.bonusPerLevel * 1000) / 10
    stat.textContent = `Level ${state.modLevel}, +${fmtRate(bonus)}% (x${fmtRate(modifierMult())})`
    btn.textContent = fmt(modifierPrice())
    btn.disabled = state.clicks < modifierPrice()
  }
  btn.onclick = () => {
    if (buyModifier()) audio.playSfx('buy')
    else audio.playSfx('wrong')
  }
  return [{ el, refresh }]
}

export function mountShop(): { open: () => void } {
  const tabs = h('div', { class: 'tabs', role: 'tablist' })
  const list = h('div', { class: 'rows' })
  const sheet = h(
    'section',
    { class: 'sheet shop', 'aria-label': 'Shop' },
    h(
      'div',
      { class: 'sheet-head' },
      h('div', { class: 'sheet-title', text: 'Shop' }),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close shop', onclick: closeSheet }, icon(X, 18)),
    ),
    tabs,
    list,
  )
  document.body.append(sheet)

  let rows: Row[] = []
  let sig = ''

  const names: [Tab, string][] = [
    ['tools', 'Tools'],
    ['upgrades', 'Upgrades'],
    ['helpers', 'Helpers'],
  ]
  const tabBtns = names.map(([id, label]) => {
    const b = h('button', {
      class: 'tab',
      type: 'button',
      role: 'tab',
      text: label,
      onclick: () => {
        tab = id
        update()
      },
    })
    tabs.append(b)
    return [id, b] as const
  })

  function update() {
    // Rows are rebuilt only when their structure changes, so buttons are not replaced mid-click.
    const nextSig = JSON.stringify([tab, state.itemsOwned, state.equipped, state.helpers, state.modLevel, state.act])
    if (nextSig !== sig) {
      sig = nextSig
      rows = tab === 'tools' ? toolRows() : tab === 'helpers' ? helperRows() : upgradeRows()
      list.replaceChildren(...rows.map((r) => r.el))
      for (const [id, b] of tabBtns) {
        b.classList.toggle('active', id === tab)
        b.setAttribute('aria-selected', String(id === tab))
      }
    }
    rows.forEach((r) => r.refresh())
  }

  bus.on('change', update)
  update()
  return { open: () => openSheet(sheet) }
}
