import { h } from '../ui/dom'
import { bus } from './bus'
import { layers } from './layers'
import { state } from './state'

// Landscape is only for touch devices whose player said yes (flags.landscape).
const touch = () => matchMedia('(pointer: coarse)').matches
const want = () => touch() && !!state.flags.landscape && (state.baseView === 'hub' || !layers.isBase())

let last = false
let dismissed = false
let hint: HTMLElement | null = null

function showHint() {
  const need = want() && !dismissed && matchMedia('(orientation: portrait)').matches
  if (!need) {
    hint?.remove()
    hint = null
  } else if (!hint) {
    hint = h(
      'div',
      { class: 'modal' },
      h(
        'div',
        { class: 'modal-card' },
        h('p', { text: 'Turn your phone sideways. If nothing happens, check that auto-rotate is on.' }),
        h('button', { class: 'btn', type: 'button', text: 'Stay upright for now', onclick: () => { dismissed = true; showHint() } }),
      ),
    )
    document.body.append(hint)
  }
}

export async function syncOrientation() {
  const on = want()
  const was = last
  last = on
  try {
    const so = screen.orientation as ScreenOrientation & { lock?: (o: string) => Promise<void> }
    if (on) {
      if (!document.fullscreenElement) await document.documentElement.requestFullscreen?.()
      await so.lock?.('landscape')
    } else if (was) {
      so.unlock?.()
      if (document.fullscreenElement) await document.exitFullscreen()
    }
  } catch {
    // iPhone and some browsers cannot force it: the hint covers that
  }
  showHint()
}

function modal(lines: string[], buttons: [string, () => void][]) {
  const box: HTMLElement = h(
    'div',
    { class: 'modal', role: 'dialog' },
    h(
      'div',
      { class: 'modal-card' },
      ...lines.map((text) => h('p', { text })),
      ...buttons.map(([text, fn]) => h('button', { class: 'btn big', type: 'button', text, onclick: () => { box.remove(); fn() } })),
    ),
  )
  document.body.append(box)
}

/** First time entering Act 2 on a phone. The choice is saved. */
export function askLandscape(then: () => void) {
  if (state.flags.landAsked || !touch()) return then()
  const choose = (yes: boolean) => {
    state.flags.landAsked = true
    state.flags.landscape = yes
    then()
    void syncOrientation() // still inside the tap, so full screen is allowed
  }
  modal(['Play Act 2, story scenes and fights in landscape?', 'You can change this later in Settings.'], [
    ['Yes, landscape', () => choose(true)],
    ['No, stay upright', () =>
      modal(['Upright limits:', 'Characters are smaller and may overlap.', 'The place list and fights have less room, so you may need to scroll.'], [
        ['OK, stay upright', () => choose(false)],
        ['Use landscape instead', () => choose(true)],
      ])],
  ])
}

/** Warns before a fight that the screen will turn. Resolves when the player is ready. */
export function fightNotice(): Promise<void> {
  if (!touch() || !state.flags.landscape) return Promise.resolve()
  return new Promise((resolve) =>
    modal(['Fight time! The screen turns sideways now. That is normal.', 'Hold your phone sideways, then tap Ready.'], [
      ['Ready', () => { void syncOrientation(); window.setTimeout(resolve, 1500) }],
    ]),
  )
}

export function mountOrientation() {
  bus.on('layers', () => void syncOrientation())
  bus.on('change', () => { if (want() !== last) void syncOrientation() })
  window.addEventListener('resize', showHint)
}
