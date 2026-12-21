// Audio files. All optional: a missing file is silently skipped.
export const audioCfg = {
  music: {
    idle: '/sounds/idle.mp3',
    vn: '/sounds/music-vn.mp3',
  },
  sfx: {
    click: '/sounds/click.wav',
    buy: '/sounds/done.mp3',
    beep: '/sounds/beep.wav',
    wrong: '/sounds/wrong.mp3',
  },
  defaultVolume: { master: 0.8, music: 0.6, sfx: 0.8 },
}
