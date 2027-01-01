import test from 'node:test'
import assert from 'node:assert/strict'

import { normalizeCharacters, normalizeConfig } from '../src/client/runtime/api.ts'
import {
  COMMUNITY_ACADEMY_META,
  getAcademyMetaByFileName,
  getDefaultAccent,
  getDefaultDisplayName,
  generateAvatarDataUri,
} from '../src/client/runtime/avatar-gen.ts'
import { pickRandomUnusedAvatar } from '../src/client/runtime/avatar-pool.ts'
import {
  classifyUiSoundTarget,
  disposeMomoTalkAudio,
  playMomoTalkChime,
  playUiSound,
  resetSoundCooldownForTest,
} from '../src/client/runtime/sound.ts'
import { SOUND_ASSETS } from '../src/client/runtime/sound-assets.ts'
import { createSkinGuard, resolveEffectiveTheme } from '../src/client/runtime/skin-guard.ts'
import { createMomoTalkStore } from '../src/client/runtime/store.ts'
import { pickEnteringNodes } from '../src/client/runtime/chat-grouper.ts'
import {
  formatHeroClock,
  getHeroPeriodSpec,
  pickHeroGreeting,
  resolveHeroDisplayLine,
  resolveHeroTimePeriod,
} from '../src/client/runtime/hero-greeting.ts'
import { resolveWatermarkSource } from '../src/client/runtime/watermark.ts'
import {
  buildMomoTalkCss,
  chatCss,
  composerHeroCss,
  motionCss,
  sidebarCss,
} from '../src/client/styles/index.ts'
import { buildBootSplashInjections } from '../src/host/boot-splash.ts'

function createMockElement() {
  const attrs = new Map()
  return {
    style: { colorScheme: '' },
    getAttribute(name) {
      return attrs.has(name) ? attrs.get(name) : null
    },
    setAttribute(name, value) {
      attrs.set(name, String(value))
    },
    removeAttribute(name) {
      attrs.delete(name)
    },
    hasAttribute(name) {
      return attrs.has(name)
    },
    _attrs: attrs,
  }
}

function stripCssComments(css) {
  let out = ''
  let i = 0
  let quote = null
  while (i < css.length) {
    const ch = css[i]
    if (quote) {
      out += ch
      if (ch === '\\' && i + 1 < css.length) {
        out += css[i + 1]
        i += 2
        continue
      }
      if (ch === quote) quote = null
      i += 1
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      out += ch
      i += 1
      continue
    }
    if (ch === '/' && css[i + 1] === '*') {
      const end = css.indexOf('*/', i + 2)
      if (end === -1) break
      i = end + 2
      continue
    }
    out += ch
    i += 1
  }
  return out
}

function splitTopLevelSelectors(selectorText) {
  const result = []
  let buf = ''
  let parenDepth = 0
  let bracketDepth = 0
  let quote = null
  for (let i = 0; i < selectorText.length; i += 1) {
    const ch = selectorText[i]
    if (quote) {
      buf += ch
      if (ch === '\\' && i + 1 < selectorText.length) {
        buf += selectorText[i + 1]
        i += 1
      } else if (ch === quote) {
        quote = null
      }
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      buf += ch
      continue
    }
    if (ch === '(') parenDepth += 1
    else if (ch === ')' && parenDepth > 0) parenDepth -= 1
    else if (ch === '[') bracketDepth += 1
    else if (ch === ']' && bracketDepth > 0) bracketDepth -= 1
    else if (ch === ',' && parenDepth === 0 && bracketDepth === 0) {
      const trimmed = buf.trim()
      if (trimmed) result.push(trimmed)
      buf = ''
      continue
    }
    buf += ch
  }
  const tail = buf.trim()
  if (tail) result.push(tail)
  return result
}

function collectStyleRules(cssText, out = []) {
  const len = cssText.length
  let i = 0
  let quote = null
  let tokenStart = 0

  while (i < len) {
    const ch = cssText[i]
    if (quote) {
      if (ch === '\\' && i + 1 < len) {
        i += 2
        continue
      }
      if (ch === quote) quote = null
      i += 1
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      i += 1
      continue
    }
    if (ch === ';') {
      tokenStart = i + 1
      i += 1
      continue
    }
    if (ch === '{') {
      const prelude = cssText.slice(tokenStart, i).trim()
      let depth = 1
      let j = i + 1
      let innerQuote = null
      while (j < len && depth > 0) {
        const c = cssText[j]
        if (innerQuote) {
          if (c === '\\' && j + 1 < len) {
            j += 2
            continue
          }
          if (c === innerQuote) innerQuote = null
        } else if (c === '"' || c === "'") {
          innerQuote = c
        } else if (c === '{') {
          depth += 1
        } else if (c === '}') {
          depth -= 1
        }
        j += 1
      }
      const body = cssText.slice(i + 1, j - 1)
      if (prelude.startsWith('@')) {
        if (/^@(media|supports|container|document)\b/i.test(prelude)) {
          collectStyleRules(body, out)
        }
      } else if (prelude.length > 0) {
        out.push({ selectors: splitTopLevelSelectors(prelude), body })
      }
      tokenStart = j
      i = j
      continue
    }
    i += 1
  }
  return out
}

function extractMediaBlocks(cssText, queryPattern) {
  const blocks = []
  const len = cssText.length
  let i = 0
  let quote = null
  let tokenStart = 0

  while (i < len) {
    const ch = cssText[i]
    if (quote) {
      if (ch === '\\' && i + 1 < len) {
        i += 2
        continue
      }
      if (ch === quote) quote = null
      i += 1
      continue
    }
    if (ch === '"' || ch === "'") {
      quote = ch
      i += 1
      continue
    }
    if (ch === ';') {
      tokenStart = i + 1
      i += 1
      continue
    }
    if (ch === '{') {
      const prelude = cssText.slice(tokenStart, i).trim()
      let depth = 1
      let j = i + 1
      let innerQuote = null
      while (j < len && depth > 0) {
        const c = cssText[j]
        if (innerQuote) {
          if (c === '\\' && j + 1 < len) {
            j += 2
            continue
          }
          if (c === innerQuote) innerQuote = null
        } else if (c === '"' || c === "'") {
          innerQuote = c
        } else if (c === '{') {
          depth += 1
        } else if (c === '}') {
          depth -= 1
        }
        j += 1
      }
      const body = cssText.slice(i + 1, j - 1)
      if (/^@media\b/i.test(prelude) && queryPattern.test(prelude)) {
        blocks.push(body)
      }
      tokenStart = j
      i = j
      continue
    }
    i += 1
  }
  return blocks
}

import { DEFAULT_CONFIG } from '../src/shared/types.ts'

