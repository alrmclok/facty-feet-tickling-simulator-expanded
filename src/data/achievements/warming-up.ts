import { defineAchievement } from '../../core/define'

export default defineAchievement({
  id: 'warming-up',
  order: 3,
  name: 'Warming Up',
  desc: 'Earn 100 clicks in total.',
  check: (s) => s.lifetime >= 100,
})
