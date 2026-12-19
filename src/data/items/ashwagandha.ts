import { defineItem } from '../../core/define'

export default defineItem({
  id: 'ashwagandha',
  order: 12,
  name: 'Ashwagandha Leaf',
  power: 2200,
  price: 175000,
  tier: 'post',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/ashwagandha.png',
  desc: 'Very calming. Very ticklish.',
})
