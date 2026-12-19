import { defineAchievement } from '../../core/define'

export default defineAchievement({
  id: 'first-tickle',
  order: 1,
  name: 'First Tickle',
  desc: 'Earn your first click.',
  check: (s) => s.lifetime >= 1,
})
