import { defineAchievement } from '../../core/define'
export default defineAchievement({ id: 'perfect-phase', order: 8, name: 'Perfect Phase', desc: 'Clear a boss phase with no wrong taps.', check: (s) => s.stats.perfectPhases > 0 })
