import { defineItem } from '../../core/define'

export default defineItem({
  id: 'mothership_beam',
  order: 15,
  name: 'Mothership Ray',
  power: 11000,
  price: 670000,
  tier: 'post',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/mothership.png',
  desc: 'Take me to your ticklish leader.',
})
