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
import { changed } from './core/state'
import { mountDebug } from './debug/debug'
import { h } from './ui/dom'
import { mountHud } from './ui/hud'
import { showNotFound } from './ui/notFound'
import { mountPhone } from './ui/phone'
import { mountShop } from './ui/shop'
import { mountStage } from './ui/stage'
import { showStart } from './ui/start'
import { mountToasts } from './ui/toasts'

async function boot() {
  const app = document.getElementById('app')!

  // A leftover flag means the page was refreshed in the middle of a boss or VN (used from step 2).
  const refreshed = layers.consumeRefreshFlags()
  if (refreshed.boss || refreshed.vn) console.info('[boot] refreshed mid-layer', refreshed)

  loadSave()

  const stagePanel = h('section', { class: 'panel stage-panel' })
  const side = h('div', { class: 'side' })
  mountHud(app)
  app.append(h('main', { class: 'main' }, stagePanel, side))
  mountStage(stagePanel)
  mountShop(side)
  mountToasts()
  mountPhone()
  if (new URLSearchParams(location.search).has('debug')) mountDebug()

  bus.on('change', checkAchievements)
  changed()

  await showStart()
  startAutosave() // nothing is written until the player presses Start or Continue
  audio.unlock()
  audio.playMusic('idle')
  startTicker()
}

if (isAllowedPath(location.pathname)) void boot()
else showNotFound()
