import { SOUND_ASSETS, type SoundCue } from './sound-assets.ts'

export type { SoundCue }
export type UiSoundCue = Exclude<SoundCue, 'momotalk'>

const CHIME_COOLDOWN_MS = 1800
const UI_TAP_COOLDOWN_MS = 45
const UI_CONFIRM_COOLDOWN_MS = 120
const UI_DECODE_STALE_MS = 120
const MASTER_MAX_GAIN = 0.42

const CUE_GAIN: Readonly<Record<SoundCue, number>> = {
  momotalk: 1.0,
  confirm: 0.72,
  touch: 0.62,
  back: 0.64,
}

const CUE_COOLDOWN_MS: Readonly<Record<SoundCue, number>> = {
  momotalk: CHIME_COOLDOWN_MS,
  confirm: UI_CONFIRM_COOLDOWN_MS,
  touch: UI_TAP_COOLDOWN_MS,
  back: UI_TAP_COOLDOWN_MS,
}

const INTERACTIVE_SELECTOR = [
  'button',
  '[role="button"]',
  '[role="tab"]',
  '[role="switch"]',
  '[role="menuitem"]',
  '[role="option"]',
  'a[href]',
  'summary',
  '[data-row-key]',
  'input[type="checkbox"]',
  'input[type="radio"]',
  'input[type="button"]',
  'input[type="submit"]',
  'input[type="reset"]',
].join(', ')

const EDITABLE_SELECTOR = [
  'textarea',
  'select',
  '[contenteditable="true"]',
  '[contenteditable=""]',
  'input:not([type="checkbox"]):not([type="radio"]):not([type="button"]):not([type="submit"]):not([type="reset"])',
].join(', ')

const BACK_LABEL_RE =
  /(关闭|close|取消|cancel|返回|back|收起|collapse|清空|clear|重置|reset|移除|删除|remove|delete|停止|stop|dismiss)/i

const CONFIRM_LABEL_RE =
  /(发送|send|提交|submit|保存|save|确定|确认|confirm|应用|apply|安装|install|导入|同步|sync)/i

type AudioContextCtor = new () => AudioContext

let sharedCtx: AudioContext | null = null
let unlockCleanup: (() => void) | null = null
const decodedBuffers = new Map<SoundCue, AudioBuffer>()
const decodeInflight = new Map<SoundCue, Promise<AudioBuffer | null>>()
const lastPlayedByCue = new Map<SoundCue, number>()

function getAudioContextCtor(): AudioContextCtor | null {
  if (typeof globalThis === 'undefined') return null
  const candidate =
    (globalThis as { AudioContext?: AudioContextCtor; webkitAudioContext?: AudioContextCtor })
      .AudioContext ??
    (globalThis as { webkitAudioContext?: AudioContextCtor }).webkitAudioContext
  return typeof candidate === 'function' ? candidate : null
}

function clearDecodeCache(): void {
  decodedBuffers.clear()
  decodeInflight.clear()
}

