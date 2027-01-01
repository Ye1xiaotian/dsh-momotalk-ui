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
  listLocalAcademies,
  listLocalAvatars,
  readLocalAcademyFile,
  readLocalAvatarFile,
  readState,
  resolveAcademiesDir,
  resolveAvatarsDir,
  resolveStorageRoot,
  syncCommunityAcademies,
  upsertCharacter,
  ValidationError,
  writeConfig,
} from '../src/host/storage.ts'

let tempHome = ''
let prevDshHome
let prevNoOpen

beforeEach(() => {
  prevDshHome = process.env.DSH_HOME
  prevNoOpen = process.env.DSH_MOMOTALK_NO_OPEN
  tempHome = mkdtempSync(join(tmpdir(), 'dsh-momotalk-host-test-'))
  process.env.DSH_HOME = tempHome
  process.env.DSH_MOMOTALK_NO_OPEN = '1'
})

afterEach(() => {
  if (prevDshHome === undefined) delete process.env.DSH_HOME
  else process.env.DSH_HOME = prevDshHome
  if (prevNoOpen === undefined) delete process.env.DSH_MOMOTALK_NO_OPEN
  else process.env.DSH_MOMOTALK_NO_OPEN = prevNoOpen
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
      assert.equal(Config.dict?.academyAccent?.meta?.volatile, true)
      assert.equal(Config.dict?.watermarkEnabled?.meta?.volatile, true)
    }

    const stateRoute = routes.get(`/${API_BASE}/state`)
    const configRoute = routes.get(`/${API_BASE}/config`)
    const charactersRoute = routes.get(`/${API_BASE}/characters`)
    const avatarsRoute = routes.get(`/${API_BASE}/avatars`)
    const avatarFileRoute = routes.get(`/${API_BASE}/avatars/file`)
    const avatarsOpenDirRoute = routes.get(`/${API_BASE}/avatars/open-dir`)
    assert.ok(
      stateRoute && configRoute && charactersRoute && avatarsRoute && avatarFileRoute && avatarsOpenDirRoute,
    )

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

    // 4. PUT config oversized body (> 256 KiB) -> 413
    {
      const res = createMockResponse()
      configRoute.handler(
        createMockRequest({
          method: 'PUT',
          url: `/${API_BASE}/config`,
          body: 'x'.repeat(256 * 1024 + 10),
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

      const resOpenOk = createMockResponse()
      avatarsOpenDirRoute.handler(
        createMockRequest({ method: 'POST', url: `/${API_BASE}/avatars/open-dir` }),
        resOpenOk,
      )
      await resOpenOk.waitFinish()
      assert.equal(resOpenOk.status, 200)
      assert.equal(resOpenOk.json().ok, true)
      assert.equal(resOpenOk.json().dir, avatarsDir)
      assert.equal(resOpenOk.json().opened, false)

      const resOpenGet = createMockResponse()
      avatarsOpenDirRoute.handler(
        createMockRequest({ method: 'GET', url: `/${API_BASE}/avatars/open-dir` }),
        resOpenGet,
      )
      await resOpenGet.waitFinish()
      assert.equal(resOpenGet.status, 405)

      const resOpenRemote = createMockResponse()
      avatarsOpenDirRoute.handler(
        createMockRequest({
          method: 'POST',
          url: `/${API_BASE}/avatars/open-dir`,
          remoteAddress: '10.0.0.5',
        }),
        resOpenRemote,
      )
      await resOpenRemote.waitFinish()
      assert.equal(resOpenRemote.status, 403)
    }

    // 10. Clean teardown via disposers
    for (const cleanup of cleanups) cleanup()
    assert.equal(disposedCount, 10)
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
    assert.equal(registered.length, 10)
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

describe('host sound & auto-random avatar config and avatarFile validation', () => {
  it('validates soundEnabled, soundMode, soundVolume, autoRandomAvatar and avatarFile safety', () => {
    const updated = writeConfig({
      autoRandomAvatar: false,
      soundEnabled: false,
      uiSoundEnabled: false,
      soundMode: 'background',
      soundVolume: 85,
    })
    assert.equal(updated.autoRandomAvatar, false)
    assert.equal(updated.soundEnabled, false)
    assert.equal(updated.uiSoundEnabled, false)
    assert.equal(updated.soundMode, 'background')
    assert.equal(updated.soundVolume, 85)
    assert.equal(readState().config.soundVolume, 85)

    assert.throws(() => writeConfig({ autoRandomAvatar: 'yes' }), ValidationError)
    assert.throws(() => writeConfig({ soundEnabled: 1 }), ValidationError)
    assert.throws(() => writeConfig({ uiSoundEnabled: 'on' }), ValidationError)
    assert.throws(() => writeConfig({ soundMode: 'mute' }), ValidationError)
    assert.throws(() => writeConfig({ soundVolume: -1 }), ValidationError)
    assert.throws(() => writeConfig({ soundVolume: 101 }), ValidationError)
    assert.throws(() => writeConfig({ soundVolume: 50.5 }), ValidationError)

    const chars = upsertCharacter('ws:pool', { displayName: 'Shiroko', avatarFile: 'shiroko.png' })
    assert.equal(chars['ws:pool'].avatarFile, 'shiroko.png')
    assert.equal(readState().characters['ws:pool'].avatarFile, 'shiroko.png')

    const cleared = upsertCharacter('ws:pool', { displayName: 'Shiroko', avatarFile: '' })
    assert.equal(Object.hasOwn(cleared['ws:pool'], 'avatarFile'), false)

    assert.throws(() => upsertCharacter('ws:pool', { avatarFile: '../state.json' }), ValidationError)
    assert.throws(() => upsertCharacter('ws:pool', { avatarFile: 'sub/a.png' }), ValidationError)
    assert.throws(() => upsertCharacter('ws:pool', { avatarFile: 'evil.svg' }), ValidationError)
  })
})

describe('SCHALE Terminal contract: academyAccent, watermarkEnabled, greeting, watermarkDataUrl', () => {
  it('defaults, persists, rejects invalid values, and preserves backward compatibility with legacy state.json', () => {
    assert.equal(DEFAULT_CONFIG.academyAccent, 'schale')
    assert.equal(DEFAULT_CONFIG.watermarkEnabled, false)
    assert.deepEqual(readState().config, DEFAULT_CONFIG)

    // Backward compatibility: older state.json missing new fields or carrying retired surfaceStyle loads cleanly.
    const root = resolveStorageRoot()
    writeConfig({ themeMode: 'schale-night' })
    const legacyConfig = {
      enabled: true,
      themeMode: 'schale-night',
      railMode: 'compact',
      assistantBubble: 'clean-card',
      userBubble: 'coral',
      showBio: false,
      showClubTag: true,
      autoRandomAvatar: false,
      soundEnabled: false,
      soundMode: 'background',
      soundVolume: 42,
      surfaceStyle: 'momotalk-classic',
    }
    writeFileSync(join(root, 'state.json'), JSON.stringify({ config: legacyConfig, characters: {} }), 'utf8')
    const hydratedLegacy = readState().config
    assert.equal(hydratedLegacy.themeMode, 'schale-night')
    assert.equal(hydratedLegacy.railMode, 'compact')
    assert.equal(hydratedLegacy.soundVolume, 42)
    assert.equal(hydratedLegacy.uiSoundEnabled, true)
    assert.equal(hydratedLegacy.academyAccent, 'schale')
    assert.equal(hydratedLegacy.watermarkEnabled, false)
    assert.equal(Object.hasOwn(hydratedLegacy, 'surfaceStyle'), false)

    // Corrupted/invalid values on disk gracefully fall back to defaults.
    writeFileSync(
      join(root, 'state.json'),
      JSON.stringify({
        config: {
          ...legacyConfig,
          academyAccent: 'unknown-academy',
          watermarkEnabled: 'yes',
        },
        characters: {},
      }),
      'utf8',
    )
    const hydratedFallback = readState().config
    assert.equal(hydratedFallback.academyAccent, 'schale')
    assert.equal(hydratedFallback.watermarkEnabled, false)

    // All valid enum & boolean values persist cleanly.
    for (const academyAccent of ['schale', 'millennium', 'trinity', 'abydos', 'gehenna']) {
      const updated = writeConfig({ academyAccent })
      assert.equal(updated.academyAccent, academyAccent)
      assert.equal(readState().config.academyAccent, academyAccent)
    }
    assert.equal(writeConfig({ watermarkEnabled: true }).watermarkEnabled, true)
    assert.equal(readState().config.watermarkEnabled, true)
    assert.equal(writeConfig({ watermarkEnabled: false }).watermarkEnabled, false)
    assert.equal(readState().config.watermarkEnabled, false)

    // Invalid enum / type values throw ValidationError with statusCode 400.
    const expect400 = (fn) => {
      assert.throws(fn, (err) => err instanceof ValidationError && err.statusCode === 400)
    }
    expect400(() => writeConfig({ academyAccent: 'valkyrie' }))
    expect400(() => writeConfig({ academyAccent: null }))
    expect400(() => writeConfig({ watermarkEnabled: 'true' }))
    expect400(() => writeConfig({ watermarkEnabled: 1 }))
  })

  it('sanitizes, caps, persists, clears, and validates character greeting', () => {
    const longGreeting = 'G'.repeat(85)
    const saved = upsertCharacter('ws:greeting', {
      displayName: 'Arona',
      greeting: `  <img src=x>${longGreeting}\u0007\n\u001b  `,
    })['ws:greeting']
    assert.ok(saved.greeting)
    assert.equal(saved.greeting.includes('<'), false)
    assert.equal(saved.greeting.includes('>'), false)
    assert.equal(saved.greeting.includes('\u0007'), false)
    assert.equal(saved.greeting.includes('\n'), false)
    assert.equal(saved.greeting.includes('\u001b'), false)
    assert.equal(saved.greeting.length, 60)
    assert.equal(readState().characters['ws:greeting'].greeting, saved.greeting)

    const exactGreeting = upsertCharacter('ws:greeting', {
      displayName: 'Arona',
      greeting: '  おはよう、先生！今日もよろしくお願いします。  ',
    })['ws:greeting']
    assert.equal(exactGreeting.greeting, 'おはよう、先生！今日もよろしくお願いします。')

    // Empty string clears / omits greeting.
    const clearedEmpty = upsertCharacter('ws:greeting', { displayName: 'Arona', greeting: '' })['ws:greeting']
    assert.equal(Object.hasOwn(clearedEmpty, 'greeting'), false)
    assert.equal(readState().characters['ws:greeting'].greeting, undefined)

    // Whitespace / stripped-only string also clears / omits greeting.
    upsertCharacter('ws:greeting', { displayName: 'Arona', greeting: 'Welcome back, Sensei!' })
    const clearedStripped = upsertCharacter('ws:greeting', {
      displayName: 'Arona',
      greeting: '   <>\u0000\u001f   ',
    })['ws:greeting']
    assert.equal(Object.hasOwn(clearedStripped, 'greeting'), false)

    // Omitting greeting clears it.
    upsertCharacter('ws:greeting', { displayName: 'Arona', greeting: 'Ready for duty.' })
    const clearedOmitted = upsertCharacter('ws:greeting', { displayName: 'Arona' })['ws:greeting']
    assert.equal(Object.hasOwn(clearedOmitted, 'greeting'), false)

    // Non-string greeting throws ValidationError 400.
    assert.throws(
      () => upsertCharacter('ws:greeting', { greeting: 42 }),
      (err) => err instanceof ValidationError && err.statusCode === 400,
    )
    assert.throws(
      () => upsertCharacter('ws:greeting', { greeting: { text: 'hi' } }),
      (err) => err instanceof ValidationError && err.statusCode === 400,
    )
  })

  it('validates, persists, caps at 120_000, rejects SVG/bad formats, and clears watermarkDataUrl', () => {
    const pngUrl =
      'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII='
    const webpUrl = 'data:image/webp;base64,UklGRh4AAABXRUJQVlA4TBEAAAAvAAAAAAfQ//73v/+BiOh/AAA='
    const jpegUrl = 'data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP=='

    // Valid PNG, WebP, and JPEG data URLs persist cleanly (trimmed).
    const withPng = upsertCharacter('ws:wm', { displayName: 'Yuuka', watermarkDataUrl: `  ${pngUrl}  ` })
    assert.equal(withPng['ws:wm'].watermarkDataUrl, pngUrl)
    assert.equal(readState().characters['ws:wm'].watermarkDataUrl, pngUrl)

    const withWebp = upsertCharacter('ws:wm', { displayName: 'Yuuka', watermarkDataUrl: webpUrl })
    assert.equal(withWebp['ws:wm'].watermarkDataUrl, webpUrl)

    const withJpeg = upsertCharacter('ws:wm', { displayName: 'Yuuka', watermarkDataUrl: jpegUrl })
    assert.equal(withJpeg['ws:wm'].watermarkDataUrl, jpegUrl)

    // Empty string and whitespace-only clear/omit watermarkDataUrl.
    const clearedEmpty = upsertCharacter('ws:wm', { displayName: 'Yuuka', watermarkDataUrl: '' })
    assert.equal(Object.hasOwn(clearedEmpty['ws:wm'], 'watermarkDataUrl'), false)
    assert.equal(readState().characters['ws:wm'].watermarkDataUrl, undefined)

    upsertCharacter('ws:wm', { displayName: 'Yuuka', watermarkDataUrl: pngUrl })
    const clearedWhitespace = upsertCharacter('ws:wm', { displayName: 'Yuuka', watermarkDataUrl: '   ' })
    assert.equal(Object.hasOwn(clearedWhitespace['ws:wm'], 'watermarkDataUrl'), false)

    // Omitting watermarkDataUrl clears it.
    upsertCharacter('ws:wm', { displayName: 'Yuuka', watermarkDataUrl: pngUrl })
    const clearedOmitted = upsertCharacter('ws:wm', { displayName: 'Yuuka' })
    assert.equal(Object.hasOwn(clearedOmitted['ws:wm'], 'watermarkDataUrl'), false)

    // Exact 120,000-char limit succeeds; 120,001 throws ValidationError 400.
    const prefix = 'data:image/png;base64,'
    const exactMax = prefix + 'A'.repeat(120_000 - prefix.length)
    assert.equal(exactMax.length, 120_000)
    assert.equal(upsertCharacter('ws:wm', { watermarkDataUrl: exactMax })['ws:wm'].watermarkDataUrl, exactMax)
    assert.equal(readState().characters['ws:wm'].watermarkDataUrl, exactMax)

    const overMax = prefix + 'A'.repeat(120_001 - prefix.length)
    assert.equal(overMax.length, 120_001)
    const expect400 = (fn) => {
      assert.throws(fn, (err) => err instanceof ValidationError && err.statusCode === 400)
    }
    expect400(() => upsertCharacter('ws:wm', { watermarkDataUrl: overMax }))

    // Reject SVG, unsupported MIME, non-base64, JS URIs, and non-strings.
    expect400(() => upsertCharacter('ws:wm', { watermarkDataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=' }))
    expect400(() => upsertCharacter('ws:wm', { watermarkDataUrl: 'data:image/gif;base64,R0lGODlhAQABAAAAACw=' }))
    expect400(() => upsertCharacter('ws:wm', { watermarkDataUrl: 'data:image/png;utf8,notbase64' }))
    expect400(() => upsertCharacter('ws:wm', { watermarkDataUrl: 'javascript:alert(1)' }))
    expect400(() => upsertCharacter('ws:wm', { watermarkDataUrl: 12345 }))
    expect400(() => upsertCharacter('ws:wm', { watermarkDataUrl: { url: pngUrl } }))
  })

  it('routes accept combined avatarDataUrl (32 KB) + watermarkDataUrl (120 KB) and enforce 400/413 limits', async () => {
    const routes = new Map()
    const dispose = registerRoutes(
      {},
      {
        webServer: {
          register(route) {
            routes.set(route.path, route)
            return () => routes.delete(route.path)
          },
        },
      },
    )

    try {
      const configRoute = routes.get(`/${API_BASE}/config`)
      const charactersRoute = routes.get(`/${API_BASE}/characters`)

      // PUT /config with new fields succeeds
      {
        const res = createMockResponse()
        configRoute.handler(
          createMockRequest({
            method: 'PUT',
            url: `/${API_BASE}/config`,
            body: {
              surfaceStyle: 'momotalk-classic',
              academyAccent: 'millennium',
              watermarkEnabled: true,
            },
          }),
          res,
        )
        await res.waitFinish()
        assert.equal(res.status, 200)
        assert.equal(Object.hasOwn(res.json().config, 'surfaceStyle'), false)
        assert.equal(res.json().config.academyAccent, 'millennium')
        assert.equal(res.json().config.watermarkEnabled, true)
      }

      // PUT /config with invalid academyAccent returns 400
      {
        const res = createMockResponse()
        configRoute.handler(
          createMockRequest({
            method: 'PUT',
            url: `/${API_BASE}/config`,
            body: { academyAccent: 'red-winter' },
          }),
          res,
        )
        await res.waitFinish()
        assert.equal(res.status, 400)
        assert.equal(res.json().ok, false)
      }

      // PUT /characters with max avatarDataUrl (32,000) + max watermarkDataUrl (120,000) + greeting succeeds (200)
      const prefix = 'data:image/png;base64,'
      const maxAvatar = prefix + 'A'.repeat(32_000 - prefix.length)
      const maxWatermark = prefix + 'B'.repeat(120_000 - prefix.length)
      {
        const res = createMockResponse()
        charactersRoute.handler(
          createMockRequest({
            method: 'PUT',
            url: `/${API_BASE}/characters`,
            body: {
              workspaceKey: 'ws:schale-combo',
              profile: {
                displayName: 'Arona',
                greeting: '  <b>Welcome, Sensei!</b>  ',
                avatarDataUrl: maxAvatar,
                watermarkDataUrl: maxWatermark,
              },
            },
          }),
          res,
        )
        await res.waitFinish()
        assert.equal(res.status, 200)
        const saved = res.json().characters['ws:schale-combo']
        assert.equal(saved.greeting, 'bWelcome, Sensei!/b')
        assert.equal(saved.avatarDataUrl.length, 32_000)
        assert.equal(saved.watermarkDataUrl.length, 120_000)
      }

      // PUT /characters with SVG watermarkDataUrl returns 400
      {
        const res = createMockResponse()
        charactersRoute.handler(
          createMockRequest({
            method: 'PUT',
            url: `/${API_BASE}/characters`,
            body: {
              workspaceKey: 'ws:schale-bad-wm',
              profile: {
                watermarkDataUrl: 'data:image/svg+xml;base64,PHN2Zz48L3N2Zz4=',
              },
            },
          }),
          res,
        )
        await res.waitFinish()
        assert.equal(res.status, 400)
        assert.equal(res.json().ok, false)
      }

      // PUT /characters > 256 KiB returns 413
      {
        const res = createMockResponse()
        charactersRoute.handler(
          createMockRequest({
            method: 'PUT',
            url: `/${API_BASE}/characters`,
            body: 'y'.repeat(256 * 1024 + 1),
          }),
          res,
        )
        await res.waitFinish()
        assert.equal(res.status, 413)
      }
    } finally {
      dispose?.()
    }
  })
})

describe('local academies library and community sync', () => {
  const pngBytes = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x01])

  it('validates academyIcon field on character profiles and blocks unsafe names/SVG', () => {
    const saved = upsertCharacter('ws:acad', { academyIcon: 'trinity.png' })
    assert.equal(saved['ws:acad'].academyIcon, 'trinity.png')

    assert.throws(() => upsertCharacter('ws:acad-bad1', { academyIcon: '../state.json' }), ValidationError)
    assert.throws(() => upsertCharacter('ws:acad-bad2', { academyIcon: 'hack.svg' }), ValidationError)
    assert.throws(() => upsertCharacter('ws:acad-bad3', { academyIcon: 'a/b.png' }), ValidationError)

    const cleared = upsertCharacter('ws:acad', { academyIcon: '' })
    assert.equal(Object.hasOwn(cleared['ws:acad'], 'academyIcon'), false)
  })

  it('syncs PNGs with fallback mirror, skips existing files, and rejects non-PNG responses', async () => {
    const seenUrls = []
    const first = await syncCommunityAcademies(undefined, {
      fetchImpl: async (url) => {
        seenUrls.push(String(url))
        if (String(url).startsWith('https://schaledb.com/') && String(url).includes('schale.png')) {
          return new Response('not found', { status: 404 })
        }
        if (String(url).includes('ARIUS')) {
          return new Response(Buffer.from('not-a-png'), { status: 200 })
        }
        return new Response(pngBytes, { status: 200 })
      },
    })

    assert.ok(seenUrls.some((u) => u.startsWith('https://raw.githubusercontent.com/SchaleDB/SchaleDB/main/images/schale.png')))
    assert.equal(first.downloaded.length, 10)
    assert.equal(first.failed.length, 1)
    assert.equal(first.failed[0].id, 'arius')
    assert.equal(first.items.length, 10)

    const readBack = readLocalAcademyFile('schale.png')
    assert.equal(readBack.mimeType, 'image/png')
    assert.deepEqual(readBack.buffer, pngBytes)

    // Existing valid files are skipped on subsequent non-forced sync
    const second = await syncCommunityAcademies(undefined, {
      fetchImpl: async (url) => {
        if (String(url).includes('ARIUS')) {
          return new Response(pngBytes, { status: 200 })
        }
        throw new Error('should not re-fetch existing file')
      },
    })
    assert.equal(second.skipped.length, 10)
    assert.deepEqual(second.downloaded, ['arius.png'])
    assert.equal(second.failed.length, 0)
    assert.equal(listLocalAcademies().items.length, 11)
  })

  it('serves academies routes with loopback/method/traversal guards', async () => {
    const routes = new Map()
    const dispose = registerRoutes(
      {},
      {
        webServer: {
          register(route) {
            routes.set(route.path, route)
            return () => routes.delete(route.path)
          },
        },
      },
    )
    try {
      const listRoute = routes.get(`/${API_BASE}/academies`)
      const fileRoute = routes.get(`/${API_BASE}/academies/file`)
      const openDirRoute = routes.get(`/${API_BASE}/academies/open-dir`)
      const syncRoute = routes.get(`/${API_BASE}/academies/sync`)
      assert.ok(listRoute && fileRoute && openDirRoute && syncRoute)

      const dir = resolveAcademiesDir()
      listLocalAcademies()
      writeFileSync(join(dir, 'millennium.png'), pngBytes)

      const resList = createMockResponse()
      listRoute.handler(createMockRequest({ method: 'GET', url: `/${API_BASE}/academies` }), resList)
      await resList.waitFinish()
      assert.equal(resList.status, 200)
      assert.equal(resList.json().items[0].fileName, 'millennium.png')
      assert.ok(resList.json().items[0].url.includes('/academies/file?name=millennium.png'))

      const resFile = createMockResponse()
      fileRoute.handler(
        createMockRequest({ method: 'GET', url: `/${API_BASE}/academies/file?name=millennium.png` }),
        resFile,
      )
      await resFile.waitFinish()
      assert.equal(resFile.status, 200)
      assert.equal(resFile.headers['content-type'], 'image/png')
      assert.equal(resFile.headers['x-content-type-options'], 'nosniff')
      assert.deepEqual(resFile.buffer(), pngBytes)

      const resTraversal = createMockResponse()
      fileRoute.handler(
        createMockRequest({ method: 'GET', url: `/${API_BASE}/academies/file?name=..%2Fstate.json` }),
        resTraversal,
      )
      await resTraversal.waitFinish()
      assert.equal(resTraversal.status, 400)

      const resOpen = createMockResponse()
      openDirRoute.handler(createMockRequest({ method: 'POST', url: `/${API_BASE}/academies/open-dir` }), resOpen)
      await resOpen.waitFinish()
      assert.equal(resOpen.status, 200)
      assert.equal(resOpen.json().dir, dir)
      assert.equal(resOpen.json().opened, false)

      const resSyncRemote = createMockResponse()
      syncRoute.handler(
        createMockRequest({
          method: 'POST',
          url: `/${API_BASE}/academies/sync`,
          remoteAddress: '10.0.0.5',
        }),
        resSyncRemote,
      )
      await resSyncRemote.waitFinish()
      assert.equal(resSyncRemote.status, 403)

      const resSyncGet = createMockResponse()
      syncRoute.handler(createMockRequest({ method: 'GET', url: `/${API_BASE}/academies/sync` }), resSyncGet)
      await resSyncGet.waitFinish()
      assert.equal(resSyncGet.status, 405)
    } finally {
      dispose?.()
    }
  })
})
