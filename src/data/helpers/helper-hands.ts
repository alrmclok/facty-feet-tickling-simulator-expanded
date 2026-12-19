import { defineHelper } from '../../core/define'

export default defineHelper({
  id: 'helper_hands',
  order: 1,
  name: 'Helper Hands',
  share: 0.05,
  price: 900,
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/helpers/helper-hands.png',
  desc: 'Extra hands, no questions.',
})
