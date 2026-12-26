import { POSITIONS, type Draft, type Run, type TeamRating } from '../engine/types'
import { APP, capital } from '../i18n'
import * as g from './court/geometry'
import { inkOn } from './court/ink'
import { team } from './data'
import { HAN_FACE, HAN_FACES, isHan } from './han'
import { mood, type Mood } from './mood'
import type { Words } from './words'

const W = 1080
const H = 1350
const M = W / g.WIDTH
const GOAL_Y = 452
const INK = '#2A1036'
/** Where a wing's name starts, and how much floor tape stands out around a name. */
const EDGE = 24
const TAPE = { side: 8, top: 28, height: 36 }
const COLOR = { floor: '#8FD3C1', goal: '#F2643D', line: '#FFFFFF', tape: '#FFD447' }

/** Canvas only knows the width axis by these names. Widest first. */
const WIDTHS = ['ultra-expanded', 'extra-expanded', 'expanded', 'normal', 'semi-condensed', 'condensed', 'extra-condensed', 'ultra-condensed']
const face = (width: string, weight: number, size: number) => `${width} ${weight} ${size}px Anybody, ${HAN_FACES}, sans-serif`
const SMALL = `600 30px "Familjen Grotesk", ${HAN_FACES}, sans-serif`

type Ctx = CanvasRenderingContext2D

/** Picks the widest cut that fits. Returns the width that is still missing as a scale below 1. */
function fit(c: Ctx, text: string, weight: number, size: number, room: number, from = 'normal'): number {
  // In a Chinese text only the figures have cuts. Before they get very narrow, all of it gets smaller.
  for (const w of WIDTHS.slice(WIDTHS.indexOf(from), isHan(text) ? WIDTHS.indexOf('condensed') : undefined)) {
    c.font = face(w, weight, size)
    if (c.measureText(text).width <= room) return 1
  }
  return room / c.measureText(text).width
}

/** Latin letters may be squeezed a little when no cut is narrow enough. Chinese ones keep their shape and get smaller. */
function print(c: Ctx, text: string, x: number, y: number, scale = 1) {
  c.save()
  c.translate(x, y)
  c.scale(scale, isHan(text) ? scale : 1)
  c.fillText(text, 0, 0)
  c.restore()
}

function splitName(name: string): string[] {
  const words = name.split(' ')
  if (name.length < 13 || words.length < 2) return [name]
  let best = [name]
  for (let i = 1; i < words.length; i++) {
    const pair = [words.slice(0, i).join(' '), words.slice(i).join(' ')]
    if (best.length === 1 || Math.max(...pair.map((p) => p.length)) <= Math.max(...best.map((p) => p.length))) best = pair
  }
  return best
}

/** How long a wing's name can be before its tape touches the goal area, for a line of text that stands at height `y`. */
function wingRoom(y: number): number {
  const down = y - TAPE.top - GOAL_Y
  const line = g.POST_L * M - Math.sqrt(((6 + g.LINE / 2) * M) ** 2 - down ** 2)
  return line - TAPE.side - EDGE
}

/** The same moods as on the result, only that a defeat keeps the light on: nobody shares a dark picture. */
function floor(c: Ctx, how: Mood) {
  c.fillStyle = how === 'perfect' ? COLOR.tape : COLOR.floor
  c.fillRect(0, 0, W, H)
  c.save()
  c.translate(0, GOAL_Y)
  c.scale(M, M)
  c.fillStyle = COLOR.goal
  c.fill(new Path2D(g.GOAL_AREA + 'Z'))
  c.strokeStyle = how === 'perfect' ? INK : how === 'won' ? COLOR.tape : COLOR.line
  c.lineWidth = g.LINE
  for (const d of [g.OUTLINE, g.GOAL_AREA, g.SEVEN, g.FOUR]) c.stroke(new Path2D(d))
  c.setLineDash([0.5, 0.36])
  c.stroke(new Path2D(g.NINE))
  c.setLineDash([])
  c.lineWidth = 0.05
  c.stroke(new Path2D(g.NET))
  const bar = new Path2D(`M${g.POST_L} 0H${g.POST_R}`)
  c.lineWidth = 0.26
  c.strokeStyle = INK
  c.stroke(bar)
  c.strokeStyle = COLOR.line
  c.setLineDash([0.3, 0.3])
  c.stroke(bar)
  c.restore()
}

