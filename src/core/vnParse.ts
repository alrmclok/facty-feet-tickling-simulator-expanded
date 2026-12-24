import { vn } from '../config/vn'

export type Cmd =
  | { op: 'say'; who: string; expr?: string; text: string }
  | { op: 'char'; act: 'show' | 'move' | 'hide'; who: string; pos?: string; expr?: string; fade: boolean }
  | { op: 'choice'; options: { text: string; to: number }[] }
  | { op: 'if'; flag: string; to: number }
  | { op: 'goto'; to: number }
  | { op: 'do'; name: string; arg: string }

const simple = ['bg', 'music', 'pitch', 'sfx', 'fadeBlack', 'shake', 'flash', 'bond', 'setFlag', 'startBoss', 'win', 'lose', 'end']

export function parseScript(file: string, src: string, known: string[]) {
  const code: Cmd[] = []
  const errors: string[] = []
  const labels: Record<string, number> = {}
  const jumps: { at: number; label: string; line: number }[] = []
  const ifs: { to: number }[] = []
  let choice: { options: { text: string; to: number }[]; exits: { to: number }[] } | null = null

  src.split('\n').forEach((raw, i) => {
    const l = raw.trim()
    const fail = (m: string) => errors.push(`${m}, ${file} line ${i + 1}`)
    if (!l || l.startsWith('#')) return
    const [word, ...rest] = l.split(/\s+/)
    let m: RegExpMatchArray | null
    if (l === 'choice:') {
      const c = { op: 'choice' as const, options: [] }
      code.push(c)
      choice = { options: c.options, exits: [] }
    } else if ((m = l.match(/^option\s+"(.*)":$/))) {
      if (!choice) return fail('option outside choice')
      if (choice.options.length) {
        const g = { op: 'goto' as const, to: 0 }
        code.push(g)
        choice.exits.push(g)
      }
      choice.options.push({ text: m[1], to: code.length })
    } else if (l === 'choiceend') {
      choice?.exits.forEach((g) => (g.to = code.length))
      choice = null
    } else if ((m = l.match(/^if\s+(\w+)\s+then$/))) {
      const c = { op: 'if' as const, flag: m[1], to: 0 }
      code.push(c)
      ifs.push(c)
    } else if (l === 'else') {
      const open = ifs.pop()
      if (!open) return fail('else without if')
      const g = { op: 'goto' as const, to: 0 }
      code.push(g)
      open.to = code.length
      ifs.push(g)
    } else if (l === 'ifend') {
      const open = ifs.pop()
      if (open) open.to = code.length
      else fail('ifend without if')
    } else if (word === 'label') labels[rest[0]] = code.length
    else if (word === 'jump') {
      jumps.push({ at: code.length, label: rest[0], line: i + 1 })
      code.push({ op: 'goto', to: 0 })
    } else if (word === 'show' || word === 'move' || word === 'hide') {
      const who = (rest[0] ?? '').toLowerCase()
      const pos = l.match(/@(\w+)/)?.[1]
      if (!known.includes(who)) fail('unknown character ' + rest[0])
      if (pos && !(pos in vn.positions)) fail('unknown position ' + pos)
      code.push({ op: 'char', act: word, who, pos, expr: l.match(/\[(\w+)\]/)?.[1], fade: /fade(in|out)/.test(l) })
    } else if ((m = l.match(/^(\w+)(?:\s*\[(\w+)\])?:\s*(.+)$/))) {
      const who = m[1].toLowerCase()
      if (who !== 'narrator' && !known.includes(who)) fail('unknown character ' + m[1])
      const text = m[3].replace(/^"(.*)"$/, '$1').replace(/\\"/g, '"')
      code.push({ op: 'say', who, expr: m[2], text })
    } else if (word === 'cg') {
      if (!rest[0]) return fail('cg needs a name or off')
      code.push({ op: 'do', name: 'cg', arg: rest[0] })
    } else if (simple.includes(word)) code.push({ op: 'do', name: word, arg: rest.join(' ') })
    else fail('unknown line "' + l + '"')
  })

  for (const j of jumps) {
    if (j.label in labels) (code[j.at] as { to: number }).to = labels[j.label]
    else errors.push(`unknown label ${j.label}, ${file} line ${j.line}`)
  }
  if (choice || ifs.length) errors.push(`unclosed block, ${file}`)
  return { code, errors }
}
