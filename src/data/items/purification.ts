import { defineItem } from '../../core/define'

export default defineItem({
  id: 'purification',
  order: 17,
  name: 'Purification Halo',
  power: 30000,
  price: 1500000,
  tier: 'post',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/halo.png',
  desc: 'Cleansing, in every sense.',
})
