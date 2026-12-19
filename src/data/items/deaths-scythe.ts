import { defineItem } from '../../core/define'

export default defineItem({
  id: 'deaths_scythe',
  order: 16,
  name: "Death's Scythe",
  power: 18000,
  price: 1000000,
  tier: 'post',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/scythe.png',
  desc: 'Reaping giggles.',
})
