// Audio files. All optional: a missing file is silently skipped.
export const audioCfg = {
  music: {
    idle: '/sounds/idle.mp3',
    vn: '/sounds/music-vn.mp3',
    hub: '/sounds/music-hub.mp3',
    bedroom: '/sounds/music-bedroom.mp3',
    aftermath: '/sounds/music-aftermath.mp3',
    noyah: '/sounds/music-boss-noyah.mp3',
    evilmaau: '/sounds/music-boss-evilmaau.mp3',
  },
  crossfadeMs: 1000,
  tvCount: 3,
  sfx: {
    click: '/sounds/click.wav',
    attack: '/sounds/attack.wav',
    orange: '/sounds/orange.wav',
    buy: '/sounds/done.wav',
    beep: '/sounds/beep.wav',
    wrong: '/sounds/wrong.wav',
    stop: '/sounds/stop.wav',
    open: '/sounds/open.wav',
    tv: '/sounds/tv-channel.wav',
  },
  defaultVolume: { master: 0.8, music: 0.6, sfx: 0.8 },
}
