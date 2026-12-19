import { defineItem } from '../../core/define'

export default defineItem({
  id: 'boop',
  order: 3,
  name: 'Boop Finger',
  power: 12,
  price: 220,
  tier: 'early',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/boop.png',
  desc: 'One precise boop.',
})
