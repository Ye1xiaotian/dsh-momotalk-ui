import { MOMOTALK_DSH_MARK_SVG } from '../../shared/brand-svg.ts'
import type { ClientContextLike } from '../../shared/client-contract.ts'
import { QUIET_ATTR } from '../../shared/types.ts'
import { cleanupChatGrouping, groupChatMessages } from './chat-grouper.ts'
import { cleanupHeroGreeting, decorateHeroGreeting } from './hero-greeting.ts'
import { createMorseLoader } from './morse-loader.ts'
import { disposeMomoTalkAudio, installAudioUnlock, installUiSoundEffects } from './sound.ts'
import type { MomoTalkStoreController } from './store.ts'
import { cleanupWatermark, decorateWatermark } from './watermark.ts'
import { cleanupWorkspaceDecorations, decorateWorkspaces } from './workspace-decorator.ts'

const PART_ATTR = 'data-mt-part'
const SUBPAGE_ATTR = 'data-mt-subpage'
const NO_HEADER_ATTR = 'data-mt-no-header'
const HAS_TABS_ATTR = 'data-mt-has-tabs'
const RUNNING_ATTR = 'data-mt-running'
const BRAND_LOCKUP_CLASS = 'mt-brand-lockup'
const RUNNING_BEAM_TRACK_CLASS = 'mt-running-beam-track'
const RUNNING_BEAM_BAR_CLASS = 'mt-running-beam-bar'

const SCROLL_ACTIVE_MS = 100
const SCROLL_SETTLE_MS = 120
const CHAT_SCROLL_THROTTLE_MS = 48

const OBSERVED_ATTRIBUTES = [
  'data-phase',
  'data-content-phase',
  'data-sidebar-collapsed',
  'data-sidebar-drawer',
  'aria-selected',
  'aria-expanded',
  'data-state',
  'data-chat-flow-kind',
  'data-chat-group-part',
  'data-chat-running',
  'data-holding',
  'data-turn-process-hidden',
  'data-conversation-session',
  'data-rightbar-collapsed',
  'hidden',
]

function nowMs(): number {
  return typeof performance !== 'undefined' && typeof performance.now === 'function'
    ? performance.now()
    : Date.now()
}

function setPart(el: Element | null, part: string, claimed: Map<Element, string>): void {
  if (!el) return
  claimed.set(el, part)
  if (el.getAttribute(PART_ATTR) !== part) {
    el.setAttribute(PART_ATTR, part)
  }
}

function setBoolAttr(el: Element | null, attr: string, enabled: boolean): void {
  if (!el) return
  if (enabled) {
    if (el.getAttribute(attr) !== 'true') {
      el.setAttribute(attr, 'true')
    }
  } else if (el.hasAttribute(attr)) {
    el.removeAttribute(attr)
  }
}

function resolveSidebarHeader(sidebarRoot: Element): Element | null {
  const dragRows = Array.from(sidebarRoot.children).filter(
    (child) => child.tagName === 'DIV' && child.hasAttribute('data-window-drag'),
  )
  if (dragRows.length === 0) return null
  const isDarwin =
    typeof document !== 'undefined' && document.documentElement?.dataset.platform === 'darwin'
  if (isDarwin && dragRows.length > 1) {
    return dragRows[1]
  }
  return dragRows[0]
}

function resolveHeroShell(): Element | null {
  const brandMark =
    document.querySelector(
      '[data-slot="main.conversation"] [data-content-phase="hero"] [data-composer-seat] [data-slot="conversation.hero.brand.mark"]',
    ) ??
    document.querySelector(
      '[data-content-phase="hero"] [data-composer-seat] [data-slot="conversation.hero.brand.mark"]',
    )
  if (!brandMark) return null

  const seat = brandMark.closest('[data-composer-seat]')
  // EmptyHero.tsx: div.root > div.stack > div.headline > span.fishHitbox > [data-slot="conversation.hero.brand.mark"]
  const root = brandMark.parentElement?.parentElement?.parentElement?.parentElement ?? null
  if (root && seat && seat.contains(root) && root !== seat) {
    return root
  }
  return null
}

