import { defineItem } from '../../core/define'

export default defineItem({
  id: 'grass',
  order: 18,
  name: 'Touch Grass',
  power: 50000,
  price: 2500000,
  tier: 'post',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/grass.png',
  desc: 'You finally did it.',
})
