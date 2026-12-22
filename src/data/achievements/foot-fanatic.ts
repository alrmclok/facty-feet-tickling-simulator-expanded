import { defineAchievement } from '../../core/define'

export default defineAchievement({
  id: 'foot-fanatic',
  order: 4,
  name: 'foot without oot is f',
  desc: 'Earn 1,000 clicks in total.',
  check: (s) => s.lifetime >= 1000,
})
