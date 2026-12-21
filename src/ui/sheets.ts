import { h } from './dom'

// Sheets are glass dialogs (shop, phone). Only one is open at a time; a scrim sits behind it.
let current: HTMLElement | null = null
const scrim = h('div', { class: 'scrim' })

export function initSheets() {
  document.body.append(scrim)
  scrim.addEventListener('pointerdown', closeSheet)
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') closeSheet()
  })
}

export function openSheet(el: HTMLElement) {
  if (current && current !== el) current.classList.remove('open')
  current = el
  el.classList.add('open')
  scrim.classList.add('show')
}

export function closeSheet() {
  current?.classList.remove('open')
  current = null
  scrim.classList.remove('show')
}
