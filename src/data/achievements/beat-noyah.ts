import { defineAchievement } from '../../core/define'
export default defineAchievement({ id: 'beat-noyah', order: 7, name: 'beat that dude', desc: 'Put the evil one to sleep.', check: (s) => s.flags.noyahBeaten === true || s.stats.wins > 0 })
