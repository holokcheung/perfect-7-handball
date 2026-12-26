/**
 * Seeded randomness. Every use names its own stream, so adding a random call in one place never changes another.
 * Only integer maths, additions and multiplications: Math.log and friends may differ between browsers in the last digit.
 */
export type Rng = () => number

/** 53-bit hash of the joined parts, evenly spread. Also used to put things in a seeded order. */
export function hash(...parts: (string | number)[]): number {
  const text = parts.join('|')
  let a = 0xdeadbeef
  let b = 0x41c6ce57
  for (let i = 0; i < text.length; i++) {
    const c = text.charCodeAt(i)
    a = Math.imul(a ^ c, 2654435761)
    b = Math.imul(b ^ c, 1597334677)
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909)
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909)
  return 4294967296 * (2097151 & b) + (a >>> 0)
}

/** Numbers from 0 up to 1 (sfc32), the same for the same name on every device. */
export function stream(...name: (string | number)[]): Rng {
  const h = hash(...name)
  let a = h >>> 0
  let b = Math.floor(h / 4294967296) >>> 0
  let c = 0x9e3779b9
  let d = 1
  const next = () => {
    const t = (((a + b) | 0) + d) | 0
    d = (d + 1) | 0
    a = b ^ (b >>> 9)
    b = (c + (c << 3)) | 0
    c = (c << 21) | (c >>> 11)
    c = (c + t) | 0
    return (t >>> 0) / 4294967296
  }
  for (let i = 0; i < 12; i++) next()
  return next
}

/** Very nearly a normal distribution with mean 0 and deviation 1: a scaled sum of six uniform numbers. Never beyond 4.3. */
export function gauss(rng: Rng): number {
  return (rng() + rng() + rng() + rng() + rng() + rng() - 3) * Math.SQRT2
}