function syncBrandLockup(sidebarHeader: Element | null, sidebarRoot: Element | null): void {
  const existing = document.querySelectorAll<HTMLElement>(
    `.${BRAND_LOCKUP_CLASS}[${QUIET_ATTR}]`,
  )

  const sidebarExpanded =
    sidebarRoot !== null &&
    sidebarHeader !== null &&
    sidebarRoot.closest('[data-sidebar-collapsed]') === null &&
    sidebarHeader.querySelector(':scope > span:not([data-dsh-momotalk-quiet]), :scope > button:not([data-sidebar-toggle])') !== null

  if (!sidebarHeader || !sidebarExpanded) {
    for (const node of existing) node.remove()
    return
  }

  let lockup = sidebarHeader.querySelector<HTMLElement>(
    `:scope > .${BRAND_LOCKUP_CLASS}[${QUIET_ATTR}]`,
  )

  for (const node of existing) {
    if (node !== lockup) node.remove()
  }

  if (!lockup) {
    lockup = document.createElement('div')
    lockup.className = BRAND_LOCKUP_CLASS
    lockup.setAttribute(QUIET_ATTR, 'true')

    const mark = document.createElement('span')
    mark.className = 'mt-brand-mark'
    mark.setAttribute('aria-hidden', 'true')
    mark.innerHTML = MOMOTALK_DSH_MARK_SVG

    const title = document.createElement('span')
    title.className = 'mt-brand-title'
    title.textContent = 'MomoTalk'

    const badge = document.createElement('span')
    badge.className = 'mt-brand-badge'
    badge.textContent = 'HARNESS'

    lockup.append(mark, title, badge)
    sidebarHeader.prepend(lockup)
  } else if (sidebarHeader.firstElementChild !== lockup) {
    sidebarHeader.prepend(lockup)
  }
}

function resolveDirectChildContaining(parent: Element | null, selector: string): Element | null {
  if (!parent) return null
  const target = parent.querySelector(selector)
  if (!target) return null
  for (const child of Array.from(parent.children)) {
    if (child === target || child.contains(target)) return child
  }
  return null
}

function resolveSidebarFooter(sidebarRoot: Element, scrollRegion: Element | null): Element | null {
  const bySettings = resolveDirectChildContaining(sidebarRoot, '[data-slot="sidebar.settings"]')
  if (bySettings) return bySettings
  if (scrollRegion) {
    let next = scrollRegion.nextElementSibling
    while (next) {
      if (next.tagName === 'DIV' && !next.hasAttribute(QUIET_ATTR)) return next
      next = next.nextElementSibling
    }
  }
  return null
}

function resolveHeaderTitleRow(conversationHeader: Element | null): Element | null {
  if (!conversationHeader) return null
  const corner = conversationHeader.querySelector('[data-conversation-header-corner]')
  if (corner?.parentElement) return corner.parentElement
  for (const child of Array.from(conversationHeader.children)) {
    if (child.tagName !== 'DIV') continue
    if (child.hasAttribute(QUIET_ATTR)) continue
    if (child.hasAttribute('data-conversation-header-leading')) continue
    if (child.querySelector('[data-conversation-tabs]') !== null) continue
    return child
  }
  return null
}

function resolveHeaderTabsRow(conversationHeader: Element | null): Element | null {
  if (!conversationHeader) return null
  const tabs = conversationHeader.querySelector('[data-conversation-tabs]')
  return tabs?.parentElement ?? null
}

function resolveSendButton(composerCard: Element | null): Element | null {
  if (!composerCard) return null
  const buttons = composerCard.querySelectorAll('button[aria-busy]')
  for (const btn of buttons) {
    if (btn.closest('[data-slot="conversation.input.model"]') === null) {
      return btn
    }
  }
  return null
}

