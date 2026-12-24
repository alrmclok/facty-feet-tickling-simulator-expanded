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
  sfx: {
    click: '/sounds/click.wav',
    attack: '/sounds/attack.wav',
    orange: '/sounds/orange.wav',
    buy: '/sounds/done.mp3',
    beep: '/sounds/beep.wav',
    wrong: '/sounds/wrong.mp3',
    tv: '/sounds/tv-channel.mp3',
  },
  defaultVolume: { master: 0.8, music: 0.6, sfx: 0.8 },
}