export async function drawShareImage(draft: Draft, rating: TeamRating, run: Run, words: Words): Promise<Blob | null> {
  const { t, card } = words
  const names = POSITIONS.map((p) => card(draft.picks[p])?.name ?? '')
  // Asking for the exact letters makes the browser fetch the extended Latin file too, for the Nordic and Balkan names.
  const score = t.record(run)
  const letters = names.join('') + '0123456789' + score + t.recordWord + t.result.headline(run)
  const played = capital(words.played(draft), t.locale)
  const how = mood(run)
  const dare = t.share.dare[how === 'perfect' ? 'perfect' : how === 'won' ? 'beat' : 'better']
  const chinese = [letters, played, dare, t.result.perfect].join('')
  await Promise.all([
    document.fonts.load('900 100px Anybody', letters),
    document.fonts.load('700 32px Anybody', letters),
    document.fonts.load('600 32px "Familjen Grotesk"', 'abc'),
    // One file for all weights. Nobody needs it who has no Chinese on the picture.
    ...(isHan(chinese) ? [document.fonts.load(`900 100px "${HAN_FACE}"`, chinese)] : []),
  ]).catch(() => { /* the fallback font will do */ })
  await document.fonts.ready

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const c = canvas.getContext('2d')
  if (!c) return null

  floor(c, how)
  c.fillStyle = INK
  c.textBaseline = 'alphabetic'
  c.textAlign = 'left'
  // What was played, along the top.
  c.font = SMALL
  print(c, played, 54, 62, Math.min(1, (W - 2 * 54) / c.measureText(played).width))

  // The small word stands right behind the record, and the record gets the room that is left.
  c.font = face('normal', 800, 46)
  const word = t.recordWord ? 18 + c.measureText(t.recordWord).width : 0
  const narrow = fit(c, score, 900, 250, 750 - word, 'ultra-expanded')
  print(c, score, 50, 276, narrow)
  const end = 50 + c.measureText(score).width * narrow
  c.font = face('normal', 800, 46)
  c.fillText(t.recordWord, end + 18, 276)

  c.font = face('normal', 800, 46)
  const finish = t.result.headline(run)
  const headline = run.perfect ? t.result.perfect : finish
  print(c, headline, 54, 346, fit(c, headline, 800, 46, 940))
  // Next to the goal there is room for how it ended, too.
  if (run.perfect) print(c, finish, 54, 392, fit(c, finish, 700, 32, 380))

  // Grade, on a disc of floor tape.
  c.beginPath()
  c.arc(930, 196, 96, 0, Math.PI * 2)
  c.fillStyle = how === 'perfect' ? INK : COLOR.tape
  c.fill()
  c.fillStyle = how === 'perfect' ? COLOR.tape : INK
  c.textAlign = 'center'
  c.textBaseline = 'middle'
  c.font = face('normal', 900, 104)
  c.fillText(rating.grade, 930, 204)

  for (const pos of POSITIONS) {
    const who = card(draft.picks[pos])
    if (!who) continue
    const { x, y } = g.SPOT[pos]
    const cx = x * M
    const cy = GOAL_Y + y * M
    const [main, second] = team(who.teamId)?.colors ?? [INK, COLOR.line]
    c.beginPath()
    c.arc(cx, cy, 52, 0, Math.PI * 2)
    c.fillStyle = second
    c.fill()
    c.beginPath()
    c.arc(cx, cy, 42, 0, Math.PI * 2)
    c.fillStyle = main
    c.fill()
    c.fillStyle = inkOn(main)
    c.textAlign = 'center'
    c.textBaseline = 'middle'
    c.font = face('normal', 800, 42)
    c.fillText(String(rating.players[pos]), cx, cy + 3)

    c.textBaseline = 'alphabetic'
    const left = pos === 'LW'
    const right = pos === 'RW'
    c.textAlign = left ? 'left' : right ? 'right' : 'center'
    const tx = left ? EDGE : right ? W - EDGE : cx
    splitName(who.name).forEach((line, i) => {
      const y = cy + 88 + i * 36
      const scale = fit(c, line, 700, 33, left || right ? wingRoom(y) : 310)
      if (who.decade || left || right) {
        // Floor tape under the name of a legend, white on the yellow floor. Under any other wing's name bare floor, so that
        // the dashed line doesn't run through the letters.
        const wide = c.measureText(line).width * scale + 2 * TAPE.side
        const [bare, tape] = how === 'perfect' ? [COLOR.tape, COLOR.line] : [COLOR.floor, COLOR.tape]
        c.fillStyle = who.decade ? tape : bare
        c.fillRect(left ? tx - TAPE.side : right ? tx - wide + TAPE.side : tx - wide / 2, y - TAPE.top, wide, TAPE.height)
      }
      c.fillStyle = INK
      print(c, line, tx, y, scale)
    })
  }

  // The name of the game on the left, a dare for whoever gets the picture on the right. In a language that needs more room
  // than that they stand one above the other.
  c.textBaseline = 'alphabetic'
  c.fillStyle = INK
  c.font = face('normal', 800, 36)
  const wide = c.measureText(dare).width
  const beside = W - 2 * 54 - 30 - wide
  c.font = face('condensed', 900, 46)
  const oneLine = c.measureText(APP).width <= beside
  c.font = face('normal', 800, 36)
  c.textAlign = oneLine ? 'right' : 'left'
  print(c, dare, oneLine ? W - 54 : 54, oneLine ? H - 54 : H - 104, Math.min(1, (W - 2 * 54) / wide))
  c.textAlign = 'left'
  print(c, APP, 54, H - 52, fit(c, APP, 900, 46, oneLine ? beside : W - 2 * 54, 'expanded'))

  return new Promise((done) => canvas.toBlob(done, 'image/png'))
}
