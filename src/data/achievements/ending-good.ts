import { defineAchievement } from '../../core/define'
export default defineAchievement({ id: 'ending-good', order: 11, name: 'Good ending', desc: 'See the good ending.', check: (s) => s.endings.includes('good') })
