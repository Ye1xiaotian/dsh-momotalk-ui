import { QUIET_ATTR, type KnownWorkspaceInfo } from '../../shared/types.ts'
import { playMomoTalkChime } from './sound.ts'
import type { MomoTalkStoreController } from './store.ts'

const DECORATOR_CLASS = 'mt-ws-decorator'
const WORKSPACE_ROW_SELECTOR = '[data-row-key^="workspace:"]'
const SELECTED_SESSION_SELECTOR =
  '[data-row-key^="session:"][aria-selected="true"], [data-row-key^="session:"][aria-current="page"], [data-row-key^="session:"][data-selected="true"]'

function extractWorkspaceLabel(row: Element, fallback: string): string {
  for (const child of Array.from(row.children)) {
    if (!(child instanceof HTMLElement)) continue
    if (child.hasAttribute(QUIET_ATTR)) continue
    if (child.querySelector('button') !== null) continue
    const text = child.textContent?.trim()
    if (text) return text
  }
  return fallback
}

function extractPathHint(row: Element): string | undefined {
  const explicit = row.getAttribute('data-workspace-path') ?? row.getAttribute('title')
  const trimmed = explicit?.trim()
  return trimmed || undefined
}

function resolveActiveWorkspaceKeyFromDom(
  known: readonly KnownWorkspaceInfo[],
): string | null | undefined {
  const workspacesRoot =
    document.querySelector('[data-slot="sidebar.workspaces"]') ?? document

  // 1. Linear scan of [data-row-key] handles flat-sibling trees (workspace row followed by session rows)
  let currentWorkspaceKey: string | null = null
  const orderedRows = workspacesRoot.querySelectorAll('[data-row-key]')
  for (const row of orderedRows) {
    const key = row.getAttribute('data-row-key') ?? ''
    if (key.startsWith('workspace:')) {
      currentWorkspaceKey = key
      continue
    }
    if (key.startsWith('session:')) {
      const isSelected =
        row.getAttribute('aria-selected') === 'true' ||
        row.getAttribute('aria-current') === 'page' ||
        row.getAttribute('data-selected') === 'true' ||
        row.querySelector('[aria-selected="true"], [aria-current="page"]') !== null
      if (isSelected && currentWorkspaceKey) {
        return currentWorkspaceKey
      }
    }
  }

  // 2. Ancestor container fallback (nested group trees)
  const selectedSession = workspacesRoot.querySelector(SELECTED_SESSION_SELECTOR)
  if (selectedSession) {
    let cursor: HTMLElement | null = selectedSession.parentElement
    while (cursor && cursor !== document.body) {
      const siblingRow = cursor.querySelector(`:scope > ${WORKSPACE_ROW_SELECTOR}`)
      if (siblingRow) {
        const key = siblingRow.getAttribute('data-row-key')
        if (key) return key
      }
      cursor = cursor.parentElement
    }
  }

  // 3. Fallback: match hero workspace chip text against known workspaces
  const heroRoot = document.querySelector(
    '[data-slot="main.conversation"] [data-content-phase="hero"], [data-content-phase="hero"]',
  )
  const chipButton = heroRoot?.querySelector('button[aria-haspopup="menu"]')
  const chipText = chipButton?.textContent?.trim()
  if (chipText) {
    const matched = known.find((item) => item.label === chipText)
    if (matched) return matched.workspaceKey
  }

  return selectedSession ? undefined : null
}

function isWorkspaceSearchActive(): boolean {
  const input = document.querySelector(
    '[data-slot="sidebar.workspaces"] [data-sidebar-workspace-header] input',
  )
  return input instanceof HTMLInputElement && input.value.trim().length > 0
}

