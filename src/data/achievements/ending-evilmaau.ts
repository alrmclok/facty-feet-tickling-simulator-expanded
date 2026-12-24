import { defineAchievement } from '../../core/define'
export default defineAchievement({ id: 'ending-evilmaau', order: 13, name: 'Maau wins', desc: 'See the EvilMaau ending.', check: (s) => s.endings.includes('evilmaau') })
