import { scripts } from '../layers/vn'
import { replayBoss, replayScene } from '../core/story'
import { state } from '../core/state'
import { h } from './dom'

// display order and names; scenes not listed here are added at the end
const SCENES: Record<string, string> = {
  'act1-alarm': 'The alarm', 'act1-shaded': 'The shaded figure', 'noyah-win': 'Noyah sleeps', 'noyah-lose': 'Noyah wins',
  'facty-freed': 'Facty is free', 'hub-1': 'Chapter 1', 'hub-2': 'Chapter 2', 'hub-3': 'Chapter 3', 'hub-4': 'Chapter 4',
  reveal: 'The reveal', 'evilmaau-retry': 'Round two', 'evilmaau-win': 'Maau is beaten', 'evilmaau-lose': 'Maau wins',
}
const BOSSES = [
  { id: 'noyah', name: 'Noyah' },
  { id: 'evilmaau', name: 'EvilMaau' },
] as const
const ENDINGS = [
  { id: 'good', name: 'Good ending', scene: 'noyah-lose' },
  { id: 'true', name: 'True ending', scene: 'evilmaau-win' },
  { id: 'evilmaau', name: 'EvilMaau ending', scene: 'evilmaau-lose' },
]

function row(name: string, play: (() => void) | null) {
  return h(
    'div',
    { class: 'list-item' + (play ? ' got' : '') },
    h('div', { class: 'li-name', text: play ? name : '???' }),
    play
      ? h('button', { class: 'btn small', type: 'button', text: 'Replay', onclick: play })
      : h('div', { class: 'li-tag', text: 'Locked' }),
  )
}

export function renderGallery(body: HTMLElement) {
  const ids = [...new Set([...Object.keys(SCENES), ...scripts.keys()])].filter((id) => scripts.has(id))
  const head = (text: string) => h('p', { class: 'summary', text })
  body.append(
    head('Story'),
    ...ids.map((id) => row(SCENES[id] ?? id, state.gallery.includes(id) ? () => replayScene(id) : null)),
    head('Bosses'),
    ...BOSSES.map((b) => row(b.name, state.gallery.includes('boss-' + b.id) ? () => replayBoss(b.id) : null)),
    head('Endings'),
    ...ENDINGS.map((e) => row(e.name, state.endings.includes(e.id) ? () => replayScene(e.scene) : null)),
  )
}
