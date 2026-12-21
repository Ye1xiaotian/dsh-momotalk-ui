import { API_BASE, PACKAGE_NAME } from '../shared/types.ts'
import {
  createStorage,
  isPlainObject,
  ValidationError,
  type HostContextLike,
  type HostScopeLike,
} from './storage.ts'

const MAX_BODY_BYTES = 256 * 1024
const STATE_PATH = `/${API_BASE}/state`
const CONFIG_PATH = `/${API_BASE}/config`
const CHARACTERS_PATH = `/${API_BASE}/characters`
const AVATARS_PATH = `/${API_BASE}/avatars`
const AVATAR_FILE_PATH = `/${API_BASE}/avatars/file`
const AVATARS_OPEN_DIR_PATH = `/${API_BASE}/avatars/open-dir`
const ACADEMIES_PATH = `/${API_BASE}/academies`
const ACADEMY_FILE_PATH = `/${API_BASE}/academies/file`
const ACADEMIES_OPEN_DIR_PATH = `/${API_BASE}/academies/open-dir`
const ACADEMIES_SYNC_PATH = `/${API_BASE}/academies/sync`

function isLoopbackPeer(address: unknown): boolean {
  if (typeof address !== 'string') return false
  const plain = address.startsWith('::ffff:') ? address.slice('::ffff:'.length) : address
  return plain === '::1' || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(plain)
}

export function refusalOf(ctx: HostContextLike, req: any, peer?: any): number | undefined {
  if (peer !== undefined) {
    if (peer === null || typeof peer !== 'object' || peer.signal?.aborted === true) return 403
    return peer.principal?.kind === 'owner' ? undefined : 403
  }
  const connection = ctx?.get?.('connection') as { requestRejection?: (r: any) => number | undefined } | undefined
  if (typeof connection?.requestRejection === 'function') {
    return connection.requestRejection(req)
  }
  if (!isLoopbackPeer(req?.socket?.remoteAddress)) return 403

  const host = req?.headers?.host
  if (typeof host !== 'string' || host === '' || /[@/?#\\\s]/.test(host) || !URL.canParse(`http://${host}`)) {
    return 403
  }
  const parsedHost = new URL(`http://${host}`)
  if (parsedHost.username !== '' || parsedHost.password !== '' || parsedHost.pathname !== '/') {
    return 403
  }
  const name = parsedHost.hostname
  if (name !== 'localhost' && name !== '[::1]' && !/^127\.\d+\.\d+\.\d+$/.test(name)) {
    return 403
  }

  const site = req?.headers?.['sec-fetch-site']
  if (site !== undefined && site !== 'same-origin' && site !== 'none') return 403

  const origin = req?.headers?.origin
  if (origin === undefined) return undefined
  if (typeof origin !== 'string' || !URL.canParse(origin)) return 403
  return new URL(origin).host === parsedHost.host ? undefined : 403
}

function sendJson(res: any, status: number, payload: unknown, method?: string): void {
  const body = Buffer.from(JSON.stringify(payload))
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'content-length': String(body.byteLength),
    'cache-control': 'no-store',
  })
  res.end(method === 'HEAD' ? undefined : body)
}

function routeFailure(res: any, error: unknown): void {
  if (error instanceof ValidationError) {
    if (!res.headersSent) sendJson(res, error.statusCode, { ok: false, error: error.message })
    return
  }
  if (res.headersSent) res.destroy()
  else sendJson(res, 500, { ok: false, error: error instanceof Error ? error.message : String(error) })
}

function methodRefused(req: any, res: any, methods: readonly string[]): boolean {
  if (typeof req?.method === 'string' && methods.includes(req.method)) return false
  res.writeHead(405, { allow: methods.join(', ') })
  res.end()
  return true
}

function fenceRefused(ctx: HostContextLike, req: any, res: any, peer?: any): boolean {
  const refused = refusalOf(ctx, req, peer)
  if (refused === undefined) return false
  sendJson(res, refused, { ok: false, error: refused === 401 ? 'unauthorized' : 'forbidden' })
  return true
}