function ensureDecoratorElement(
  row: HTMLElement,
  workspaceKey: string,
  displayName: string,
  clubTag: string,
  bio: string,
  avatarUri: string,
  avatarFallback: string,
  isAcademyEmblem: boolean,
  badgeColor: string | undefined,
  onEdit: (key: string) => void,
): void {
  let decorator = row.querySelector<HTMLElement>(`:scope > .${DECORATOR_CLASS}[${QUIET_ATTR}]`)
  let avatarEl: HTMLImageElement
  let nameEl: HTMLSpanElement
  let clubEl: HTMLSpanElement
  let bioEl: HTMLDivElement
  let editBtn: HTMLButtonElement

  if (!decorator) {
    decorator = document.createElement('div')
    decorator.className = DECORATOR_CLASS
    decorator.setAttribute(QUIET_ATTR, 'true')

    const avatarWrap = document.createElement('span')
    avatarWrap.className = 'mt-ws-avatar-wrap'
    avatarWrap.title = '点击更换头像 / 编辑角色'
    avatarWrap.setAttribute('role', 'button')
    avatarWrap.tabIndex = 0

    const stopOnlyWrap = (event: Event) => {
      event.stopPropagation()
    }
    const openFromAvatar = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
      const currentKey = decorator?.dataset.mtWorkspaceKey
      if (currentKey) onEdit(currentKey)
    }
    avatarWrap.addEventListener('pointerdown', stopOnlyWrap)
    avatarWrap.addEventListener('mousedown', stopOnlyWrap)
    avatarWrap.addEventListener('click', openFromAvatar)
    avatarWrap.addEventListener('keydown', (event) => {
      if (event.key === 'Enter' || event.key === ' ') {
        openFromAvatar(event)
      }
    })

    avatarEl = document.createElement('img')
    avatarEl.className = 'mt-ws-avatar'
    avatarEl.alt = ''
    avatarEl.decoding = 'async'
    avatarEl.setAttribute('aria-hidden', 'true')
    avatarEl.width = 32
    avatarEl.height = 32
    avatarEl.addEventListener('error', () => {
      if (avatarEl.dataset.mtFallbackApplied === 'true') return
      const fb = avatarEl.dataset.mtFallbackSrc
      if (fb) {
        avatarEl.dataset.mtFallbackApplied = 'true'
        avatarEl.removeAttribute('data-mt-avatar-kind')
        avatarEl.style.removeProperty('--mt-avatar-badge-bg')
        avatarEl.setAttribute('src', fb)
      }
    })

    const statusDot = document.createElement('span')
    statusDot.className = 'mt-ws-status-dot'
    statusDot.setAttribute('aria-hidden', 'true')
    avatarWrap.append(avatarEl, statusDot)

    const metaEl = document.createElement('div')
    metaEl.className = 'mt-ws-info'

    const topEl = document.createElement('div')
    topEl.className = 'mt-ws-top'

    nameEl = document.createElement('span')
    nameEl.className = 'mt-ws-name'

    clubEl = document.createElement('span')
    clubEl.className = 'mt-ws-club'

    bioEl = document.createElement('div')
    bioEl.className = 'mt-ws-bio'

    topEl.append(nameEl, clubEl)
    metaEl.append(topEl, bioEl)

    editBtn = document.createElement('button')
    editBtn.type = 'button'
    editBtn.className = 'mt-ws-edit-btn'
    editBtn.textContent = '✎'
    editBtn.title = '编辑角色设定'
    editBtn.setAttribute('aria-label', '编辑角色设定')

    const stopOnly = (event: Event) => {
      event.stopPropagation()
    }
    editBtn.addEventListener('pointerdown', stopOnly)
    editBtn.addEventListener('mousedown', stopOnly)
    editBtn.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      const currentKey = decorator?.dataset.mtWorkspaceKey
      if (currentKey) onEdit(currentKey)
    })

    decorator.append(avatarWrap, metaEl, editBtn)

    // Place before native rowActions so action buttons stay on the right edge
    const actionsSpan = Array.from(row.children).find(
      (child) => child instanceof HTMLElement && child.querySelector('button') !== null,
    )
    if (actionsSpan) {
      row.insertBefore(decorator, actionsSpan)
    } else {
      row.appendChild(decorator)
    }
  } else {
    avatarEl = decorator.querySelector<HTMLImageElement>('.mt-ws-avatar')!
    nameEl = decorator.querySelector<HTMLSpanElement>('.mt-ws-name')!
    clubEl = decorator.querySelector<HTMLSpanElement>('.mt-ws-club')!
    bioEl = decorator.querySelector<HTMLDivElement>('.mt-ws-bio')!
    editBtn = decorator.querySelector<HTMLButtonElement>('.mt-ws-edit-btn')!
  }

  if (decorator.dataset.mtWorkspaceKey !== workspaceKey) {
    decorator.dataset.mtWorkspaceKey = workspaceKey
  }
  if (avatarEl) {
    avatarEl.dataset.mtFallbackSrc = avatarFallback
    const srcChanged = avatarEl.dataset.mtExpectedSrc !== avatarUri
    if (srcChanged) {
      avatarEl.dataset.mtExpectedSrc = avatarUri
      avatarEl.dataset.mtFallbackApplied = 'false'
      if (avatarEl.getAttribute('src') !== avatarUri) {
        avatarEl.setAttribute('src', avatarUri)
      }
    }
    if (isAcademyEmblem && avatarEl.dataset.mtFallbackApplied !== 'true') {
      if (avatarEl.getAttribute('data-mt-avatar-kind') !== 'academy') {
        avatarEl.setAttribute('data-mt-avatar-kind', 'academy')
      }
      if (badgeColor) {
        avatarEl.style.setProperty('--mt-avatar-badge-bg', badgeColor)
      } else {
        avatarEl.style.removeProperty('--mt-avatar-badge-bg')
      }
    } else if (avatarEl.hasAttribute('data-mt-avatar-kind') || avatarEl.style.getPropertyValue('--mt-avatar-badge-bg')) {
      avatarEl.removeAttribute('data-mt-avatar-kind')
      avatarEl.style.removeProperty('--mt-avatar-badge-bg')
    }
  }
  if (nameEl && nameEl.textContent !== displayName) {
    nameEl.textContent = displayName
  }
  if (clubEl) {
    if (clubEl.textContent !== clubTag) clubEl.textContent = clubTag
    const hidden = clubTag.length === 0
    if (clubEl.hidden !== hidden) clubEl.hidden = hidden
  }
  if (bioEl) {
    if (bioEl.textContent !== bio) bioEl.textContent = bio
    const hidden = bio.length === 0
    if (bioEl.hidden !== hidden) bioEl.hidden = hidden
  }
  if (editBtn) {
    const label = `编辑角色设定：${displayName}`
    if (editBtn.getAttribute('aria-label') !== label) {
      editBtn.setAttribute('aria-label', label)
      editBtn.title = label
    }
  }
}

