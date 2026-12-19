import { defineEvent } from '../../core/define'

// Hidden until the Noyah fight exists (build step 3).
export default defineEvent({
  id: 'defeat-noyah',
  order: 1,
  name: 'Defeat Noyah',
  desc: 'Something is waiting after the Lightbulb.',
  initial: 'hidden',
})