function stampLandmarks(): void {
  if (typeof document === 'undefined') return
  const claimed = new Map<Element, string>()

  const sidebarSlot = document.querySelector('[data-slot="sidebar"]')
  const sidebarCol = sidebarSlot?.parentElement ?? null
  const centerCol = sidebarCol?.nextElementSibling ?? null
  const appFrame = sidebarCol?.parentElement ?? null
  const sidebarRoot = document.querySelector('[data-slot="sidebar"] > div')
  const sidebarHeader = sidebarRoot ? resolveSidebarHeader(sidebarRoot) : null
  const newSessionRow = resolveDirectChildContaining(sidebarRoot, '[data-slot="sidebar.session.action"]')
  const panelList = sidebarRoot?.querySelector('nav') ?? document.querySelector('[data-slot="sidebar"] nav')
  const scrollArea =
    sidebarRoot?.querySelector('[data-sidebar-scrollport]') ?? panelList?.parentElement ?? null
  const scrollRegion =
    resolveDirectChildContaining(sidebarRoot, '[data-sidebar-scrollport]') ??
    resolveDirectChildContaining(sidebarRoot, 'nav')
  const workspacesSection = document.querySelector('[data-slot="sidebar.workspaces"]')
  const workspacesRegion =
    resolveDirectChildContaining(scrollArea, '[data-slot="sidebar.workspaces"]') ?? workspacesSection
  const sidebarFooter = sidebarRoot ? resolveSidebarFooter(sidebarRoot, scrollRegion) : null
  const mainConversation = document.querySelector('[data-slot="main.conversation"]')
  const conversationHeader = document.querySelector('[data-slot="conversation.header"] > header')
  const headerTitleRow = resolveHeaderTitleRow(conversationHeader)
  const headerTabsRow = resolveHeaderTabsRow(conversationHeader)
  const chatFlow =
    mainConversation?.querySelector('[data-chat-flow]') ??
    document.querySelector('[data-chat-flow]')
  const composerCard =
    mainConversation?.querySelector('[data-composer-card]') ??
    document.querySelector('[data-composer-card]')
  const sendButton = resolveSendButton(composerCard)
  const heroShell = resolveHeroShell()
  const rightSidebar = document.querySelector('[data-rightbar-col]')

  setPart(appFrame, 'app-frame', claimed)
  setPart(sidebarCol, 'sidebar-col', claimed)
  setPart(centerCol, 'center-col', claimed)
  setPart(sidebarRoot, 'sidebar-root', claimed)
  setPart(sidebarHeader, 'sidebar-header', claimed)
  setPart(newSessionRow, 'new-session-row', claimed)
  setPart(scrollRegion, 'scroll-region', claimed)
  setPart(scrollArea, 'scroll-area', claimed)
  setPart(panelList, 'panel-list', claimed)
  setPart(workspacesSection, 'workspaces-section', claimed)
  setPart(workspacesRegion, 'workspaces-region', claimed)
  setPart(sidebarFooter, 'sidebar-footer', claimed)
  setPart(mainConversation?.parentElement ?? null, 'conversation-shell', claimed)
  setPart(conversationHeader?.parentElement ?? null, 'header-shell', claimed)
  setPart(conversationHeader, 'conversation-header', claimed)
  setPart(headerTitleRow, 'header-title-row', claimed)
  setPart(headerTabsRow, 'header-tabs-row', claimed)
  setPart(chatFlow, 'chat-flow', claimed)
  setPart(composerCard, 'composer-card', claimed)
  setPart(sendButton, 'send-button', claimed)
  setPart(heroShell, 'hero-shell', claimed)
  setPart(rightSidebar, 'right-sidebar', claimed)

  // State attributes replacing slow ancestor :has() CSS selectors
  for (const el of document.querySelectorAll(`[${SUBPAGE_ATTR}], [${NO_HEADER_ATTR}]`)) {
    if (el !== centerCol) {
      el.removeAttribute(SUBPAGE_ATTR)
      el.removeAttribute(NO_HEADER_ATTR)
    }
  }
  setBoolAttr(centerCol, SUBPAGE_ATTR, mainConversation === null)
  setBoolAttr(centerCol, NO_HEADER_ATTR, conversationHeader === null)

  for (const el of document.querySelectorAll(`[${HAS_TABS_ATTR}]`)) {
    if (el !== conversationHeader) {
      el.removeAttribute(HAS_TABS_ATTR)
    }
  }
  setBoolAttr(
    conversationHeader,
    HAS_TABS_ATTR,
    conversationHeader !== null &&
      (headerTabsRow !== null || conversationHeader.querySelector('[data-conversation-tabs]') !== null),
  )

  const stale = document.querySelectorAll(`[${PART_ATTR}]`)
  for (const el of stale) {
    if (!claimed.has(el)) {
      el.removeAttribute(PART_ATTR)
    }
  }

  syncBrandLockup(sidebarHeader, sidebarRoot)

  if (panelList) {
    const railButtons = panelList.querySelectorAll('button, a')
    for (const btn of railButtons) {
      const label = btn.getAttribute('aria-label')?.trim() || btn.textContent?.trim()
      if (label && (!btn.hasAttribute('title') || btn.hasAttribute('data-mt-rail-title'))) {
        if (btn.getAttribute('title') !== label) {
          btn.setAttribute('title', label)
        }
        if (btn.getAttribute('data-mt-rail-title') !== 'true') {
          btn.setAttribute('data-mt-rail-title', 'true')
        }
      }
    }
  }
}

