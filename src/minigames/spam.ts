import type { MiniGame } from './types'

// The boss button itself is the game, so there is nothing to draw.
export const spam: MiniGame = { name: 'SPAM CLICK', how: 'Tap EvilMaau as fast as you can!', start: () => () => {} }
