// Backgrounds come as <name>-mobile.png and <name>-desktop.png. If one is missing the other
// is used, and if both are missing the CSS background underneath stays.
const desktop = matchMedia('(min-width: 900px) and (min-height: 501px)')

const exists = (url: string) =>
  new Promise<boolean>((resolve) => {
    const img = new Image()
    img.onload = () => resolve(true)
    img.onerror = () => resolve(false)
    img.src = url
  })

/** Calls apply with the best picture, again when the screen size class changes. Returns stop(). */
export function watchBackground(name: string, apply: (url: string | null) => void) {
  let latest = 0
  const pick = async () => {
    const mine = ++latest
    const order = desktop.matches ? ['desktop', 'mobile'] : ['mobile', 'desktop']
    for (const kind of order) {
      const url = `/images/backgrounds/${name}-${kind}.png`
      const found = await exists(url)
      if (mine !== latest) return
      if (found) return apply(url)
    }
    apply(null)
  }
  desktop.addEventListener('change', pick)
  void pick()
  return () => {
    latest += 1
    desktop.removeEventListener('change', pick)
  }
}
