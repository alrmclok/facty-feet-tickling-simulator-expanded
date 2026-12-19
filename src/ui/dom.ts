import { createElement, type IconNode } from 'lucide'

type Kid = Node | string | null | false | undefined

/** Small element builder. Props: class, text, on<event> handlers, anything else becomes an attribute. */
export function h<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  props: Record<string, unknown> = {},
  ...kids: Kid[]
): HTMLElementTagNameMap[K] {
  const el = document.createElement(tag)
  for (const [k, v] of Object.entries(props)) {
    if (v === undefined || v === null || v === false) continue
    if (k === 'class') el.className = String(v)
    else if (k === 'text') el.textContent = String(v)
    else if (k.startsWith('on') && typeof v === 'function')
      el.addEventListener(k.slice(2).toLowerCase(), v as EventListener)
    else el.setAttribute(k, v === true ? '' : String(v))
  }
  for (const kid of kids) if (kid) el.append(kid)
  return el
}

export function icon(node: IconNode, size = 18): SVGElement {
  return createElement(node, { width: size, height: size, 'stroke-width': 2 }) as SVGElement
}

/**
 * Image with a CSS placeholder. The placeholder shows until the file loads,
 * and stays if the file is missing, so the game works without any assets.
 */
export function gameImg(src: string | undefined, label: string, cls = ''): HTMLElement {
  const box = h('div', { class: 'imgbox ' + cls })
  const ph = h('div', { class: 'ph', text: label })
  box.append(ph)
  if (src) {
    const img = new Image()
    img.alt = ''
    img.draggable = false
    img.onload = () => ph.replaceWith(img)
    img.src = src
  }
  return box
}

export const clear = (el: HTMLElement) => el.replaceChildren()
