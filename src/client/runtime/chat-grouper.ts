import { QUIET_ATTR } from '../../shared/types.ts'
import type { MomoTalkStoreController } from './store.ts'

const STUDENT_HEADER_CLASS = 'mt-student-header'
const TURN_GROUP_ATTR = 'data-mt-turn-group'
const USER_GROUP_ATTR = 'data-mt-user-group'
const BUBBLE_HOST_ATTR = 'data-mt-bubble-host'
const PROCESS_ACTIVE_ATTR = 'data-mt-process-active'
const FALLBACK_PERSONA_KEY = 'workspace:__schale__'

const ENTER_ATTR = 'data-mt-enter'
const ENTER_FALLBACK_MS = 600

type TurnGroupPosition = 'solo' | 'first' | 'middle' | 'last'

/**
 * Decide which flow nodes are genuinely new messages appended at the tail.
 * Anything else (initial load, session switch, history prepend, bulk replace) returns [].
 */
export function pickEnteringNodes<T>(
  nodes: readonly T[],
  seen: { has(n: T): boolean },
  prevCount: number,
  maxBatch = 3,
): T[] {
  let lastSeenIdx = -1
  for (let i = nodes.length - 1; i >= 0; i -= 1) {
    if (seen.has(nodes[i])) {
      lastSeenIdx = i
      break
    }
  }
  const tail = nodes.slice(lastSeenIdx + 1).filter((n) => !seen.has(n))
  if (lastSeenIdx < 0 && prevCount !== 0) return []
  if (tail.length < 1 || tail.length > maxBatch) return []
  return tail
}

const enterState: { flow: HTMLElement | null; seen: WeakSet<HTMLElement>; prevCount: number } = {
  flow: null,
  seen: new WeakSet<HTMLElement>(),
  prevCount: 0,
}

const enterCleanups = new Set<() => void>()
let prevTurnGroup = new Set<HTMLElement>()
let prevUserGroup = new Set<HTMLElement>()
let prevBubbleHost = new Set<HTMLElement>()

function stampEnter(node: HTMLElement): void {
  node.setAttribute(ENTER_ATTR, '')
  let done = false
  let timerId: ReturnType<typeof setTimeout> | null = null
  const finish = (): void => {
    if (done) return
    done = true
    if (timerId !== null) {
      clearTimeout(timerId)
      timerId = null
    }
    enterCleanups.delete(finish)
    node.removeEventListener('animationend', onEnd)
    node.removeAttribute(ENTER_ATTR)
  }
  const onEnd = (event: Event): void => {
    if (event.target === node) finish()
  }
  enterCleanups.add(finish)
  node.addEventListener('animationend', onEnd)
  timerId = setTimeout(finish, ENTER_FALLBACK_MS)
}

function isStudentResponseNode(el: HTMLElement): boolean {
  return (
    el.getAttribute('data-chat-flow-kind') === 'assistant-step' &&
    el.getAttribute('data-chat-group-part') !== 'reasoning' &&
    el.getAttribute('data-turn-process-hidden') !== 'true'
  )
}

function isSenseiNode(el: HTMLElement): boolean {
  if (el.getAttribute('data-turn-process-hidden') === 'true') return false
  const kind = el.getAttribute('data-chat-flow-kind')
  return kind === 'user' || kind === 'steering'
}

function isTransparentTurnScaffold(el: HTMLElement): boolean {
  if (el.getAttribute('data-turn-process-hidden') === 'true') return true
  const kind = el.getAttribute('data-chat-flow-kind')
  return kind === 'turn-process'
}

function removeStudentHeader(el: HTMLElement): void {
  const existing = el.querySelector(`:scope > .${STUDENT_HEADER_CLASS}[${QUIET_ATTR}]`)
  if (existing) existing.remove()
}

function resolveAssistantBubbleHost(node: HTMLElement): HTMLElement | null {
  return (
    node.querySelector<HTMLElement>('[data-slot="conversation.chat.node"] > div') ??
    node.querySelector<HTMLElement>(`:scope > div:not([${QUIET_ATTR}])`)
  )
}

