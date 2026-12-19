import { defineUpgrade } from '../../core/define'

// Numbers (bonus per level, base price, growth) live in config/economy.ts.
export default defineUpgrade({
  id: 'click-modifier',
  order: 1,
  name: 'Click Modifier',
  desc: 'Every level adds 1.25% to your click, and to helper income.',
})
