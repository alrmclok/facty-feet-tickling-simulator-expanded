import { defineAchievement } from '../../core/define'

export default defineAchievement({
  id: 'foot-fanatic',
  order: 4,
  name: 'Foot Fanatic',
  desc: 'Earn 1,000 clicks in total.',
  check: (s) => s.lifetime >= 1000,
})
