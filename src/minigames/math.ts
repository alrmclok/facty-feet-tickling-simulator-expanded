import { h } from '../ui/dom'
import { randomInt, tapButton, type MiniGame } from './types'

function question(): [string, number] {
  const a = 2 + randomInt(11)
  const b = 2 + randomInt(8)
  const kind = randomInt(3)
  if (kind === 0) return [`${a} + ${b}`, a + b]
  if (kind === 1) return [`${a + b} - ${b}`, a]
  return [`${a} x ${b}`, a * b]
}

export const math: MiniGame = {
  name: 'MATH QUIZ',
  how: 'Pick the right answer. Do not pick the silly one!',
  start(ctx) {
    const [text, answer] = question()
    const wrongs = new Set<number>()
    while (wrongs.size < 2) {
      const n = answer + randomInt(11) - 5
      if (n !== answer && n >= 0) wrongs.add(n)
    }
    const pickRight = () => {
      // one question is worth several taps
      ctx.hit(6)
      ctx.done()
    }
    const pickWrong = () => {
      ctx.heal()
      ctx.done()
    }
    const buttons = [
      tapButton('btn big', String(answer), pickRight),
      ...[...wrongs].map((n) => tapButton('btn big', String(n), pickWrong)),
      tapButton('btn big mg-decoy', '6 7', pickWrong),
    ].sort(() => Math.random() - 0.5)
    ctx.area.append(h('div', { class: 'mg-math' }, h('p', { text: text + ' = ?' }), ...buttons))
    return () => {}
  },
}
