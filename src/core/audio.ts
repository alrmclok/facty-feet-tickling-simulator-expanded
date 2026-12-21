import { audioCfg } from '../config/audio'
import { state } from './state'

// Every file is optional. A missing or broken file is skipped without errors.
let unlocked = false
let music: HTMLAudioElement | null = null
let musicKey = ''
const cache = new Map<string, HTMLAudioElement>()

const level = (channel: 'music' | 'sfx') => state.settings.master * state.settings[channel]

function get(url: string): HTMLAudioElement {
  let a = cache.get(url)
  if (!a) {
    a = new Audio(url)
    a.preload = 'auto'
    a.addEventListener('error', () => {}, { once: true })
    cache.set(url, a)
  }
  return a
}

export const audio = {
  /** Call from a user tap: browsers only allow sound after a tap. */
  unlock() {
    unlocked = true
  },
  playSfx(key: keyof typeof audioCfg.sfx, rate = 1) {
    if (!unlocked) return
    const url = audioCfg.sfx[key]
    const node = get(url).cloneNode() as HTMLAudioElement
    node.volume = Math.max(0, Math.min(1, level('sfx')))
    node.preservesPitch = false
    node.playbackRate = rate
    node.play().catch(() => {})
  },
  playMusic(key: keyof typeof audioCfg.music) {
    if (!unlocked) return
    if (music && musicKey === key) return
    music?.pause()
    musicKey = key
    music = new Audio(audioCfg.music[key])
    music.loop = true
    music.volume = Math.max(0, Math.min(1, level('music')))
    music.play().catch(() => {})
  },
  refreshVolume() {
    if (music) music.volume = Math.max(0, Math.min(1, level('music')))
  },
}
