import { defineItem } from '../../core/define'

export default defineItem({
  id: 'feather',
  order: 1,
  name: 'Feather',
  power: 3,
  price: 25,
  tier: 'early',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/feather.png',
  desc: 'Light, fluffy, deeply unfair.',
})
