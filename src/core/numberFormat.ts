import { economy } from '../config/economy'

// K..Dc, then aa, ab, ... up to the 1e100 clamp (last name is "av").
const named = ['', 'K', 'M', 'B', 'T', 'Qa', 'Qi', 'Sx', 'Sp', 'Oc', 'No', 'Dc']
const suffixes: string[] = [...named]
for (let i = 0; i < 22; i++) suffixes.push('a' + String.fromCharCode(97 + i))

/** Whole number below 1,000, otherwise three significant digits (1.23K, 12.3K, 123K). */
export function fmt(n: number): string {
  if (!Number.isFinite(n) || n >= economy.maxValue) return 'MAX'
  if (n < 0) return '-' + fmt(-n)
  if (n < 1000) return String(Math.floor(n))
  let i = Math.floor(Math.log10(n) / 3)
  let v = n / Math.pow(1000, i)
  // Rounding can push 999.6 up to 1000: move to the next suffix.
  if (v >= 999.5 && i + 1 < suffixes.length) {
    i += 1
    v = n / Math.pow(1000, i)
  }
  const digits = v < 10 ? 2 : v < 100 ? 1 : 0
  return v.toFixed(digits) + suffixes[Math.min(i, suffixes.length - 1)]
}

export function clamp(n: number): number {
  return Math.min(n, economy.maxValue)
}

/** For per-click and per-second rates: keeps small decimals (1.25, 12.3), then falls back to fmt. */
export function fmtRate(n: number): string {
  if (n >= 1000) return fmt(n)
  const d = n < 10 ? 2 : 1
  return n.toFixed(d).replace(/\.?0+$/, '')
}
