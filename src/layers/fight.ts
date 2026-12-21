import { layers } from '../core/layers'
import { h } from '../ui/dom'

/** Stand-in for the Noyah boss until build step 3. */
export function playFightPlaceholder(): Promise<boolean> {
  return new Promise((resolve) => {
    const done = (won: boolean) => {
      layers.setBossLive(false)
      root.remove()
      layers.pop()
      resolve(won)
    }
    const btn = (text: string, won: boolean) =>
      h('button', { class: 'btn big', type: 'button', text, onclick: () => done(won) })
    const root = h(
      'div',
      { class: 'vn black fight' },
      h('p', { text: 'BOSS: Noyah (the real fight arrives in step 3)' }),
      btn('Win', true),
      btn('Lose', false),
    )
    layers.setBossLive(true)
    layers.push('boss')
    document.body.append(root)
  })
}
