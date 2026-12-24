import { defineBoss } from '../../core/define'
import { noyahLines } from '../lines/noyah'

// Times are in seconds. [min, max] pairs are picked at random.
export default defineBoss({
  id: 'noyah',
  name: 'Noyah',
  music: 'noyah',
  lines: noyahLines,
  bpm: 165,
  offset: 0,
  damage: 25,
  heal: 50,
  phases: [
    { hp: 3000, time: 40, safe: [4, 6], orange: 1, red: [2, 3] },
    { hp: 4000, time: 60, safe: [3, 5], orange: 0.5, red: [2, 3], block: [8, 12] },
  ],
})
