import { defineItem } from '../../core/define'

export default defineItem({
  id: 'red_rose',
  order: 11,
  name: 'Hospital Rose',
  power: 750,
  price: 32000,
  tier: 'grind',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/rose.png',
  desc: 'A rose from a hospital room.',
})
