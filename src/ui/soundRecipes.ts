import type { How, Sound } from './sound'

/*
 * What every sound is made of: oscillators, noise and filters, no recordings. Nothing here knows about the game or about
 * when something plays, so scripts can render the same recipes into files and measure them.
 */

/** Nothing leaves the mixer louder than this, whatever plays at once: 9 dB under full scale. */
const CEILING = 10 ** (-9 / 20)
const loud = (db: number) => 10 ** (db / 20)

/**
 * How far each recipe is turned up or down, in dB. Measured, not guessed: with these its peak after the mixer is where
 * docs/DESIGN.md wants it. Whoever changes a recipe has to measure again.
 */
const TRIM: Record<Sound, number> = {
  tick: -15.7, click: -15.1, land: -18.9, legend: -15.8, pick: -17, place: -18.7, whistle: -22.7, bounce: -18.6,
  goal: -15.6, cheer: -11.8, groan: -13.3, horn: -13.7, cup: -5.2, perfect: -5.2, turn: -12.9, grade: -16.8,
}
/** The same for a stand in a smaller round. */
const BIGGER: Partial<Record<Sound, readonly number[]>> = { cheer: [-5.3, -4.7, -2.3, 0], groan: [-6.6, -5.6, -2.4, 0] }

/** What is made once and used by many: two seconds of noise, and people. */
export interface Stock { noise: AudioBuffer; cheer?: AudioBuffer; groan?: AudioBuffer }

/** One sound while it plays. `out` is for fading it, `end` is when it is over by itself. */
export interface Take { out: GainNode; sources: AudioScheduledSourceNode[]; end: number }

/* ---- The end of the line ---- */

/** Rounds off the top, evens out what comes at once, and shuts at the ceiling. Everything goes through here. */
export function mixer(ctx: BaseAudioContext): AudioNode {
  const top = ctx.createBiquadFilter()
  top.type = 'lowpass'
  top.frequency.value = 7000
  top.Q.value = -3
  const even = ctx.createDynamicsCompressor()
  even.threshold.value = -18
  even.ratio.value = 4
  even.knee.value = 12
  even.attack.value = 0.003
  even.release.value = 0.12
  // The browser's compressor turns everything up again by an amount of its own. This takes it back.
  const back = ctx.createGain()
  back.gain.value = loud(-5.5)
  const shut = ctx.createWaveShaper()
  const straight = CEILING * 0.7
  shut.curve = Float32Array.from({ length: 4097 }, (_, i) => {
    const x = i / 2048 - 1
    const over = Math.abs(x) - straight
    return over <= 0 ? x : Math.sign(x) * (straight + (CEILING - straight) * Math.tanh(over / (CEILING - straight)))
  })
  top.connect(even).connect(back).connect(shut).connect(ctx.destination)
  return top
}

/* ---- Stock ---- */

