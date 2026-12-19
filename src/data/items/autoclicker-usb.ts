import { defineItem } from '../../core/define'

export default defineItem({
  id: 'autoclicker_usb',
  order: 10,
  name: 'Macro USB',
  power: 480,
  price: 23000,
  tier: 'grind',
  // act_req: 3, // optional. Missing = unlockable from Act 1
  img: '/images/items/usb.png',
  desc: 'Plug in and look away.',
})