function isVisibleRunningIndicator(el: Element): boolean {
  if (el.hasAttribute('data-holding') || el.hasAttribute('hidden')) return false
  const prev = el.previousElementSibling
  if (prev && prev.getAttribute('data-chat-flow-kind') === 'turn-tail') {
    return false
  }
  return true
}

function detectActiveConversationRunning(): boolean {
  const candidates = document.querySelectorAll(
    '[data-slot="main.conversation"] [data-chat-running]:not([data-holding])',
  )
  for (const el of candidates) {
    if (isVisibleRunningIndicator(el)) {
      return true
    }
  }
  return false
}

export function syncRunningState(): void {
  if (typeof document === 'undefined' || !document.body) return

  const running = detectActiveConversationRunning()
  const nextAttr = running ? 'true' : 'false'
  if (document.body.getAttribute(RUNNING_ATTR) !== nextAttr) {
    document.body.setAttribute(RUNNING_ATTR, nextAttr)
  }

  const conversationHeader = document.querySelector(`[${PART_ATTR}="conversation-header"]`)
  const existingTracks = document.querySelectorAll<HTMLElement>(
    `.${RUNNING_BEAM_TRACK_CLASS}[${QUIET_ATTR}]`,
  )

  if (!conversationHeader) {
    for (const node of existingTracks) node.remove()
    return
  }

  let track = conversationHeader.querySelector<HTMLElement>(
    `:scope > .${RUNNING_BEAM_TRACK_CLASS}[${QUIET_ATTR}]`,
  )
  for (const node of existingTracks) {
    if (node !== track) node.remove()
  }

  if (!track) {
    track = document.createElement('div')
    track.className = RUNNING_BEAM_TRACK_CLASS
    track.setAttribute(QUIET_ATTR, 'true')
    track.setAttribute('aria-hidden', 'true')

    const bar = document.createElement('span')
    bar.className = RUNNING_BEAM_BAR_CLASS
    track.appendChild(bar)
    conversationHeader.appendChild(track)
  } else if (!track.querySelector(`:scope > .${RUNNING_BEAM_BAR_CLASS}`)) {
    const bar = document.createElement('span')
    bar.className = RUNNING_BEAM_BAR_CLASS
    track.appendChild(bar)
  }
}

function cleanupRunningState(): void {
  if (typeof document === 'undefined') return
  if (document.body?.hasAttribute(RUNNING_ATTR)) {
    document.body.removeAttribute(RUNNING_ATTR)
  }
  for (const track of document.querySelectorAll(`.${RUNNING_BEAM_TRACK_CLASS}[${QUIET_ATTR}]`)) {
    track.remove()
  }
}

function cleanupLandmarks(): void {
  if (typeof document === 'undefined') return
  const titled = document.querySelectorAll('[data-mt-rail-title]')
  for (const el of titled) {
    el.removeAttribute('title')
    el.removeAttribute('data-mt-rail-title')
  }
  const lockups = document.querySelectorAll(`.${BRAND_LOCKUP_CLASS}[${QUIET_ATTR}]`)
  for (const lockup of lockups) {
    lockup.remove()
  }
  for (const el of document.querySelectorAll(`[${SUBPAGE_ATTR}], [${NO_HEADER_ATTR}], [${HAS_TABS_ATTR}]`)) {
    el.removeAttribute(SUBPAGE_ATTR)
    el.removeAttribute(NO_HEADER_ATTR)
    el.removeAttribute(HAS_TABS_ATTR)
  }
  const stamped = document.querySelectorAll(`[${PART_ATTR}]`)
  for (const el of stamped) {
    el.removeAttribute(PART_ATTR)
  }
}

function isQuietNode(node: Node): boolean {
  if (!(node instanceof Element)) return false
  return node.hasAttribute(QUIET_ATTR) || node.closest(`[${QUIET_ATTR}]`) !== null
}

