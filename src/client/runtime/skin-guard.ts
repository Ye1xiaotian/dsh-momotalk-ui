import { BODY_ATTR, SKIN_ID, type MomoTalkConfig, type PeerSkinStatus } from '../../shared/types.ts'

const SKIN_ATTR = 'data-dsh-skin'
const DARK_THEME_ATTR = 'data-ds-dark-theme'
const CLAUDE_STYLE_BODY_ATTR = 'data-dsh-claude-style'
const CLAUDE_STYLE_ENTRY_ID = 'ui-skin-claude-style'
const CLAUDE_STYLE_PACKAGE = 'dsh-claude-style'

const MT_BODY_ATTRS = [
  BODY_ATTR,
  'data-mt-no-transition',
  'data-mt-theme',
  'data-mt-rail',
  'data-mt-assistant-bubble',
  'data-mt-user-bubble',
  'data-mt-show-bio',
  'data-mt-show-club',
  'data-mt-surface',
  'data-mt-academy',
  'data-mt-watermark',
  'data-mt-running',
] as const

interface BootEntryLike {
  id?: unknown
  name?: unknown
}

function getBootEntries(): BootEntryLike[] {
  if (typeof window === 'undefined') return []
  const boot = (window as unknown as { __DSH_BOOT__?: { entries?: unknown } }).__DSH_BOOT__
  return Array.isArray(boot?.entries) ? (boot.entries as BootEntryLike[]) : []
}

export function detectClaudeStylePresent(): boolean {
  if (typeof document !== 'undefined' && document.body?.hasAttribute(CLAUDE_STYLE_BODY_ATTR)) {
    return true
  }
  if (typeof window !== 'undefined') {
    const win = window as unknown as { __DSH_CLAUDE_STYLE_CONTROLS__?: unknown }
    if (win.__DSH_CLAUDE_STYLE_CONTROLS__ !== undefined) {
      return true
    }
  }
  const entries = getBootEntries()
  return entries.some((entry) => {
    const id = typeof entry?.id === 'string' ? entry.id : ''
    const name = typeof entry?.name === 'string' ? entry.name : ''
    return (
      id === CLAUDE_STYLE_ENTRY_ID ||
      id.includes(CLAUDE_STYLE_PACKAGE) ||
      name === CLAUDE_STYLE_PACKAGE
    )
  })
}

export function resolveEffectiveTheme(config: MomoTalkConfig): 'daylight' | 'schale-night' {
  if (config.themeMode === 'daylight') return 'daylight'
  if (config.themeMode === 'schale-night') return 'schale-night'
  if (typeof document !== 'undefined' && document.body?.hasAttribute(DARK_THEME_ATTR)) {
    return 'schale-night'
  }
  return 'daylight'
}

function clearBodySkinAttributes(body: HTMLElement): void {
  for (const attr of MT_BODY_ATTRS) {
    if (body.hasAttribute(attr)) {
      body.removeAttribute(attr)
    }
  }
}

function normalizeAssistantBubble(mode: unknown): 'classic-slate' | 'clean-card' {
  if (mode === 'clean-card') return 'clean-card'
  if (mode === 'classic-slate' || mode === 'classic-slate-prose') return 'classic-slate'
  return 'classic-slate'
}

function stampBodySkinAttributes(body: HTMLElement, config: MomoTalkConfig): void {
  const theme = resolveEffectiveTheme(config)
  const assistantBubble = normalizeAssistantBubble(config.assistantBubble)
  const prevTheme = body.getAttribute('data-mt-theme')
  if (prevTheme !== null && prevTheme !== theme && typeof requestAnimationFrame === 'function') {
    body.setAttribute('data-mt-no-transition', '')
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        body.removeAttribute('data-mt-no-transition')
      })
    })
  }
  if (body.hasAttribute('data-mt-surface')) {
    body.removeAttribute('data-mt-surface')
  }
  const updates: ReadonlyArray<readonly [string, string]> = [
    [BODY_ATTR, ''],
    ['data-mt-theme', theme],
    ['data-mt-rail', config.railMode],
    ['data-mt-assistant-bubble', assistantBubble],
    ['data-mt-user-bubble', config.userBubble],
    ['data-mt-show-bio', config.showBio ? 'true' : 'false'],
    ['data-mt-show-club', config.showClubTag ? 'true' : 'false'],
    ['data-mt-academy', config.academyAccent],
    ['data-mt-watermark', config.watermarkEnabled ? 'true' : 'false'],
  ]
  for (const [attr, value] of updates) {
    if (body.getAttribute(attr) !== value) {
      body.setAttribute(attr, value)
    }
  }
}

