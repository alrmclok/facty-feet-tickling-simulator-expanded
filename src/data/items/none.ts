import { defineItem } from '../../core/define'

export default defineItem({
  id: 'none',
  order: 0,
  name: 'None',
  power: 1,
  price: 0,
  tier: 'early',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/none.png',
  desc: 'Just your finger.',
})
