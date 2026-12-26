/*
 * A second tap that comes at once and at the same place was meant for what the first one did, but by then something else
 * may lie there: a tap on a player brings up the Place button under the finger, the last button of the matches makes way
 * for "Play again". On the same control it would undo the first one. So it doesn't count, and neither does a third one right
 * behind it. After that every tap counts again, so nobody who keeps tapping has to wait.
 */
const QUICK = 500
const THIRD = 300
const NEAR = 30

let last = { until: -Infinity, x: 0, y: 0, twice: false }

/** The tap before, whether it counted or not, and if the newest one came right behind it at the same place. */
let before = { at: -Infinity, x: 0, y: 0 }
let burst = false

/**
 * For what can't be taken back. Somebody who taps on and on to get past the spin would choose whoever lies under the thumb
 * and place him with one of the next taps. As long as the taps come that fast, nobody has looked at the button.
 */
export const hurried = () => burst

function onlyMeant(e: MouseEvent) {
  burst = e.detail > 0 && e.timeStamp - before.at < THIRD && Math.hypot(e.clientX - before.x, e.clientY - before.y) < NEAR
  // Keys and screen readers click without a finger.
  if (e.detail === 0) return
  before = { at: e.timeStamp, x: e.clientX, y: e.clientY }
  if (e.timeStamp < last.until && Math.hypot(e.clientX - last.x, e.clientY - last.y) < NEAR) {
    if (!last.twice) last = { ...last, until: Math.max(last.until, e.timeStamp + THIRD), twice: true }
    e.preventDefault()
    e.stopImmediatePropagation()
    return
  }
  last = { until: e.timeStamp + QUICK, x: e.clientX, y: e.clientY, twice: false }
}

/** The same for the keyboard: Enter held down on a player would go on to the Place button, and from there through the spin. */
function onlyPressed(e: KeyboardEvent) {
  if (!e.repeat || e.key !== 'Enter') return
  e.preventDefault()
  e.stopImmediatePropagation()
}

// Registered when the app loads, so they come before every other listener, also before the one that ends a spin.
window.addEventListener('click', onlyMeant, true)
window.addEventListener('keydown', onlyPressed, true)
