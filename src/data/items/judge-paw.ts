import { defineItem } from '../../core/define'

export default defineItem({
  id: 'judge_paw',
  order: 9,
  name: "Judge's Paw",
  power: 300,
  price: 15000,
  tier: 'grind',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/paw.png',
  desc: 'The verdict is: tickles.',
})