function touchesStructuralSlot(nodes: readonly Node[]): boolean {
  for (const node of nodes) {
    if (!(node instanceof Element)) continue
    if (
      node.hasAttribute('data-slot') ||
      node.hasAttribute('data-conversation-tabs') ||
      node.hasAttribute('data-composer-card') ||
      node.hasAttribute('data-composer-seat') ||
      node.hasAttribute('data-chat-flow') ||
      node.querySelector('[data-slot], [data-conversation-tabs], [data-composer-card], [data-chat-flow]') !== null
    ) {
      return true
    }
  }
  return false
}

function touchesChatNodes(nodes: readonly Node[]): boolean {
  for (const node of nodes) {
    if (!(node instanceof Element)) continue
    if (
      node.hasAttribute('data-chat-flow') ||
      node.hasAttribute('data-chat-flow-kind') ||
      node.hasAttribute('data-chat-running') ||
      node.hasAttribute('data-step-process') ||
      node.hasAttribute('data-message-bubble') ||
      node.querySelector('[data-chat-flow], [data-chat-flow-kind], [data-chat-running], [data-step-process]') !== null
    ) {
      return true
    }
  }
  return false
}

interface DirtyFlags {
  landmarks: boolean
  sidebar: boolean
  chat: boolean
  morse: boolean
}

function classifyMutation(record: MutationRecord, flags: DirtyFlags): void {
  const target = record.target
  const targetEl = target instanceof Element ? target : target.parentElement
  if (!targetEl) return

  if (record.type === 'attributes') {
    const attr = record.attributeName ?? ''
    if (attr.startsWith('data-mt-')) return
    if (attr === 'title' && targetEl.hasAttribute('data-mt-rail-title')) return
    if (isQuietNode(targetEl)) return
  } else if (record.type === 'childList') {
    if (isQuietNode(targetEl)) return
    const touchedNodes = [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)]
    if (touchedNodes.length === 0) return
    if (!touchedNodes.some((node) => !(node instanceof Element) || !isQuietNode(node))) return

    // Skip scroll-noise subtrees (TurnNavigator, tooltips, popper menus) unless structural slots move
    if (
      targetEl.closest('nav[aria-label], [role="tooltip"], [data-radix-popper-content-wrapper]') !== null &&
      !touchesStructuralSlot(touchedNodes)
    ) {
      return
    }

    if (targetEl.closest('[data-chat-flow]') !== null) {
      flags.chat = true
      return
    }

    if (targetEl.closest('[data-slot="sidebar"]') !== null) {
      flags.sidebar = true
      if (
        targetEl.closest('[data-mt-part="sidebar-header"], nav') !== null ||
        touchesStructuralSlot(touchedNodes)
      ) {
        flags.landmarks = true
      }
      return
    }

    if (targetEl.closest('[data-slot="main.conversation"]') !== null) {
      if (touchesChatNodes(touchedNodes)) {
        flags.chat = true
      }
      if (
        targetEl.closest('[data-slot="conversation.header"], [data-composer-seat], [data-composer-card]') !== null ||
        touchesStructuralSlot(touchedNodes)
      ) {
        flags.landmarks = true
      }
      return
    }

    flags.landmarks = true
    flags.sidebar = true
    flags.chat = true
    flags.morse = true
    return
  } else {
    return
  }

  // Attribute mutations classified by region
  const attr = record.attributeName ?? ''
  if (
    targetEl.closest('nav[aria-label], [role="tooltip"], [data-radix-popper-content-wrapper]') !== null &&
    attr !== 'data-phase' &&
    attr !== 'data-content-phase'
  ) {
    return
  }

  if (attr === 'data-phase' || attr === 'data-content-phase') {
    flags.morse = true
    flags.landmarks = true
    flags.chat = true
    return
  }

  if (targetEl.closest('[data-chat-flow]') !== null) {
    flags.chat = true
    return
  }

  if (targetEl.closest('[data-slot="sidebar"]') !== null) {
    flags.sidebar = true
    if (
      attr.startsWith('data-sidebar-') ||
      targetEl.closest('[data-mt-part="sidebar-header"], nav') !== null
    ) {
      flags.landmarks = true
    }
    return
  }

  if (targetEl.closest('[data-slot="main.conversation"]') !== null) {
    if (
      attr === 'hidden' ||
      attr === 'aria-expanded' ||
      attr === 'data-holding' ||
      attr === 'data-chat-running' ||
      attr === 'data-chat-flow-kind'
    ) {
      flags.chat = true
    }
    if (targetEl.closest('[data-slot="conversation.header"], [data-composer-seat], [data-composer-card]') !== null) {
      flags.landmarks = true
    }
    return
  }

  flags.landmarks = true
  flags.sidebar = true
  flags.chat = true
  flags.morse = true
}

