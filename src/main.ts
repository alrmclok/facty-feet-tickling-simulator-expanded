import '@fontsource/open-sans/400.css'
import '@fontsource/open-sans/600.css'
import '@fontsource/open-sans/800.css'
import './style.css'

import { isAllowedPath } from './config/paths'
import { audio } from './core/audio'
import { bus } from './core/bus'
import { checkAchievements, startTicker } from './core/game'
import { layers } from './core/layers'
import { loadSave, startAutosave } from './core/save'
import { mountOrientation } from './core/orient'
import { mountStory } from './core/story'
import { changed } from './core/state'
import { mountDebug } from './debug/debug'
import { h } from './ui/dom'
import { mountHud } from './ui/hud'
import { mountHub } from './ui/hub'
import { showNotFound } from './ui/notFound'
import { mountPhone } from './ui/phone'
import { initSheets } from './ui/sheets'
import { mountShop } from './ui/shop'
import { mountBackdrop, mountStage } from './ui/stage'
import { showStart } from './ui/start'
import { mountToasts } from './ui/toasts'
import { mountToolbar } from './ui/toolbar'

async function boot() {
  const app = document.getElementById('app')!

  // A leftover flag means the page was refreshed in the middle of a boss or VN (used from step 2).
  const refreshed = layers.consumeRefreshFlags()
  if (refreshed.boss || refreshed.vn) console.info('[boot] refreshed mid-layer', refreshed)

  loadSave()

  // Full-screen click screen: counter and buttons on top, Facty in the middle, tool carousel at the bottom.
  const screen = h('div', { class: 'screen' })
  const area = h('main', { class: 'stage-area' })
  app.append(screen)
  mountBackdrop(screen)
  initSheets()
  const shop = mountShop()
  const phone = mountPhone()
  mountHud(screen, {
    shop: shop.open,
    phone: () => phone.open(),
    settings: () => phone.open('settings'),
  })
  screen.append(area)
  mountStage(area)
  mountToolbar(screen)
  mountHub(screen)
  mountToasts()
  mountStory()
  mountOrientation()
  if (new URLSearchParams(location.search).has('debug')) mountDebug()

  bus.on('change', checkAchievements)
  changed()
  document.addEventListener('dragstart', (e) => e.preventDefault()) // no dragging text or images

  await showStart()
  startAutosave() // nothing is written until the player presses Start or Continue
  audio.unlock()
  audio.playMusic('idle')
  startTicker()
}

if (isAllowedPath(location.pathname)) void boot()
else showNotFound()
