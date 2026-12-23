import type { GameId } from '../core/define'
import { alternate } from './alternate'
import { dodge } from './dodge'
import { math } from './math'
import { popups } from './popups'
import { spam } from './spam'
import type { MiniGame } from './types'
import { whack } from './whack'

export const miniGames: Record<GameId, MiniGame> = { spam, whack, popups, dodge, math, alternate }
