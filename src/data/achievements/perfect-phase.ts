import { defineAchievement } from '../../core/define'
export default defineAchievement({ id: 'perfect-phase', order: 8, name: 'wow sweaty player', desc: 'Clear a boss phase with no wrong taps.', check: (s) => s.stats.perfectPhases > 0 })
