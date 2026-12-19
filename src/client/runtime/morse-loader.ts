import { QUIET_ATTR } from '../../shared/types.ts'

const LOADER_CLASS = 'mt-morse-loader'
const MIN_BOOT_VISIBLE_MS = 950
const FADE_OUT_MS = 300

// Morse pattern spelling "M O M O" (-- / --- / -- / ---) with SCHALE cadence
const MORSE_SEQUENCE: ReadonlyArray<'dot' | 'dash' | 'gap'> = [
  'dash',
  'dash',
  'gap',
  'dash',
  'dash',
  'dash',
  'gap',
  'dash',
  'dash',
  'gap',
  'dash',
  'dash',
  'dash',
]

export interface MorseLoaderController {
  sync(active: boolean, isLoading: boolean): void
  dispose(): void
}

function buildLoaderElement(): HTMLDivElement {
  const root = document.createElement('div')
  root.className = LOADER_CLASS
  root.setAttribute(QUIET_ATTR, 'true')
  root.setAttribute('aria-hidden', 'true')
  root.dataset.mtState = 'loading'

  const track = document.createElement('div')
  track.className = 'mt-morse-track'
  track.setAttribute('role', 'progressbar')
  track.setAttribute('aria-label', 'MomoTalk 正在连接夏莱终端')

  MORSE_SEQUENCE.forEach((kind, index) => {
    const seg = document.createElement('span')
    seg.className = 'mt-morse-seg'
    seg.dataset.kind = kind
    if (kind !== 'gap') {
      seg.style.animationDelay = `${index * 95}ms`
    }
    track.appendChild(seg)
  })

  const label = document.createElement('span')
  label.className = 'mt-morse-label'
  label.textContent = 'MOMOTALK'
  track.appendChild(label)

  root.appendChild(track)
  return root
}

export function createMorseLoader(): MorseLoaderController {
  let el: HTMLDivElement | null = null
  let hideTimer: ReturnType<typeof setTimeout> | null = null
  let removeTimer: ReturnType<typeof setTimeout> | null = null
  let mountedAt = 0
  let bootShown = false

  const clearTimers = (): void => {
    if (hideTimer !== null) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
    if (removeTimer !== null) {
      clearTimeout(removeTimer)
      removeTimer = null
    }
  }

  const removeNow = (): void => {
    clearTimers()
    if (el) {
      el.remove()
      el = null
    }
    if (typeof document !== 'undefined') {
      for (const stale of document.querySelectorAll(`.${LOADER_CLASS}[${QUIET_ATTR}]`)) {
        stale.remove()
      }
    }
  }

  const show = (): void => {
    if (typeof document === 'undefined' || !document.body) return
    clearTimers()
    if (!el || !el.isConnected) {
      el = buildLoaderElement()
      document.body.appendChild(el)
      mountedAt = Date.now()
    } else if (el.dataset.mtState !== 'loading') {
      el.dataset.mtState = 'loading'
    }
  }

  const scheduleHide = (): void => {
    if (!el || !el.isConnected) return
    if (hideTimer !== null || el.dataset.mtState === 'done') return

    const elapsed = Date.now() - mountedAt
    const waitMs = Math.max(0, MIN_BOOT_VISIBLE_MS - elapsed)

    hideTimer = setTimeout(() => {
      hideTimer = null
      if (!el) return
      el.dataset.mtState = 'done'
      removeTimer = setTimeout(() => {
        removeTimer = null
        removeNow()
      }, FADE_OUT_MS)
    }, waitMs)
  }

  const sync = (active: boolean, isLoading: boolean): void => {
    if (!active) {
      removeNow()
      return
    }
    if (!bootShown) {
      bootShown = true
      show()
      if (!isLoading) {
        scheduleHide()
      }
      return
    }
    if (isLoading) {
      show()
    } else {
      scheduleHide()
    }
  }

  const dispose = (): void => {
    removeNow()
  }

  return { sync, dispose }
}