/** The same numbers every time, so what was measured is what plays. */
function dice(seed: number) {
  return () => {
    seed = (seed + 0x6d2b79f5) | 0
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function makeNoise(ctx: BaseAudioContext): AudioBuffer {
  const buffer = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate)
  const data = buffer.getChannelData(0)
  const roll = dice(7)
  for (let i = 0; i < data.length; i++) data[i] = roll() * 2 - 1
  return buffer
}

/** A mouth: three narrow bands of whatever goes in. [Hz, how sharp, how loud] */
type Mouth = readonly (readonly [number, number, number])[]
const AH: Mouth = [[780, 5, 0.9], [1200, 6, 0.9], [2600, 9, 0.12]]
const EH: Mouth = [[620, 5, 0.8], [1650, 7, 0.6], [2500, 9, 0.12]]
const YEAH: Mouth = [[900, 5, 1], [1400, 6, 0.8], [2700, 9, 0.12]]
const OH: Mouth = [[480, 5, 1], [860, 7, 0.55], [2400, 9, 0.05]]
const OOH: Mouth = [[360, 4, 1], [720, 6, 0.4], [2200, 9, 0.02]]

function mouth(ctx: BaseAudioContext, shape: Mouth, side: number): AudioNode {
  const inside = ctx.createGain()
  const pan = ctx.createStereoPanner()
  pan.pan.value = side
  for (const [hz, sharp, level] of shape) {
    const band = ctx.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = hz
    band.Q.value = sharp
    const gain = ctx.createGain()
    gain.gain.value = level
    inside.connect(band).connect(gain).connect(pan)
  }
  pan.connect(ctx.destination)
  return inside
}

const SEATS = [-0.7, -0.25, 0.25, 0.7]

/**
 * A stand full of people, rendered once and in the background. A crowd is mostly a rush of noise in the range of voices,
 * but it only stops being a hiss when single people stick out of it, so there are some, each with a pitch, a start and an
 * end of his own. Later a cheer only plays a piece of this, so many voices cost a phone no more than one.
 */
async function people(kind: 'cheer' | 'groan'): Promise<AudioBuffer> {
  const cheer = kind === 'cheer'
  const long = cheer ? 5.2 : 1.2
  const ctx = new OfflineAudioContext(2, 24000 * long, 24000)
  const roll = dice(cheer ? 11 : 23)
  const between = (a: number, b: number) => a + (b - a) * roll()

  // Everybody else: noise, coming in gusts, and different on the left and on the right.
  const noise = makeNoise(ctx)
  for (const side of [-0.8, 0.8]) {
    const pan = ctx.createStereoPanner()
    pan.pan.value = side
    // White noise has far too much on top. A shouting crowd is loudest around 1 kHz and falls off quickly above 2.
    const dark = ctx.createBiquadFilter()
    dark.type = 'lowpass'
    dark.frequency.value = cheer ? 1800 : 900
    const gusts = ctx.createGain()
    for (const hz of [between(2, 3), between(5, 8)]) {
      const wind = ctx.createOscillator()
      wind.frequency.value = hz
      const depth = ctx.createGain()
      depth.gain.value = 0.16
      wind.connect(depth).connect(gusts.gain)
      wind.start()
    }
    const rush = ctx.createBufferSource()
    rush.buffer = noise
    rush.loop = true
    for (const [hz, sharp, level] of cheer ? [[700, 1.2, 1], [1150, 1.4, 0.8]] as const : [[600, 1.4, 1]] as const) {
      const band = ctx.createBiquadFilter()
      band.type = 'bandpass'
      band.Q.value = sharp
      band.frequency.setValueAtTime(hz, 0)
      if (!cheer) band.frequency.exponentialRampToValueAtTime(320, 0.9)
      const gain = ctx.createGain()
      gain.gain.value = level * 0.6
      rush.connect(band).connect(gain).connect(gusts)
    }
    gusts.connect(dark).connect(pan).connect(ctx.destination)
    rush.start(0, side > 0 ? 0.9 : 0)
  }

  const mouths = SEATS.flatMap((side) => (cheer ? [AH, EH, YEAH] : [OOH, OH]).map((shape) => mouth(ctx, shape, side)))
  for (let i = 0; i < (cheer ? 90 : 36); i++) {
    const voice = ctx.createOscillator()
    voice.type = 'sawtooth'
    // Men and women, shouting: well above how they speak. An "ooh" is lower and starts almost together.
    const hz = cheer ? between(170, 430) : between(115, 250)
    const from = cheer ? Math.max(0, between(-0.4, long - 0.6)) : between(0, 0.16)
    const till = Math.min(from + (cheer ? between(0.7, 1.8) : between(0.7, 1)), long)
    voice.frequency.setValueAtTime(hz * (cheer ? 0.84 : 1.04), from)
    voice.frequency.exponentialRampToValueAtTime(hz, from + (till - from) * 0.2)
    voice.frequency.exponentialRampToValueAtTime(hz * (cheer ? between(0.8, 0.96) : between(0.68, 0.78)), till)
    // Nobody holds a note.
    const shake = ctx.createOscillator()
    shake.frequency.value = between(4, 7)
    const depth = ctx.createGain()
    depth.gain.value = between(10, 45)
    shake.connect(depth).connect(voice.detune)
    const gain = ctx.createGain()
    const level = cheer ? between(0.15, 0.55) : between(0.2, 0.5)
    gain.gain.setValueAtTime(0, from)
    gain.gain.linearRampToValueAtTime(level, from + (cheer ? 0.12 : 0.08))
    gain.gain.setValueAtTime(level, from + (till - from) * 0.55)
    gain.gain.linearRampToValueAtTime(0, till)
    voice.connect(gain).connect(mouths[Math.floor(roll() * mouths.length)]!)
    for (const x of [voice, shake]) { x.start(from); x.stop(till) }
  }
  return ctx.startRendering()
}

/** Fills the stands. Until that is done, and in a browser that can't, a cheer is only the rush. */
export async function fill(stock: Stock) {
  [stock.cheer, stock.groan] = await Promise.all([people('cheer'), people('groan')])
}

/* ---- The bench everything is built on ---- */

interface Tone {
  type?: OscillatorType; from: number; to?: number; at?: number; ms: number; rise?: number; hold?: number; level: number
  /** Takes the edge off: nothing above this. */
  through?: number
  /** A pea that rattles in it, this many times a second: it lets the air through and shuts it off, and bends the tone. */
  rattle?: number
}
interface Puff { band: number; to?: number; sharp?: number; type?: BiquadFilterType; at?: number; ms: number; rise?: number; hold?: number; level: number }

/** `k` moves everything up or down in pitch. */
function bench(ctx: BaseAudioContext, into: AudioNode, stock: Stock, start: number, k: number, take: Take) {
  /** From nothing to `level`, and gone by the end without a step: 60 dB down, then a straight line to nothing. */
  const shape = (level: number, from: number, ms: number, rise: number, hold: number) => {
    const gain = ctx.createGain()
    const end = from + ms / 1000
    const up = from + rise / 1000
    const still = Math.min(up + hold / 1000, end - 0.006)
    gain.gain.setValueAtTime(0, from)
    gain.gain.linearRampToValueAtTime(level, up)
    if (hold) gain.gain.setValueAtTime(level, still)
    gain.gain.exponentialRampToValueAtTime(level / 1000, end - 0.002)
    gain.gain.linearRampToValueAtTime(0, end)
    gain.connect(into)
    return gain
  }
  const run = (source: AudioScheduledSourceNode, from: number, ms: number, offset?: number) => {
    const end = from + ms / 1000
    if (offset === undefined) source.start(from)
    else (source as AudioBufferSourceNode).start(from, offset)
    source.stop(end)
    take.sources.push(source)
    take.end = Math.max(take.end, end)
  }
  const glide = (param: AudioParam, from: number, to: number, at: number, ms: number) => {
    param.setValueAtTime(from, at)
    if (to !== from) param.exponentialRampToValueAtTime(to, at + ms / 1000)
  }
  let puffs = 0

  return {
    tone({ type = 'sine', from, to = from, at = 0, ms, rise = 2, hold = 0, level, through, rattle }: Tone) {
      const source = ctx.createOscillator()
      source.type = type
      const t = start + at / 1000
      glide(source.frequency, from * k, to * k, t, ms)
      let last: AudioNode = source
      if (through) {
        const soft = ctx.createBiquadFilter()
        soft.type = 'lowpass'
        soft.frequency.value = through * k
        last = last.connect(soft)
      }
      if (rattle) {
        const pea = ctx.createOscillator()
        pea.type = 'triangle'
        pea.frequency.value = rattle
        const air = ctx.createGain()
        air.gain.value = 0.62
        const depth = ctx.createGain()
        depth.gain.value = 0.38
        const bend = ctx.createGain()
        bend.gain.value = 45
        pea.connect(depth).connect(air.gain)
        pea.connect(bend).connect(source.frequency)
        run(pea, t, ms)
        last = last.connect(air)
      }
      last.connect(shape(level, t, ms, rise, hold))
      run(source, t, ms)
    },
    puff({ band, to = band, sharp = 1, type = 'bandpass', at = 0, ms, rise = 1, hold = 0, level }: Puff) {
      const source = ctx.createBufferSource()
      source.buffer = stock.noise
      source.loop = true
      const filter = ctx.createBiquadFilter()
      filter.type = type
      filter.Q.value = sharp
      const t = start + at / 1000
      glide(filter.frequency, band * k, to * k, t, ms)
      source.connect(filter).connect(shape(level, t, ms, rise, hold))
      run(source, t, ms, puffs++ * 0.31)
    },
    /** A piece of the stand. It gets brighter as it gets louder, the way people do. */
    stand(who: 'cheer' | 'groan', { at = 0, ms, rise, hold, level, piece }: { at?: number; ms: number; rise: number; hold: number; level: number; piece: number }) {
      const source = ctx.createBufferSource()
      const t = start + at / 1000
      const open = ctx.createBiquadFilter()
      const crowd = stock[who]
      source.buffer = crowd ?? stock.noise
      if (crowd) {
        open.type = 'lowpass'
        open.frequency.setValueAtTime(900, t)
        open.frequency.exponentialRampToValueAtTime(who === 'cheer' ? 4200 : 2000, t + rise / 1000)
        open.frequency.exponentialRampToValueAtTime(who === 'cheer' ? 1500 : 700, t + ms / 1000)
      } else {
        source.loop = true
        open.type = 'bandpass'
        open.Q.value = 0.8
        glide(open.frequency, who === 'cheer' ? 900 : 600, who === 'cheer' ? 900 : 320, t, ms)
      }
      if (who === 'groan') source.playbackRate.value = [1, 0.95, 1.04][piece % 3]!
      source.connect(open).connect(shape(level, t, ms, rise, hold))
      run(source, t, ms, who === 'cheer' ? 0.15 + (piece % 4) * 0.4 : 0)
    },
  }
}
type Bench = ReturnType<typeof bench>

const hz = (semitones: number) => 440 * 2 ** (semitones / 12)
const D4 = hz(-7), G4 = hz(-2), A4 = hz(0), C5 = hz(3), D5 = hz(5), E5 = hz(7), G5 = hz(10)

/* ---- The recipes ---- */

/** A ball smacks into two hands. A phone plays next to nothing under 200 Hz, so every thump has a part above it. */
const smack = (b: Bench) => {
  b.puff({ band: 950, sharp: 0.7, ms: 75, hold: 8, level: 2.4 })
  b.tone({ from: 210, to: 95, ms: 160, hold: 20, level: 0.5 })
  b.tone({ type: 'triangle', from: 350, to: 290, ms: 130, hold: 25, level: 0.75 })
}
/** A note without an edge: a little like a hall organ. */
const note = (b: Bench, from: number, at: number, ms: number, level: number, hold = 0, rise = 14) => {
  b.tone({ type: 'triangle', from, at, ms, rise, hold, level })
  b.tone({ from: from * 2, at, ms: ms * 0.7, rise, hold: hold * 0.6, level: level * 0.22 })
}
const nail = (b: Bench, k: number, at = 0) => {
  b.puff({ band: 1800 * k, sharp: 1.6, at, ms: 15, hold: 6, level: 1 })
  b.tone({ type: 'triangle', from: 900 * k, at, ms: 25, rise: 1, hold: 6, level: 0.35 })
}
const party = (b: Bench, piece: number, ms: number) => {
  b.stand('cheer', { ms, rise: 220, hold: ms * 0.3, level: 1, piece })
  note(b, G4, 0, 420, 0.3, 120)
  note(b, C5, 200, 460, 0.3, 120)
}

const LONG = { cheer: [500, 600, 900, 1300], groan: [500, 600, 700, 900] } as const

function build(b: Bench, name: Sound, size: number, piece: number) {
  switch (name) {
    case 'tick': return nail(b, 1)
    case 'click': nail(b, 2 / 3); return nail(b, 2 / 3, 18)
    case 'land': return smack(b)
    case 'legend':
      smack(b)
      note(b, D4, 10, 890, 0.4, 160)
      note(b, A4, 10, 890, 0.32, 160)
      return note(b, D5, 120, 780, 0.34, 160)
    case 'pick':
      b.tone({ type: 'triangle', from: 520, ms: 40, hold: 8, level: 0.8 })
      return b.tone({ from: 1240, ms: 12, rise: 1, level: 0.25 })
    case 'place':
      b.puff({ band: 800, sharp: 0.8, ms: 50, level: 1.7 })
      b.tone({ from: 260, to: 130, ms: 110, hold: 15, level: 0.5 })
      return b.tone({ type: 'triangle', from: 420, to: 330, ms: 85, hold: 20, level: 0.65 })
    case 'whistle': {
      for (const from of [2050, 2170]) b.tone({ from, ms: 270, rise: 12, hold: 190, level: 0.5, rattle: 28 })
      return b.puff({ band: 2100, sharp: 3, ms: 270, rise: 12, hold: 190, level: 0.12 })
    }
    case 'bounce':
      b.puff({ band: 1500, sharp: 0.8, ms: 9, level: 0.9 })
      b.tone({ from: 240, to: 150, ms: 80, hold: 12, level: 0.5 })
      return b.tone({ type: 'triangle', from: 440, to: 330, ms: 70, hold: 14, level: 0.7 })
    case 'goal':
      b.puff({ band: 850, sharp: 0.7, ms: 55, level: 1.8 })
      b.tone({ from: 220, to: 105, ms: 130, hold: 18, level: 0.5 })
      b.tone({ type: 'triangle', from: 370, to: 300, ms: 110, hold: 20, level: 0.7 })
      // The net.
      return b.puff({ band: 2400, to: 1200, sharp: 1.1, at: 45, ms: 195, rise: 25, hold: 30, level: 0.85 })
    case 'cheer': return b.stand('cheer', { ms: LONG.cheer[size - 1]!, rise: 90 + size * 10, hold: LONG.cheer[size - 1]! * 0.25, level: 1, piece })
    case 'groan': return b.stand('groan', { ms: LONG.groan[size - 1]!, rise: 70, hold: LONG.groan[size - 1]! * 0.3, level: 1, piece })
    case 'horn':
      for (const from of [220, 277.2]) b.tone({ type: 'sawtooth', from, ms: 600, rise: 20, hold: 480, level: 0.5, through: 900 })
      return
    case 'cup':
      party(b, piece, 2600)
      return note(b, E5, 400, 1900, 0.34, 700)
    case 'perfect':
      party(b, piece, 2300)
      note(b, E5, 400, 460, 0.3, 120)
      note(b, G5, 620, 2300, 0.32, 900)
      return b.stand('cheer', { at: 1400, ms: 2200, rise: 350, hold: 700, level: 1, piece: piece + 1 })
    case 'turn':
      b.puff({ band: 1700, sharp: 1.2, ms: 12, level: 0.5 })
      return b.tone({ type: 'triangle', from: D5, at: 8, ms: 82, rise: 3, hold: 25, level: 0.7 })
    case 'grade':
      smack(b)
      // From an A upwards it is worth a chord.
      if (size > 1) for (const [from, at] of [[D4, 10], [A4, 10], [D5, 60]] as const) note(b, from, at, 450 - at, 0.3, 90)
      return
  }
}

/** Builds a sound that starts at `at` on the clock of `ctx`. `piece` is the part of the stand it takes, so that two cheers differ. */
export function make(ctx: BaseAudioContext, into: AudioNode, stock: Stock, name: Sound, { size = 1, step = 0, soft = 0 }: How, piece: number, at: number): Take {
  const out = ctx.createGain()
  const level = ctx.createGain()
  level.gain.value = loud(TRIM[name] + (BIGGER[name]?.[size - 1] ?? 0) - soft)
  level.connect(out).connect(into)
  const take: Take = { out, sources: [], end: at }
  build(bench(ctx, level, stock, at, 2 ** (step / 12), take), name, size, piece)
  return take
}
