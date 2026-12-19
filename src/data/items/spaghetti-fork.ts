import { defineItem } from '../../core/define'

export default defineItem({
  id: 'spaghetti_fork',
  order: 4,
  name: 'Spaghetti Fork',
  power: 20,
  price: 550,
  tier: 'early',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/spaghetti.png',
  desc: 'Twirl responsibly.',
})
