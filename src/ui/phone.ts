import { X } from 'lucide'
import { audio } from '../core/audio'
import { bus } from '../core/bus'
import { achievements, events } from '../core/content'
import { enterHub, startEvent } from '../core/story'
import { syncOrientation } from '../core/orient'
import { clearUnread } from '../core/notifications'
import { exportSave, importSave, resetSave } from '../core/save'
import { changed, state } from '../core/state'
import { h, icon } from './dom'
import { closeSheet, openSheet } from './sheets'

export type PhoneTab = 'events' | 'achievements' | 'settings' | 'act'

export function mountPhone(): { open: (tab?: PhoneTab) => void } {
  let tab: PhoneTab = 'events'
  let renderedAch = -1

  const body = h('div', { class: 'phone-body' })
  const tabsEl = h('div', { class: 'tabs phone-tabs', role: 'tablist' })
  const panel = h(
    'section',
    { class: 'sheet phone', 'aria-label': 'Phone' },
    h(
      'div',
      { class: 'phone-head' },
      h('div', { class: 'phone-title', text: 'Phone' }),
      h('button', { class: 'icon-btn', type: 'button', 'aria-label': 'Close phone', onclick: closeSheet }, icon(X, 18)),
    ),
    tabsEl,
    body,
  )
  document.body.append(panel)

  const tabDefs: { id: PhoneTab | 'gallery' | 'act'; label: string; stub?: boolean }[] = [
    { id: 'events', label: 'Events' },
    { id: 'gallery', label: 'Gallery', stub: true },
    { id: 'achievements', label: 'Achievements' },
    { id: 'settings', label: 'Settings' },
    { id: 'act', label: 'Act' },
  ]
  const tabBtns = tabDefs.map((t) => {
    const b = h('button', {
      class: 'tab',
      type: 'button',
      role: 'tab',
      text: t.label,
      disabled: t.stub,
      title: t.stub ? 'Coming in a later build step' : undefined,
      onclick: () => {
        if (t.stub) return
        tab = t.id as PhoneTab
        render()
      },
    })
    tabsEl.append(b)
    return [t.id, b] as const
  })

  function open(t?: PhoneTab) {
    if (t) tab = t
    clearUnread()
    render()
    openSheet(panel)
  }

  function renderEvents() {
    const shown = events.filter((e) => state.events[e.id] && state.events[e.id] !== 'hidden')
    if (!shown.length) {
      body.append(h('p', { class: 'empty', text: 'Nothing here yet. Events appear as the story moves forward.' }))
      return
    }
    for (const e of shown) {
      const st = state.events[e.id]
      body.append(
        h(
          'div',
          { class: 'list-item' },
          h('div', { class: 'li-name', text: e.name }),
          h('div', { class: 'li-desc', text: e.desc }),
          h('div', { class: 'li-tag', text: st === 'done' ? 'Done' : st === 'new' ? 'New' : 'Available' }),
          (e.id === 'free-facty' || e.id === 'act-two') && st !== 'done'
            ? h('button', { class: 'btn small', type: 'button', text: 'Go', onclick: () => startEvent(e.id) })
            : null,
        ),
      )
    }
  }

  function renderAchievements() {
    renderedAch = state.achievements.length
    body.append(
      h('p', { class: 'summary', text: `${state.achievements.length} of ${achievements.length} earned` }),
    )
    for (const a of achievements) {
      const got = state.achievements.includes(a.id)
      body.append(
        h(
          'div',
          { class: 'list-item' + (got ? ' got' : '') },
          h('div', { class: 'li-name', text: a.name }),
          h('div', { class: 'li-desc', text: a.desc }),
          h('div', { class: 'li-tag', text: got ? 'Earned' : 'Locked' }),
        ),
      )
    }
  }

  function slider(label: string, key: 'master' | 'music' | 'sfx') {
    const input = h('input', {
      type: 'range',
      min: '0',
      max: '1',
      step: '0.05',
      value: String(state.settings[key]),
      'aria-label': label,
    })
    input.addEventListener('input', () => {
      state.settings[key] = Number(input.value)
      audio.refreshVolume()
      changed()
    })
    return h('label', { class: 'set-row' }, h('span', { text: label }), input)
  }

  function toggleRow(label: string, key: 'trail' | 'numbers') {
    const input = h('input', { type: 'checkbox' })
    input.checked = state.settings[key]
    input.addEventListener('change', () => {
      state.settings[key] = input.checked
      changed()
    })
    return h('label', { class: 'set-row' }, h('span', { text: label }), input)
  }

  function renderSettings() {
    const file = h('input', { type: 'file', accept: 'application/json,.json', class: 'hidden' })
    file.addEventListener('change', async () => {
      const f = file.files?.[0]
      if (!f) return
      const ok = importSave(await f.text())
      msg.textContent = ok ? 'Save imported.' : 'That file is not a valid save.'
      if (ok) render()
    })
    const msg = h('p', { class: 'set-msg' })

    let armed = 0
    const reset = h('button', { class: 'btn danger', type: 'button', text: 'Reset save' })
    reset.onclick = () => {
      if (!armed) {
        reset.textContent = 'Press again to erase everything'
        armed = window.setTimeout(() => {
          armed = 0
          reset.textContent = 'Reset save'
        }, 4000)
        return
      }
      window.clearTimeout(armed)
      armed = 0
      resetSave()
      msg.textContent = 'Save erased.'
      reset.textContent = 'Reset save'
      render()
    }

    body.append(
      h('div', { class: 'set-group' }, slider('Master volume', 'master'), slider('Music volume', 'music'), slider('Effects volume', 'sfx')),
      h('div', { class: 'set-group' }, toggleRow('Tool trail on tap', 'trail'), toggleRow('Floating numbers', 'numbers')),
      h(
        'div',
        { class: 'set-group buttons' },
        h('button', {
          class: 'btn ghost',
          type: 'button',
          text: 'Export save',
          onclick: () => {
            const url = URL.createObjectURL(new Blob([exportSave()], { type: 'application/json' }))
            const a = h('a', { href: url, download: 'ffts2-save.json' })
            document.body.append(a)
            a.click()
            a.remove()
            URL.revokeObjectURL(url)
          },
        }),
        h('button', { class: 'btn ghost', type: 'button', text: 'Import save', onclick: () => file.click() }),
        reset,
      ),
      file,
      msg,
    )
    if (state.flags.actTwoReached) {
      const box = h('input', { type: 'checkbox' })
      box.checked = !!state.flags.landscape
      box.addEventListener('change', () => {
        state.flags.landscape = box.checked
        state.flags.landAsked = true
        changed()
        void syncOrientation()
      })
      body.prepend(h('label', { class: 'set-row' }, h('span', { text: 'Landscape for Act 2, story and fights' }), box))
    }
  }

  function renderAct() {
    if (!state.flags.actTwoReached) {
      body.append(h('p', { class: 'empty', text: 'Unlocks when Act 2 starts.' }))
      return
    }
    const pick = (text: string, on: boolean, go: () => void) =>
      h('button', { class: 'btn big', type: 'button', text, disabled: on, onclick: go })
    body.append(
      h('div', { class: 'set-group buttons' },
        pick('Act 1: Clicker', state.baseView === 'clicker', () => {
          state.act = 1
          state.baseView = 'clicker'
          changed()
          closeSheet()
        }),
        pick('Act 2: Hub', state.baseView === 'hub', enterHub),
      ),
    )
  }

  function render() {
    body.replaceChildren()
    for (const [id, b] of tabBtns) b.classList.toggle('active', id === tab)
    if (tab === 'events') renderEvents()
    else if (tab === 'achievements') renderAchievements()
    else if (tab === 'act') renderAct()
    else renderSettings()
  }

  // Keep the achievements list current while it is open.
  bus.on('change', () => {
    if (panel.classList.contains('open') && tab === 'achievements' && state.achievements.length !== renderedAch) render()
  })
  return { open }
}
