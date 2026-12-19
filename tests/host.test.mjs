import assert from 'node:assert/strict'
import { EventEmitter } from 'node:events'
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, describe, it } from 'node:test'
import { API_BASE, DEFAULT_CONFIG, PACKAGE_NAME } from '../src/shared/types.ts'
import { apply, Config, name } from '../src/host/index.ts'
import { BOOT_SPLASH_MARKER, buildBootSplashInjections } from '../src/host/boot-splash.ts'
import { registerRoutes } from '../src/host/routes.ts'
import {
  deleteCharacter,
  listLocalAvatars,
  readLocalAvatarFile,
  readState,
  resolveAvatarsDir,
  resolveStorageRoot,
  upsertCharacter,
  ValidationError,
  writeConfig,
} from '../src/host/storage.ts'

let tempHome = ''
let prevDshHome

beforeEach(() => {
  prevDshHome = process.env.DSH_HOME
  tempHome = mkdtempSync(join(tmpdir(), 'dsh-momotalk-host-test-'))
  process.env.DSH_HOME = tempHome
})

afterEach(() => {
  if (prevDshHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = prevDshHome
  if (tempHome) {
    rmSync(tempHome, { recursive: true, force: true })
    tempHome = ''
  }
})

function createMockResponse() {
  let statusCode = 0
  let headers = {}
  let bodyBuffer = Buffer.alloc(0)
  let finished = false
  const emitter = new EventEmitter()
  const res = Object.assign(emitter, {
    headersSent: false,
    writeHead(status, hdrs = {}) {
      statusCode = status
      headers = hdrs
      res.headersSent = true
      return res
    },
    end(chunk) {
      if (chunk !== undefined) {
        bodyBuffer = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk))
      }
      finished = true
      emitter.emit('finish')
    },
    destroy() {
      emitter.emit('close')
    },
    waitFinish() {
      return finished ? Promise.resolve() : new Promise((r) => res.once('finish', r))
    },
    json() {
      return JSON.parse(bodyBuffer.toString('utf8'))
    },
    buffer() {
      return bodyBuffer
    },
  })
  Object.defineProperties(res, {
    status: {
      get() {
        return statusCode
      },
      enumerable: true,
    },
    headers: {
      get() {
        return headers
      },
      enumerable: true,
    },
  })
  return res
}

function createMockRequest({ method = 'GET', url = '/', headers = {}, remoteAddress = '127.0.0.1', body } = {}) {
  const req = new EventEmitter()
  req.method = method
  req.url = url
  req.headers = { host: '127.0.0.1:3000', ...headers }
  req.socket = { remoteAddress }
  req.destroy = () => {}
  queueMicrotask(() => {
    if (body !== undefined) {
      const buf = Buffer.isBuffer(body) ? body : Buffer.from(typeof body === 'string' ? body : JSON.stringify(body))
      req.emit('data', buf)
    }
    req.emit('end')
  })
  return req
}