function ensureAudioContext(): AudioContext | null {
  const Ctor = getAudioContextCtor()
  if (!Ctor) return null
  if (!sharedCtx || sharedCtx.state === 'closed') {
    clearDecodeCache()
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

function decodeBase64ToArrayBuffer(b64: string): ArrayBuffer {
  if (typeof globalThis.atob === 'function') {
    const bin = globalThis.atob(b64)
    const bytes = new Uint8Array(bin.length)
    for (let i = 0; i < bin.length; i += 1) {
      bytes[i] = bin.charCodeAt(i)
    }
    return bytes.buffer
  }
  const buf = Buffer.from(b64, 'base64')
  const copy = new Uint8Array(buf.byteLength)
  copy.set(buf)
  return copy.buffer
}

function decodeAudioBytes(ctx: AudioContext, raw: ArrayBuffer): Promise<AudioBuffer | null> {
  if (typeof ctx.decodeAudioData !== 'function') {
    return Promise.resolve(null)
  }
  try {
    return new Promise<AudioBuffer | null>((resolve) => {
      let settled = false
      const finish = (value: AudioBuffer | null) => {
        if (settled) return
        settled = true
        resolve(value)
      }
      const maybePromise = ctx.decodeAudioData(
        raw,
        (decoded) => finish(decoded),
        () => finish(null),
      )
      if (maybePromise && typeof (maybePromise as Promise<AudioBuffer>).then === 'function') {
        void (maybePromise as Promise<AudioBuffer>).then(
          (decoded) => finish(decoded),
          () => finish(null),
        )
      }
    })
  } catch {
    return Promise.resolve(null)
  }
}

function loadCueBuffer(ctx: AudioContext, cue: SoundCue): Promise<AudioBuffer | null> {
  const cached = decodedBuffers.get(cue)
  if (cached) return Promise.resolve(cached)

  const pending = decodeInflight.get(cue)
  if (pending) return pending

  const entry = SOUND_ASSETS[cue]
  if (!entry) return Promise.resolve(null)

  const task = (async () => {
    try {
      const raw = decodeBase64ToArrayBuffer(entry.base64)
      const decoded = await decodeAudioBytes(ctx, raw)
      if (decoded && sharedCtx === ctx) {
        decodedBuffers.set(cue, decoded)
      }
      return decoded
    } catch {
      return null
    }
  })()

  decodeInflight.set(cue, task)
  void task.finally(() => {
    if (decodeInflight.get(cue) === task) {
      decodeInflight.delete(cue)
    }
  })
  return task
}

export function preloadMomoTalkAudio(): void {
  const ctx = ensureAudioContext()
  if (!ctx || typeof ctx.decodeAudioData !== 'function') return
  for (const cue of Object.keys(SOUND_ASSETS) as SoundCue[]) {
    void loadCueBuffer(ctx, cue)
  }
}

export function installAudioUnlock(): () => void {
  if (typeof window === 'undefined' || typeof window.addEventListener !== 'function') {
    return () => {}
  }
  if (unlockCleanup) return unlockCleanup

  const unlock = (): void => {
    const ctx = ensureAudioContext()
    if (ctx) {
      preloadMomoTalkAudio()
      if (ctx.state === 'running') {
        cleanup()
      }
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

function triggerAudioBuffer(ctx: AudioContext, buffer: AudioBuffer, gainLevel: number): boolean {
  if (typeof ctx.createBufferSource !== 'function' || typeof ctx.createGain !== 'function') {
    return false
  }
  try {
    const source = ctx.createBufferSource()
    source.buffer = buffer

    const gainNode = ctx.createGain()
    if (typeof gainNode.gain?.setValueAtTime === 'function') {
      gainNode.gain.setValueAtTime(gainLevel, ctx.currentTime)
    } else if (gainNode.gain) {
      gainNode.gain.value = gainLevel
    }

    source.connect(gainNode)
    gainNode.connect(ctx.destination)
    source.start(0)
    return true
  } catch {
    return false
  }
}

function playCue(
  cue: SoundCue,
  options: {
    volume?: number
    force?: boolean
    nowMs?: number
  } = {},
): boolean {
  const rawVolume = typeof options.volume === 'number' && Number.isFinite(options.volume) ? options.volume : 60
  const clampedVolume = Math.max(0, Math.min(100, rawVolume))
  if (clampedVolume <= 0) return false

  const now = typeof options.nowMs === 'number' ? options.nowMs : Date.now()
  const cooldown = CUE_COOLDOWN_MS[cue]
  const lastAt = lastPlayedByCue.get(cue) ?? -Infinity
  if (!options.force && now - lastAt < cooldown) {
    return false
  }

  const ctx = ensureAudioContext()
  if (!ctx || typeof ctx.createBufferSource !== 'function' || typeof ctx.decodeAudioData !== 'function') {
    return false
  }

  const level = Math.pow(clampedVolume / 100, 1.4) * MASTER_MAX_GAIN * CUE_GAIN[cue]
  const cached = decodedBuffers.get(cue)
  if (cached) {
    if (!triggerAudioBuffer(ctx, cached, level)) return false
    lastPlayedByCue.set(cue, now)
    return true
  }

  lastPlayedByCue.set(cue, now)
  const startedAt = Date.now()
  void loadCueBuffer(ctx, cue).then((decoded) => {
    if (!decoded || sharedCtx !== ctx) return
    if (cue !== 'momotalk' && !options.force && Date.now() - startedAt > UI_DECODE_STALE_MS) {
      return
    }
    triggerAudioBuffer(ctx, decoded, level)
  })
  return true
}

export function playMomoTalkChime(
  options: {
    volume?: number
    force?: boolean
    nowMs?: number
  } = {},
): boolean {
  return playCue('momotalk', options)
}

export function playUiSound(
  cue: UiSoundCue,
  options: {
    volume?: number
    force?: boolean
    nowMs?: number
  } = {},
): boolean {
  return playCue(cue, options)
}

function isDisabledElement(el: Element): boolean {
  if (el.getAttribute('aria-disabled') === 'true') return true
  if (el.hasAttribute('disabled')) return true
  if ('disabled' in el && Boolean((el as HTMLButtonElement).disabled)) return true
  return false
}

function extractShortControlLabel(el: Element): string {
  const parts: string[] = []
  const aria = el.getAttribute('aria-label')
  if (aria) parts.push(aria.trim())
  const title = el.getAttribute('title')
  if (title) parts.push(title.trim())
  if (parts.length === 0) {
    const text = (el.textContent ?? '').replace(/\s+/g, ' ').trim()
    if (text.length > 0 && text.length <= 28) {
      parts.push(text)
    }
  }
  return parts.join(' ')
}

export function classifyUiSoundTarget(target: EventTarget | null): UiSoundCue | null {
  if (!target || typeof (target as Element).closest !== 'function') return null
  const element = target as Element

  const explicitHost = element.closest('[data-mt-sfx]')
  if (explicitHost) {
    const explicit = explicitHost.getAttribute('data-mt-sfx')
    if (explicit === 'none') return null
    if (explicit === 'touch' || explicit === 'back' || explicit === 'confirm') {
      return isDisabledElement(explicitHost) ? null : explicit
    }
  }

  if (element.closest(EDITABLE_SELECTOR)) return null

  const control = element.closest(INTERACTIVE_SELECTOR)
  if (!control || isDisabledElement(control)) return null

  if (control.hasAttribute('data-row-key')) {
    return 'touch'
  }

  const label = extractShortControlLabel(control)
  if (label && BACK_LABEL_RE.test(label)) {
    return 'back'
  }

  const tag = control.tagName?.toUpperCase()
  const inputType = (control.getAttribute('type') ?? '').toLowerCase()
  if ((tag === 'BUTTON' || tag === 'INPUT') && inputType === 'submit') {
    return 'confirm'
  }
  if (label && CONFIRM_LABEL_RE.test(label)) {
    return 'confirm'
  }

  return 'touch'
}

export interface UiSoundRuntimeState {
  active: boolean
  uiSoundEnabled: boolean
  volume: number
}

export function installUiSoundEffects(getState: () => UiSoundRuntimeState): () => void {
  if (typeof document === 'undefined' || typeof document.addEventListener !== 'function') {
    return () => {}
  }

  const onPointerDown = (event: Event): void => {
    const pointerEvent = event as PointerEvent
    if (typeof pointerEvent.button === 'number' && pointerEvent.button !== 0) {
      return
    }
    const state = getState()
    if (!state.active || !state.uiSoundEnabled || state.volume <= 0) {
      return
    }
    const cue = classifyUiSoundTarget(event.target)
    if (!cue) return
    playUiSound(cue, { volume: state.volume })
  }

  document.addEventListener('pointerdown', onPointerDown, { capture: true, passive: true })
  return () => {
    document.removeEventListener('pointerdown', onPointerDown, true)
  }
}

export function resetSoundCooldownForTest(): void {
  lastPlayedByCue.clear()
}

export function disposeMomoTalkAudio(): void {
  unlockCleanup?.()
  unlockCleanup = null
  clearDecodeCache()
  if (sharedCtx) {
    const ctx = sharedCtx
    sharedCtx = null
    try {
      void ctx.close?.()
    } catch {
      // Ignore close errors during teardown.
    }
  }
  lastPlayedByCue.clear()
}
