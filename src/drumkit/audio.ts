import { PIECE_IDS, type PieceId } from './pieces'

/** The crash is a secret, so it isn't one of the kit's pieces */
export type SoundId = PieceId | 'crash'

const samples = new Map<SoundId, AudioBuffer>()
let preloadStarted = false
let context: AudioContext | null = null
let master: GainNode
let muted = false
let noise: AudioBuffer

/**
 * Fetch and decode every recording. Missing or broken files are skipped, and
 * those pieces keep using their synthesized sound.
 */
export function preloadSounds() {
  if (preloadStarted) return
  preloadStarted = true

  // An offline context can decode before the visitor has interacted with the
  // page. A live AudioContext would be blocked by the browser at this point.
  const decoder = new OfflineAudioContext(2, 1, 44100)

  for (const id of PIECE_IDS) {
    fetch(`/sounds/${id}.mp3`)
      .then(async (res) => {
        // Vite's dev server answers missing files with index.html, not a 404
        const isPage = res.headers.get('content-type')?.includes('text/html')
        if (!res.ok || isPage) return
        samples.set(id, await decoder.decodeAudioData(await res.arrayBuffer()))
      })
      .catch(() => {
        console.warn(`Could not load /sounds/${id}.mp3, using the synth instead`)
      })
  }
}

/** Create the AudioContext if needed and wake it up. Call from user input. */
export function unlockAudio(): AudioContext {
  if (!context) {
    context = new AudioContext({ latencyHint: 'interactive' })

    // The compressor stops loud overlapping hits from clipping
    const compressor = context.createDynamicsCompressor()
    compressor.connect(context.destination)
    master = context.createGain()
    master.gain.value = muted ? 0 : 1
    master.connect(compressor)

    noise = context.createBuffer(1, context.sampleRate * 2, context.sampleRate)
    const data = noise.getChannelData(0)
    for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1
  }
  if (context.state !== 'running') {
    // Rejected if the browser doesn't count this input as a gesture; the next
    // one tries again.
    context.resume().catch(() => {})
  }
  return context
}

export function setMuted(value: boolean) {
  muted = value
  if (context) master.gain.value = muted ? 0 : 1
}

/** Every call builds new nodes, so fast repeated hits overlap naturally. */
export function playSound(id: SoundId) {
  const ctx = unlockAudio()
  const sample = samples.get(id)
  if (sample) {
    const source = ctx.createBufferSource()
    source.buffer = sample
    source.connect(master)
    source.start()
  } else {
    SYNTHS[id](ctx)
  }
}

/* ---------- Synth fallbacks ---------- */

const SYNTHS: Record<SoundId, (ctx: AudioContext) => void> = {
  kick: (ctx) => sineDrop(ctx, 150, 45, 0.45, 1),
  snare: (ctx) => {
    noiseBurst(ctx, 1500, 0.2, 0.6)
    sineDrop(ctx, 240, 170, 0.12, 0.5)
  },
  hihat: (ctx) => noiseBurst(ctx, 7500, 0.08, 0.45),
  ride: (ctx) => {
    noiseBurst(ctx, 6000, 1.1, 0.1)
    metalRing(ctx, 1.8, 0.05)
  },
  tom1: (ctx) => sineDrop(ctx, 260, 150, 0.35, 0.8),
  tom2: (ctx) => sineDrop(ctx, 200, 112, 0.42, 0.8),
  floortom: (ctx) => sineDrop(ctx, 135, 70, 0.6, 0.9),
  crash: (ctx) => {
    noiseBurst(ctx, 2600, 1.9, 0.4)
    metalRing(ctx, 2.2, 0.06)
  },
}

/** A gain node that starts at `volume` and fades out over `seconds`. */
function fadeOut(ctx: AudioContext, volume: number, seconds: number) {
  const gain = ctx.createGain()
  gain.gain.setValueAtTime(volume, ctx.currentTime)
  gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds)
  gain.connect(master)
  return gain
}

function sineDrop(
  ctx: AudioContext,
  from: number,
  to: number,
  seconds: number,
  volume: number,
) {
  const now = ctx.currentTime
  const osc = ctx.createOscillator()
  osc.frequency.setValueAtTime(from, now)
  osc.frequency.exponentialRampToValueAtTime(to, now + seconds * 0.4)
  osc.connect(fadeOut(ctx, volume, seconds))
  osc.start(now)
  osc.stop(now + seconds)
}

function highpass(ctx: AudioContext, frequency: number, output: AudioNode) {
  const filter = ctx.createBiquadFilter()
  filter.type = 'highpass'
  filter.frequency.value = frequency
  filter.connect(output)
  return filter
}

function noiseBurst(
  ctx: AudioContext,
  cutoff: number,
  seconds: number,
  volume: number,
) {
  const source = ctx.createBufferSource()
  source.buffer = noise
  source.connect(highpass(ctx, cutoff, fadeOut(ctx, volume, seconds)))
  // A random offset keeps repeated hits from sounding identical
  source.start(ctx.currentTime, Math.random() * 0.8)
  source.stop(ctx.currentTime + seconds)
}

/** Square waves at clashing pitches read as metal rather than as a chord. */
function metalRing(ctx: AudioContext, seconds: number, volume: number) {
  const input = highpass(ctx, 3000, fadeOut(ctx, volume, seconds))
  for (const frequency of [411, 587, 733, 1093, 1481, 2137]) {
    const osc = ctx.createOscillator()
    osc.type = 'square'
    osc.frequency.value = frequency
    osc.connect(input)
    osc.start()
    osc.stop(ctx.currentTime + seconds)
  }
}
