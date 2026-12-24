import { defineAchievement } from '../../core/define'
export default defineAchievement({ id: 'ending-true', order: 12, name: 'True ending', desc: 'See the true ending.', check: (s) => s.endings.includes('true') })
