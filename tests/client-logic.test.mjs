import test from 'node:test'
import assert from 'node:assert/strict'

import { normalizeCharacters } from '../src/client/runtime/api.ts'
import {
  getDefaultAccent,
  getDefaultDisplayName,
  generateAvatarDataUri,
} from '../src/client/runtime/avatar-gen.ts'
import { createSkinGuard, resolveEffectiveTheme } from '../src/client/runtime/skin-guard.ts'
import { createMomoTalkStore } from '../src/client/runtime/store.ts'
import { pickEnteringNodes } from '../src/client/runtime/chat-grouper.ts'
import { buildMomoTalkCss } from '../src/client/styles/index.ts'
import { DEFAULT_CONFIG } from '../src/shared/types.ts'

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

test('avatar-gen produces deterministic Kivotos SVG data URIs and CJK/Latin initials', () => {
  const key = 'workspace:E:/Comfy-Desktop'
  assert.equal(getDefaultDisplayName(key), 'Comfy-Desktop')
  assert.equal(getDefaultDisplayName('workspace:__ungrouped__'), 'Schale')
  assert.equal(getDefaultDisplayName('workspace:__schale__'), 'Schale')

  const uri1 = generateAvatarDataUri(key)
  const uri2 = generateAvatarDataUri(key)
  assert.equal(uri1, uri2)
  assert.ok(uri1.startsWith('data:image/svg+xml;utf8,'))
  assert.ok(decodeURIComponent(uri1).includes('<title>CD</title>'))
  assert.ok(decodeURIComponent(uri1).includes('>CD<'))

  const uriAlt = generateAvatarDataUri(key, undefined, '#64748B', 0)
  assert.notEqual(uri1, uriAlt, 'geometric avatar respects accentOverride')

  const cjkUri = generateAvatarDataUri('workspace:AIGC创作专用', '星野')
  assert.ok(decodeURIComponent(cjkUri).includes('>星野<'))

  const accent = getDefaultAccent(key)
  assert.match(accent, /^#[0-9a-fA-F]{6}$/)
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
