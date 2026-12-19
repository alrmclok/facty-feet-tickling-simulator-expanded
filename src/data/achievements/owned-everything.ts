import { defineAchievement } from '../../core/define'
import { items } from '../../core/content'

export default defineAchievement({
  id: 'owned-everything',
  order: 6,
  name: 'Owned Everything',
  desc: 'Own every tool. None is free and does not count.',
  check: (s) => items.filter((i) => i.id !== 'none').every((i) => s.itemsOwned.includes(i.id)),
})
