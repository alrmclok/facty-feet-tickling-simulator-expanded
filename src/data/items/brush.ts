import { defineItem } from '../../core/define'

export default defineItem({
  id: 'brush',
  order: 2,
  name: 'Brush',
  power: 7,
  price: 90,
  tier: 'early',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/brush.png',
  desc: 'Bristles with opinions.',
})