let lastAnimatedWorkspaceKey: string | null = null
let hasInitializedOngoing = false
let prevOngoingKeys = new Set<string>()
const unreadCompletedKeys = new Set<string>()
const transientTimers = new Set<ReturnType<typeof setTimeout>>()
const elementTimers = new WeakMap<HTMLElement, ReturnType<typeof setTimeout>>()
const transientRafs = new Set<number>()

function triggerTransientAttr(el: Element | null, attr: string, durationMs: number): void {
  if (!(el instanceof HTMLElement)) return
  const existingTimer = elementTimers.get(el)
  if (existingTimer !== undefined) {
    clearTimeout(existingTimer)
    transientTimers.delete(existingTimer)
    elementTimers.delete(el)
  }

  const apply = () => {
    if (!el.isConnected) return
    el.setAttribute(attr, 'true')
    const timer = setTimeout(() => {
      transientTimers.delete(timer)
      if (elementTimers.get(el) === timer) {
        elementTimers.delete(el)
      }
      if (el.getAttribute(attr) === 'true') {
        el.removeAttribute(attr)
      }
    }, durationMs)
    transientTimers.add(timer)
    elementTimers.set(el, timer)
  }

  if (el.hasAttribute(attr)) {
    el.removeAttribute(attr)
    if (typeof requestAnimationFrame === 'function') {
      const rafId = requestAnimationFrame(() => {
        transientRafs.delete(rafId)
        apply()
      })
      transientRafs.add(rafId)
      return
    }
  }

  apply()
}

