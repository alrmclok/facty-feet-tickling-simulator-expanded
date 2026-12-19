import { defineHelper } from '../../core/define'

export default defineHelper({
  id: 'roomba_pal',
  order: 2,
  name: 'Roomba Pal',
  share: 0.05,
  price: 5000,
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/helpers/roomba-pal.png',
  desc: 'Cleans up after the giggling.',
})
