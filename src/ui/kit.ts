import type { CSSProperties } from 'react'
import { team } from './data'

/*
 * The one place that turns a team's two colours into what the screen paints with. The strip, the tape, the badges, the
 * discs and the shared picture all ask here, so a team looks the same everywhere.
 */

const INK = '#2A1036'
const WHITE = '#FFFFFF'
/** Letters on a team colour: the least contrast they may have. */
export const READS = 4.5
/** A shape against the light surfaces of the app, where nothing has to be read. */
const STANDS_OUT = 3

const parts = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) as [number, number, number]
const light = (hex: string) => {
  const [r, g, b] = parts(hex).map((v) => { const c = v / 255; return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4 }) as [number, number, number]
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** From 1, the same, to 21, black on white. */
export function contrast(a: string, b: string): number {
  const [x, y] = [light(a), light(b)]
  return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05)
}
const darker = (hex: string, by: number) => `#${parts(hex).map((v) => Math.round(v * (1 - by)).toString(16).padStart(2, '0')).join('')}`.toUpperCase()

export interface Kit {
  /** The ground: the shirt. A few shades go a little darker, because neither white nor ink would read on them. */
  main: string
  second: string
  /** Letters and figures on `main`: the second colour where it reads, otherwise white or ink. */
  on: string
  /** White or ink, whichever is seen better on `second`: the line around a flag on the strip. */
  onSecond: string
  /** The outline on white and on the bench, where a white or yellow shirt would melt away. */
  rim: string
  /** The line between the two colours, white like every line on a court. Only where they would run into each other: red on blue. */
  seam: string
  /** What takes turns with `second` on a goal post, the sign of the legends. */
  post: string
}

/** White or ink, whichever is seen better. */
const plain = (on: string) => (contrast(on, WHITE) >= contrast(on, INK) ? WHITE : INK)

export function kit([shirt, second]: readonly [string, string]): Kit {
  const best = [second, plain(shirt)].find((c) => contrast(shirt, c) >= READS)
  let main = shirt.toUpperCase()
  // Halfway between light and dark, neither colour of letters is good enough. Then the shirt gives way, not the reader.
  if (!best) for (let by = 0.01; contrast(main, WHITE) < READS; by += 0.01) main = darker(shirt, by)
  // White itself needs no white line. On sky blue or orange it is seen well enough.
  const close = contrast(main, second) < STANDS_OUT && contrast(second, WHITE) > 2
  const deep = light(main) < light(second) ? main : second
  return { main, second, on: best ?? WHITE, onSecond: plain(second), rim: contrast(deep, WHITE) >= STANDS_OUT ? deep : INK, seam: close ? WHITE : 'transparent', post: close ? WHITE : main }
}

const kits = new Map<string, Kit>()
export function kitOf(teamId: string): Kit {
  let k = kits.get(teamId)
  if (!k) kits.set(teamId, (k = kit(team(teamId)?.colors ?? [INK, WHITE])))
  return k
}

/** The same as CSS variables, for everything inside an element. */
export const kitStyle = (teamId: string): CSSProperties => {
  const { main, second, on, onSecond, rim, seam, post } = kitOf(teamId)
  return { '--main': main, '--second': second, '--on-main': on, '--on-second': onSecond, '--rim': rim, '--seam': seam, '--post': post } as CSSProperties
}
