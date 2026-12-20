import {
  QUIET_ATTR,
  type MomoTalkConfig,
  type WorkspaceCharacterProfile,
} from '../../shared/types.ts'
import type { MomoTalkStoreController } from './store.ts'

export type WatermarkSourceMode = 'custom-watermark' | 'avatar-fallback'

export interface WatermarkSource {
  primary: string
  fallback: null
  mode: WatermarkSourceMode
}

export interface ResolvedAvatarLike {
  primary: string
  fallback?: string
}

const WATERMARK_CLASS = 'mt-companion-watermark'
const WATERMARK_IMG_CLASS = 'mt-companion-watermark-img'
const SVG_DATA_URL_RE = /^data:image\/svg\+xml\b/i

export function resolveWatermarkSource(
  config: Pick<MomoTalkConfig, 'enabled' | 'watermarkEnabled'>,
  profile: WorkspaceCharacterProfile | undefined | null,
  resolvedAvatar?: ResolvedAvatarLike | null,
): WatermarkSource | null {
  if (!config.enabled || !config.watermarkEnabled || !profile) {
    return null
  }

  const customWatermark = profile.watermarkDataUrl?.trim() ?? ''
  if (customWatermark.length > 0 && !SVG_DATA_URL_RE.test(customWatermark)) {
    return {
      primary: customWatermark,
      fallback: null,
      mode: 'custom-watermark',
    }
  }

  const hasCustomAvatar = Boolean(
    profile.avatarDataUrl?.trim() || profile.avatarFile?.trim(),
  )
  if (!hasCustomAvatar) {
    return null
  }

  const avatarPrimary =
    resolvedAvatar?.primary?.trim() || profile.avatarDataUrl?.trim() || ''
  if (!avatarPrimary || SVG_DATA_URL_RE.test(avatarPrimary)) {
    return null
  }

  return {
    primary: avatarPrimary,
    fallback: null,
    mode: 'avatar-fallback',
  }
}

function hideWatermarkContainer(container: HTMLElement): void {
  container.hidden = true
  container.style.display = 'none'
}

function showWatermarkContainer(container: HTMLElement): void {
  container.hidden = false
  if (container.style.display === 'none') {
    container.style.removeProperty('display')
  }
}

export function decorateWatermark(store: MomoTalkStoreController): void {
  if (typeof document === 'undefined') return

  const snapshot = store.getSnapshot()
  if (!snapshot.config.enabled || snapshot.peerSkinStatus.status !== 'active') {
    cleanupWatermark()
    return
  }

  const mainConversation = document.querySelector<HTMLElement>(
    '[data-slot="main.conversation"]',
  )
  if (!mainConversation) {
    cleanupWatermark()
    return
  }

  const workspaceKey = snapshot.activeWorkspaceKey
  const profile = workspaceKey ? snapshot.characters[workspaceKey] : undefined
  const known = workspaceKey
    ? snapshot.knownWorkspaces.find((item) => item.workspaceKey === workspaceKey)
    : undefined
  const displayName = workspaceKey
    ? profile?.displayName?.trim() ||
      known?.label ||
      store.getDefaultDisplayName(workspaceKey)
    : undefined
  const resolvedAvatar =
    workspaceKey &&
    profile &&
    (profile.avatarDataUrl?.trim() || profile.avatarFile?.trim())
      ? store.resolveAvatarUrl(workspaceKey, profile, displayName)
      : null

  const source = resolveWatermarkSource(snapshot.config, profile, resolvedAvatar)
  if (!source) {
    cleanupWatermark()
    return
  }

  let container = mainConversation.querySelector<HTMLElement>(
    `:scope > .${WATERMARK_CLASS}[${QUIET_ATTR}]`,
  )

  for (const stale of document.querySelectorAll<HTMLElement>(
    `.${WATERMARK_CLASS}[${QUIET_ATTR}]`,
  )) {
    if (stale !== container) {
      stale.remove()
    }
  }

  let img: HTMLImageElement | null = container
    ? container.querySelector<HTMLImageElement>(`:scope > .${WATERMARK_IMG_CLASS}`)
    : null

  if (!container) {
    container = document.createElement('div')
    container.className = WATERMARK_CLASS
    container.setAttribute(QUIET_ATTR, 'true')
    container.setAttribute('aria-hidden', 'true')
    mainConversation.appendChild(container)
  }

  if (!img) {
    img = document.createElement('img')
    img.className = WATERMARK_IMG_CLASS
    img.alt = ''
    img.decoding = 'async'
    img.setAttribute('aria-hidden', 'true')
    const boundContainer = container
    const boundImg = img
    boundImg.addEventListener('error', () => {
      if (boundImg.dataset.mtWatermarkFailed === 'true') return
      boundImg.dataset.mtWatermarkFailed = 'true'
      hideWatermarkContainer(boundContainer)
    })
    boundImg.addEventListener('load', () => {
      if (boundImg.dataset.mtWatermarkFailed !== 'true') {
        showWatermarkContainer(boundContainer)
      }
    })
    container.appendChild(img)
  }

  if (container.dataset.mtWatermarkMode !== source.mode) {
    container.dataset.mtWatermarkMode = source.mode
  }

  if (img.dataset.mtWatermarkSrc !== source.primary) {
    img.dataset.mtWatermarkSrc = source.primary
    img.dataset.mtWatermarkFailed = 'false'
    showWatermarkContainer(container)
    if (img.getAttribute('src') !== source.primary) {
      img.setAttribute('src', source.primary)
    }
  }
}

export function cleanupWatermark(): void {
  if (typeof document === 'undefined') return
  for (const node of document.querySelectorAll(`.${WATERMARK_CLASS}[${QUIET_ATTR}]`)) {
    node.remove()
  }
}
