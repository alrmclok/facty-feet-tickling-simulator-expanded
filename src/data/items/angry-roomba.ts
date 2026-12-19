import { defineItem } from '../../core/define'

export default defineItem({
  id: 'angry_roomba',
  order: 7,
  name: 'Angry Roomba',
  power: 105,
  price: 4800,
  tier: 'grind',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/roomba.png',
  desc: 'It has seen things.',
})
