import { MOMOTALK_DSH_MARK_SVG } from '../../shared/brand-svg.ts'
import { QUIET_ATTR } from '../../shared/types.ts'
import type { MomoTalkStoreController } from './store.ts'

export type HeroTimePeriod = 'morning' | 'afternoon' | 'evening' | 'late-night'

export interface HeroGreetingLine {
  headline: string
  subtitle: string
  tag: string
}

export interface HeroPeriodSpec {
  period: HeroTimePeriod
  badge: string
  label: string
  iconSvg: string
  lines: ReadonlyArray<HeroGreetingLine>
}

const HERO_ROOT_CLASS = 'mt-hero-arona'
const HERO_ENHANCED_ATTR = 'data-mt-hero-enhanced'
const HERO_PERIOD_ATTR = 'data-mt-hero-period'
const HERO_NATIVE_ATTR = 'data-mt-hero-native'
const CUSTOM_GREETING_ATTR = 'data-mt-custom-greeting'

const MORNING_ICON_SVG = `<svg viewBox="0 0 18 18" width="12" height="12" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="3.4" fill="currentColor"/><path d="M9 2.2v1.9M9 13.9v1.9M2.2 9h1.9M13.9 9h1.9M4.2 4.2l1.3 1.3M12.5 12.5l1.3 1.3M13.8 4.2l-1.3 1.3M5.5 12.5l-1.3 1.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`

const AFTERNOON_ICON_SVG = `<svg viewBox="0 0 18 18" width="12" height="12" fill="none" aria-hidden="true"><circle cx="11.2" cy="6.6" r="2.7" fill="currentColor" opacity="0.9"/><path d="M5.1 13.8h7a2.7 2.7 0 0 0 .36-5.37 3.8 3.8 0 0 0-7.28-.86A2.48 2.48 0 0 0 5.1 13.8Z" fill="currentColor"/></svg>`

const EVENING_ICON_SVG = `<svg viewBox="0 0 18 18" width="12" height="12" fill="none" aria-hidden="true"><path d="M2.6 12.2h12.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M5 12.2a4 4 0 0 1 8 0" fill="currentColor"/><path d="M9 4v1.8M4.8 6l1.2 1.2M13.2 6L12 7.2M4.6 14.6h8.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`

const LATE_NIGHT_ICON_SVG = `<svg viewBox="0 0 18 18" width="12" height="12" fill="none" aria-hidden="true"><path d="M14.1 11A5.3 5.3 0 0 1 7 3.9a5.6 5.6 0 1 0 7.1 7.1Z" fill="currentColor"/><path d="M13.2 3.8l.4 1.1 1.1.4-1.1.4-.4 1.1-.4-1.1-1.1-.4 1.1-.4.4-1.1Z" fill="currentColor"/></svg>`