describe('host storage', () => {
  it('resolves storage root under DSH_HOME or dshHomePath and returns V2 defaults when empty', () => {
    assert.equal(resolveStorageRoot(), join(tempHome, PACKAGE_NAME))
    const customCtx = {
      get: (key) => (key === 'dshHomePath' ? (seg) => join(tempHome, 'via-ctx', seg) : undefined),
    }
    assert.equal(resolveStorageRoot(customCtx), join(tempHome, 'via-ctx', PACKAGE_NAME))

    const state = readState()
    assert.equal(DEFAULT_CONFIG.themeMode, 'daylight')
    assert.equal(DEFAULT_CONFIG.assistantBubble, 'classic-slate')
    assert.equal(Object.hasOwn(DEFAULT_CONFIG, 'avatarStyle'), false)
    assert.deepEqual(state, {
      config: DEFAULT_CONFIG,
      characters: {},
    })
  })

  it('persists partial config patches, migrates legacy classic-slate-prose, and rejects invalid config payloads', () => {
    const updated = writeConfig({
      themeMode: 'schale-night',
      railMode: 'compact',
      assistantBubble: 'clean-card',
      userBubble: 'coral',
      showBio: false,
    })

    assert.deepEqual(updated, {
      ...DEFAULT_CONFIG,
      themeMode: 'schale-night',
      railMode: 'compact',
      assistantBubble: 'clean-card',
      userBubble: 'coral',
      showBio: false,
    })

    assert.deepEqual(readState().config, updated)

    // Legacy 'classic-slate-prose' migrates cleanly to 'classic-slate' on both patch and disk read.
    const migratedPatch = writeConfig({ assistantBubble: 'classic-slate-prose' })
    assert.equal(migratedPatch.assistantBubble, 'classic-slate')

    const root = resolveStorageRoot()
    writeFileSync(
      join(root, 'state.json'),
      JSON.stringify({ config: { ...DEFAULT_CONFIG, assistantBubble: 'classic-slate-prose' }, characters: {} }),
      'utf8',
    )
    assert.equal(readState().config.assistantBubble, 'classic-slate')

    assert.throws(() => writeConfig(null), ValidationError)
    assert.throws(() => writeConfig([]), ValidationError)
    assert.throws(() => writeConfig({ themeMode: 'invalid-theme' }), ValidationError)
    assert.throws(() => writeConfig({ railMode: 'wide' }), ValidationError)
    assert.throws(() => writeConfig({ assistantBubble: 'markdown' }), ValidationError)
    assert.throws(() => writeConfig({ userBubble: 'green' }), ValidationError)
    assert.throws(() => writeConfig({ enabled: 'true' }), ValidationError)
    assert.throws(() => writeConfig({ showClubTag: 1 }), ValidationError)
    // State remains intact after rejected writes.
    assert.equal(readState().config.assistantBubble, 'classic-slate')
  })

  it('sanitizes character fields, enforces constraints, and supports delete', () => {
    const longName = 'A'.repeat(80)
    const longClub = 'C'.repeat(60)
    const longBio = 'B'.repeat(160)

    const characters = upsertCharacter('  ws:repo-alpha  ', {
      displayName: `  <script>${longName}\u0007  `,
      clubTag: `<b>${longClub}\n`,
      bio: `<i>${longBio}\u001b`,
      accentColor: '#38BDF8',
      patternIndex: 4,
    })

    const saved = characters['ws:repo-alpha']
    assert.ok(saved)
    assert.equal(saved.workspaceKey, 'ws:repo-alpha')
    assert.equal(saved.displayName.includes('<'), false)
    assert.equal(saved.displayName.includes('>'), false)
    assert.equal(saved.displayName.includes('\u0007'), false)
    assert.equal(saved.displayName.length, 60)
    assert.equal(saved.clubTag.length, 40)
    assert.equal(saved.bio.length, 120)
    assert.equal(saved.accentColor, '#38BDF8')
    assert.equal(saved.patternIndex, 4)

    // Invalid workspaceKey and profile fields are rejected.
    assert.throws(() => upsertCharacter('', {}), ValidationError)
    assert.throws(() => upsertCharacter('   ', {}), ValidationError)
    assert.throws(() => upsertCharacter('a'.repeat(301), {}), ValidationError)
    assert.throws(() => upsertCharacter('bad\u0000key', {}), ValidationError)
    assert.throws(() => upsertCharacter('__proto__', {}), ValidationError)
    assert.throws(() => upsertCharacter('ws:ok', null), ValidationError)
    assert.throws(() => upsertCharacter('ws:ok', { displayName: 42 }), ValidationError)
    assert.throws(() => upsertCharacter('ws:ok', { accentColor: 'blue' }), ValidationError)
    assert.throws(() => upsertCharacter('ws:ok', { accentColor: '#123' }), ValidationError)
    assert.throws(() => upsertCharacter('ws:ok', { patternIndex: -1 }), ValidationError)
    assert.throws(() => upsertCharacter('ws:ok', { patternIndex: 6 }), ValidationError)
    assert.throws(() => upsertCharacter('ws:ok', { patternIndex: 1.5 }), ValidationError)

    const afterDelete = deleteCharacter('ws:repo-alpha')
    assert.deepEqual(afterDelete, {})
    assert.deepEqual(readState().characters, {})
  })

  it('validates, persists, and clears character avatarDataUrl', () => {
    const pngUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
    const webpUrl = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA='
    const jpegUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP=='

    // Valid PNG, WebP, and JPEG data URLs persist cleanly (with surrounding whitespace trimmed).
    const withPng = upsertCharacter('ws:avatar', { displayName: 'Hoshino', avatarDataUrl: `  ${pngUrl}  ` })
    assert.equal(withPng['ws:avatar'].avatarDataUrl, pngUrl)
    assert.equal(readState().characters['ws:avatar'].avatarDataUrl, pngUrl)

    const withWebp = upsertCharacter('ws:avatar', { displayName: 'Hoshino', avatarDataUrl: webpUrl })
    assert.equal(withWebp['ws:avatar'].avatarDataUrl, webpUrl)
    assert.equal(readState().characters['ws:avatar'].avatarDataUrl, webpUrl)

    const withJpeg = upsertCharacter('ws:avatar', { displayName: 'Hoshino', avatarDataUrl: jpegUrl })
    assert.equal(withJpeg['ws:avatar'].avatarDataUrl, jpegUrl)
    assert.equal(readState().characters['ws:avatar'].avatarDataUrl, jpegUrl)

    // Empty string clears avatarDataUrl.
    const clearedEmpty = upsertCharacter('ws:avatar', { displayName: 'Hoshino', avatarDataUrl: '' })
    assert.equal(Object.hasOwn(clearedEmpty['ws:avatar'], 'avatarDataUrl'), false)
    assert.equal(readState().characters['ws:avatar'].avatarDataUrl, undefined)

    // Re-set then clear by omitting avatarDataUrl.
    upsertCharacter('ws:avatar', { displayName: 'Hoshino', avatarDataUrl: pngUrl })
    assert.equal(readState().characters['ws:avatar'].avatarDataUrl, pngUrl)
    const clearedOmitted = upsertCharacter('ws:avatar', { displayName: 'Hoshino' })
    assert.equal(Object.hasOwn(clearedOmitted['ws:avatar'], 'avatarDataUrl'), false)
    assert.equal(readState().characters['ws:avatar'].avatarDataUrl, undefined)

    // Exact 32,000-character limit succeeds; >32,000 throws ValidationError.
    const prefix = 'data:image/png;base64,'
    const exactMax = prefix + 'A'.repeat(32_000 - prefix.length)
    assert.equal(exactMax.length, 32_000)
    assert.equal(upsertCharacter('ws:avatar', { avatarDataUrl: exactMax })['ws:avatar'].avatarDataUrl, exactMax)
    const overMax = prefix + 'A'.repeat(32_001 - prefix.length)
    assert.equal(overMax.length, 32_001)
    assert.throws(() => upsertCharacter('ws:avatar', { avatarDataUrl: overMax }), ValidationError)

    // Disallowed MIME types, URIs, and non-strings are rejected.
    assert.throws(
      () => upsertCharacter('ws:avatar', { avatarDataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' }),
      ValidationError,
    )
    assert.throws(() => upsertCharacter('ws:avatar', { avatarDataUrl: 'javascript:alert(1)' }), ValidationError)
    assert.throws(() => upsertCharacter('ws:avatar', { avatarDataUrl: 12345 }), ValidationError)
    assert.throws(() => upsertCharacter('ws:avatar', { avatarDataUrl: { url: pngUrl } }), ValidationError)
    assert.throws(() => upsertCharacter('ws:avatar', { avatarDataUrl: 'data:image/png;utf8,notbase64' }), ValidationError)
  })

  it('caps stored character profiles at 200', () => {
    for (let i = 0; i < 200; i += 1) {
      upsertCharacter(`ws:${i}`, { displayName: `Student ${i}`, patternIndex: i % 6 })
    }
    assert.equal(Object.keys(readState().characters).length, 200)

    // Updating an existing profile at capacity succeeds.
    const updated = upsertCharacter('ws:0', { displayName: 'Updated Student 0' })
    assert.equal(updated['ws:0'].displayName, 'Updated Student 0')

    // Adding a 201st distinct workspaceKey fails.
    assert.throws(() => upsertCharacter('ws:200', { displayName: 'Overflow' }), ValidationError)
    assert.equal(Object.keys(readState().characters).length, 200)
  })

  it('falls back cleanly if persisted JSON is corrupted', () => {
    const root = resolveStorageRoot()
    upsertCharacter('ws:valid', { displayName: 'Valid' })
    writeFileSync(join(root, 'state.json'), '{not-valid-json', 'utf8')
    assert.deepEqual(readState(), { config: DEFAULT_CONFIG, characters: {} })
  })

  it('lists and safely reads local avatar files while blocking traversal and svg', () => {
    const initial = listLocalAvatars()
    assert.equal(initial.dir, resolveAvatarsDir())
    assert.deepEqual(initial.items, [])

    const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
    const webpBytes = Buffer.from('RIFF1234WEBP')
    writeFileSync(join(initial.dir, 'arona.png'), pngBytes)
    writeFileSync(join(initial.dir, 'shiroko.webp'), webpBytes)
    writeFileSync(join(initial.dir, 'evil.svg'), '<svg></svg>', 'utf8')

    const listed = listLocalAvatars()
    assert.deepEqual(
      listed.items.map((item) => ({ fileName: item.fileName, label: item.label, mimeType: item.mimeType })),
      [
        { fileName: 'arona.png', label: 'arona', mimeType: 'image/png' },
        { fileName: 'shiroko.webp', label: 'shiroko', mimeType: 'image/webp' },
      ],
    )

    const file = readLocalAvatarFile('arona.png')
    assert.equal(file.mimeType, 'image/png')
    assert.deepEqual(file.buffer, pngBytes)

    assert.throws(() => readLocalAvatarFile('../state.json'), ValidationError)
    assert.throws(() => readLocalAvatarFile('sub/arona.png'), ValidationError)
    assert.throws(() => readLocalAvatarFile('evil.svg'), ValidationError)
    assert.throws(() => readLocalAvatarFile('missing.png'), ValidationError)
  })
})

describe('host routes, settings, and plugin apply', () => {
  it('registers guarded API routes, handles CRUD, rejects bad payloads, and disposes cleanly', async () => {
    const routes = new Map()
    const cleanups = []
    let disposedCount = 0
    let settingsConfig = null

    const ctx = {
      fiber: { id: 'test-fiber' },
      get: () => undefined,
      effect(cb) {
        const cleanup = cb()
        if (typeof cleanup === 'function') cleanups.push(cleanup)
      },
      inject(deps, cb) {
        if (deps.includes('webServer')) {
          cb({
            effect: (fn) => {
              const cleanup = fn()
              if (typeof cleanup === 'function') cleanups.push(cleanup)
            },
            webServer: {
              register(route) {
                routes.set(route.path, route)
                return () => {
                  disposedCount += 1
                  routes.delete(route.path)
                }
              },
            },
          })
        }
        if (deps.includes('settings')) {
          cb({
            effect: (fn) => {
              const cleanup = fn()
              if (typeof cleanup === 'function') cleanups.push(cleanup)
            },
            settings: {
              configure(opts) {
                settingsConfig = opts
              },
            },
          })
        }
      },
    }

    assert.equal(name, PACKAGE_NAME)
    apply(ctx)
    assert.deepEqual(settingsConfig, { auto: false })
    if (Config !== undefined) {
      assert.equal(Config.dict?.themeMode?.meta?.volatile, true)
    }

    const stateRoute = routes.get(`/${API_BASE}/state`)
    const configRoute = routes.get(`/${API_BASE}/config`)
    const charactersRoute = routes.get(`/${API_BASE}/characters`)
    const avatarsRoute = routes.get(`/${API_BASE}/avatars`)
    const avatarFileRoute = routes.get(`/${API_BASE}/avatars/file`)
    assert.ok(stateRoute && configRoute && charactersRoute && avatarsRoute && avatarFileRoute)

    // 1. GET state
    {
      const res = createMockResponse()
      stateRoute.handler(createMockRequest({ method: 'GET', url: `/${API_BASE}/state` }), res)
      await res.waitFinish()
      assert.equal(res.status, 200)
      assert.deepEqual(res.json(), { ok: true, config: DEFAULT_CONFIG, characters: {} })
    }

    // 2. PUT config
    {
      const res = createMockResponse()
      configRoute.handler(
        createMockRequest({
          method: 'PUT',
          url: `/${API_BASE}/config`,
          body: { themeMode: 'schale-night', enabled: false },
        }),
        res,
      )
      await res.waitFinish()
      assert.equal(res.status, 200)
      assert.equal(res.json().config.themeMode, 'schale-night')
      assert.equal(res.json().config.enabled, false)
    }

    // 3. PUT config invalid payload -> 400
    {
      const res = createMockResponse()
      configRoute.handler(
        createMockRequest({
          method: 'PUT',
          url: `/${API_BASE}/config`,
          body: { themeMode: 'bogus' },
        }),
        res,
      )
      await res.waitFinish()
      assert.equal(res.status, 400)
      assert.equal(res.json().ok, false)
    }

    // 4. PUT config oversized body (> 96 KiB) -> 413
    {
      const res = createMockResponse()
      configRoute.handler(
        createMockRequest({
          method: 'PUT',
          url: `/${API_BASE}/config`,
          body: 'x'.repeat(96 * 1024 + 10),
        }),
        res,
      )
      await res.waitFinish()
      assert.equal(res.status, 413)
    }

    // 5. PUT characters
    {
      const res = createMockResponse()
      charactersRoute.handler(
        createMockRequest({
          method: 'PUT',
          url: `/${API_BASE}/characters`,
          body: {
            workspaceKey: 'ws:arona',
            profile: { displayName: 'Arona<script>', clubTag: 'Schale', accentColor: '#38BDF8', patternIndex: 2 },
          },
        }),
        res,
      )
      await res.waitFinish()
      assert.equal(res.status, 200)
      assert.equal(res.json().characters['ws:arona'].displayName, 'Aronascript')
    }

    // 6. DELETE characters via query param
    {
      const res = createMockResponse()
      charactersRoute.handler(
        createMockRequest({
          method: 'DELETE',
          url: `/${API_BASE}/characters?workspaceKey=${encodeURIComponent('ws:arona')}`,
        }),
        res,
      )
      await res.waitFinish()
      assert.equal(res.status, 200)
      assert.deepEqual(res.json().characters, {})
    }

    // 7. DELETE characters via JSON body
    upsertCharacter('ws:plana', { displayName: 'Plana' })
    {
      const res = createMockResponse()
      charactersRoute.handler(
        createMockRequest({
          method: 'DELETE',
          url: `/${API_BASE}/characters`,
          body: { workspaceKey: 'ws:plana' },
        }),
        res,
      )
      await res.waitFinish()
      assert.equal(res.status, 200)
      assert.deepEqual(res.json().characters, {})
    }

    // 8. Fence check: non-loopback or non-owner peer -> 403, wrong method -> 405
    {
      const resNonLoopback = createMockResponse()
      stateRoute.handler(
        createMockRequest({ method: 'GET', url: `/${API_BASE}/state`, remoteAddress: '192.168.1.10' }),
        resNonLoopback,
      )
      await resNonLoopback.waitFinish()
      assert.equal(resNonLoopback.status, 403)

      const resNonOwner = createMockResponse()
      stateRoute.handler(createMockRequest({ method: 'GET', url: `/${API_BASE}/state` }), resNonOwner, {
        principal: { kind: 'guest' },
      })
      await resNonOwner.waitFinish()
      assert.equal(resNonOwner.status, 403)

      const resMethod = createMockResponse()
      stateRoute.handler(createMockRequest({ method: 'POST', url: `/${API_BASE}/state` }), resMethod)
      await resMethod.waitFinish()
      assert.equal(resMethod.status, 405)
    }

    // 9. Local avatar gallery routes: list, binary serve, traversal 400, missing 404, non-loopback 403, POST 405
    {
      const avatarsDir = resolveAvatarsDir()
      listLocalAvatars()
      const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])
      writeFileSync(join(avatarsDir, 'hoshino.png'), pngBytes)

      const resList = createMockResponse()
      avatarsRoute.handler(createMockRequest({ method: 'GET', url: `/${API_BASE}/avatars` }), resList)
      await resList.waitFinish()
      assert.equal(resList.status, 200)
      assert.equal(resList.json().items.length, 1)
      assert.equal(resList.json().items[0].fileName, 'hoshino.png')

      const resFile = createMockResponse()
      avatarFileRoute.handler(
        createMockRequest({ method: 'GET', url: `/${API_BASE}/avatars/file?name=hoshino.png` }),
        resFile,
      )
      await resFile.waitFinish()
      assert.equal(resFile.status, 200)
      assert.equal(resFile.headers['content-type'], 'image/png')
      assert.equal(resFile.headers['x-content-type-options'], 'nosniff')
      assert.deepEqual(resFile.buffer(), pngBytes)

      const resTraversal = createMockResponse()
      avatarFileRoute.handler(
        createMockRequest({ method: 'GET', url: `/${API_BASE}/avatars/file?name=..%2Fstate.json` }),
        resTraversal,
      )
      await resTraversal.waitFinish()
      assert.equal(resTraversal.status, 400)

      const resMissing = createMockResponse()
      avatarFileRoute.handler(
        createMockRequest({ method: 'GET', url: `/${API_BASE}/avatars/file?name=nobody.png` }),
        resMissing,
      )
      await resMissing.waitFinish()
      assert.equal(resMissing.status, 404)

      const resNonLoopback = createMockResponse()
      avatarsRoute.handler(
        createMockRequest({ method: 'GET', url: `/${API_BASE}/avatars`, remoteAddress: '10.0.0.5' }),
        resNonLoopback,
      )
      await resNonLoopback.waitFinish()
      assert.equal(resNonLoopback.status, 403)

      const resPost = createMockResponse()
      avatarsRoute.handler(createMockRequest({ method: 'POST', url: `/${API_BASE}/avatars` }), resPost)
      await resPost.waitFinish()
      assert.equal(resPost.status, 405)
    }

    // 10. Clean teardown via disposers
    for (const cleanup of cleanups) cleanup()
    assert.equal(disposedCount, 5)
    assert.equal(routes.size, 0)
  })

  it('registerRoutes returns a disposer when no effect helper exists', () => {
    const registered = []
    const dispose = registerRoutes(
      {},
      {
        webServer: {
          register(route) {
            registered.push(route.path)
            return () => registered.pop()
          },
        },
      },
    )
    assert.equal(registered.length, 5)
    assert.equal(typeof dispose, 'function')
    dispose()
    assert.equal(registered.length, 0)
  })
})

