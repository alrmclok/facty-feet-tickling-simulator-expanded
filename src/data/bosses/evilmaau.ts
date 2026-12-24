import { defineBoss } from '../../core/define'
import { evilMaauLines } from '../lines/evilmaau'

// Times are in seconds. All numbers are first-playtest guesses.
export default defineBoss({
  id: 'evilmaau',
  name: 'EvilMaau',
  music: 'evilmaau',
  lines: evilMaauLines,
  bpm: 165, // placeholder until the song exists
  offset: 0,
  damage: 25,
  heal: 50,
  mini: { bars: [2, 4], cap: 8, card: 1.4, chip: 5, whackHits: 10, popupHits: 5, alternatePresses: 10 },
  phases: [
    { hp: 3000, time: 100, games: ['spam', 'whack', 'popups', 'dodge'], spamUntil: 0.5 },
    { hp: 3000, time: 100, games: ['spam', 'whack', 'popups', 'math', 'alternate'], byCount: true },
  ],
})
