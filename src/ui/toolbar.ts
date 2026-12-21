import { Lock } from 'lucide'
import { audio } from '../core/audio'
import { bus } from '../core/bus'
import { items } from '../core/content'
import { actOk, buyItem, equipItem, itemPrice, modifierMult } from '../core/game'
import { fmt } from '../core/numberFormat'
import { state } from '../core/state'
import { gameImg, h, icon } from './dom'
import { visible } from './visible'

interface Card {
  el: HTMLButtonElement
  id: string
  refresh: () => void
}

/** Bottom carousel of tools: tap an owned tool to equip it, tap a locked one to buy it. */
export function mountToolbar(parent: HTMLElement) {
  const bar = h('nav', { class: 'toolbar', 'aria-label': 'Tools' })
  parent.append(bar)

  let cards: Card[] = []
  let sig = ''
  let lastEquipped = ''

  function build() {
    cards = visible(items, state.itemsOwned).map((it) => {
      const sub = h('div', { class: 'tool-sub' })
      const el = h(
        'button',
        { class: 'tool', type: 'button' },
        gameImg(it.img, it.name.slice(0, 1), 'tool-img'),
        h('div', { class: 'tool-name', text: it.name }),
        sub,
      )
      const refresh = () => {
        const owned = state.itemsOwned.includes(it.id)
        el.classList.toggle('selected', owned && state.equipped === it.id)
        const actLocked = !owned && !actOk(it.act_req)
        const poor = !owned && !actLocked && state.clicks < itemPrice(it.id)
        el.classList.toggle('locked', !owned)
        el.classList.toggle('poor', poor || actLocked)
        sub.replaceChildren()
        if (owned) sub.append(`+${fmt(it.power * modifierMult())}`)
        else sub.append(icon(Lock, 12), actLocked ? `Act ${it.act_req}` : fmt(itemPrice(it.id)))
      }
      el.onclick = () => {
        if (state.itemsOwned.includes(it.id)) equipItem(it.id)
        else if (buyItem(it.id)) audio.playSfx('buy')
        else audio.playSfx('wrong')
      }
      return { el, id: it.id, refresh }
    })
    bar.replaceChildren(...cards.map((c) => c.el))
  }

  function update() {
    const next = JSON.stringify([state.itemsOwned, state.act])
    if (next !== sig) {
      sig = next
      build()
    }
    cards.forEach((c) => c.refresh())
    if (state.equipped !== lastEquipped) {
      lastEquipped = state.equipped
      const el = cards.find((c) => c.id === state.equipped)?.el
      if (el) bar.scrollTo({ left: el.offsetLeft - (bar.clientWidth - el.offsetWidth) / 2, behavior: 'smooth' })
    }
  }

  bus.on('change', update)
  update()
}