export interface DomBridgeController {
  start(): void
  dispose(): void
}

export function createDomBridge(
  store: MomoTalkStoreController,
  logger?: ClientContextLike['logger'],
): DomBridgeController {
  let disposed = false
  let rafId: number | null = null
  let settleTimer: ReturnType<typeof setTimeout> | null = null
  let heroClockTimer: ReturnType<typeof setInterval> | null = null
  let lastScrollAt = 0
  let lastChatPassAt = 0
  let observer: MutationObserver | null = null
  let unsubscribeStore: (() => void) | null = null
  let disposeAudioUnlock: (() => void) | null = null
  let disposeUiSoundEffects: (() => void) | null = null
  const reportedErrors = new Set<string>()
  const morseLoader = createMorseLoader()
  const dirty: DirtyFlags = {
    landmarks: true,
    sidebar: true,
    chat: true,
    morse: true,
  }

  const markAllDirty = (): void => {
    dirty.landmarks = true
    dirty.sidebar = true
    dirty.chat = true
    dirty.morse = true
  }

  const clearSettleTimer = (): void => {
    if (settleTimer !== null) {
      clearTimeout(settleTimer)
      settleTimer = null
    }
  }

  const runBoundary = (name: string, task: () => void): void => {
    try {
      task()
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err)
      const key = `${name}:${msg}`
      if (!reportedErrors.has(key)) {
        reportedErrors.add(key)
        logger?.warn?.(`[dsh-momotalk-ui] ${name} enhancer failed:`, err)
      }
    }
  }

  const clearHeroClockTimer = (): void => {
    if (heroClockTimer !== null) {
      clearInterval(heroClockTimer)
      heroClockTimer = null
    }
  }

  const ensureHeroClockTimer = (): void => {
    if (heroClockTimer !== null || disposed) return
    heroClockTimer = setInterval(() => {
      if (disposed) return
      const snapshot = store.getSnapshot()
      if (!snapshot.config.enabled || snapshot.peerSkinStatus.status !== 'active') return
      if (document.querySelector('[data-mt-part="hero-shell"]') !== null) {
        runBoundary('hero-greeting-tick', () => decorateHeroGreeting(store))
      }
    }, 30_000)
  }

  const teardownDom = (): void => {
    if (rafId !== null && typeof cancelAnimationFrame === 'function') {
      cancelAnimationFrame(rafId)
      rafId = null
    }
    clearSettleTimer()
    clearHeroClockTimer()
    lastChatPassAt = 0
    runBoundary('morse-loader-off', () => morseLoader.sync(false, false))
    runBoundary('cleanup-running-state', cleanupRunningState)
    runBoundary('cleanup-watermark', cleanupWatermark)
    runBoundary('cleanup-hero-greeting', cleanupHeroGreeting)
    runBoundary('cleanup-landmarks', cleanupLandmarks)
    runBoundary('cleanup-workspaces', cleanupWorkspaceDecorations)
    runBoundary('cleanup-chat-grouper', cleanupChatGrouping)
  }

  const armSettleTimer = (delayMs = SCROLL_SETTLE_MS): void => {
    clearSettleTimer()
    settleTimer = setTimeout(() => {
      settleTimer = null
      if (disposed) return
      if (dirty.landmarks || dirty.sidebar || dirty.chat || dirty.morse) {
        schedulePass()
      }
    }, delayMs)
  }

  const runPass = (): void => {
    rafId = null
    if (disposed) return

    const snapshot = store.getSnapshot()
    if (!snapshot.config.enabled || snapshot.peerSkinStatus.status !== 'active') {
      teardownDom()
      return
    }

    const now = nowMs()
    const isScrolling = lastScrollAt > 0 && now - lastScrollAt < SCROLL_ACTIVE_MS

    if (dirty.morse) {
      dirty.morse = false
      const domLoading =
        document.querySelector('[data-phase="loading"], [data-content-phase="loading"]') !== null
      runBoundary('morse-loader', () => morseLoader.sync(true, snapshot.loading || domLoading))
    }

    let refreshedHeroContext = false
    let shouldSyncRunning = false
    if (dirty.landmarks && !isScrolling) {
      dirty.landmarks = false
      refreshedHeroContext = true
      shouldSyncRunning = true
      runBoundary('dom-bridge', stampLandmarks)
    }

    if (dirty.sidebar && !isScrolling) {
      dirty.sidebar = false
      refreshedHeroContext = true
      runBoundary('workspace-decorator', () => decorateWorkspaces(store))
    }

    if (refreshedHeroContext) {
      runBoundary('hero-greeting', () => decorateHeroGreeting(store))
      runBoundary('watermark', () => decorateWatermark(store))
    }

    if (dirty.chat) {
      const throttleChat = isScrolling && lastChatPassAt > 0 && now - lastChatPassAt < CHAT_SCROLL_THROTTLE_MS
      if (!throttleChat) {
        dirty.chat = false
        lastChatPassAt = now
        shouldSyncRunning = true
        runBoundary('chat-grouper', () => groupChatMessages(store))
      }
    }

    if (shouldSyncRunning) {
      runBoundary('running-state', syncRunningState)
    }

    if (isScrolling && (dirty.landmarks || dirty.sidebar || dirty.chat)) {
      armSettleTimer(dirty.chat ? 64 : SCROLL_SETTLE_MS)
    }
  }

  const schedulePass = (): void => {
    if (disposed) return
    if (rafId !== null) return
    if (typeof requestAnimationFrame === 'function') {
      rafId = requestAnimationFrame(runPass)
    } else {
      runPass()
    }
  }

  const onDocumentScroll = (event: Event): void => {
    if (disposed) return
    const target = event.target
    if (!(target instanceof Element) || !target.hasAttribute('data-conversation-scroll')) return
    lastScrollAt = nowMs()
    if (dirty.landmarks || dirty.sidebar) {
      armSettleTimer()
    }
  }

  const start = (): void => {
    if (disposed || typeof document === 'undefined') return

    unsubscribeStore = store.subscribe(() => {
      if (disposed) return
      const snapshot = store.getSnapshot()
      if (!snapshot.config.enabled || snapshot.peerSkinStatus.status !== 'active') {
        teardownDom()
      } else {
        lastScrollAt = 0
        lastChatPassAt = 0
        clearSettleTimer()
        ensureHeroClockTimer()
        markAllDirty()
        schedulePass()
      }
    })

    disposeAudioUnlock = installAudioUnlock()
    disposeUiSoundEffects = installUiSoundEffects(() => {
      const snapshot = store.getSnapshot()
      return {
        active: snapshot.config.enabled && snapshot.peerSkinStatus.status === 'active',
        uiSoundEnabled: snapshot.config.uiSoundEnabled,
        volume: snapshot.config.soundVolume,
      }
    })
    document.addEventListener('scroll', onDocumentScroll, { capture: true, passive: true })

    if (typeof MutationObserver !== 'undefined' && document.body) {
      observer = new MutationObserver((records) => {
        if (disposed) return
        const prevLandmarks = dirty.landmarks
        const prevSidebar = dirty.sidebar
        const prevChat = dirty.chat
        const prevMorse = dirty.morse
        for (const record of records) {
          classifyMutation(record, dirty)
        }
        if (
          dirty.landmarks !== prevLandmarks ||
          dirty.sidebar !== prevSidebar ||
          dirty.chat !== prevChat ||
          dirty.morse !== prevMorse
        ) {
          schedulePass()
        }
      })
      observer.observe(document.body, {
        childList: true,
        subtree: true,
        attributes: true,
        attributeFilter: OBSERVED_ATTRIBUTES,
      })
    }

    ensureHeroClockTimer()

    markAllDirty()
    runPass()
  }

  const dispose = (): void => {
    if (disposed) return
    disposed = true
    document.removeEventListener('scroll', onDocumentScroll, true)
    disposeUiSoundEffects?.()
    disposeUiSoundEffects = null
    disposeAudioUnlock?.()
    disposeAudioUnlock = null
    disposeMomoTalkAudio()
    observer?.disconnect()
    observer = null
    unsubscribeStore?.()
    unsubscribeStore = null
    morseLoader.dispose()
    teardownDom()
  }

  return { start, dispose }
}
