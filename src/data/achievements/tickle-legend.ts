import { defineAchievement } from '../../core/define'

export default defineAchievement({
  id: 'tickle-legend',
  order: 5,
  name: 'Tickle Legend',
  desc: 'Earn 10,000 clicks in total.',
  check: (s) => s.lifetime >= 10000,
})
