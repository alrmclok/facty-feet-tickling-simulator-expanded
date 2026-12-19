import { defineItem } from '../../core/define'

export default defineItem({
  id: 'lightbulb',
  order: 5,
  name: 'Lightbulb',
  power: 35,
  price: 1200,
  tier: 'early',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/lightbulb.png',
  desc: 'Something about it feels like a bad idea.',
})