function ensureStudentHeader(
  el: HTMLElement,
  avatarUri: string,
  avatarFallback: string,
  isAcademyEmblem: boolean,
  badgeColor: string | undefined,
  displayName: string,
  clubTag: string,
): void {
  let header = el.querySelector<HTMLElement>(`:scope > .${STUDENT_HEADER_CLASS}[${QUIET_ATTR}]`)
  let avatarEl: HTMLImageElement
  let nameEl: HTMLSpanElement
  let clubEl: HTMLSpanElement

  if (!header) {
    header = document.createElement('div')
    header.className = STUDENT_HEADER_CLASS
    header.setAttribute(QUIET_ATTR, 'true')

    avatarEl = document.createElement('img')
    avatarEl.className = 'mt-student-avatar'
    avatarEl.alt = ''
    avatarEl.decoding = 'async'
    avatarEl.setAttribute('aria-hidden', 'true')
    avatarEl.width = 42
    avatarEl.height = 42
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

    const labelRow = document.createElement('div')
    labelRow.className = 'mt-student-identity'

    nameEl = document.createElement('span')
    nameEl.className = 'mt-student-name'

    clubEl = document.createElement('span')
    clubEl.className = 'mt-student-club'

    labelRow.append(nameEl, clubEl)
    header.append(avatarEl, labelRow)
    el.prepend(header)
  } else {
    avatarEl = header.querySelector<HTMLImageElement>('.mt-student-avatar')!
    nameEl = header.querySelector<HTMLSpanElement>('.mt-student-name')!
    clubEl = header.querySelector<HTMLSpanElement>('.mt-student-club')!
  }

  if (avatarEl) {
    avatarEl.dataset.mtFallbackSrc = avatarFallback
    if (avatarEl.dataset.mtExpectedSrc !== avatarUri) {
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
}

function setAttrIfChanged(el: HTMLElement, attr: string, value: string): void {
  if (el.getAttribute(attr) !== value) {
    el.setAttribute(attr, value)
  }
}

function isHiddenWithin(el: Element, boundary: Element): boolean {
  let cursor: Element | null = el
  while (cursor) {
    if (
      cursor.hasAttribute('hidden') ||
      cursor.getAttribute('data-turn-process-hidden') === 'true' ||
      cursor.getAttribute('aria-hidden') === 'true'
    ) {
      return true
    }
    if (cursor === boundary) break
    cursor = cursor.parentElement
  }
  return false
}

function hasVisibleProcessContent(processEl: HTMLElement, boundary: Element): boolean {
  if (
    processEl.hasAttribute('hidden') ||
    processEl.getAttribute('data-turn-process-hidden') === 'true' ||
    isHiddenWithin(processEl, boundary)
  ) {
    return false
  }

  for (const btn of processEl.querySelectorAll('button[data-process-activity]')) {
    if (isHiddenWithin(btn, processEl)) continue
    if (btn.childNodes.length > 0) return true
  }

  for (const member of processEl.querySelectorAll('[data-chat-flow-kind], [data-turn-process-member]')) {
    if (!isHiddenWithin(member, processEl)) return true
  }

  for (const body of processEl.querySelectorAll('[data-step-process-body]')) {
    if (isHiddenWithin(body, processEl)) continue
    for (const child of Array.from(body.children)) {
      if (!isHiddenWithin(child, body) && child.childNodes.length > 0) {
        return true
      }
    }
  }

  return false
}

export function groupChatMessages(store: MomoTalkStoreController): void {
  if (typeof document === 'undefined') return

  const chatFlow =
    document.querySelector('[data-slot="main.conversation"] [data-chat-flow]') ??
    document.querySelector('[data-chat-flow]')
  if (!(chatFlow instanceof HTMLElement)) return

  const claimedTurnGroup = new Set<HTMLElement>()
  const claimedUserGroup = new Set<HTMLElement>()
  let enteringNodes: HTMLElement[] = []
  const claimedBubbleHost = new Set<HTMLElement>()

  // 1. Collect top-level flow nodes even across display:contents slot wrappers
  const flowNodes = Array.from(chatFlow.querySelectorAll<HTMLElement>('[data-chat-flow-kind]')).filter(
    (node) => node.parentElement?.closest('[data-chat-flow-kind]') === null,
  )

  if (enterState.flow !== chatFlow) {
    enterState.flow = chatFlow
    enterState.seen = new WeakSet<HTMLElement>()
    prevTurnGroup.clear()
    prevUserGroup.clear()
    prevBubbleHost.clear()
  } else {
    enteringNodes = pickEnteringNodes(flowNodes, enterState.seen, enterState.prevCount)
  }
  for (const node of flowNodes) enterState.seen.add(node)
  enterState.prevCount = flowNodes.length
  for (const node of enteringNodes) {
    if (!node.hasAttribute(ENTER_ATTR)) stampEnter(node)
  }

  const runs: HTMLElement[][] = []
  let currentRun: HTMLElement[] = []
  const userRuns: HTMLElement[][] = []
  let currentUserRun: HTMLElement[] = []

  for (const node of flowNodes) {
    const processGroup = node.closest('[data-step-process]')
    if (processGroup !== null) {
      if (node.getAttribute('data-turn-process-hidden') !== 'true') {
        if (currentRun.length > 0) {
          runs.push(currentRun)
          currentRun = []
        }
        if (currentUserRun.length > 0) {
          userRuns.push(currentUserRun)
          currentUserRun = []
        }
      }
      removeStudentHeader(node)
      continue
    }

    if (isStudentResponseNode(node)) {
      if (currentUserRun.length > 0) {
        userRuns.push(currentUserRun)
        currentUserRun = []
      }
      currentRun.push(node)
      continue
    }

    if (isSenseiNode(node)) {
      if (currentRun.length > 0) {
        runs.push(currentRun)
        currentRun = []
      }
      removeStudentHeader(node)
      currentUserRun.push(node)
      continue
    }

    if (isTransparentTurnScaffold(node)) {
      if (currentUserRun.length > 0 && node.getAttribute('data-turn-process-hidden') !== 'true') {
        userRuns.push(currentUserRun)
        currentUserRun = []
      }
      removeStudentHeader(node)
      continue
    }

    if (currentRun.length > 0) {
      runs.push(currentRun)
      currentRun = []
    }
    if (currentUserRun.length > 0) {
      userRuns.push(currentUserRun)
      currentUserRun = []
    }
    removeStudentHeader(node)
  }

  if (currentRun.length > 0) {
    runs.push(currentRun)
  }
  if (currentUserRun.length > 0) {
    userRuns.push(currentUserRun)
  }

  // 2. Resolve current persona
  const snapshot = store.getSnapshot()
  const activeKey = snapshot.activeWorkspaceKey
  const personaKey = activeKey ?? FALLBACK_PERSONA_KEY
  const profile = activeKey ? snapshot.characters[activeKey] : undefined
  const known = activeKey
    ? snapshot.knownWorkspaces.find((item) => item.workspaceKey === activeKey)
    : undefined
  const displayName =
    profile?.displayName?.trim() || known?.label || store.getDefaultDisplayName(personaKey)
  const clubTag = snapshot.config.showClubTag ? profile?.clubTag?.trim() ?? '' : ''
  const resolvedAvatar = store.resolveAvatarUrl(personaKey, profile, displayName)

  // 3. Stamp assistant/student response bursts and headers
  for (const run of runs) {
    const len = run.length
    for (let i = 0; i < len; i += 1) {
      const node = run[i]
      const pos: TurnGroupPosition =
        len === 1 ? 'solo' : i === 0 ? 'first' : i === len - 1 ? 'last' : 'middle'

      setAttrIfChanged(node, TURN_GROUP_ATTR, pos)
      setAttrIfChanged(node, BUBBLE_HOST_ATTR, 'assistant')
      claimedTurnGroup.add(node)
      claimedBubbleHost.add(node)

      const bubbleHost = resolveAssistantBubbleHost(node)
      if (bubbleHost) {
        setAttrIfChanged(bubbleHost, TURN_GROUP_ATTR, pos)
        setAttrIfChanged(bubbleHost, BUBBLE_HOST_ATTR, 'assistant')
        claimedTurnGroup.add(bubbleHost)
        claimedBubbleHost.add(bubbleHost)
      }

      if (pos === 'solo' || pos === 'first') {
        ensureStudentHeader(
          node,
          resolvedAvatar.primary,
          resolvedAvatar.fallback,
          resolvedAvatar.isAcademyEmblem,
          resolvedAvatar.badgeColor,
          displayName,
          clubTag,
        )
      } else {
        removeStudentHeader(node)
      }
    }
  }

  // 4. Stamp Sensei (user/steering/echo) bubbles directly on [data-message-bubble]
  for (const run of userRuns) {
    const len = run.length
    for (let i = 0; i < len; i += 1) {
      const pos: TurnGroupPosition =
        len === 1 ? 'solo' : i === 0 ? 'first' : i === len - 1 ? 'last' : 'middle'
      setAttrIfChanged(run[i], USER_GROUP_ATTR, pos)
      claimedUserGroup.add(run[i])
      const bubbles = run[i].querySelectorAll<HTMLElement>('[data-message-bubble]')
      for (const bubble of bubbles) {
        setAttrIfChanged(bubble, USER_GROUP_ATTR, pos)
        claimedUserGroup.add(bubble)
      }
    }
  }

  const userBubbles = chatFlow.querySelectorAll<HTMLElement>('[data-message-bubble]')
  for (const bubble of userBubbles) {
    setAttrIfChanged(bubble, BUBBLE_HOST_ATTR, 'user')
    claimedBubbleHost.add(bubble)
  }

  // 5. Incrementally clear stale attributes using previous pass sets (avoids 3 full-DOM sweeps)
  for (const el of prevTurnGroup) {
    if (!claimedTurnGroup.has(el)) {
      el.removeAttribute(TURN_GROUP_ATTR)
    }
  }
  for (const el of prevUserGroup) {
    if (!claimedUserGroup.has(el)) {
      el.removeAttribute(USER_GROUP_ATTR)
    }
  }
  for (const el of prevBubbleHost) {
    if (!claimedBubbleHost.has(el)) {
      el.removeAttribute(BUBBLE_HOST_ATTR)
    }
  }
  prevTurnGroup = claimedTurnGroup
  prevUserGroup = claimedUserGroup
  prevBubbleHost = claimedBubbleHost

  // 6. Stamp only [data-step-process] containers that actually render visible content
  for (const processEl of chatFlow.querySelectorAll<HTMLElement>('[data-step-process]')) {
    if (hasVisibleProcessContent(processEl, chatFlow)) {
      setAttrIfChanged(processEl, PROCESS_ACTIVE_ATTR, 'true')
    } else if (processEl.hasAttribute(PROCESS_ACTIVE_ATTR)) {
      processEl.removeAttribute(PROCESS_ACTIVE_ATTR)
    }
  }
}

export function cleanupChatGrouping(): void {
  if (typeof document === 'undefined') return
  for (const finish of Array.from(enterCleanups)) {
    finish()
  }
  enterState.flow = null
  enterState.seen = new WeakSet<HTMLElement>()
  enterState.prevCount = 0
  prevTurnGroup.clear()
  prevUserGroup.clear()
  prevBubbleHost.clear()
  for (const el of document.querySelectorAll(`[${ENTER_ATTR}]`)) {
    el.removeAttribute(ENTER_ATTR)
  }
  const headers = document.querySelectorAll(`.${STUDENT_HEADER_CLASS}[${QUIET_ATTR}]`)
  for (const header of headers) {
    header.remove()
  }
  const grouped = document.querySelectorAll(`[${TURN_GROUP_ATTR}]`)
  for (const el of grouped) {
    el.removeAttribute(TURN_GROUP_ATTR)
  }
  const userGrouped = document.querySelectorAll(`[${USER_GROUP_ATTR}]`)
  for (const el of userGrouped) {
    el.removeAttribute(USER_GROUP_ATTR)
  }
  const hosts = document.querySelectorAll(`[${BUBBLE_HOST_ATTR}]`)
  for (const el of hosts) {
    el.removeAttribute(BUBBLE_HOST_ATTR)
  }
  const activeProcesses = document.querySelectorAll(`[${PROCESS_ACTIVE_ATTR}]`)
  for (const el of activeProcesses) {
    el.removeAttribute(PROCESS_ACTIVE_ATTR)
  }
}