function readBoundedBody(
  req: any,
  limit: number,
): Promise<{ ok: true; body: Buffer } | { ok: false; reason: 'overflow' | 'error' }> {
  return new Promise((settle) => {
    const chunks: Buffer[] = []
    let size = 0
    let done = false
    req.on('data', (chunk: unknown) => {
      if (done) return
      const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), 'utf8')
      size += bytes.byteLength
      if (size > limit) {
        done = true
        settle({ ok: false, reason: 'overflow' })
        return
      }
      chunks.push(bytes)
    })
    req.on('end', () => {
      if (done) return
      done = true
      settle({ ok: true, body: Buffer.concat(chunks) })
    })
    req.on('error', () => {
      if (done) return
      done = true
      settle({ ok: false, reason: 'error' })
    })
  })
}

async function readJsonBody(req: any, res: any, limit: number): Promise<{ ok: true; value: unknown } | { ok: false }> {
  const read = await readBoundedBody(req, limit)
  if (!read.ok) {
    if (read.reason === 'overflow') {
      res.once?.('finish', () => req.destroy?.())
      sendJson(res, 413, { ok: false, error: 'request body too large' })
    } else if (!res.headersSent) {
      sendJson(res, 400, { ok: false, error: 'request body unreadable' })
    }
    return { ok: false }
  }
  try {
    return { ok: true, value: JSON.parse(read.body.toString('utf8')) }
  } catch {
    sendJson(res, 400, { ok: false, error: 'request body is not JSON' })
    return { ok: false }
  }
}

