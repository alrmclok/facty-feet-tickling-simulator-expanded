import { audioCfg } from '../config/audio'
import { state } from './state'

// Every file is optional. A missing or broken file is skipped without errors.
let unlocked = false
let music: HTMLAudioElement | null = null
let musicKey = ''
const cache = new Map<string, HTMLAudioElement>()

// Web Audio is only used to muffle boss music. Without it the music plays as usual.
let ctx: AudioContext | null = null
let filter: BiquadFilterNode | null = null
const OPEN_HZ = 20000
const MUFFLED_HZ = 450

function route(el: HTMLAudioElement) {
  if (ctx?.state !== 'running') return // a sleeping context would silence the track
  if (!filter) {
    filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = OPEN_HZ
    filter.connect(ctx.destination)
  }
  ctx.createMediaElementSource(el).connect(filter)
}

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

const clamp01 = (n: number) => Math.max(0, Math.min(1, n))
let fadeTimer = 0
let fading: HTMLAudioElement | null = null

/** Fades the old track out and the new one in. Boss tracks start at full volume to stay on beat. */
function swap(next: HTMLAudioElement | null, instant: boolean) {
  window.clearInterval(fadeTimer)
  fading?.pause()
  const old = (fading = music)
  music = next
  const from = old?.volume ?? 0
  const start = performance.now()
  const step = () => {
    const t = clamp01((performance.now() - start) / audioCfg.crossfadeMs)
    if (old) old.volume = from * (1 - t)
    if (next) next.volume = clamp01(level('music') * (instant ? 1 : t))
    if (t === 1) {
      window.clearInterval(fadeTimer)
      old?.pause()
    }
  }
  step()
  fadeTimer = window.setInterval(step, 40)
  next?.play().catch(() => {})
}

export const audio = {
  /** Call from a user tap: browsers only allow sound after a tap. */
  unlock() {
    unlocked = true
    ctx ??= window.AudioContext ? new AudioContext() : null
    void ctx?.resume()
  },
  playSfx(key: keyof typeof audioCfg.sfx, rate = 1) {
    if (!unlocked) return
    const url =
    key === 'tv'
      ? `/sounds/tv-channel-${1 + Math.floor(Math.random() * audioCfg.tvCount)}.wav`
      : audioCfg.sfx[key]
    const node = get(url).cloneNode() as HTMLAudioElement
    node.volume = Math.max(0, Math.min(1, level('sfx')))
    node.preservesPitch = false
    node.playbackRate = rate
    node.play().catch(() => {})
  },
  playMusic(key: keyof typeof audioCfg.music) {
    if (!unlocked) return
    // the base screen track depends on where the player is
    if (key === 'idle' && state.baseView === 'hub') key = 'hub'
    if (music && musicKey === key) return audio.setPitch(1)
    musicKey = key
    const next = new Audio(audioCfg.music[key])
    next.loop = true
    const boss = key === 'noyah' || key === 'evilmaau'
    if (boss) route(next)
    audio.muffle(false)
    swap(next, boss)
  },
  muffle(on: boolean) {
    if (ctx) filter?.frequency.setTargetAtTime(on ? MUFFLED_HZ : OPEN_HZ, ctx.currentTime, 0.04)
  },
  pauseMusic() {
    music?.pause()
  },
  resumeMusic() {
    void ctx?.resume()
    music?.play().catch(() => {})
  },
  stopMusic() {
    musicKey = ''
    swap(null, false)
  },
  /** Below 1 is slower and deeper, 1 is normal. */
  setPitch(rate: number) {
    if (!music || !(rate >= 0.25 && rate <= 4)) return
    music.preservesPitch = false
    music.playbackRate = rate
  },
  refreshVolume() {
    if (music) music.volume = Math.max(0, Math.min(1, level('music')))
  },
}
