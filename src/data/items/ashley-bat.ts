import { defineItem } from '../../core/define'

export default defineItem({
  id: 'ashley_bat',
  order: 6,
  name: 'Ashley Bat',
  power: 60,
  price: 2500,
  tier: 'grind',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/bat.png',
  desc: 'Swing gently.',
})