export function registerRoutes(ctx: HostContextLike, scope: HostScopeLike): (() => void) | void {
  const storage = createStorage(ctx)
  const report = (message: string, error: unknown) =>
    ctx.logger?.warn?.(`${PACKAGE_NAME}: ${message}: ${error instanceof Error ? error.message : String(error)}`)

  const attach = () => {
    const server = scope?.webServer
    if (server === undefined || server === null) {
      report(
        'web server unavailable',
        new Error('the host carries no webServer service, so no route of this plugin is registered'),
      )
      return undefined
    }

    const disposers: Array<() => void> = []
    const register = (
      label: string,
      path: string,
      methods: readonly string[],
      handle: (req: any, res: any) => void | Promise<void>,
    ) => {
      try {
        const dispose = server.register({
          kind: 'exact',
          path,
          handler: (req: any, res: any, peer?: any) => {
            if (methodRefused(req, res, methods)) return
            if (fenceRefused(ctx, req, res, peer)) return
            void Promise.resolve(handle(req, res)).catch((error) => routeFailure(res, error))
          },
        })
        if (typeof dispose === 'function') disposers.push(dispose)
      } catch (error) {
        report(`${label} route unavailable`, error)
      }
    }

    register('state', STATE_PATH, ['GET', 'HEAD'], (req, res) => {
      const snapshot = storage.readState()
      sendJson(res, 200, { ok: true, config: snapshot.config, characters: snapshot.characters }, req.method)
    })

    register('config', CONFIG_PATH, ['PUT'], async (req, res) => {
      const parsed = await readJsonBody(req, res, MAX_BODY_BYTES)
      if (!parsed.ok) return
      const config = storage.writeConfig(parsed.value)
      sendJson(res, 200, { ok: true, config })
    })

    register('characters', CHARACTERS_PATH, ['PUT', 'DELETE'], async (req, res) => {
      if (req.method === 'PUT') {
        const parsed = await readJsonBody(req, res, MAX_BODY_BYTES)
        if (!parsed.ok) return
        if (!isPlainObject(parsed.value)) {
          throw new ValidationError('request body must be a JSON object')
        }
        const characters = storage.upsertCharacter(parsed.value.workspaceKey, parsed.value.profile)
        sendJson(res, 200, { ok: true, characters })
        return
      }

      const params = new URL(req.url ?? '/', 'http://local').searchParams
      const queryKey = params.get('workspaceKey')
      let workspaceKey: unknown = queryKey
      if (queryKey === null) {
        const parsed = await readJsonBody(req, res, MAX_BODY_BYTES)
        if (!parsed.ok) return
        if (!isPlainObject(parsed.value)) {
          throw new ValidationError('request body must be a JSON object')
        }
        workspaceKey = parsed.value.workspaceKey
      }

      const characters = storage.deleteCharacter(workspaceKey)
      sendJson(res, 200, { ok: true, characters })
    })

    register('avatars', AVATARS_PATH, ['GET', 'HEAD'], (req, res) => {
      const { dir, items } = storage.listLocalAvatars()
      sendJson(
        res,
        200,
        {
          ok: true,
          dir,
          items: items.map((item) => ({
            fileName: item.fileName,
            label: item.label,
            bytes: item.bytes,
            url: `${AVATAR_FILE_PATH}?name=${encodeURIComponent(item.fileName)}`,
          })),
        },
        req.method,
      )
    })

    register('avatar-file', AVATAR_FILE_PATH, ['GET', 'HEAD'], async (req, res) => {
      const params = new URL(req.url ?? '/', 'http://local').searchParams
      const name = params.get('name')
      const file = storage.readLocalAvatarFile(name)
      res.writeHead(200, {
        'content-type': file.mimeType,
        'content-length': String(file.buffer.byteLength),
        'cache-control': 'private, max-age=300',
        'x-content-type-options': 'nosniff',
      })
      res.end(req.method === 'HEAD' ? undefined : file.buffer)
    })

    register('avatars-open-dir', AVATARS_OPEN_DIR_PATH, ['POST'], (_req, res) => {
      const result = storage.openAvatarsDir()
      sendJson(res, 200, { ok: true, ...result })
    })

    register('academies', ACADEMIES_PATH, ['GET', 'HEAD'], (req, res) => {
      const { dir, items } = storage.listLocalAcademies()
      sendJson(
        res,
        200,
        {
          ok: true,
          dir,
          items: items.map((item) => ({
            fileName: item.fileName,
            label: item.label,
            bytes: item.bytes,
            url: `${ACADEMY_FILE_PATH}?name=${encodeURIComponent(item.fileName)}`,
          })),
        },
        req.method,
      )
    })

    register('academy-file', ACADEMY_FILE_PATH, ['GET', 'HEAD'], async (req, res) => {
      const params = new URL(req.url ?? '/', 'http://local').searchParams
      const name = params.get('name')
      const file = storage.readLocalAcademyFile(name)
      res.writeHead(200, {
        'content-type': file.mimeType,
        'content-length': String(file.buffer.byteLength),
        'cache-control': 'private, max-age=300',
        'x-content-type-options': 'nosniff',
      })
      res.end(req.method === 'HEAD' ? undefined : file.buffer)
    })

    register('academies-open-dir', ACADEMIES_OPEN_DIR_PATH, ['POST'], (_req, res) => {
      const result = storage.openAcademiesDir()
      sendJson(res, 200, { ok: true, ...result })
    })

    register('academies-sync', ACADEMIES_SYNC_PATH, ['POST'], async (req, res) => {
      let force = false
      const read = await readBoundedBody(req, MAX_BODY_BYTES)
      if (!read.ok) {
        if (read.reason === 'overflow') {
          res.once?.('finish', () => req.destroy?.())
          sendJson(res, 413, { ok: false, error: 'request body too large' })
        } else if (!res.headersSent) {
          sendJson(res, 400, { ok: false, error: 'request body unreadable' })
        }
        return
      }
      if (read.body.byteLength > 0) {
        try {
          const parsed: unknown = JSON.parse(read.body.toString('utf8'))
          if (isPlainObject(parsed) && typeof parsed.force === 'boolean') {
            force = parsed.force
          }
        } catch {
          sendJson(res, 400, { ok: false, error: 'request body is not JSON' })
          return
        }
      }
      const result = await storage.syncCommunityAcademies({ force })
      sendJson(res, 200, {
        ok: true,
        dir: result.dir,
        downloaded: result.downloaded,
        skipped: result.skipped,
        failed: result.failed,
        items: result.items.map((item) => ({
          fileName: item.fileName,
          label: item.label,
          bytes: item.bytes,
          url: `${ACADEMY_FILE_PATH}?name=${encodeURIComponent(item.fileName)}`,
        })),
      })
    })

    return () => {
      for (const dispose of disposers) {
        try {
          dispose()
        } catch (error) {
          report('route disposal failed', error)
        }
      }
    }
  }

  const effectFn =
    typeof scope?.effect === 'function'
      ? scope.effect.bind(scope)
      : typeof ctx?.effect === 'function'
        ? ctx.effect.bind(ctx)
        : undefined

  if (effectFn) {
    effectFn(attach, `${PACKAGE_NAME}: host routes`)
    return undefined
  }
  return attach()
}
