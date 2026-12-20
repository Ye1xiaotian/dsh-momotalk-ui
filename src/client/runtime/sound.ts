const DEFAULT_COOLDOWN_MS = 1800
const MASTER_MAX_GAIN = 0.28

type AudioContextCtor = new () => AudioContext

let sharedCtx: AudioContext | null = null
let unlockCleanup: (() => void) | null = null
let lastPlayedAt = -Infinity

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof globalThis === 'undefined') return null
  const candidate =
    (globalThis as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor })
      .AudioContext ??
    (globalThis as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext
  return typeof candidate === 'function' ? candidate : null
}

function ensureAudioContext(): AudioContext | null {
  const Ctor = getAudioContextCtor()
  if (!Ctor) return null
  if (!sharedCtx || sharedCtx.state === 'closed') {
    try {
      sharedCtx = new Ctor()
    } catch {
      sharedCtx = null
      return null
    }
  }
  if (sharedCtx.state === 'suspended') {
    void sharedCtx.resume().catch(() => {
      // Autoplay policies may keep audio suspended until next user gesture.
    })
  }
  return sharedCtx
}

export function installAudioUnlock(): () => void {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
    return () => {}
  }
  if (unlockCleanup) return unlockCleanup

  const unlock = (): void => {
    const ctx = ensureAudioContext()
    if (ctx && ctx.state === 'running') {
      cleanup()
    }
  }

  const cleanup = (): void => {
    window.removeEventListener('pointerdown', unlock, true)
    window.removeEventListener('keydown', unlock, true)
    if (unlockCleanup === cleanup) {
      unlockCleanup = null
    }
  }

  window.addEventListener('pointerdown', unlock, { capture: true, passive: true })
  window.addEventListener('keydown', unlock, { capture: true, passive: true })
  unlockCleanup = cleanup
  return cleanup
}

function scheduleTone(
  ctx: AudioContext,
  destination: AudioNode,
  options: {
    type: OscillatorType
    freq: number
    start: number
    duration: number
    peakGain: number
    attack?: number
  },
): void {
  const osc = ctx.createOscillator()
  const env = ctx.createGain()
  const attack = options.attack ?? 0.004
  const end = options.start + options.duration

  osc.type = options.type
  osc.frequency.setValueAtTime(options.freq, options.start)

  env.gain.setValueAtTime(0.0001, options.start)
  env.gain.linearRampToValueAtTime(options.peakGain, options.start + attack)
  env.gain.exponentialRampToValueAtTime(0.0001, end)

  osc.connect(env)
  env.connect(destination)
  osc.start(options.start)
  osc.stop(end + 0.01)
}

export function playMomoTalkChime(options: {
  volume?: number
  force?: boolean
  nowMs?: number
} = {}): boolean {
  const rawVolume = typeof options.volume === 'number' && Number.isFinite(options.volume) ? options.volume : 60
  const clampedVolume = Math.max(0, Math.min(100, rawVolume))
  if (clampedVolume <= 0) return false

  const now = typeof options.nowMs === 'number' ? options.nowMs : Date.now()
  if (!options.force && now - lastPlayedAt < DEFAULT_COOLDOWN_MS) {
    return false
  }

  const ctx = ensureAudioContext()
  if (!ctx) return false

  try {
    const masterGain = ctx.createGain()
    const level = Math.pow(clampedVolume / 100, 1.4) * MASTER_MAX_GAIN
    masterGain.gain.setValueAtTime(level, ctx.currentTime)

    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.setValueAtTime(4800, ctx.currentTime)
    filter.Q.setValueAtTime(0.7, ctx.currentTime)

    filter.connect(masterGain)
    masterGain.connect(ctx.destination)

    // Signature ascending two-note MomoTalk-inspired chime: B5 -> E6 with soft bell sparkle.
    const t0 = ctx.currentTime + 0.005
    scheduleTone(ctx, filter, { type: 'triangle', freq: 987.77, start: t0, duration: 0.115, peakGain: 0.72 })
    scheduleTone(ctx, filter, { type: 'sine', freq: 1975.53, start: t0, duration: 0.065, peakGain: 0.18 })

    const t1 = t0 + 0.082
    scheduleTone(ctx, filter, { type: 'triangle', freq: 1318.51, start: t1, duration: 0.215, peakGain: 0.85 })
    scheduleTone(ctx, filter, { type: 'sine', freq: 2637.02, start: t1, duration: 0.115, peakGain: 0.20 })
    scheduleTone(ctx, filter, { type: 'sine', freq: 659.25, start: t1, duration: 0.15, peakGain: 0.12 })

    lastPlayedAt = now
    return true
  } catch {
    return false
  }
}

export function resetSoundCooldownForTest(): void {
  lastPlayedAt = -Infinity
}

export function disposeMomoTalkAudio(): void {
  unlockCleanup?.()
  unlockCleanup = null
  if (sharedCtx) {
    const ctx = sharedCtx
    sharedCtx = null
    try {
      void ctx.close?.()
    } catch {
      // Ignore close errors during teardown.
    }
  }
  lastPlayedAt = -Infinity
}
