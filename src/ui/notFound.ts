import { h } from './dom'

export function showNotFound() {
  const app = document.getElementById('app')!
  app.replaceChildren(
    h(
      'main',
      { class: 'nf' },
      h(
        'div',
        { class: 'card nf-card' },
        h('h1', { class: 'nf-code', text: '404' }),
        h('p', { class: 'nf-text', text: 'This page does not exist.' }),
        h('a', { href: '/', text: 'Back to the game' }),
      ),
    ),
  )
}