const CYCLE_ICON_SVG = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true"><path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.55" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M12.2 2.4v2.5H9.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`

const PERIOD_SPECS: Record<HeroTimePeriod, HeroPeriodSpec> = {
  morning: {
    period: 'morning',
    badge: '早班',
    label: '早安值班',
    iconSvg: MORNING_ICON_SVG,
    lines: [
      {
        headline: '早安，老师',
        subtitle: '今天的沙勒值班已经开始了，先处理哪一项？',
        tag: '早班在线',
      },
      {
        headline: '早安，老师！',
        subtitle: '新的一天，工作区和任务都已经就绪',
        tag: '终端就绪',
      },
      {
        headline: '老师，早上好',
        subtitle: '今天看起来也会很顺利呢，随时可以开始',
        tag: '晨间频道',
      },
      {
        headline: '早安，欢迎回到沙勒',
        subtitle: '需要我先帮你理一下今天的待办吗？',
        tag: '待命支援',
      },
    ],
  },
  afternoon: {
    period: 'afternoon',
    badge: '午后',
    label: '午间频道',
    iconSvg: AFTERNOON_ICON_SVG,
    lines: [
      {
        headline: '午安，老师',
        subtitle: '午饭吃过了吗？下午的事务随时可以继续',
        tag: '午后频道',
      },
      {
        headline: '下午好，老师',
        subtitle: '沙勒终端在线中，接下来要推进哪个项目？',
        tag: '值班在线',
      },
      {
        headline: '老师，下午辛苦了',
        subtitle: '有新的需求或问题，直接发给我就好',
        tag: '随时响应',
      },
      {
        headline: '午后频道连接正常',
        subtitle: '稍微休息一下眼睛，再继续也没关系哦',
        tag: '状态良好',
      },
    ],
  },
  evening: {
    period: 'evening',
    badge: '黄昏',
    label: '晚间频道',
    iconSvg: EVENING_ICON_SVG,
    lines: [
      {
        headline: '晚上好，老师',
        subtitle: '今天辛苦了，剩下的工作我们一起收个尾吧',
        tag: '黄昏收尾',
      },
      {
        headline: '傍晚的沙勒很安静呢',
        subtitle: '还有什么想在今晚搞定的事吗，老师？',
        tag: '晚间频道',
      },
      {
        headline: '老师，欢迎回来',
        subtitle: '晚间值班已切换，随时待命',
        tag: '晚班在线',
      },
      {
        headline: '辛苦一天了，老师',
        subtitle: '把思路丢进来，剩下的交给我们整理就好',
        tag: '支援就绪',
      },
    ],
  },
  'late-night': {
    period: 'late-night',
    badge: '深夜',
    label: '深夜值守',
    iconSvg: LATE_NIGHT_ICON_SVG,
    lines: [
      {
        headline: '这么晚了，老师还在忙吗？',
        subtitle: '注意护眼，忙完这一轮记得早点休息哦',
        tag: '深夜值守',
      },
      {
        headline: '深夜值守模式已开启',
        subtitle: '夜深了，需要帮忙的话随时叫我',
        tag: '静音在线',
      },
      {
        headline: '老师，辛苦到这么晚了',
        subtitle: '我们把这个问题尽快解决，然后去休息吧',
        tag: '凌晨支援',
      },
      {
        headline: '凌晨的沙勒终端依然在线',
        subtitle: '不管多晚，都会陪着老师把这件事做完的',
        tag: '常亮值守',
      },
    ],
  },
}

const periodCursor = new Map<HeroTimePeriod, number>()
let lastHeroWorkspaceKey: string | null = null
let lastHeroCustomGreeting = ''
let activeSwapAnimation: Animation | null = null

export function resolveHeroTimePeriod(date: Date = new Date()): HeroTimePeriod {
  const hour = date.getHours()
  const minute = date.getMinutes()
  if (hour >= 5 && (hour < 11 || (hour === 11 && minute < 30))) {
    return 'morning'
  }
  if ((hour === 11 && minute >= 30) || (hour >= 12 && hour < 18)) {
    return 'afternoon'
  }
  if (hour >= 18 && hour < 23) {
    return 'evening'
  }
  return 'late-night'
}

export function formatHeroClock(date: Date = new Date()): string {
  const hh = String(date.getHours()).padStart(2, '0')
  const mm = String(date.getMinutes()).padStart(2, '0')
  return `${hh}:${mm}`
}

export function getHeroPeriodSpec(period: HeroTimePeriod): HeroPeriodSpec {
  return PERIOD_SPECS[period]
}

export function pickHeroGreeting(
  period: HeroTimePeriod,
  index?: number,
  date: Date = new Date(),
): { line: HeroGreetingLine; index: number; total: number } {
  const spec = PERIOD_SPECS[period]
  const total = spec.lines.length
  const raw =
    typeof index === 'number' && Number.isFinite(index)
      ? Math.trunc(index)
      : date.getDate() + date.getHours()
  const normalized = ((raw % total) + total) % total
  return {
    line: spec.lines[normalized],
    index: normalized,
    total,
  }
}

export interface HeroDisplayLineResult {
  line: HeroGreetingLine
  index: number
  total: number
  isCustom: boolean
}

export function resolveHeroDisplayLine(
  period: HeroTimePeriod,
  index?: number,
  customGreeting?: string | null,
  date: Date = new Date(),
): HeroDisplayLineResult {
  const trimmedCustom = typeof customGreeting === 'string' ? customGreeting.trim() : ''
  if (!trimmedCustom) {
    const picked = pickHeroGreeting(period, index, date)
    return {
      ...picked,
      isCustom: false,
    }
  }

  const spec = PERIOD_SPECS[period]
  const total = spec.lines.length + 1
  const raw =
    typeof index === 'number' && Number.isFinite(index) ? Math.trunc(index) : 0
  const normalized = ((raw % total) + total) % total

  if (normalized === 0) {
    return {
      line: {
        headline: spec.lines[0].headline,
        subtitle: trimmedCustom,
        tag: '专属问候',
      },
      index: 0,
      total,
      isCustom: true,
    }
  }

  return {
    line: spec.lines[normalized - 1],
    index: normalized,
    total,
    isCustom: false,
  }
}

function getOrInitPeriodIndex(
  period: HeroTimePeriod,
  customGreeting: string,
  date: Date,
): number {
  const existing = periodCursor.get(period)
  if (existing !== undefined) return existing
  const picked = resolveHeroDisplayLine(period, undefined, customGreeting, date)
  periodCursor.set(period, picked.index)
  return picked.index
}

function isInteractiveElement(el: Element): boolean {
  if (
    el.matches(
      'button, a, input, textarea, select, [role="button"], [aria-haspopup], [data-composer-card]',
    )
  ) {
    return true
  }
  return (
    el.querySelector(
      'button, a, input, textarea, select, [role="button"], [aria-haspopup], [data-composer-card]',
    ) !== null
  )
}

function resolveHeroStack(heroShell: Element): HTMLElement | null {
  const brandMark = heroShell.querySelector('[data-slot="conversation.hero.brand.mark"]')
  for (const child of Array.from(heroShell.children)) {
    if (!(child instanceof HTMLElement)) continue
    if (child.hasAttribute(QUIET_ATTR)) continue
    if (!brandMark || child === brandMark || child.contains(brandMark)) {
      return child
    }
  }
  const fallback = heroShell.firstElementChild
  return fallback instanceof HTMLElement ? fallback : null
}

function hideNativePreviewChildren(stack: HTMLElement): void {
  const brandMark = stack.querySelector('[data-slot="conversation.hero.brand.mark"]')
  for (const child of Array.from(stack.children)) {
    if (!(child instanceof HTMLElement)) continue
    if (child.hasAttribute(QUIET_ATTR)) continue
    const containsBrand = brandMark !== null && (child === brandMark || child.contains(brandMark))
    if (containsBrand || !isInteractiveElement(child)) {
      if (child.getAttribute(HERO_NATIVE_ATTR) !== 'hidden') {
        child.setAttribute(HERO_NATIVE_ATTR, 'hidden')
      }
    } else if (child.hasAttribute(HERO_NATIVE_ATTR)) {
      child.removeAttribute(HERO_NATIVE_ATTR)
    }
  }
}

function resolveActiveStudent(store: MomoTalkStoreController): {
  workspaceKey: string
  displayName: string
  clubTag: string
  customGreeting: string
  customAvatarUri: string | null
  isAcademyEmblem: boolean
  badgeColor?: string
} | null {
  const snapshot = store.getSnapshot()
  const key = snapshot.activeWorkspaceKey
  if (!key) return null
  const profile = snapshot.characters[key]
  const known = snapshot.knownWorkspaces.find((w) => w.workspaceKey === key)
  const displayName =
    profile?.displayName?.trim() || known?.label || store.getDefaultDisplayName(key)
  const clubTag = snapshot.config.showClubTag ? profile?.clubTag?.trim() ?? '' : ''
  const customGreeting = profile?.greeting?.trim() ?? ''
  const hasCustomAvatar = Boolean(profile?.avatarDataUrl?.trim() || profile?.avatarFile?.trim())
  const resolved = store.resolveAvatarUrl(key, profile, displayName)
  const showImage = hasCustomAvatar || resolved.isAcademyEmblem
  return {
    workspaceKey: key,
    displayName,
    clubTag,
    customGreeting,
    customAvatarUri: showImage ? resolved.primary : null,
    isAcademyEmblem: showImage && resolved.isAcademyEmblem,
    badgeColor: resolved.badgeColor,
  }
}

function triggerSwapPulse(targetEl: HTMLElement): void {
  if (activeSwapAnimation) {
    activeSwapAnimation.cancel()
    activeSwapAnimation = null
  }
  if (typeof targetEl.animate !== 'function') return
  const reducedMotion =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  const keyframes: Keyframe[] = reducedMotion
    ? [{ opacity: 0.45 }, { opacity: 1 }]
    : [
        { opacity: 0.35, transform: 'translateY(4px) scale(0.985)' },
        { opacity: 1, transform: 'none' },
      ]
  const anim = targetEl.animate(keyframes, {
    duration: reducedMotion ? 140 : 180,
    easing: reducedMotion ? 'ease' : 'cubic-bezier(0.23, 1, 0.32, 1)',
  })
  activeSwapAnimation = anim
  const clear = () => {
    if (activeSwapAnimation === anim) activeSwapAnimation = null
  }
  anim.onfinish = clear
  anim.oncancel = clear
}

export function decorateHeroGreeting(store: MomoTalkStoreController, now: Date = new Date()): void {
  if (typeof document === 'undefined') return

  const heroShell =
    document.querySelector('[data-slot="main.conversation"] [data-mt-part="hero-shell"]') ??
    document.querySelector('[data-mt-part="hero-shell"]')

  if (!heroShell) return

  const stack = resolveHeroStack(heroShell)
  if (!stack) return

  const period = resolveHeroTimePeriod(now)
  const spec = getHeroPeriodSpec(period)
  const clockText = formatHeroClock(now)
  const student = resolveActiveStudent(store)
  const currentWorkspaceKey = student?.workspaceKey ?? null
  const currentCustomGreeting = student?.customGreeting ?? ''

  if (
    currentWorkspaceKey !== lastHeroWorkspaceKey ||
    currentCustomGreeting !== lastHeroCustomGreeting
  ) {
    periodCursor.clear()
    lastHeroWorkspaceKey = currentWorkspaceKey
    lastHeroCustomGreeting = currentCustomGreeting
  }

  const currentIndex = getOrInitPeriodIndex(period, currentCustomGreeting, now)
  const { line, isCustom } = resolveHeroDisplayLine(
    period,
    currentIndex,
    currentCustomGreeting,
    now,
  )

  hideNativePreviewChildren(stack)

  if (stack.getAttribute(HERO_ENHANCED_ATTR) !== 'true') {
    stack.setAttribute(HERO_ENHANCED_ATTR, 'true')
  }
  if (stack.getAttribute(HERO_PERIOD_ATTR) !== period) {
    stack.setAttribute(HERO_PERIOD_ATTR, period)
  }

  let root = stack.querySelector<HTMLElement>(`:scope > .${HERO_ROOT_CLASS}[${QUIET_ATTR}]`)

  for (const stale of document.querySelectorAll<HTMLElement>(
    `.${HERO_ROOT_CLASS}[${QUIET_ATTR}]`,
  )) {
    if (stale !== root) stale.remove()
  }

  let periodIconEl: HTMLSpanElement
  let periodTextEl: HTMLSpanElement
  let clockEl: HTMLSpanElement
  let emblemEl: HTMLButtonElement
  let emblemAvatarEl: HTMLImageElement
  let emblemMarkEl: HTMLSpanElement
  let copyEl: HTMLDivElement
  let headlineEl: HTMLDivElement
  let subtitleEl: HTMLDivElement
  let studentNameEl: HTMLSpanElement
  let studentChipEl: HTMLButtonElement

  if (!root) {
    root = document.createElement('div')
    root.className = HERO_ROOT_CLASS
    root.setAttribute(QUIET_ATTR, 'true')

    // 1. Clean circular MomoTalk portrait emblem with double ring & live status dot (no halo)
    const emblemWrap = document.createElement('div')
    emblemWrap.className = 'mt-hero-emblem-wrap'

    emblemEl = document.createElement('button')
    emblemEl.type = 'button'
    emblemEl.className = 'mt-hero-arona-emblem'

    emblemAvatarEl = document.createElement('img')
    emblemAvatarEl.className = 'mt-hero-arona-avatar'
    emblemAvatarEl.alt = ''
    emblemAvatarEl.width = 52
    emblemAvatarEl.height = 52
    emblemAvatarEl.decoding = 'async'
    emblemAvatarEl.setAttribute('aria-hidden', 'true')

    emblemMarkEl = document.createElement('span')
    emblemMarkEl.className = 'mt-hero-arona-mark'
    emblemMarkEl.innerHTML = MOMOTALK_DSH_MARK_SVG
    emblemMarkEl.setAttribute('aria-hidden', 'true')

    emblemEl.append(emblemAvatarEl, emblemMarkEl)

    const onlineDot = document.createElement('span')
    onlineDot.className = 'mt-hero-emblem-dot'
    onlineDot.setAttribute('aria-hidden', 'true')

    emblemWrap.append(emblemEl, onlineDot)

    // 2. Iconic Blue Archive two-tone split parallelogram tag (SCHALE | Period · HH:MM)
    const statusBar = document.createElement('div')
    statusBar.className = 'mt-hero-status-bar'

    const splitBadge = document.createElement('div')
    splitBadge.className = 'mt-hero-split-badge'

    const splitBrand = document.createElement('span')
    splitBrand.className = 'mt-hero-split-brand'
    const splitBrandText = document.createElement('span')
    splitBrandText.className = 'mt-hero-unskew'
    splitBrandText.textContent = 'SCHALE'
    splitBrand.append(splitBrandText)

    const splitPeriod = document.createElement('span')
    splitPeriod.className = 'mt-hero-split-period'
    const splitPeriodInner = document.createElement('span')
    splitPeriodInner.className = 'mt-hero-unskew mt-hero-skew-inner'

    periodIconEl = document.createElement('span')
    periodIconEl.className = 'mt-hero-period-icon'
    periodIconEl.setAttribute('aria-hidden', 'true')

    periodTextEl = document.createElement('span')
    periodTextEl.className = 'mt-hero-period-text'

    const sep = document.createElement('span')
    sep.className = 'mt-hero-clock-sep'
    sep.textContent = '·'
    sep.setAttribute('aria-hidden', 'true')

    clockEl = document.createElement('span')
    clockEl.className = 'mt-hero-clock'

    splitPeriodInner.append(periodIconEl, periodTextEl, sep, clockEl)
    splitPeriod.append(splitPeriodInner)
    splitBadge.append(splitBrand, splitPeriod)

    studentChipEl = document.createElement('button')
    studentChipEl.type = 'button'
    studentChipEl.className = 'mt-hero-student-tag'

    studentNameEl = document.createElement('span')
    studentNameEl.className = 'mt-hero-student-name'
    studentChipEl.append(studentNameEl)

    const cycleBtn = document.createElement('button')
    cycleBtn.type = 'button'
    cycleBtn.className = 'mt-hero-cycle-btn'
    cycleBtn.title = '切换问候语'
    cycleBtn.setAttribute('aria-label', '切换问候语')
    cycleBtn.innerHTML = CYCLE_ICON_SVG

    statusBar.append(splitBadge, studentChipEl, cycleBtn)

    // 3. Clean centered Headline + Crisp 2D MomoTalk Speech Bubble
    copyEl = document.createElement('div')
    copyEl.className = 'mt-hero-arona-copy'

    headlineEl = document.createElement('div')
    headlineEl.className = 'mt-hero-arona-headline'

    subtitleEl = document.createElement('div')
    subtitleEl.className = 'mt-hero-arona-bubble'

    copyEl.append(headlineEl, subtitleEl)

    // 4. Minimal BA diamond tech divider above the composer
    const divider = document.createElement('div')
    divider.className = 'mt-hero-tech-divider'
    divider.setAttribute('aria-hidden', 'true')
    const diamond = document.createElement('span')
    diamond.className = 'mt-hero-tech-diamond'
    divider.append(diamond)

    root.append(emblemWrap, statusBar, copyEl, divider)

    cycleBtn.addEventListener('click', (event) => {
      event.preventDefault()
      event.stopPropagation()
      const clickNow = new Date()
      const activePeriod = resolveHeroTimePeriod(clickNow)
      const activeCustomGreeting = resolveActiveStudent(store)?.customGreeting ?? ''
      const prevIdx = getOrInitPeriodIndex(activePeriod, activeCustomGreeting, clickNow)
      const next = resolveHeroDisplayLine(
        activePeriod,
        prevIdx + 1,
        activeCustomGreeting,
        clickNow,
      )
      periodCursor.set(activePeriod, next.index)
      headlineEl.textContent = next.line.headline
      subtitleEl.textContent = next.line.subtitle
      if (next.isCustom) {
        subtitleEl.setAttribute(CUSTOM_GREETING_ATTR, 'true')
      } else {
        subtitleEl.removeAttribute(CUSTOM_GREETING_ATTR)
      }
      triggerSwapPulse(copyEl)
    })

    const openActiveStudentEditor = (event: Event) => {
      event.preventDefault()
      event.stopPropagation()
      const key = root?.dataset.mtStudentKey
      if (key) {
        store.openCharacterEditor(key)
      }
    }
    emblemEl.addEventListener('click', openActiveStudentEditor)
    studentChipEl.addEventListener('click', openActiveStudentEditor)

    stack.prepend(root)
  } else {
    periodIconEl = root.querySelector<HTMLSpanElement>('.mt-hero-period-icon')!
    periodTextEl = root.querySelector<HTMLSpanElement>('.mt-hero-period-text')!
    clockEl = root.querySelector<HTMLSpanElement>('.mt-hero-clock')!
    emblemEl = root.querySelector<HTMLButtonElement>('.mt-hero-arona-emblem')!
    emblemAvatarEl = root.querySelector<HTMLImageElement>('.mt-hero-arona-avatar')!
    emblemMarkEl = root.querySelector<HTMLSpanElement>('.mt-hero-arona-mark')!
    copyEl = root.querySelector<HTMLDivElement>('.mt-hero-arona-copy')!
    headlineEl = root.querySelector<HTMLDivElement>('.mt-hero-arona-headline')!
    subtitleEl = root.querySelector<HTMLDivElement>('.mt-hero-arona-bubble')!
    studentChipEl = root.querySelector<HTMLButtonElement>('.mt-hero-student-tag')!
    studentNameEl = root.querySelector<HTMLSpanElement>('.mt-hero-student-name')!
    if (stack.firstElementChild !== root) {
      stack.prepend(root)
    }
  }

  if (root.dataset.mtHeroPeriod !== period) {
    root.dataset.mtHeroPeriod = period
    periodIconEl.innerHTML = spec.iconSvg
  }
  if (periodTextEl.textContent !== spec.badge) {
    periodTextEl.textContent = spec.badge
  }
  if (clockEl.textContent !== clockText) {
    clockEl.textContent = clockText
  }
  if (headlineEl.textContent !== line.headline) {
    headlineEl.textContent = line.headline
  }
  if (subtitleEl.textContent !== line.subtitle) {
    subtitleEl.textContent = line.subtitle
  }
  if (isCustom) {
    if (subtitleEl.getAttribute(CUSTOM_GREETING_ATTR) !== 'true') {
      subtitleEl.setAttribute(CUSTOM_GREETING_ATTR, 'true')
    }
  } else if (subtitleEl.hasAttribute(CUSTOM_GREETING_ATTR)) {
    subtitleEl.removeAttribute(CUSTOM_GREETING_ATTR)
  }

  if (student) {
    root.dataset.mtStudentKey = student.workspaceKey
    emblemEl.disabled = false
    if (student.customAvatarUri) {
      emblemEl.title = `点击编辑当前值班学生：${student.displayName}`
      emblemEl.setAttribute('aria-label', `编辑当前值班学生：${student.displayName}`)
      emblemEl.dataset.mtMode = 'student'
      emblemAvatarEl.onerror = () => {
        emblemAvatarEl.hidden = true
        emblemAvatarEl.removeAttribute('data-mt-avatar-kind')
        emblemAvatarEl.style.removeProperty('--mt-avatar-badge-bg')
        emblemMarkEl.hidden = false
        emblemEl.dataset.mtMode = 'brand-import'
      }
      if (emblemAvatarEl.getAttribute('src') !== student.customAvatarUri) {
        emblemAvatarEl.setAttribute('src', student.customAvatarUri)
      }
      if (student.isAcademyEmblem) {
        emblemAvatarEl.setAttribute('data-mt-avatar-kind', 'academy')
        if (student.badgeColor) {
          emblemAvatarEl.style.setProperty('--mt-avatar-badge-bg', student.badgeColor)
        } else {
          emblemAvatarEl.style.removeProperty('--mt-avatar-badge-bg')
        }
      } else {
        emblemAvatarEl.removeAttribute('data-mt-avatar-kind')
        emblemAvatarEl.style.removeProperty('--mt-avatar-badge-bg')
      }
      emblemAvatarEl.hidden = false
      emblemMarkEl.hidden = true
    } else {
      emblemEl.title = `点击为「${student.displayName}」导入自定义头像`
      emblemEl.setAttribute('aria-label', `为 ${student.displayName} 导入自定义头像`)
      emblemEl.dataset.mtMode = 'brand-import'
      emblemAvatarEl.hidden = true
      emblemAvatarEl.removeAttribute('src')
      emblemAvatarEl.removeAttribute('data-mt-avatar-kind')
      emblemAvatarEl.style.removeProperty('--mt-avatar-badge-bg')
      emblemMarkEl.hidden = false
    }

    studentChipEl.hidden = false
    studentChipEl.title = `点击编辑角色：${student.displayName}`
    const studentLabel = student.clubTag
      ? `${student.displayName} · ${student.clubTag}`
      : student.displayName
    if (studentNameEl.textContent !== studentLabel) {
      studentNameEl.textContent = studentLabel
    }
  } else {
    delete root.dataset.mtStudentKey
    emblemEl.disabled = true
    emblemEl.title = 'MomoTalk 沙勒终端'
    emblemEl.setAttribute('aria-label', 'MomoTalk 沙勒终端')
    emblemEl.dataset.mtMode = 'brand'
    emblemAvatarEl.hidden = true
    emblemAvatarEl.removeAttribute('src')
    emblemMarkEl.hidden = false
    studentChipEl.hidden = true
  }
}

export function cleanupHeroGreeting(): void {
  periodCursor.clear()
  lastHeroWorkspaceKey = null
  lastHeroCustomGreeting = ''
  if (activeSwapAnimation) {
    activeSwapAnimation.cancel()
    activeSwapAnimation = null
  }
  if (typeof document === 'undefined') return
  for (const node of document.querySelectorAll(`.${HERO_ROOT_CLASS}[${QUIET_ATTR}]`)) {
    node.remove()
  }
  for (const el of document.querySelectorAll(`[${HERO_NATIVE_ATTR}]`)) {
    el.removeAttribute(HERO_NATIVE_ATTR)
  }
  for (const el of document.querySelectorAll(`[${HERO_ENHANCED_ATTR}], [${HERO_PERIOD_ATTR}]`)) {
    el.removeAttribute(HERO_ENHANCED_ATTR)
    el.removeAttribute(HERO_PERIOD_ATTR)
  }
}
