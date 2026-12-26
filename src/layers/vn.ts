import { audioCfg } from '../config/audio'
import { vn } from '../config/vn'
import { audio } from '../core/audio'
import { characters } from '../core/content'
import { layers } from '../core/layers'
import { state } from '../core/state'
import { parseScript } from '../core/vnParse'
import { gameImg, h } from '../ui/dom'

const raw = import.meta.glob('../data/scenes/*.vn.txt', { query: '?raw', import: 'default', eager: true })
const known = characters.map((c) => c.id)
export const scripts = new Map(
  Object.entries(raw).map(([path, src]) => {
    const id = path.split('/').pop()!.replace('.vn.txt', '')
    return [id, parseScript(id + '.vn.txt', src as string, known)] as const
  }),
)
export const scriptErrors = () => [...scripts.values()].flatMap((s) => s.errors)

export type VnResult = { result: 'win' | 'lose' | null; bond: boolean }

let lastSceneEnd = -Infinity

export function playScene(id: string): Promise<VnResult> {
  const code = scripts.get(id)?.code ?? []
  const skippable = state.gallery.includes(id) // only seen scenes can be skipped
  const bg = h('div', { class: 'vn-bg' })
  const cast = h('div', { class: 'vn-cast' })
  const cg = h('div', { class: 'vn-cg' })
  const nameEl = h('div', { class: 'vn-name' })
  const textEl = h('p', { class: 'vn-text' })
  const choices = h('div', { class: 'vn-choices' })
  const box = h('div', { class: 'vn-box' }, nameEl, textEl)
  const frame = h('div', { class: 'vn-frame' }, bg, cast, cg, choices, box)
  const root = h('div', { class: 'vn', tabindex: '0', role: 'dialog' }, frame)
  const actors = new Map<string, HTMLElement>()
  const out: VnResult = { result: null, bond: false }
  let pc = 0
  let timer = 0
  let full = ''
  let skipping = false
  let waitingChoice = false
  const chained = performance.now() - lastSceneEnd < vn.chainMs
  // a fresh story keeps the long guard so leftover spam taps don't eat line 1
  let readyAt = performance.now() + (chained ? vn.swapGuardMs : vn.guardMs)

  return new Promise((resolve) => {
    const finish = () => {
      window.clearInterval(timer)
      root.remove()
      lastSceneEnd = performance.now()
      if (!state.gallery.includes(id)) state.gallery.push(id)
      layers.pop()
      resolve(out)
    }

    /** <file>-<expr>.webp, or the base <file>.webp for neutral and missing pictures. */
    const setExpression = (el: HTMLElement, file: string, label: string, expr: string) => {
      if ((el.dataset.expr ?? 'neutral') === expr) {
        el.dataset.expr = expr
        return
      }
      el.dataset.expr = expr
      const base = `/images/characters/${file}.webp`
      const url = expr === 'neutral' ? base : `/images/characters/${file}-${expr}.webp`
      // swap only once loaded, so the old picture stays until then
      const img = new Image()
      img.alt = ''
      img.draggable = false
      img.onload = () => {
        if (el.dataset.expr === expr) el.replaceChildren(h('div', { class: 'imgbox vn-img' }, img))
      }
      img.onerror = () => {
        if (url === base) return el.replaceChildren(gameImg(base, label, 'vn-img'))
        if (new URLSearchParams(location.search).has('debug')) console.warn('[vn] missing expression', url)
        img.src = base
      }
      img.src = url
    }

    const actor = (who: string, expr?: string) => {
      let el = actors.get(who)
      const c = characters.find((x) => x.id === who)!
      if (!el) {
        el = h('div', { class: 'vn-actor gone' })
        el.style.left = vn.positions.center + '%'
        cast.append(el)
        actors.set(who, el)
        expr ??= 'neutral'
        el.append(gameImg(`/images/characters/${who === 'shaded' ? 'shaded-figure' : who}.webp`, c.name, 'vn-img'))
      }
      // an expression sticks until the script sets another one
      if (expr) setExpression(el, who === 'shaded' ? 'shaded-figure' : who, c.name, expr.toLowerCase())
      return el
    }

    const restart = (el: HTMLElement, cls: string) => {
      el.classList.remove(cls)
      void el.offsetWidth
      el.classList.add(cls)
    }

    const type = (text: string) => {
      full = text
      let n = 0
      textEl.textContent = ''
      timer = window.setInterval(() => {
        textEl.textContent = full.slice(0, ++n)
        if (full[n - 1] !== ' ' && n % vn.beepEvery === 0) audio.playSfx('beep', 0.8 + Math.random() * 0.4)
        if (n >= full.length) {
          window.clearInterval(timer)
          timer = 0
        }
      }, vn.typeMs)
    }

    /** Runs commands until the next dialogue line, choice or end. */
    const next = () => {
      while (pc < code.length) {
        const c = code[pc++]
        if (c.op === 'goto') pc = c.to
        else if (c.op === 'if') {
          if (!state.flags[c.flag]) pc = c.to
        } else if (c.op === 'char') {
          // show places at once (no spot: center if not on screen), move and hide slide
          const away = actors.get(c.who)?.classList.contains('gone') ?? true
          // coming back after a hide starts from the base picture again
          const back = c.act === 'show' && actors.has(c.who) && away
          const el = actor(c.who, c.expr ?? (back ? 'neutral' : undefined))
          const pos = c.pos ?? (c.act === 'show' && away ? 'center' : undefined)
          if (c.act === 'show' && pos) el.style.transition = 'none'
          else void el.offsetWidth
          if (pos) el.style.left = vn.positions[pos as keyof typeof vn.positions] + '%'
          void el.offsetWidth
          el.style.transition = ''
          el.classList.toggle('fade', c.fade)
          if (c.act !== 'move') el.classList.toggle('gone', c.act === 'hide')
        } else if (c.op === 'say') {
          if (c.who !== 'narrator' && (c.expr || actors.has(c.who))) actor(c.who, c.expr)
          if (skipping) continue
          for (const [who, el] of actors) el.classList.toggle('dim', c.who !== 'narrator' && who !== c.who)
          nameEl.textContent = characters.find((x) => x.id === c.who)?.name ?? ''
          box.classList.toggle('narration', c.who === 'narrator')
          type(c.text)
          return
        } else if (c.op === 'choice') {
          skipping = false
          waitingChoice = true
          for (const o of c.options)
            choices.append(
              h('button', {
                class: 'btn big',
                type: 'button',
                text: o.text,
                onclick: (e: Event) => {
                  e.stopPropagation()
                  choices.replaceChildren()
                  waitingChoice = false
                  pc = o.to
                  next()
                },
              }),
            )
          return
        } else {
          const { name, arg } = c
          if (name === 'bg') for (const who of actors.keys()) actor(who, 'neutral') // new place, base faces
          if (name === 'bg') bg.replaceChildren(gameImg(`/images/backgrounds/${arg}.png`, '', 'vn-bg-img'))
          else if (name === 'cg') {
            // 'off' keeps the old picture in place so it can fade out
            if (arg !== 'off') cg.replaceChildren(gameImg(`/images/cg/${arg}.png`, arg, 'vn-cg-img'))
            root.classList.toggle('cg', arg !== 'off')
          } else if (name === 'fadeBlack') root.classList.toggle('black', arg !== 'off')
          else if (name === 'music' && arg === 'off') audio.stopMusic()
          else if (name === 'pitch') audio.setPitch(Number(arg))
          else if (name === 'music' && arg in audioCfg.music) audio.playMusic(arg as keyof typeof audioCfg.music)
          else if (name === 'sfx' && !skipping && arg in audioCfg.sfx) audio.playSfx(arg as keyof typeof audioCfg.sfx)
          else if ((name === 'shake' || name === 'flash') && !skipping) restart(root, name)
          else if (name === 'bond') out.bond = true
          else if (name === 'setFlag') state.flags[arg] = true
          else if (name === 'win' || name === 'lose') {
            out.result = name
            break
          } else if (name === 'end' || name === 'startBoss') break
        }
      }
      finish()
    }

    const advance = () => {
      if (waitingChoice) return
      if (performance.now() < readyAt) {
        if (!chained) readyAt = performance.now() + vn.guardMs
        return
      }
      if (timer) {
        window.clearInterval(timer)
        timer = 0
        textEl.textContent = full
      } else next()
    }

    if (skippable)
      root.append(
        h('button', {
          class: 'btn ghost small vn-skip',
          type: 'button',
          text: 'Skip',
          onclick: (e: Event) => {
            e.stopPropagation()
            if (waitingChoice) return
            window.clearInterval(timer)
            timer = 0
            skipping = true
            next()
          },
        }),
      )
    root.addEventListener('click', advance)
    root.addEventListener('keydown', (e) => {
      if (e.target === root && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault()
        advance()
      }
    })
    root.style.setProperty('--slide', vn.slideMs + 'ms')
    root.style.setProperty('--fade', vn.fadeMs + 'ms')
    root.style.setProperty('--cg-fade', vn.cgFadeMs + 'ms')
    root.style.setProperty('--cg-box', String(vn.cgBoxAlpha))
    layers.push('vn')
    document.body.append(root)
    root.focus()
    // chapters use the hub track unless the script picks another
    if (id.startsWith('hub-')) audio.playMusic('hub')
    next()
  })
}