test('avatar-gen produces deterministic Kivotos SVG monogram URIs and exposes 11 academy metadata records', () => {
  const key = 'workspace:E:/Comfy-Desktop'
  assert.equal(getDefaultDisplayName(key), 'Comfy-Desktop')
  assert.equal(getDefaultDisplayName('workspace:__ungrouped__'), 'Schale')
  assert.equal(getDefaultDisplayName('workspace:__schale__'), 'Schale')

  assert.equal(COMMUNITY_ACADEMY_META.length, 11)
  assert.equal(getAcademyMetaByFileName('trinity.png')?.name, '圣三一')
  assert.equal(getAcademyMetaByFileName('SCHALE')?.defaultAccent, '#4A8ACA')

  const uri1 = generateAvatarDataUri(key)
  const uri2 = generateAvatarDataUri(key)
  assert.equal(uri1, uri2)
  assert.ok(uri1.startsWith('data:image/svg+xml;utf8,'))
  assert.ok(decodeURIComponent(uri1).includes('<title>CD</title>'))
  assert.ok(decodeURIComponent(uri1).includes('>CD<'))

  const uriAlt = generateAvatarDataUri(key, undefined, '#64748B', 0)
  assert.notEqual(uri1, uriAlt, 'monogram avatar respects accentOverride')

  const cjkUri = generateAvatarDataUri('workspace:AIGC创作专用', '星野')
  assert.ok(decodeURIComponent(cjkUri).includes('>星野<'))

  const accent = getDefaultAccent(key)
  assert.match(accent, /^#[0-9a-fA-F]{6}$/)
})

test('normalizeCharacters validates academyIcon and store.resolveAvatarUrl obeys 5-tier priority', async () => {
  const normalized = normalizeCharacters({
    'ws:ok': { workspaceKey: 'ws:ok', academyIcon: 'trinity.png' },
    'ws:bad-svg': { workspaceKey: 'ws:bad-svg', academyIcon: 'evil.svg' },
    'ws:bad-path': { workspaceKey: 'ws:bad-path', academyIcon: '../secret.png' },
  })
  assert.equal(normalized['ws:ok'].academyIcon, 'trinity.png')
  assert.equal(normalized['ws:bad-svg'].academyIcon, undefined)
  assert.equal(normalized['ws:bad-path'].academyIcon, undefined)

  const prevFetch = globalThis.fetch
  globalThis.fetch = async (url) => {
    const u = String(url)
    if (u.endsWith('/state')) {
      return new Response(
        JSON.stringify({ ok: true, config: DEFAULT_CONFIG, characters: {} }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      )
    }
    if (u.endsWith('/academies')) {
      return new Response(
        JSON.stringify({
          ok: true,
          dir: '/mock/academies',
          items: [
            { fileName: 'schale.png', label: 'schale', bytes: 100 },
            { fileName: 'trinity.png', label: 'trinity', bytes: 100 },
          ],
        }),
        { status: 200, headers: { 'content-type': 'application/json' } },
      )
    }
    return new Response(JSON.stringify({ ok: true, characters: {} }), {
      status: 200,
      headers: { 'content-type': 'application/json' },
    })
  }

  const store = createMomoTalkStore()
  try {
    // Tier 5: empty academyLibrary -> monogram SVG
    const fallbackOnly = store.resolveAvatarUrl('ws:empty', { workspaceKey: 'ws:empty' }, 'Demo')
    assert.equal(fallbackOnly.isAcademyEmblem, false)
    assert.ok(fallbackOnly.primary.startsWith('data:image/svg+xml;utf8,'))

    await store.refreshAcademyLibrary()
    assert.equal(store.getSnapshot().academyLibrary.length, 2)

    // Tier 4: auto-match local academy emblem when library is non-empty
    const autoPicked = store.resolveAvatarUrl('ws:auto', { workspaceKey: 'ws:auto', patternIndex: 2 }, 'Demo')
    assert.equal(autoPicked.isAcademyEmblem, true)
    assert.ok(autoPicked.primary.includes('academies/file?name=trinity.png'))
    assert.equal(autoPicked.badgeColor, '#E69F22')

    // Tier 3: explicit academyIcon overrides auto match and honors accentColor
    const explicitAcademy = store.resolveAvatarUrl(
      'ws:explicit',
      { workspaceKey: 'ws:explicit', academyIcon: 'schale.png', accentColor: '#DC4C64' },
      'Demo',
    )
    assert.equal(explicitAcademy.isAcademyEmblem, true)
    assert.ok(explicitAcademy.primary.includes('academies/file?name=schale.png'))
    assert.equal(explicitAcademy.badgeColor, '#DC4C64')

    // Tier 2: avatarFile overrides academyIcon
    const fileAvatar = store.resolveAvatarUrl(
      'ws:file',
      { workspaceKey: 'ws:file', academyIcon: 'schale.png', avatarFile: 'hoshino.png' },
      'Demo',
    )
    assert.equal(fileAvatar.isAcademyEmblem, false)
    assert.ok(fileAvatar.primary.includes('avatars/file?name=hoshino.png'))

    // Tier 1: avatarDataUrl overrides everything
    const dataUrl = 'data:image/png;base64,iVBORw0KGgo='
    const dataAvatar = store.resolveAvatarUrl(
      'ws:data',
      {
        workspaceKey: 'ws:data',
        academyIcon: 'schale.png',
        avatarFile: 'hoshino.png',
        avatarDataUrl: dataUrl,
      },
      'Demo',
    )
    assert.equal(dataAvatar.isAcademyEmblem, false)
    assert.equal(dataAvatar.primary, dataUrl)
  } finally {
    store.dispose()
    globalThis.fetch = prevFetch
  }
})

test('skin-guard respects foreign data-dsh-skin ownership, claims, and cleans up safely', () => {
  const prevDocument = globalThis.document
  const prevWindow = globalThis.window

  const html = createMockElement()
  const body = createMockElement()
  globalThis.document = { documentElement: html, body }
  globalThis.window = {}

  try {
    const guard = createSkinGuard()

    // Foreign skin holds data-dsh-skin -> MomoTalk yields without touching body
    html.setAttribute('data-dsh-skin', 'other-skin')
    const yielded = guard.apply({ ...DEFAULT_CONFIG, enabled: true })
    assert.equal(yielded.status, 'yielded')
    assert.equal(yielded.owner, 'other-skin')
    assert.equal(body.hasAttribute('data-dsh-momotalk'), false)
    assert.equal(html.getAttribute('data-dsh-skin'), 'other-skin')

    // Disabling while foreign skin owns data-dsh-skin does NOT strip foreign attribute
    const disabled = guard.apply({ ...DEFAULT_CONFIG, enabled: false })
    assert.equal(disabled.status, 'disabled')
    assert.equal(html.getAttribute('data-dsh-skin'), 'other-skin')

    // Explicit claim takes over data-dsh-skin="momotalk" and stamps body attrs
    body.setAttribute('data-ds-dark-theme', '')
    const claimed = guard.claim({ ...DEFAULT_CONFIG, enabled: true, themeMode: 'auto' })
    assert.equal(claimed.status, 'active')
    assert.equal(html.getAttribute('data-dsh-skin'), 'momotalk')
    assert.equal(body.getAttribute('data-dsh-momotalk'), '')
    assert.equal(body.getAttribute('data-mt-theme'), 'schale-night')

    // V2 default is Daylight even when host body[data-ds-dark-theme] is set
    assert.equal(DEFAULT_CONFIG.themeMode, 'daylight')
    assert.equal(DEFAULT_CONFIG.assistantBubble, 'classic-slate')
    assert.equal(resolveEffectiveTheme(DEFAULT_CONFIG), 'daylight')

    // Dispose cleans up momotalk ownership cleanly
    guard.dispose()
    assert.equal(html.hasAttribute('data-dsh-skin'), false)
    assert.equal(body.hasAttribute('data-dsh-momotalk'), false)
  } finally {
    globalThis.document = prevDocument
    globalThis.window = prevWindow
  }
})

test('buildMomoTalkCss enforces V2 MomoTalk palette, bubble-host selectors, send-button guard, and safety invariants', () => {
  const css = buildMomoTalkCss()
  assert.equal(/@layer\b/i.test(css), false, 'Must not wrap in @layer (DSH host sheets are unlayered)')
  assert.ok(css.includes('body[data-dsh-momotalk]'))
  assert.ok(css.includes('[data-slot="main.conversation"]'))
  assert.ok(css.includes('[data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"])'))
  assert.ok(css.includes('[data-mt-bubble-host="assistant"]'))
  assert.ok(css.includes('[data-mt-bubble-host="user"]'))
  assert.ok(css.includes('[data-mt-part="send-button"]'))
  assert.equal(/button\[aria-busy\]/i.test(css), false, 'Must NOT target button[aria-busy] directly (leaks onto ModelSelect)')
  assert.ok(css.toUpperCase().includes('#FB90A7'))
  assert.ok(css.toUpperCase().includes('#4C5B70'))
  assert.ok(css.toUpperCase().includes('#4A8ACA'))
  assert.ok(css.toUpperCase().includes('#FFEDF1'))
  assert.ok(css.includes('--dsw-alias-label-primary: #FFFFFF;'))
  assert.ok(css.includes('[data-mt-part="center-col"][data-mt-no-header="true"]::before'))
  assert.equal(css.includes('[data-mt-part="center-col"]:not(:has('), false, 'Must NOT use slow ancestor :has() on center-col')
  assert.equal(css.includes('body[data-dsh-momotalk] div:has('), false, 'Must NOT use global div:has() selectors')
  assert.ok(css.includes('contain: layout style;'), 'Expected layout/style containment on chat flow items')
  assert.ok(css.includes('.mt-toggle-track'), 'Expected MomoTalk pill toggle track styles')
  assert.ok(css.includes('.mt-ws-status-dot'), 'Expected MomoTalk workspace status dot styles')
  assert.ok(css.includes('mt-status-pulse'), 'Expected mt-status-pulse keyframes')
  assert.ok(
    /\.mt-settings-header\s*\{[^}]*justify-content:\s*flex-start/.test(css),
    'Expected .mt-settings-header to align start (not space-between)',
  )
  assert.ok(
    /\[data-chat-running\]\s*\{[^}]*flex-direction:\s*row/.test(css),
    'Expected [data-chat-running] to lay out horizontally as a single row',
  )
  assert.ok(
    /\[data-chat-running\]\s*\{[^}]*align-self:\s*center/.test(css),
    'Expected [data-chat-running] to be horizontally centered',
  )
  assert.ok(
    /\[data-chat-running\]\s*>\s*span\[aria-hidden="true"\]:empty\s*\{[^}]*display:\s*none/.test(css),
    'Expected stray divider inside [data-chat-running] to be hidden',
  )
  assert.ok(
    /\[data-chat-flow-kind="turn-tail"\]\s*\+\s*\[data-chat-running\]\s*\{[^}]*display:\s*none/.test(css),
    'Expected [data-chat-running] after turn-tail to stay hidden',
  )
  assert.equal(css.includes('--mt-dur-fast: 0ms'), false)
  assert.ok(css.includes('--mt-dur-fast: 140ms'))
  assert.ok(css.includes('prefers-reduced-motion'))
  assert.equal(/transition:\s*all/i.test(css), false)
  assert.equal(/\bease-in\b(?!-out)/.test(css), false)
  assert.equal(/scale\(0\)/.test(css), false)
  for (const m of css.matchAll(/@keyframes\s+([\w-]+)/g)) {
    assert.ok(m[1].startsWith('mt-'), `keyframes ${m[1]} must be mt- prefixed`)
  }
  assert.ok(css.includes('--mt-header-h: 68px'))
  assert.ok(css.includes('top: var(--mt-header-h)'))
  assert.ok(css.includes('mt-morse-pulse'))
  assert.equal(/\[role=["']?progressbar["']?\]/i.test(css), false, 'Must NOT hijack [role="progressbar"]')

  // Parse all style rules (including inside @media/@supports) to verify scoping & menu guards
  const rules = collectStyleRules(stripCssComments(css))
  assert.ok(rules.length > 0, 'Expected parsed CSS rules')
  for (const rule of rules) {
    for (const sel of rule.selectors) {
      assert.equal(
        /^\.mt-modal-(backdrop|card)\b/.test(sel),
        false,
        `Unscoped modal selector found: ${sel}`,
      )
      assert.ok(
        sel.startsWith('body[data-dsh-momotalk]') ||
          sel.startsWith('html[data-windows-titlebar] body[data-dsh-momotalk]'),
        `Every CSS selector must be scoped under body[data-dsh-momotalk]: ${sel}`,
      )
      if (/\[role=["']?(?:menu|listbox)["']?\]/i.test(sel)) {
        assert.equal(
          /\bmt-menu-pop\b/i.test(rule.body),
          false,
          `Must NOT apply mt-menu-pop animation to [role="menu"] or [role="listbox"]: ${sel}`,
        )
      }
    }
  }

  // Ensure [data-step-process] never renders unguarded empty gray bars
  let hasInactiveProcessReset = false
  for (const rule of rules) {
    for (const sel of rule.selectors) {
      if (sel.includes('[data-step-process]')) {
        if (sel.includes(':not([data-mt-process-active="true"])')) {
          hasInactiveProcessReset = true
          assert.ok(rule.body.includes('background: transparent'))
          assert.ok(rule.body.includes('border: none'))
          assert.ok(rule.body.includes('padding: 0'))
        } else if (/\bpadding\s*:/i.test(rule.body) || /\bborder\s*:\s*1px/i.test(rule.body)) {
          assert.ok(
            sel.includes('[data-mt-process-active="true"]'),
            `Unguarded [data-step-process] box styling found: ${sel}`,
          )
        }
      }
    }
  }
  assert.ok(hasInactiveProcessReset, 'Expected inactive [data-step-process] reset rule')

  // Ensure no z-index > 40 anywhere in generated CSS
  const zMatches = [...css.matchAll(/z-index\s*:\s*(\d+)/gi)]
  assert.ok(zMatches.length > 0)
  for (const m of zMatches) {
    assert.ok(Number(m[1]) <= 40, `Expected z-index <= 40, found ${m[0]}`)
  }
})

test('pickEnteringNodes only animates small tail appends', () => {
  assert.deepEqual(pickEnteringNodes(['a', 'b', 'c'], new Set(['a', 'b']), 2), ['c'])
  assert.deepEqual(pickEnteringNodes(['x', 'y', 'z', 'w'], new Set(), 5), [])
  assert.deepEqual(pickEnteringNodes(['n', 'a', 'b'], new Set(['a', 'b']), 2), [])
  assert.deepEqual(pickEnteringNodes(['a'], new Set(), 0), ['a'])
  assert.deepEqual(pickEnteringNodes(['a', 'b', 'c', 'd', 'e'], new Set(['a']), 1), [])
  assert.deepEqual(pickEnteringNodes(['a', 'b'], new Set(['a', 'b']), 2), [])
})

test('normalizeCharacters and store.upsertCharacter preserve valid avatarDataUrl and reject unsafe values', async () => {
  const validPng = 'data:image/png;base64,iVBORw0KGgo='
  const validWebp = 'data:image/webp;base64,UklGRh4AAABXRUJQ'
  const validJpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
  const oversized = `data:image/png;base64,${'A'.repeat(32_000)}`

  const normalized = normalizeCharacters({
    'workspace:png': { displayName: 'A', avatarDataUrl: validPng },
    'workspace:webp': { displayName: 'B', avatarDataUrl: validWebp },
    'workspace:jpeg': { displayName: 'C', avatarDataUrl: validJpeg },
    'workspace:svg': { displayName: 'D', avatarDataUrl: 'data:image/svg+xml;base64,PHN2Zz4=' },
    'workspace:js': { displayName: 'E', avatarDataUrl: 'javascript:alert(1)' },
    'workspace:big': { displayName: 'F', avatarDataUrl: oversized },
    'workspace:empty': { displayName: 'G', avatarDataUrl: '' },
  })

  assert.equal(normalized['workspace:png'].avatarDataUrl, validPng)
  assert.equal(normalized['workspace:webp'].avatarDataUrl, validWebp)
  assert.equal(normalized['workspace:jpeg'].avatarDataUrl, validJpeg)
  assert.equal(normalized['workspace:svg'].avatarDataUrl, undefined)
  assert.equal(normalized['workspace:js'].avatarDataUrl, undefined)
  assert.equal(normalized['workspace:big'].avatarDataUrl, undefined)
  assert.equal(normalized['workspace:empty'].avatarDataUrl, undefined)

  const prevFetch = globalThis.fetch
  const prevStorage = globalThis.localStorage
  const storageMap = new Map()
  let lastRequestBody = null

  globalThis.localStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => {
      storageMap.set(k, String(v))
    },
    removeItem: (k) => {
      storageMap.delete(k)
    },
  }
  globalThis.fetch = async (_url, init) => {
    lastRequestBody = JSON.parse(String(init.body))
    const { workspaceKey, profile } = lastRequestBody
    const saved = { workspaceKey, ...profile }
    if (!saved.avatarDataUrl) delete saved.avatarDataUrl
    return {
      ok: true,
      status: 200,
      json: async () => ({ ok: true, characters: { [workspaceKey]: saved } }),
    }
  }

  const store = createMomoTalkStore()
  try {
    await store.upsertCharacter('workspace:arona', {
      displayName: 'Arona',
      avatarDataUrl: validPng,
    })
    assert.equal(store.getSnapshot().characters['workspace:arona'].avatarDataUrl, validPng)
    assert.equal(lastRequestBody.profile.avatarDataUrl, validPng)

    await store.upsertCharacter('workspace:arona', {
      displayName: 'Arona',
      avatarDataUrl: undefined,
    })
    assert.equal(store.getSnapshot().characters['workspace:arona'].avatarDataUrl, undefined)
  } finally {
    store.dispose()
    globalThis.fetch = prevFetch
    globalThis.localStorage = prevStorage
  }
})

test('hero-greeting: resolves morning, afternoon, evening, and late-night boundaries accurately', () => {
  assert.equal(resolveHeroTimePeriod(new Date(2026, 11, 20, 5, 0)), 'morning')
  assert.equal(resolveHeroTimePeriod(new Date(2026, 11, 20, 11, 29)), 'morning')
  assert.equal(resolveHeroTimePeriod(new Date(2026, 11, 20, 11, 30)), 'afternoon')
  assert.equal(resolveHeroTimePeriod(new Date(2026, 11, 20, 17, 59)), 'afternoon')
  assert.equal(resolveHeroTimePeriod(new Date(2026, 11, 20, 18, 0)), 'evening')
  assert.equal(resolveHeroTimePeriod(new Date(2026, 11, 20, 22, 59)), 'evening')
  assert.equal(resolveHeroTimePeriod(new Date(2026, 11, 20, 23, 0)), 'late-night')
  assert.equal(resolveHeroTimePeriod(new Date(2026, 11, 20, 2, 15)), 'late-night')
  assert.equal(resolveHeroTimePeriod(new Date(2026, 11, 20, 4, 59)), 'late-night')

  assert.equal(formatHeroClock(new Date(2026, 11, 20, 7, 5)), '07:05')
  assert.equal(formatHeroClock(new Date(2026, 11, 20, 23, 40)), '23:40')
})

test('hero-greeting: each time period provides distinct Arona greetings with wrap-around cycling', () => {
  for (const period of ['morning', 'afternoon', 'evening', 'late-night']) {
    const spec = getHeroPeriodSpec(period)
    assert.ok(spec.badge.length > 0)
    assert.ok(spec.lines.length >= 4)
    const first = pickHeroGreeting(period, 0)
    const wrapped = pickHeroGreeting(period, spec.lines.length)
    assert.equal(wrapped.index, 0)
    assert.equal(wrapped.line.headline, first.line.headline)
    const prev = pickHeroGreeting(period, -1)
    assert.equal(prev.index, spec.lines.length - 1)
  }
})

test('pickRandomUnusedAvatar prefers unassigned avatars, avoids excludeFileName, and handles edge cases', () => {
  assert.equal(pickRandomUnusedAvatar([], {}), null)

  const items = [{ fileName: 'a.png' }, { fileName: 'b.png' }, { fileName: 'c.png' }]
  const assigned = {
    'ws:1': { workspaceKey: 'ws:1', avatarFile: 'a.png' },
    'ws:2': { workspaceKey: 'ws:2', avatarFile: 'b.png' },
  }
  // Only c.png is unused
  assert.equal(pickRandomUnusedAvatar(items, assigned, undefined, () => 0), 'c.png')

  // All used -> falls back to anything except excludeFileName
  const allUsed = {
    ...assigned,
    'ws:3': { workspaceKey: 'ws:3', avatarFile: 'c.png' },
  }
  const rerolled = pickRandomUnusedAvatar(items, allUsed, 'a.png', () => 0)
  assert.equal(rerolled, 'b.png')

  // Single item -> returns itself
  assert.equal(pickRandomUnusedAvatar([{ fileName: 'only.png' }], {}, 'only.png', () => 0), 'only.png')
})

test('normalizeConfig and normalizeCharacters validate sound settings and avatarFile', () => {
  const cfg = normalizeConfig({
    autoRandomAvatar: false,
    soundEnabled: false,
    uiSoundEnabled: false,
    soundMode: 'background',
    soundVolume: 140,
  })
  assert.equal(cfg.autoRandomAvatar, false)
  assert.equal(cfg.soundEnabled, false)
  assert.equal(cfg.uiSoundEnabled, false)
  assert.equal(cfg.soundMode, 'background')
  assert.equal(cfg.soundVolume, 100)

  const fallbackCfg = normalizeConfig({ soundMode: 'invalid', soundVolume: -20 })
  assert.equal(fallbackCfg.uiSoundEnabled, DEFAULT_CONFIG.uiSoundEnabled)
  assert.equal(fallbackCfg.soundMode, DEFAULT_CONFIG.soundMode)
  assert.equal(fallbackCfg.soundVolume, 0)

  const chars = normalizeCharacters({
    'ws:ok': { avatarFile: 'arona.webp' },
    'ws:bad1': { avatarFile: '../secret.png' },
    'ws:bad2': { avatarFile: 'vector.svg' },
    'ws:bad3': { avatarFile: 'nested/pic.jpg' },
  })
  assert.equal(chars['ws:ok'].avatarFile, 'arona.webp')
  assert.equal(chars['ws:bad1'].avatarFile, undefined)
  assert.equal(chars['ws:bad2'].avatarFile, undefined)
  assert.equal(chars['ws:bad3'].avatarFile, undefined)
})

test('authentic MomoTalk & tablet audio assets decode validly with zero oscillator synthesis', async () => {
  // Verify embedded open-source audio payloads have valid WAV / MP3 container headers.
  const touchBytes = Buffer.from(SOUND_ASSETS.touch.base64, 'base64')
  assert.equal(touchBytes.subarray(0, 4).toString('ascii'), 'RIFF')
  assert.equal(touchBytes.subarray(8, 12).toString('ascii'), 'WAVE')

  for (const cue of ['momotalk', 'back', 'confirm']) {
    const bytes = Buffer.from(SOUND_ASSETS[cue].base64, 'base64')
    assert.ok(bytes.byteLength > 500, `${cue} asset should be non-empty`)
    const isId3 = bytes.subarray(0, 3).toString('ascii') === 'ID3'
    const isMpegSync = bytes[0] === 0xff && (bytes[1] & 0xe0) === 0xe0
    assert.ok(isId3 || isMpegSync, `${cue} asset should be a valid MP3 payload`)
  }

  const prevAudio = globalThis.AudioContext
  disposeMomoTalkAudio()
  resetSoundCooldownForTest()
  try {
    delete globalThis.AudioContext
    assert.equal(playMomoTalkChime({ volume: 60 }), false)
    assert.equal(playUiSound('touch', { volume: 60 }), false)

    let created = 0
    let decodedCount = 0
    let startedSources = 0
    const makeParam = () => ({
      value: 0,
      setValueAtTime(v) {
        this.value = v
      },
    })
    globalThis.AudioContext = class MockAudioContext {
      constructor() {
        created += 1
        this.state = 'running'
        this.currentTime = 0
        this.destination = {}
      }
      resume() {
        return Promise.resolve()
      }
      decodeAudioData(buf) {
        decodedCount += 1
        return Promise.resolve({ duration: 0.12, byteLength: buf.byteLength })
      }
      createGain() {
        return { gain: makeParam(), connect() {} }
      }
      createBufferSource() {
        return {
          buffer: null,
          connect() {},
          start() {
            startedSources += 1
          },
        }
      }
      close() {
        return Promise.resolve()
      }
    }

    assert.equal(playMomoTalkChime({ volume: 0, force: true }), false)
    assert.equal(playMomoTalkChime({ volume: 60, nowMs: 10_000 }), true)
    assert.equal(playMomoTalkChime({ volume: 60, nowMs: 10_500 }), false)
    assert.equal(playMomoTalkChime({ volume: 60, nowMs: 10_500, force: true }), true)
    assert.equal(playMomoTalkChime({ volume: 60, nowMs: 12_500 }), true)

    // UI tablet tap cues enforce tight micro-cooldowns independently from momotalk chime.
    assert.equal(playUiSound('touch', { volume: 60, nowMs: 20_000 }), true)
    assert.equal(playUiSound('touch', { volume: 60, nowMs: 20_020 }), false)
    assert.equal(playUiSound('touch', { volume: 60, nowMs: 20_060 }), true)
    assert.equal(playUiSound('back', { volume: 60, nowMs: 20_060 }), true)
    assert.equal(playUiSound('confirm', { volume: 60, nowMs: 20_060 }), true)
    assert.equal(playUiSound('confirm', { volume: 60, nowMs: 20_120 }), false)
    assert.equal(playUiSound('confirm', { volume: 60, nowMs: 20_200 }), true)

    await new Promise((r) => setTimeout(r, 15))
    assert.equal(created, 1)
    assert.equal(decodedCount, 4, 'each of the 4 cues should decode once and cache')
    assert.ok(startedSources >= 5, 'cached AudioBufferSourceNode instances should start cleanly')
  } finally {
    disposeMomoTalkAudio()
    if (prevAudio === undefined) delete globalThis.AudioContext
    else globalThis.AudioContext = prevAudio
    resetSoundCooldownForTest()
  }
})

test('classifyUiSoundTarget maps tablet buttons, tabs, back/confirm cues and skips inputs/disabled', () => {
  const makeEl = ({
    tag = 'BUTTON',
    attrs = {},
    text = '',
    disabled = false,
    matches = [],
  } = {}) => ({
    tagName: tag,
    textContent: text,
    disabled,
    getAttribute(k) {
      return Object.hasOwn(attrs, k) ? attrs[k] : null
    },
    hasAttribute(k) {
      return Object.hasOwn(attrs, k)
    },
    closest(selector) {
      const tokens = selector.split(',').map((s) => s.trim())
      for (const m of matches) {
        if (tokens.includes(m)) return this
      }
      return null
    },
  })

  assert.equal(classifyUiSoundTarget(makeEl({ matches: ['button'], text: '主题' })), 'touch')
  assert.equal(classifyUiSoundTarget(makeEl({ tag: 'DIV', attrs: { 'data-row-key': 'ws:1' }, text: 'Close project', matches: ['[data-row-key]'] })), 'touch')
  assert.equal(classifyUiSoundTarget(makeEl({ matches: ['button'], attrs: { 'aria-label': '关闭弹窗' } })), 'back')
  assert.equal(classifyUiSoundTarget(makeEl({ matches: ['button'], text: '取消' })), 'back')
  assert.equal(classifyUiSoundTarget(makeEl({ matches: ['button'], attrs: { type: 'submit' }, text: 'Send' })), 'confirm')
  assert.equal(classifyUiSoundTarget(makeEl({ matches: ['button'], text: '保存设置' })), 'confirm')
  assert.equal(classifyUiSoundTarget(makeEl({ matches: ['[data-mt-sfx]', 'button'], attrs: { 'data-mt-sfx': 'none' }, text: '试听' })), null)
  assert.equal(classifyUiSoundTarget(makeEl({ matches: ['button'], disabled: true, text: '禁用' })), null)
  assert.equal(classifyUiSoundTarget(makeEl({ tag: 'TEXTAREA', matches: ['textarea'] })), null)
  assert.equal(classifyUiSoundTarget(makeEl({ tag: 'DIV', matches: [] })), null)
})

test('tokensCss adapts DSH 0.4.0-rc.2 component aliases, thinking masks and focus ring', () => {
  const fullCss = buildMomoTalkCss()
  for (const token of [
    '--dsw-alias-bg-l1',
    '--dsw-alias-bg-l2',
    '--dsw-alias-bg-layer-4',
    '--dsw-alias-fill-tsp-secondary',
    '--dsw-alias-label-error',
    '--dsw-alias-label-quaternary',
    '--dsw-alias-separator-primary',
    '--dsw-linear-gradient-think',
    '--dsw-linear-think-select',
    '--dsw-focus-ring-color',
  ]) {
    assert.ok(fullCss.includes(token), `expected DSH 0.4.0-rc.2 token ${token} in tokensCss`)
  }
})

test('normalizeConfig and normalizeCharacters validate SCHALE Terminal presets, greeting, and watermarkDataUrl', async () => {
  const validPng = 'data:image/png;base64,iVBORw0KGgo='
  const validJpeg = 'data:image/jpeg;base64,/9j/4AAQSkZJRg=='
  const validWebp = 'data:image/webp;base64,UklGRh4AAABXRUJQ'
  const nearLimitPrefix = 'data:image/webp;base64,'
  const exactLimitWatermark = `${nearLimitPrefix}${'A'.repeat(120_000 - nearLimitPrefix.length)}`
  const oversizedWatermark = `${nearLimitPrefix}${'A'.repeat(120_001 - nearLimitPrefix.length)}`

  const cfgValid = normalizeConfig({
    academyAccent: 'millennium',
    watermarkEnabled: true,
    surfaceStyle: 'momotalk-classic',
  })
  assert.equal(cfgValid.academyAccent, 'millennium')
  assert.equal(cfgValid.watermarkEnabled, true)
  assert.equal(Object.hasOwn(cfgValid, 'surfaceStyle'), false)

  for (const academy of ['schale', 'millennium', 'trinity', 'abydos', 'gehenna']) {
    assert.equal(normalizeConfig({ academyAccent: academy }).academyAccent, academy)
  }

  const cfgInvalid = normalizeConfig(
    {
      academyAccent: 'hyakkiyako',
      watermarkEnabled: 'yes',
    },
    { ...DEFAULT_CONFIG, academyAccent: 'trinity', watermarkEnabled: false },
  )
  assert.equal(cfgInvalid.academyAccent, 'trinity')
  assert.equal(cfgInvalid.watermarkEnabled, false)

  const longGreeting = `  ${'早'.repeat(75)}  `
  const chars = normalizeCharacters({
    'ws:valid': {
      displayName: 'Arona',
      greeting: '  老师，今天先审哪个 PR？  ',
      watermarkDataUrl: `  ${validPng}  `,
    },
    'ws:jpeg': { watermarkDataUrl: validJpeg },
    'ws:webp': { watermarkDataUrl: validWebp },
    'ws:max': { greeting: longGreeting, watermarkDataUrl: exactLimitWatermark },
    'ws:empty': { greeting: '   ', watermarkDataUrl: '' },
    'ws:svg': { watermarkDataUrl: 'data:image/svg+xml;base64,PHN2Zz4=' },
    'ws:js': { watermarkDataUrl: 'javascript:alert(1)' },
    'ws:gif': { watermarkDataUrl: 'data:image/gif;base64,R0lGODlhAQABAIAAAP///w==' },
    'ws:big': { watermarkDataUrl: oversizedWatermark },
  })

  assert.equal(chars['ws:valid'].greeting, '老师，今天先审哪个 PR？')
  assert.equal(chars['ws:valid'].watermarkDataUrl, validPng)
  assert.equal(chars['ws:jpeg'].watermarkDataUrl, validJpeg)
  assert.equal(chars['ws:webp'].watermarkDataUrl, validWebp)
  assert.equal(chars['ws:max'].greeting.length, 60)
  assert.equal(chars['ws:max'].watermarkDataUrl, exactLimitWatermark)
  assert.equal(chars['ws:empty'].greeting, undefined)
  assert.equal(chars['ws:empty'].watermarkDataUrl, undefined)
  assert.equal(chars['ws:svg'].watermarkDataUrl, undefined)
  assert.equal(chars['ws:js'].watermarkDataUrl, undefined)
  assert.equal(chars['ws:gif'].watermarkDataUrl, undefined)
  assert.equal(chars['ws:big'].watermarkDataUrl, undefined)

  const prevFetch = globalThis.fetch
  const prevStorage = globalThis.localStorage
  const storageMap = new Map()
  globalThis.localStorage = {
    getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
    setItem: (k, v) => {
      storageMap.set(k, String(v))
    },
    removeItem: (k) => {
      storageMap.delete(k)
    },
  }
  globalThis.fetch = async (_url, init) => {
    const { workspaceKey, profile } = JSON.parse(String(init.body))
    const saved = { workspaceKey, ...profile }
    if (!saved.greeting) delete saved.greeting
    if (!saved.watermarkDataUrl) delete saved.watermarkDataUrl
    return {
      ok: true,
      status: 200,
      json: async () => ({ ok: true, characters: { [workspaceKey]: saved } }),
    }
  }

  const store = createMomoTalkStore()
  try {
    await store.upsertCharacter('workspace:schale', {
      displayName: 'Arona',
      greeting: '  老师，任务已就绪  ',
      watermarkDataUrl: validWebp,
    })
    assert.equal(store.getSnapshot().characters['workspace:schale'].greeting, '老师，任务已就绪')
    assert.equal(store.getSnapshot().characters['workspace:schale'].watermarkDataUrl, validWebp)

    await store.upsertCharacter('workspace:schale', {
      displayName: 'Arona',
      greeting: '',
      watermarkDataUrl: '',
    })
    assert.equal(store.getSnapshot().characters['workspace:schale'].greeting, undefined)
    assert.equal(store.getSnapshot().characters['workspace:schale'].watermarkDataUrl, undefined)
  } finally {
    store.dispose()
    globalThis.fetch = prevFetch
    globalThis.localStorage = prevStorage
  }
})

test('skin-guard stamps data-mt-academy, data-mt-watermark, strips stale data-mt-surface, and clears data-mt-running on disable and dispose', () => {
  const prevDocument = globalThis.document
  const prevWindow = globalThis.window

  const html = createMockElement()
  const body = createMockElement()
  body.setAttribute('data-mt-surface', 'momotalk-classic')
  globalThis.document = { documentElement: html, body }
  globalThis.window = {}

  try {
    const guard = createSkinGuard()

    const applied = guard.apply({
      ...DEFAULT_CONFIG,
      enabled: true,
      academyAccent: 'abydos',
      watermarkEnabled: true,
    })
    assert.equal(applied.status, 'active')
    assert.equal(body.hasAttribute('data-mt-surface'), false, 'stale data-mt-surface must be stripped')
    assert.equal(body.getAttribute('data-mt-academy'), 'abydos')
    assert.equal(body.getAttribute('data-mt-watermark'), 'true')
    assert.equal(body.hasAttribute('data-mt-running'), false, 'skin-guard must not stamp data-mt-running')

    // Simulate dom-bridge stamping data-mt-running, then disable skin
    body.setAttribute('data-mt-running', 'true')
    const disabled = guard.apply({ ...DEFAULT_CONFIG, enabled: false })
    assert.equal(disabled.status, 'disabled')
    assert.equal(body.hasAttribute('data-mt-surface'), false)
    assert.equal(body.hasAttribute('data-mt-academy'), false)
    assert.equal(body.hasAttribute('data-mt-watermark'), false)
    assert.equal(body.hasAttribute('data-mt-running'), false)

    // Re-claim with defaults, simulate running state, then dispose
    guard.claim({
      ...DEFAULT_CONFIG,
      enabled: true,
      academyAccent: 'gehenna',
      watermarkEnabled: false,
    })
    assert.equal(body.hasAttribute('data-mt-surface'), false)
    assert.equal(body.getAttribute('data-mt-academy'), 'gehenna')
    assert.equal(body.getAttribute('data-mt-watermark'), 'false')

    body.setAttribute('data-mt-running', 'true')
    guard.dispose()
    assert.equal(body.hasAttribute('data-mt-surface'), false)
    assert.equal(body.hasAttribute('data-mt-academy'), false)
    assert.equal(body.hasAttribute('data-mt-watermark'), false)
    assert.equal(body.hasAttribute('data-mt-running'), false)
  } finally {
    globalThis.document = prevDocument
    globalThis.window = prevWindow
  }
})

test('hero-greeting: resolveHeroDisplayLine prioritizes custom workspace greeting and wraps around cleanly', () => {
  const fixedDate = new Date(2026, 11, 20, 9, 15)

  for (const period of ['morning', 'afternoon', 'evening', 'late-night']) {
    const spec = getHeroPeriodSpec(period)
    const customText = '老师，今天先审哪个 PR？'

    // Custom greeting always lands first at index 0
    const first = resolveHeroDisplayLine(period, undefined, `  ${customText}  `, fixedDate)
    assert.equal(first.index, 0)
    assert.equal(first.total, spec.lines.length + 1)
    assert.equal(first.isCustom, true)
    assert.equal(first.line.headline, spec.lines[0].headline)
    assert.equal(first.line.subtitle, customText)
    assert.equal(first.line.tag, '专属问候')

    // Cycling indices 1..N visits every built-in line in order
    for (let i = 0; i < spec.lines.length; i += 1) {
      const step = resolveHeroDisplayLine(period, i + 1, customText, fixedDate)
      assert.equal(step.index, i + 1)
      assert.equal(step.isCustom, false)
      assert.deepEqual(step.line, spec.lines[i])
    }

    // Wrap-around past end returns to custom greeting at index 0
    const wrapped = resolveHeroDisplayLine(period, spec.lines.length + 1, customText, fixedDate)
    assert.equal(wrapped.index, 0)
    assert.equal(wrapped.isCustom, true)
    assert.equal(wrapped.line.subtitle, customText)

    // Negative wrap returns to last built-in line
    const prev = resolveHeroDisplayLine(period, -1, customText, fixedDate)
    assert.equal(prev.index, spec.lines.length)
    assert.equal(prev.isCustom, false)
    assert.deepEqual(prev.line, spec.lines[spec.lines.length - 1])

    // Empty / whitespace custom greeting falls back to built-in period ring
    const builtInDefault = pickHeroGreeting(period, undefined, fixedDate)
    const emptyResult = resolveHeroDisplayLine(period, undefined, '   ', fixedDate)
    assert.equal(emptyResult.isCustom, false)
    assert.equal(emptyResult.total, spec.lines.length)
    assert.equal(emptyResult.index, builtInDefault.index)
    assert.deepEqual(emptyResult.line, builtInDefault.line)
  }
})

test('watermark: resolveWatermarkSource enforces priority (watermarkDataUrl > custom avatar > null) and never returns geometric SVG', () => {
  const enabledCfg = { enabled: true, watermarkEnabled: true }
  const customWatermark = 'data:image/webp;base64,UklGRh4AAABXRUJQ'
  const customAvatarDataUrl = 'data:image/png;base64,iVBORw0KGgo='
  const avatarFileUrl = '/dsh-momotalk-ui/api/avatars/file?name=arona.webp'
  const geometricSvg = generateAvatarDataUri('workspace:demo', 'Arona')

  // Disabled config or missing profile -> null
  assert.equal(
    resolveWatermarkSource(
      { enabled: false, watermarkEnabled: true },
      { workspaceKey: 'ws:1', watermarkDataUrl: customWatermark },
      { primary: customAvatarDataUrl },
    ),
    null,
  )
  assert.equal(
    resolveWatermarkSource(
      { enabled: true, watermarkEnabled: false },
      { workspaceKey: 'ws:1', watermarkDataUrl: customWatermark },
      { primary: customAvatarDataUrl },
    ),
    null,
  )
  assert.equal(resolveWatermarkSource(enabledCfg, undefined, { primary: avatarFileUrl }), null)

  // Priority 1: watermarkDataUrl overrides custom avatar
  assert.deepEqual(
    resolveWatermarkSource(
      enabledCfg,
      {
        workspaceKey: 'ws:1',
        watermarkDataUrl: `  ${customWatermark}  `,
        avatarDataUrl: customAvatarDataUrl,
        avatarFile: 'arona.webp',
      },
      { primary: customAvatarDataUrl, fallback: geometricSvg },
    ),
    {
      primary: customWatermark,
      fallback: null,
      mode: 'custom-watermark',
    },
  )

  // Priority 2a: avatarDataUrl fallback when watermarkDataUrl is absent
  assert.deepEqual(
    resolveWatermarkSource(
      enabledCfg,
      { workspaceKey: 'ws:2', avatarDataUrl: customAvatarDataUrl },
      { primary: customAvatarDataUrl, fallback: geometricSvg },
    ),
    {
      primary: customAvatarDataUrl,
      fallback: null,
      mode: 'avatar-fallback',
    },
  )

  // Priority 2b: avatarFile fallback when watermarkDataUrl is absent
  assert.deepEqual(
    resolveWatermarkSource(
      enabledCfg,
      { workspaceKey: 'ws:3', avatarFile: 'arona.webp' },
      { primary: avatarFileUrl, fallback: geometricSvg },
    ),
    {
      primary: avatarFileUrl,
      fallback: null,
      mode: 'avatar-fallback',
    },
  )

  // Priority 3: profile without watermark or custom avatar NEVER uses geometric SVG
  assert.equal(
    resolveWatermarkSource(
      enabledCfg,
      { workspaceKey: 'ws:4', displayName: 'Arona' },
      { primary: geometricSvg, fallback: geometricSvg },
    ),
    null,
  )

  // Defensive guard: never emit SVG even if passed as resolved primary or watermark
  assert.equal(
    resolveWatermarkSource(
      enabledCfg,
      { workspaceKey: 'ws:5', avatarFile: 'arona.webp' },
      { primary: geometricSvg, fallback: geometricSvg },
    ),
    null,
  )
  assert.equal(
    resolveWatermarkSource(
      enabledCfg,
      { workspaceKey: 'ws:6', watermarkDataUrl: geometricSvg },
      { primary: geometricSvg, fallback: geometricSvg },
    ),
    null,
  )
})

test('60fps CSS redline guards and clean MomoTalk invariants (zero blur, stripes, skew, or stale 夏莱 copy)', () => {
  const cleanChatCss = stripCssComments(chatCss)
  assert.equal(
    /(?:-webkit-)?backdrop-filter\b/i.test(cleanChatCss),
    false,
    'chatCss MUST NOT contain backdrop-filter or -webkit-backdrop-filter anywhere',
  )
  assert.ok(
    /\[data-chat-flow\]\s*>\s*\*\s*\{[^}]*contain:\s*layout\s+style\b/i.test(cleanChatCss),
    'chatCss MUST preserve contain: layout style on [data-chat-flow] > *',
  )

  const cleanSidebarCss = stripCssComments(sidebarCss)
  assert.equal(
    /(?:-webkit-)?backdrop-filter\b/i.test(cleanSidebarCss),
    false,
    'sidebarCss MUST NOT use backdrop-filter on scrollable workspace lists',
  )

  const cleanAllCss = stripCssComments(buildMomoTalkCss())
  assert.equal(
    /(?:-webkit-)?backdrop-filter\b/i.test(cleanAllCss),
    false,
    'buildMomoTalkCss() MUST NOT contain backdrop-filter anywhere',
  )
  assert.equal(
    /repeating-linear-gradient\s*\(/i.test(cleanAllCss),
    false,
    'buildMomoTalkCss() MUST NOT contain diagonal repeating-linear-gradient stripes',
  )
  assert.equal(
    /skewX\s*\(/i.test(cleanAllCss),
    false,
    'buildMomoTalkCss() MUST NOT contain skewX() transforms',
  )
  assert.equal(
    cleanAllCss.includes('夏莱'),
    false,
    'buildMomoTalkCss() MUST use 沙勒 instead of 夏莱',
  )
  assert.equal(
    /padding\s*:[^;]*%/i.test(cleanAllCss),
    false,
    'buildMomoTalkCss() MUST NOT use percentage padding (causes containing-block explosion on avatars)',
  )
  assert.match(
    cleanAllCss,
    /img\[data-mt-avatar-kind="academy"\][\s\S]*?padding:\s*var\(--mt-avatar-pad/i,
    'academy emblem avatar rule MUST use var(--mt-avatar-pad) pixel padding',
  )
  assert.match(
    cleanAllCss,
    /\[role="tablist"\]:not\(:has\(>\s*\[aria-hidden="true"\]\)\)/i,
    'surfaces.ts MUST scope non-segmented pill tablist rules with :not(:has(> [aria-hidden="true"]))',
  )
  assert.match(
    cleanAllCss,
    /\[role="tablist"\]:has\(>\s*\[aria-hidden="true"\]\)\s*>\s*\[aria-hidden="true"\]/i,
    'surfaces.ts MUST style segmented tablist sliding indicators directly',
  )
  const segmentedTrackRuleRe =
    /\[role="tablist"\]:has\(>\s*\[aria-hidden="true"\]\)\s*\{([^}]*)\}/gi
  const segmentedTrackMatches = Array.from(cleanAllCss.matchAll(segmentedTrackRuleRe))
  assert.ok(segmentedTrackMatches.length >= 1, 'expected segmented tablist track rule')
  for (const m of segmentedTrackMatches) {
    assert.equal(
      /\b(?:gap|padding)\s*:/i.test(m[1]),
      false,
      'segmented tablist track rule MUST NOT override native gap or padding (breaks sliding indicator math)',
    )
  }

  assert.match(
    cleanChatCss,
    /\[data-mt-bubble-host="user"\]\s*\{[^}]*--dsw-alias-state-business-primary:\s*#FFFFFF/i,
    'Sensei user bubble MUST override --dsw-alias-state-business-primary to #FFFFFF',
  )
  assert.match(
    cleanChatCss,
    /\[data-mt-bubble-host="user"\]\s*\{[^}]*--dsw-alias-link:\s*#FFFFFF/i,
    'Sensei user bubble MUST override --dsw-alias-link to #FFFFFF',
  )
  assert.match(
    cleanChatCss,
    /\[data-mt-bubble-host="user"\]\s*\[data-ref-chip\]\s*\{[^}]*color:\s*#FFFFFF[^}]*background:\s*rgba\(255,\s*255,\s*255,\s*0\.16\)[^}]*border:\s*1px\s+solid\s+rgba\(255,\s*255,\s*255,\s*0\.32\)/i,
    'Sensei user bubble [data-ref-chip] MUST use translucent frosted strip with white ink and crisp hairline border',
  )
  assert.match(
    cleanChatCss,
    /\[data-mt-bubble-host="user"\]\s*\[data-ref-chip\]:not\(\[data-ref-chip="skill"\]\):not\(\[data-ref-chip="command"\]\)\s*\{[^}]*display:\s*flex[^}]*width:\s*fit-content/i,
    'Sensei user bubble file/folder/session [data-ref-chip] MUST render on its own standalone row',
  )
  assert.match(
    cleanChatCss,
    /\+\s*\[data-slot="conversation\.user\.text\.node"\]\s*>\s*span:not\(\[data-ref-chip\]\)[\s\S]*?\{[^}]*white-space:\s*pre-line/i,
    'Plain text immediately following a standalone Sensei file/folder/session chip MUST collapse leading space via white-space: pre-line',
  )

  const bootDaylightCss = stripCssComments(buildBootSplashInjections('daylight')[0].text)
  const bootNightCss = stripCssComments(buildBootSplashInjections('schale-night')[0].text)
  for (const [label, css] of [
    ['daylight', bootDaylightCss],
    ['schale-night', bootNightCss],
  ]) {
    assert.equal(
      /(?:-webkit-)?backdrop-filter\b/i.test(css),
      false,
      `boot-splash (${label}) MUST NOT contain backdrop-filter`,
    )
  }

  for (const period of ['morning', 'afternoon', 'evening', 'late-night']) {
    const spec = getHeroPeriodSpec(period)
    for (const line of spec.lines) {
      assert.equal(line.headline.includes('夏莱'), false, `hero headline (${period}) must not contain 夏莱`)
      assert.equal(line.subtitle.includes('夏莱'), false, `hero subtitle (${period}) must not contain 夏莱`)
      assert.equal(line.tag.includes('夏莱'), false, `hero tag (${period}) must not contain 夏莱`)
    }
  }

  const composerRules = collectStyleRules(stripCssComments(composerHeroCss))
  for (const rule of composerRules) {
    for (const sel of rule.selectors) {
      const subject = sel.trim().split(/[\s>+~]+/).pop() ?? ''
      if (
        subject.includes('[data-composer-seat]') ||
        subject.includes('[data-composer-card]')
      ) {
        assert.equal(
          /(?:^|[;\s])(?:transform|filter|-webkit-backdrop-filter|backdrop-filter|will-change)\s*:/i.test(
            rule.body,
          ),
          false,
          `Forbidden transform/filter/backdrop-filter/will-change on composer container (${sel}): ${rule.body}`,
        )
        assert.equal(
          /(?:^|[;\s])overflow(?:-[xy])?\s*:\s*hidden\b/i.test(rule.body),
          false,
          `Forbidden overflow: hidden on composer container (${sel}): ${rule.body}`,
        )
      }
    }
  }
})

test('Unified MomoTalk x SCHALE Terminal CSS presets and mt-running-beam reduced-motion guard', () => {
  const cleanAllCss = stripCssComments(buildMomoTalkCss())
  assert.equal(
    cleanAllCss.includes('data-mt-surface='),
    false,
    'Unified theme must not gate styles behind data-mt-surface',
  )
  assert.ok(cleanAllCss.toUpperCase().includes('#EBF1F8'), 'Expected unified Daylight Shittim Chest canvas #EBF1F8')
  assert.ok(cleanAllCss.toUpperCase().includes('#0D1420'), 'Expected unified Schale Night canvas #0D1420')
  for (const academy of ['schale', 'millennium', 'trinity', 'abydos', 'gehenna']) {
    assert.ok(
      cleanAllCss.includes(`data-mt-academy="${academy}"`),
      `Expected data-mt-academy="${academy}" token preset in buildMomoTalkCss()`,
    )
  }

  const cleanMotionCss = stripCssComments(motionCss)
  assert.ok(
    /@keyframes\s+mt-running-beam\b/.test(cleanMotionCss),
    'Expected @keyframes mt-running-beam in motionCss',
  )

  const reducedMotionBlocks = extractMediaBlocks(
    cleanMotionCss,
    /prefers-reduced-motion\s*:\s*reduce/i,
  )
  assert.ok(reducedMotionBlocks.length > 0, 'Expected @media (prefers-reduced-motion: reduce) block')
  const reducedMotionRules = reducedMotionBlocks.flatMap((block) => collectStyleRules(block))
  const hasRunningBeamGuard = reducedMotionRules.some(
    (rule) =>
      rule.selectors.some((sel) => sel.includes('.mt-running-beam-bar')) &&
      /\banimation\s*:\s*none\b/i.test(rule.body),
  )
  assert.ok(
    hasRunningBeamGuard,
    'Expected .mt-running-beam-bar animation: none guard inside @media (prefers-reduced-motion: reduce)',
  )

  const requiredRc1Tokens = [
    '--dsw-specific-sidebar-glass-fill',
    '--dsw-specific-sidebar-glass-hover',
    '--dsw-specific-sidebar-glass-collapsed-fill',
    '--dsw-specific-sidebar-glass-collapsed-hover',
    '--dsw-specific-sidebar-tint',
    '--dsw-specific-sidebar-wash-top',
    '--dsw-specific-sidebar-wash-bottom',
    '--dsw-specific-sidebar-right-flash',
    '--dsw-alias-button-tool-bar-fill',
    '--dsw-alias-file-diff-added-bg',
    '--dsw-alias-file-diff-deleted-bg',
    '--dsw-alias-json-tree-property',
    '--dsw-alias-state-success-primary',
    '--dsw-alias-state-warn-primary',
    '--dsw-alias-state-error-primary',
    '--dsw-alias-onboarding-card-fill',
    '--dsw-alias-illustration-surface',
    '--dsw-alias-trajectory-accent',
    '--dsw-alias-label-deep-diving',
    '--dsw-alias-switch-thumb',
  ]
  for (const token of requiredRc1Tokens) {
    const matches = cleanAllCss.match(new RegExp(`${token}\\s*:`, 'g')) ?? []
    assert.ok(
      matches.length >= 2,
      `Expected DSH 0.4.0-rc.1 token ${token} to be overridden in both Daylight and Schale Night themes (found ${matches.length})`,
    )
  }

  assert.match(
    cleanAllCss,
    /\[data-dsh-market-root\]\s*\[class\*="_installBtn"\]\s*\{[^}]*border-radius:\s*9px/i,
    'Plugin market install buttons MUST use tactile MomoTalk accent styling',
  )
  assert.match(
    cleanAllCss,
    /\[data-dsh-market-root\]\s*\[class\*="_masonryCol"\]\s*>\s*\[class\*="_card"\][\s\S]*?border-radius:\s*14px/i,
    'Plugin market cards MUST use cel-shaded MomoTalk card styling scoped to direct card containers',
  )
  assert.match(
    cleanAllCss,
    /\[class\*="searchField"\]\s*>\s*input[\s\S]*?border:\s*none/i,
    'Wrapped inputs inside .searchField/.wrap MUST stay borderless to prevent double-bordered search boxes',
  )
  assert.match(
    cleanAllCss,
    /\[data-mt-bubble-host="assistant"\]\s*table\s+th:first-child[\s\S]*?padding-left:\s*22px/i,
    'Assistant bubble tables MUST override host padding-left: 0 on first column so text has generous breathing room',
  )
  assert.match(
    cleanAllCss,
    /\[data-mt-bubble-host="assistant"\]\s*table\s+th:last-child[\s\S]*?padding-right:\s*22px/i,
    'Assistant bubble tables MUST override host padding-right: 0 on last column',
  )
  assert.match(
    cleanAllCss,
    /\[class\*="sectionNavigation"\]\s*\[role="tablist"\]\s*button\[role="tab"\]\s*\{[^}]*border-radius:\s*999px/i,
    'Plugin detail sectionNavigation tabs (设置 / 概述) MUST render as MomoTalk pill tabs without a square border box',
  )
  assert.match(
    cleanAllCss,
    /\[class\*="pageTabList"\]\[role="tablist"\]:has\(>\s*\[aria-hidden="true"\]\)\s*\{[^}]*background:\s*transparent[^}]*box-shadow:\s*none/i,
    'PluginManagerPage pageTabList MUST outrank generic segmented tablist specificity to clear its square frame',
  )
})
