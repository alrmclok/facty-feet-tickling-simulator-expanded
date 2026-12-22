import { defineAchievement } from '../../core/define'

export default defineAchievement({
  id: 'six-seven',
  order: 2,
  name: '67',
  desc: 'Earn 67 clicks in total.',
  check: (s) => s.lifetime >= 67,
})