describe('host boot splash injection', () => {
  it('builds safe Daylight and Schale Night splash injections without closing style/script tags', () => {
    const daylightRows = buildBootSplashInjections('daylight')
    assert.equal(daylightRows.length, 2)
    assert.equal(daylightRows[0].kind, 'style')
    assert.equal(daylightRows[1].kind, 'script')
    assert.equal(daylightRows[1].placement, 'body')
    assert.ok(daylightRows[0].text.startsWith(BOOT_SPLASH_MARKER))
    assert.ok(daylightRows[0].text.includes('#mt-boot-splash'))
    assert.ok(daylightRows[1].text.includes('mt-boot-splash'))
    assert.ok(daylightRows[1].text.includes('\\u003csvg'))
    assert.equal(/<\/style/i.test(daylightRows[0].text), false)
    assert.equal(/<\/script/i.test(daylightRows[1].text), false)

    const nightRows = buildBootSplashInjections('schale-night')
    assert.equal(nightRows.length, 2)
    assert.ok(nightRows[1].text.includes('const MODE = "schale-night"'))
  })

  it('registers webserver/index-inject listener that respects enabled and themeMode and disposes cleanly', () => {
    const listeners = new Map()
    const effects = []
    const ctx = {
      on(event, listener) {
        listeners.set(event, listener)
        return () => {
          listeners.delete(event)
        }
      },
      effect(fn) {
        effects.push(fn())
      },
      inject(_deps, cb) {
        cb({ webServer: { register: () => () => {} } })
      },
    }

    apply(ctx)
    const injectListener = listeners.get('webserver/index-inject')
    assert.equal(typeof injectListener, 'function')

    // Default enabled: true, daylight
    const tableDefault = []
    injectListener(tableDefault)
    assert.equal(tableDefault.length, 2)
    assert.ok(tableDefault[1].text.includes('const MODE = "daylight"'))

    // Switched to schale-night
    writeConfig({ themeMode: 'schale-night' })
    const tableNight = []
    injectListener(tableNight)
    assert.equal(tableNight.length, 2)
    assert.ok(tableNight[1].text.includes('const MODE = "schale-night"'))

    // Disabled -> zero rows pushed
    writeConfig({ enabled: false })
    const tableDisabled = []
    injectListener(tableDisabled)
    assert.equal(tableDisabled.length, 0)

    // Clean teardown removes listener
    for (const cleanup of effects) {
      if (typeof cleanup === 'function') cleanup()
    }
    assert.equal(listeners.has('webserver/index-inject'), false)
  })
})