export interface SkinGuardController {
  apply(config: MomoTalkConfig): PeerSkinStatus
  claim(config: MomoTalkConfig): PeerSkinStatus
  observe(onExternalChange: () => void): () => void
  dispose(): void
}

export function createSkinGuard(): SkinGuardController {
  let internalMutation = false
  let savedColorScheme: string | null = null

  const withInternalGuard = <T>(fn: () => T): T => {
    internalMutation = true
    try {
      return fn()
    } finally {
      internalMutation = false
    }
  }

  const restoreColorScheme = (html: HTMLElement): void => {
    if (savedColorScheme === null || !html?.style) return
    if (html.style.colorScheme !== savedColorScheme) {
      html.style.colorScheme = savedColorScheme
    }
    savedColorScheme = null
  }

  const applyColorScheme = (html: HTMLElement, theme: 'daylight' | 'schale-night'): void => {
    if (!html?.style) return
    if (savedColorScheme === null) {
      savedColorScheme = html.style.colorScheme ?? ''
    }
    const desired = theme === 'schale-night' ? 'dark' : 'light'
    if (html.style.colorScheme !== desired) {
      html.style.colorScheme = desired
    }
  }

  const apply = (config: MomoTalkConfig): PeerSkinStatus =>
    withInternalGuard(() => {
      const claudeStylePresent = detectClaudeStylePresent()
      if (typeof document === 'undefined') {
        return {
          status: config.enabled ? 'active' : 'disabled',
          owner: config.enabled ? SKIN_ID : null,
          claudeStylePresent,
        }
      }

      const html = document.documentElement
      const body = document.body
      const currentSkin = html.getAttribute(SKIN_ATTR)

      if (!config.enabled) {
        if (currentSkin === SKIN_ID) {
          html.removeAttribute(SKIN_ATTR)
        }
        restoreColorScheme(html)
        if (body) clearBodySkinAttributes(body)
        const remainingSkin = html.getAttribute(SKIN_ATTR)
        const owner = remainingSkin || (claudeStylePresent ? CLAUDE_STYLE_PACKAGE : null)
        return {
          status: 'disabled',
          owner,
          claudeStylePresent,
        }
      }

      if (currentSkin !== null && currentSkin !== '' && currentSkin !== SKIN_ID) {
        restoreColorScheme(html)
        if (body) clearBodySkinAttributes(body)
        return {
          status: 'yielded',
          owner: currentSkin,
          claudeStylePresent,
        }
      }

      if (currentSkin !== SKIN_ID) {
        html.setAttribute(SKIN_ATTR, SKIN_ID)
      }
      applyColorScheme(html, resolveEffectiveTheme(config))
      if (body) {
        stampBodySkinAttributes(body, config)
      }

      return {
        status: 'active',
        owner: SKIN_ID,
        claudeStylePresent,
      }
    })

  const claim = (config: MomoTalkConfig): PeerSkinStatus =>
    withInternalGuard(() => {
      if (typeof document !== 'undefined') {
        const html = document.documentElement
        const currentSkin = html.getAttribute(SKIN_ATTR)
        if (currentSkin !== SKIN_ID) {
          html.setAttribute(SKIN_ATTR, SKIN_ID)
        }
      }
      return apply({ ...config, enabled: true })
    })

  const observe = (onExternalChange: () => void): (() => void) => {
    if (typeof document === 'undefined' || typeof MutationObserver === 'undefined') {
      return () => {}
    }

    const htmlObserver = new MutationObserver(() => {
      if (internalMutation) return
      onExternalChange()
    })
    htmlObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: [SKIN_ATTR],
    })

    let bodyObserver: MutationObserver | null = null
    if (document.body) {
      bodyObserver = new MutationObserver(() => {
        if (internalMutation) return
        onExternalChange()
      })
      bodyObserver.observe(document.body, {
        attributes: true,
        attributeFilter: [DARK_THEME_ATTR, CLAUDE_STYLE_BODY_ATTR],
      })
    }

    return () => {
      htmlObserver.disconnect()
      bodyObserver?.disconnect()
    }
  }

  const dispose = (): void => {
    withInternalGuard(() => {
      if (typeof document === 'undefined') return
      const html = document.documentElement
      if (html.getAttribute(SKIN_ATTR) === SKIN_ID) {
        html.removeAttribute(SKIN_ATTR)
      }
      restoreColorScheme(html)
      if (document.body) {
        clearBodySkinAttributes(document.body)
      }
    })
  }

  return { apply, claim, observe, dispose }
}
