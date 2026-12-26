export const vn = {
  typeMs: 28, // per character
  beepEvery: 2, // beep on every 2nd non-space character
  slideMs: 400,
  fadeMs: 400, // fadeBlack on/off
  cgFadeMs: 400,
  cgBoxAlpha: 0.65, // dialogue box opacity while a CG is up
  guardMs: 600, // taps are ignored until this long after the last tap on a new scene
  swapGuardMs: 150, // shorter guard when one scene follows another
  chainMs: 800, // a scene starting this soon after the last one counts as following it
  positions: { offleft: -50, left: 25, midleft: 30, center: 50, midright: 70, right: 75, offright: 150 },
}