function collectOngoingWorkspaceKeys(container: ParentNode): Set<string> {
  const ongoing = new Set<string>()
  let currentWorkspaceKey: string | null = null
  const orderedRows = container.querySelectorAll('[data-row-key]')
  for (const row of orderedRows) {
    const key = row.getAttribute('data-row-key') ?? ''
    if (key.startsWith('workspace:')) {
      currentWorkspaceKey = key
      if (row.getAttribute('data-state') === 'ongoing') {
        ongoing.add(key)
      }
      continue
    }
    if (key.startsWith('session:') && currentWorkspaceKey) {
      if (
        row.getAttribute('data-state') === 'ongoing' ||
        row.querySelector('[data-state="ongoing"]') !== null
      ) {
        ongoing.add(currentWorkspaceKey)
      }
    }
  }
  return ongoing
}

export function decorateWorkspaces(store: MomoTalkStoreController): void {
  if (typeof document === 'undefined') return

  const snapshot = store.getSnapshot()
  const container = document.querySelector('[data-slot="sidebar.workspaces"]') ?? document
  const rows = container.querySelectorAll<HTMLElement>(WORKSPACE_ROW_SELECTOR)

  const seenMap = new Map<string, KnownWorkspaceInfo>()
  const claimedContainers = new Set<HTMLElement>()

  for (const row of rows) {
    const workspaceKey = row.getAttribute('data-row-key')
    if (!workspaceKey) continue

    const parent = row.parentElement
    if (parent instanceof HTMLElement && parent !== document.body) {
      claimedContainers.add(parent)
      if (parent.getAttribute('data-mt-ws-container') !== 'true') {
        parent.setAttribute('data-mt-ws-container', 'true')
      }
    }

    const label = extractWorkspaceLabel(row, store.getDefaultDisplayName(workspaceKey))
    const pathHint = extractPathHint(row)

    if (!seenMap.has(workspaceKey)) {
      seenMap.set(workspaceKey, {
        workspaceKey,
        label,
        ...(pathHint !== undefined ? { pathHint } : {}),
      })
    }

    const profile = snapshot.characters[workspaceKey]
    const displayName = profile?.displayName?.trim() || label || store.getDefaultDisplayName(workspaceKey)
    const clubTag = snapshot.config.showClubTag ? profile?.clubTag?.trim() ?? '' : ''
    const bio = snapshot.config.showBio ? (profile?.bio?.trim() || pathHint || '') : ''
    const resolvedAvatar = store.resolveAvatarUrl(workspaceKey, profile, displayName)

    ensureDecoratorElement(
      row,
      workspaceKey,
      displayName,
      clubTag,
      bio,
      resolvedAvatar.primary,
      resolvedAvatar.fallback,
      resolvedAvatar.isAcademyEmblem,
      resolvedAvatar.badgeColor,
      store.openCharacterEditor,
    )
  }

  if (seenMap.size > 0) {
    store.ensureAutoRandomAvatars(Array.from(seenMap.keys()))
  }

  let nextKnown: KnownWorkspaceInfo[] = Array.from(seenMap.values())
  if (isWorkspaceSearchActive() || (nextKnown.length === 0 && snapshot.knownWorkspaces.length > 0)) {
    const merged = new Map<string, KnownWorkspaceInfo>()
    for (const item of snapshot.knownWorkspaces) {
      merged.set(item.workspaceKey, item)
    }
    for (const item of nextKnown) {
      merged.set(item.workspaceKey, item)
    }
    nextKnown = Array.from(merged.values())
  }

  if (nextKnown.length > 0) {
    store.setKnownWorkspaces(nextKnown)
  }

  const activeKey = resolveActiveWorkspaceKeyFromDom(
    nextKnown.length > 0 ? nextKnown : snapshot.knownWorkspaces,
  )
  const effectiveActiveKey = activeKey !== undefined ? activeKey : snapshot.activeWorkspaceKey
  const workspaceChanged =
    Boolean(effectiveActiveKey) &&
    lastAnimatedWorkspaceKey !== null &&
    effectiveActiveKey !== lastAnimatedWorkspaceKey

  const ongoingKeys = collectOngoingWorkspaceKeys(container)
  if (
    effectiveActiveKey &&
    document.querySelector('[data-slot="main.conversation"] [data-chat-running]') !== null
  ) {
    ongoingKeys.add(effectiveActiveKey)
  }

  let shouldPlayChime = false
  if (hasInitializedOngoing) {
    for (const prevKey of prevOngoingKeys) {
      if (!ongoingKeys.has(prevKey)) {
        if (prevKey !== effectiveActiveKey) {
          unreadCompletedKeys.add(prevKey)
        }
        if (
          snapshot.config.soundMode === 'all' ||
          prevKey !== effectiveActiveKey
        ) {
          shouldPlayChime = true
        }
      }
    }
  } else {
    hasInitializedOngoing = true
  }
  if (
    shouldPlayChime &&
    snapshot.config.enabled &&
    snapshot.peerSkinStatus.status === 'active' &&
    snapshot.config.soundEnabled &&
    snapshot.config.soundVolume > 0
  ) {
    playMomoTalkChime({ volume: snapshot.config.soundVolume })
  }
  if (effectiveActiveKey) {
    unreadCompletedKeys.delete(effectiveActiveKey)
  }
  prevOngoingKeys = ongoingKeys

  for (const row of rows) {
    const key = row.getAttribute('data-row-key')
    const isActive = Boolean(effectiveActiveKey && key === effectiveActiveKey)
    if (isActive) {
      if (row.getAttribute('data-mt-active') !== 'true') {
        row.setAttribute('data-mt-active', 'true')
      }
      if (workspaceChanged) {
        triggerTransientAttr(row, 'data-mt-ws-pop', 420)
      }
    } else if (row.hasAttribute('data-mt-active')) {
      row.removeAttribute('data-mt-active')
    }

    if (key && ongoingKeys.has(key)) {
      if (row.getAttribute('data-mt-status') !== 'ongoing') {
        row.setAttribute('data-mt-status', 'ongoing')
      }
    } else if (key && unreadCompletedKeys.has(key)) {
      if (row.getAttribute('data-mt-status') !== 'unread') {
        row.setAttribute('data-mt-status', 'unread')
      }
    } else if (row.hasAttribute('data-mt-status')) {
      row.removeAttribute('data-mt-status')
    }
  }

  if (effectiveActiveKey) {
    lastAnimatedWorkspaceKey = effectiveActiveKey
  }

  for (const el of container.querySelectorAll('[data-mt-ws-container]')) {
    if (!(el instanceof HTMLElement) || !claimedContainers.has(el)) {
      el.removeAttribute('data-mt-ws-container')
    }
  }

  if (activeKey !== undefined) {
    store.setActiveWorkspaceKey(activeKey)
  }
}

export function cleanupWorkspaceDecorations(): void {
  lastAnimatedWorkspaceKey = null
  hasInitializedOngoing = false
  prevOngoingKeys.clear()
  unreadCompletedKeys.clear()
  for (const timer of transientTimers) {
    clearTimeout(timer)
  }
  transientTimers.clear()
  if (typeof cancelAnimationFrame === 'function') {
    for (const rafId of transientRafs) {
      cancelAnimationFrame(rafId)
    }
  }
  transientRafs.clear()
  if (typeof document === 'undefined') return
  const nodes = document.querySelectorAll(`.${DECORATOR_CLASS}[${QUIET_ATTR}]`)
  for (const node of nodes) {
    node.remove()
  }
  const activeRows = document.querySelectorAll('[data-mt-active], [data-mt-ws-pop], [data-mt-ws-container], [data-mt-status]')
  for (const row of activeRows) {
    row.removeAttribute('data-mt-active')
    row.removeAttribute('data-mt-ws-pop')
    row.removeAttribute('data-mt-ws-container')
    row.removeAttribute('data-mt-status')
  }
}
