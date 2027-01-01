import { spawn } from 'node:child_process'
import {
  copyFileSync,
  mkdirSync,
  readdirSync,
  readFileSync,
  renameSync,
  rmSync,
  statSync,
  writeFileSync,
} from 'node:fs'
import { homedir } from 'node:os'
import { basename, extname, join, resolve, sep } from 'node:path'
import {
  DEFAULT_CONFIG,
  PACKAGE_NAME,
  type AcademyAccent,
  type AssistantBubbleMode,
  type CharacterStoreMap,
  type MomoTalkConfig,
  type MomoTalkStateSnapshot,
  type NotificationSoundMode,
  type RailMode,
  type ThemeMode,
  type UserBubbleColor,
  type WorkspaceCharacterProfile,
} from '../shared/types.ts'

export type IndexInjectionPlacement = 'head' | 'body'

export type IndexInjectionLike =
  | { kind: 'global'; name: string; value: unknown }
  | { kind: 'script'; placement: IndexInjectionPlacement; text: string }
  | { kind: 'script-src'; placement: IndexInjectionPlacement; src: string }
  | { kind: 'script-preload'; src: string }
  | { kind: 'style'; text: string }
  | { kind: 'html'; placement: IndexInjectionPlacement; html: string }

export interface HostContextLike {
  fiber?: unknown
  get?: (key: string) => unknown
  inject?: (deps: string[], callback: (scope: HostScopeLike) => void) => unknown
  on?: (
    event: string,
    listener: (...args: any[]) => unknown,
    options?: { prepend?: boolean },
  ) => (() => void) | void
  effect?: (callback: () => void | (() => void), label?: string) => unknown
  logger?: {
    warn?: (...args: unknown[]) => void
    error?: (...args: unknown[]) => void
  }
}

export interface HostScopeLike {
  webServer?: WebServerLike | null
  settings?: SettingsServiceLike | null
  effect?: (callback: () => void | (() => void), label?: string) => unknown
}

export interface WebServerLike {
  register(route: {
    kind: 'exact' | 'prefix'
    path: string
    handler: (req: any, res: any, peer?: any) => unknown
  }): (() => void) | void
}

export interface SettingsServiceLike {
  configure(options: { auto: boolean }, fiber?: unknown): (() => void) | void
}

export class ValidationError extends Error {
  statusCode: number

  constructor(message: string, statusCode = 400) {
    super(message)
    this.name = 'ValidationError'
    this.statusCode = statusCode
  }
}

const STATE_FILE = 'state.json'
let writeSeq = 0
const MAX_CHARACTERS = 200
const WORKSPACE_KEY_MAX = 300
const DISPLAY_NAME_MAX = 60
const CLUB_TAG_MAX = 40
const BIO_MAX = 120
const GREETING_MAX = 60
const AVATAR_DATA_URL_MAX = 32_000
const WATERMARK_DATA_URL_MAX = 120_000
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/
const RASTER_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g
const UNSAFE_HTML_RE = /[<>]/g
const FORBIDDEN_KEYS = new Set(['__proto__', 'constructor', 'prototype'])

const THEME_MODES: readonly ThemeMode[] = ['auto', 'daylight', 'schale-night']
const RAIL_MODES: readonly RailMode[] = ['rail', 'compact']
const ASSISTANT_BUBBLES: readonly AssistantBubbleMode[] = ['classic-slate', 'clean-card']
const USER_BUBBLES: readonly UserBubbleColor[] = ['sky', 'coral']
const SOUND_MODES: readonly NotificationSoundMode[] = ['all', 'background']
const ACADEMY_ACCENTS: readonly AcademyAccent[] = ['schale', 'millennium', 'trinity', 'abydos', 'gehenna']
const AVATARS_SUBDIR = 'avatars'
const ACADEMIES_SUBDIR = 'academies'
const MAX_LOCAL_AVATARS = 120
const MAX_LOCAL_AVATAR_BYTES = 2 * 1024 * 1024
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a] as const
const COMMUNITY_ACADEMY_BASES = [
  'https://schaledb.com/',
  'https://raw.githubusercontent.com/SchaleDB/SchaleDB/main/',
] as const
const COMMUNITY_ACADEMY_SOURCES: ReadonlyArray<{ id: string; fileName: string; path: string }> = [
  { id: 'schale', fileName: 'schale.png', path: 'images/schale.png' },
  { id: 'millennium', fileName: 'millennium.png', path: 'images/schoolicon/School_Icon_MILLENNIUM_W.png' },
  { id: 'trinity', fileName: 'trinity.png', path: 'images/schoolicon/School_Icon_TRINITY_W.png' },
  { id: 'abydos', fileName: 'abydos.png', path: 'images/schoolicon/School_Icon_ABYDOS_W.png' },
  { id: 'gehenna', fileName: 'gehenna.png', path: 'images/schoolicon/School_Icon_GEHENNA_W.png' },
  { id: 'hyakkiyako', fileName: 'hyakkiyako.png', path: 'images/schoolicon/School_Icon_HYAKKIYAKO_W.png' },
  { id: 'shanhaijing', fileName: 'shanhaijing.png', path: 'images/schoolicon/School_Icon_SHANHAIJING_W.png' },
  { id: 'redwinter', fileName: 'redwinter.png', path: 'images/schoolicon/School_Icon_REDWINTER_W.png' },
  { id: 'valkyrie', fileName: 'valkyrie.png', path: 'images/schoolicon/School_Icon_VALKYRIE_W.png' },
  { id: 'srt', fileName: 'srt.png', path: 'images/schoolicon/School_Icon_SRT_W.png' },
  { id: 'arius', fileName: 'arius.png', path: 'images/schoolicon/School_Icon_ARIUS_W.png' },
]
const LOCAL_AVATAR_MIME_BY_EXT: Readonly<Record<string, 'image/png' | 'image/jpeg' | 'image/webp'>> = {
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
}

export interface LocalAvatarFileEntry {
  fileName: string
  label: string
  bytes: number
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp'
}

export interface LocalAvatarFileData {
  fileName: string
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp'
  buffer: Buffer
}

function normalizeAssistantBubble(value: unknown): AssistantBubbleMode | undefined {
  if (value === 'classic-slate-prose') return 'classic-slate'
  if (typeof value === 'string' && ASSISTANT_BUBBLES.includes(value as AssistantBubbleMode)) {
    return value as AssistantBubbleMode
  }
  return undefined
}

export function isPlainObject(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function resolveStorageRoot(ctx?: HostContextLike): string {
  const resolvePath = ctx?.get?.('dshHomePath')
  if (typeof resolvePath === 'function') {
    const resolved = (resolvePath as (segment: string) => unknown)(PACKAGE_NAME)
    if (typeof resolved === 'string' && resolved.length > 0) return resolved
  }
  const envHome = process.env.DSH_HOME
  const base = typeof envHome === 'string' && envHome.length > 0 ? envHome : join(homedir(), '.dsh')
  return join(base, PACKAGE_NAME)
}

export function resolveAvatarsDir(ctx?: HostContextLike): string {
  return join(resolveStorageRoot(ctx), AVATARS_SUBDIR)
}

export function resolveAcademiesDir(ctx?: HostContextLike): string {
  return join(resolveStorageRoot(ctx), ACADEMIES_SUBDIR)
}

function isPngBuffer(buffer: Buffer): boolean {
  if (buffer.byteLength < PNG_MAGIC.length) return false
  for (let i = 0; i < PNG_MAGIC.length; i += 1) {
    if (buffer[i] !== PNG_MAGIC[i]) return false
  }
  return true
}

function writeBinaryAtomic(targetPath: string, data: Buffer): void {
  const dir = resolve(targetPath, '..')
  mkdirSync(dir, { recursive: true })
  const tmp = `${targetPath}.${process.pid}.${Date.now()}.${++writeSeq}.tmp`
  try {
    writeFileSync(tmp, data)
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        renameSync(tmp, targetPath)
        return
      } catch (err) {
        const code = (err as NodeJS.ErrnoException)?.code
        if (code !== 'EPERM' && code !== 'EBUSY') throw err
        if (attempt === 4) {
          copyFileSync(tmp, targetPath)
          rmSync(tmp, { force: true })
          return
        }
      }
    }
  } catch (error) {
    try {
      rmSync(tmp, { force: true })
    } catch {
      // Ignore cleanup errors on failed write.
    }
    throw error
  }
}

function listLocalImageDir(dir: string): { dir: string; items: LocalAvatarFileEntry[] } {
  try {
    mkdirSync(dir, { recursive: true })
  } catch {
    return { dir, items: [] }
  }

  let entries: string[]
  try {
    entries = readdirSync(dir)
  } catch {
    return { dir, items: [] }
  }

  const items: LocalAvatarFileEntry[] = []
  for (const name of entries) {
    if (name.includes('/') || name.includes('\\') || name.includes('..')) continue
    const mimeType = getLocalAvatarMime(name)
    if (!mimeType) continue
    try {
      const fullPath = join(dir, name)
      const stat = statSync(fullPath)
      if (!stat.isFile() || stat.size < 1 || stat.size > MAX_LOCAL_AVATAR_BYTES) continue
      const ext = extname(name)
      items.push({
        fileName: name,
        label: name.slice(0, name.length - ext.length) || name,
        bytes: stat.size,
        mimeType,
      })
    } catch {
      // Skip unreadable or vanished entries.
    }
  }

  items.sort((a, b) => a.fileName.localeCompare(b.fileName, 'zh-Hans-CN'))
  return {
    dir,
    items: items.slice(0, MAX_LOCAL_AVATARS),
  }
}

function readLocalImageFile(baseDir: string, fileName: unknown): LocalAvatarFileData {
  const { safeName, mimeType } = validateLocalAvatarFileName(fileName)
  const dir = resolve(baseDir)
  const target = resolve(dir, safeName)
  if (!target.startsWith(`${dir}${sep}`)) {
    throw new ValidationError('invalid avatar path', 400)
  }

  let stat: ReturnType<typeof statSync>
  try {
    stat = statSync(target)
  } catch {
    throw new ValidationError('avatar file not found', 404)
  }
  if (!stat.isFile()) {
    throw new ValidationError('avatar file not found', 404)
  }
  if (stat.size < 1 || stat.size > MAX_LOCAL_AVATAR_BYTES) {
    throw new ValidationError('avatar file exceeds size limit (2 MiB)', 413)
  }

  let buffer: Buffer
  try {
    buffer = readFileSync(target)
  } catch {
    throw new ValidationError('avatar file unreadable', 404)
  }
  return {
    fileName: safeName,
    mimeType,
    buffer,
  }
}

function openDirInOs(dir: string): { dir: string; opened: boolean } {
  mkdirSync(dir, { recursive: true })
  if (process.env.DSH_MOMOTALK_NO_OPEN === '1') {
    return { dir, opened: false }
  }
  const cmd =
    process.platform === 'win32'
      ? 'explorer.exe'
      : process.platform === 'darwin'
        ? 'open'
        : 'xdg-open'
  try {
    const child = spawn(cmd, [dir], {
      detached: true,
      stdio: 'ignore',
      windowsHide: true,
    })
    child.on('error', () => {
      // Ignore launcher errors so route still returns directory path cleanly.
    })
    child.unref()
    return { dir, opened: true }
  } catch {
    return { dir, opened: false }
  }
}

function getLocalAvatarMime(fileName: string): 'image/png' | 'image/jpeg' | 'image/webp' | undefined {
  return LOCAL_AVATAR_MIME_BY_EXT[extname(fileName).toLowerCase()]
}

function validateLocalAvatarFileName(fileName: unknown): {
  safeName: string
  mimeType: 'image/png' | 'image/jpeg' | 'image/webp'
} {
  if (typeof fileName !== 'string') {
    throw new ValidationError('avatar file name must be a string', 400)
  }
  const trimmed = fileName.trim()
  if (
    trimmed.length === 0 ||
    trimmed.length > 180 ||
    CONTROL_CHARS_RE.test(trimmed) ||
    trimmed.includes('..') ||
    trimmed.includes('/') ||
    trimmed.includes('\\') ||
    basename(trimmed) !== trimmed
  ) {
    throw new ValidationError('invalid avatar file name', 400)
  }
  const mimeType = getLocalAvatarMime(trimmed)
  if (!mimeType) {
    throw new ValidationError('unsupported avatar format (allowed: png, jpg, jpeg, webp)', 400)
  }
  return { safeName: trimmed, mimeType }
}

export function listLocalAvatars(ctx?: HostContextLike): { dir: string; items: LocalAvatarFileEntry[] } {
  return listLocalImageDir(resolveAvatarsDir(ctx))
}

export function readLocalAvatarFile(fileName: unknown, ctx?: HostContextLike): LocalAvatarFileData {
  return readLocalImageFile(resolveAvatarsDir(ctx), fileName)
}

export function openAvatarsDir(ctx?: HostContextLike): { dir: string; opened: boolean } {
  return openDirInOs(resolveAvatarsDir(ctx))
}

export function listLocalAcademies(ctx?: HostContextLike): { dir: string; items: LocalAvatarFileEntry[] } {
  return listLocalImageDir(resolveAcademiesDir(ctx))
}

export function readLocalAcademyFile(fileName: unknown, ctx?: HostContextLike): LocalAvatarFileData {
  return readLocalImageFile(resolveAcademiesDir(ctx), fileName)
}

export function openAcademiesDir(ctx?: HostContextLike): { dir: string; opened: boolean } {
  return openDirInOs(resolveAcademiesDir(ctx))
}

export interface SyncAcademiesOptions {
  fetchImpl?: typeof fetch
  force?: boolean
  timeoutMs?: number
}

export interface SyncAcademiesResult {
  dir: string
  downloaded: string[]
  skipped: string[]
  failed: Array<{ id: string; fileName: string; error: string }>
  items: LocalAvatarFileEntry[]
}

export async function syncCommunityAcademies(
  ctx?: HostContextLike,
  options: SyncAcademiesOptions = {},
): Promise<SyncAcademiesResult> {
  const dir = resolveAcademiesDir(ctx)
  mkdirSync(dir, { recursive: true })
  const fetchFn = options.fetchImpl ?? globalThis.fetch
  const force = Boolean(options.force)
  const timeoutMs =
    typeof options.timeoutMs === 'number' && Number.isFinite(options.timeoutMs) && options.timeoutMs > 0
      ? options.timeoutMs
      : 12_000

  const downloaded: string[] = []
  const skipped: string[] = []
  const failed: Array<{ id: string; fileName: string; error: string }> = []

  const processItem = async (entry: { id: string; fileName: string; path: string }) => {
    const targetPath = join(dir, entry.fileName)
    if (!force) {
      try {
        const stat = statSync(targetPath)
        if (stat.isFile() && stat.size > 0 && stat.size <= MAX_LOCAL_AVATAR_BYTES) {
          skipped.push(entry.fileName)
          return
        }
      } catch {
        // Not downloaded yet.
      }
    }

    if (typeof fetchFn !== 'function') {
      failed.push({ id: entry.id, fileName: entry.fileName, error: 'fetch unavailable in host runtime' })
      return
    }

    let lastError = 'all sources failed'
    for (const base of COMMUNITY_ACADEMY_BASES) {
      const url = `${base}${entry.path}`
      try {
        const signal =
          typeof AbortSignal !== 'undefined' && typeof AbortSignal.timeout === 'function'
            ? AbortSignal.timeout(timeoutMs)
            : undefined
        const res = await fetchFn(url, {
          method: 'GET',
          headers: { 'user-agent': 'dsh-momotalk-ui/0.1.0' },
          ...(signal ? { signal } : {}),
        })
        if (!res.ok) {
          lastError = `HTTP ${res.status}`
          continue
        }
        const arrayBuf = await res.arrayBuffer()
        const buf = Buffer.from(arrayBuf)
        if (buf.byteLength < 1 || buf.byteLength > MAX_LOCAL_AVATAR_BYTES) {
          lastError = `invalid size (${buf.byteLength} bytes)`
          continue
        }
        if (!isPngBuffer(buf)) {
          lastError = 'response is not a valid PNG file'
          continue
        }
        writeBinaryAtomic(targetPath, buf)
        downloaded.push(entry.fileName)
        return
      } catch (err) {
        lastError = err instanceof Error ? err.message : String(err)
      }
    }

    failed.push({ id: entry.id, fileName: entry.fileName, error: lastError })
  }

  const concurrency = 4
  let cursor = 0
  const workers = Array.from({ length: Math.min(concurrency, COMMUNITY_ACADEMY_SOURCES.length) }, async () => {
    while (cursor < COMMUNITY_ACADEMY_SOURCES.length) {
      const entry = COMMUNITY_ACADEMY_SOURCES[cursor]
      cursor += 1
      await processItem(entry)
    }
  })
  await Promise.all(workers)

  return {
    dir,
    downloaded,
    skipped,
    failed,
    items: listLocalAcademies(ctx).items,
  }
}

function defaultConfigCopy(): MomoTalkConfig {
  return { ...DEFAULT_CONFIG }
}

function sanitizeConfigFromDisk(raw: unknown): MomoTalkConfig {
  const next = defaultConfigCopy()
  if (!isPlainObject(raw)) return next

  if (typeof raw.enabled === 'boolean') next.enabled = raw.enabled
  if (typeof raw.themeMode === 'string' && THEME_MODES.includes(raw.themeMode as ThemeMode)) {
    next.themeMode = raw.themeMode as ThemeMode
  }
  if (typeof raw.railMode === 'string' && RAIL_MODES.includes(raw.railMode as RailMode)) {
    next.railMode = raw.railMode as RailMode
  }
  const normalizedBubble = normalizeAssistantBubble(raw.assistantBubble)
  if (normalizedBubble !== undefined) {
    next.assistantBubble = normalizedBubble
  }
  if (typeof raw.userBubble === 'string' && USER_BUBBLES.includes(raw.userBubble as UserBubbleColor)) {
    next.userBubble = raw.userBubble as UserBubbleColor
  }
  if (typeof raw.showBio === 'boolean') next.showBio = raw.showBio
  if (typeof raw.showClubTag === 'boolean') next.showClubTag = raw.showClubTag
  if (typeof raw.autoRandomAvatar === 'boolean') next.autoRandomAvatar = raw.autoRandomAvatar
  if (typeof raw.soundEnabled === 'boolean') next.soundEnabled = raw.soundEnabled
  if (typeof raw.uiSoundEnabled === 'boolean') next.uiSoundEnabled = raw.uiSoundEnabled
  if (typeof raw.soundMode === 'string' && SOUND_MODES.includes(raw.soundMode as NotificationSoundMode)) {
    next.soundMode = raw.soundMode as NotificationSoundMode
  }
  if (
    typeof raw.soundVolume === 'number' &&
    Number.isFinite(raw.soundVolume)
  ) {
    next.soundVolume = Math.max(0, Math.min(100, Math.round(raw.soundVolume)))
  }
  if (typeof raw.academyAccent === 'string' && ACADEMY_ACCENTS.includes(raw.academyAccent as AcademyAccent)) {
    next.academyAccent = raw.academyAccent as AcademyAccent
  }
  if (typeof raw.watermarkEnabled === 'boolean') next.watermarkEnabled = raw.watermarkEnabled

  return next
}

function validateConfigPatch(patch: unknown): Partial<MomoTalkConfig> {
  if (!isPlainObject(patch)) {
    throw new ValidationError('config patch must be a JSON object')
  }
  const clean: Partial<MomoTalkConfig> = {}

  if (Object.hasOwn(patch, 'enabled') && patch.enabled !== undefined) {
    if (typeof patch.enabled !== 'boolean') throw new ValidationError('enabled must be a boolean')
    clean.enabled = patch.enabled
  }
  if (Object.hasOwn(patch, 'themeMode') && patch.themeMode !== undefined) {
    if (typeof patch.themeMode !== 'string' || !THEME_MODES.includes(patch.themeMode as ThemeMode)) {
      throw new ValidationError(`themeMode must be one of: ${THEME_MODES.join(', ')}`)
    }
    clean.themeMode = patch.themeMode as ThemeMode
  }
  if (Object.hasOwn(patch, 'railMode') && patch.railMode !== undefined) {
    if (typeof patch.railMode !== 'string' || !RAIL_MODES.includes(patch.railMode as RailMode)) {
      throw new ValidationError(`railMode must be one of: ${RAIL_MODES.join(', ')}`)
    }
    clean.railMode = patch.railMode as RailMode
  }
  if (Object.hasOwn(patch, 'assistantBubble') && patch.assistantBubble !== undefined) {
    const normalizedBubble = normalizeAssistantBubble(patch.assistantBubble)
    if (normalizedBubble === undefined) {
      throw new ValidationError(`assistantBubble must be one of: ${ASSISTANT_BUBBLES.join(', ')}`)
    }
    clean.assistantBubble = normalizedBubble
  }
  if (Object.hasOwn(patch, 'userBubble') && patch.userBubble !== undefined) {
    if (typeof patch.userBubble !== 'string' || !USER_BUBBLES.includes(patch.userBubble as UserBubbleColor)) {
      throw new ValidationError(`userBubble must be one of: ${USER_BUBBLES.join(', ')}`)
    }
    clean.userBubble = patch.userBubble as UserBubbleColor
  }
  if (Object.hasOwn(patch, 'showBio') && patch.showBio !== undefined) {
    if (typeof patch.showBio !== 'boolean') throw new ValidationError('showBio must be a boolean')
    clean.showBio = patch.showBio
  }
  if (Object.hasOwn(patch, 'showClubTag') && patch.showClubTag !== undefined) {
    if (typeof patch.showClubTag !== 'boolean') throw new ValidationError('showClubTag must be a boolean')
    clean.showClubTag = patch.showClubTag
  }
  if (Object.hasOwn(patch, 'autoRandomAvatar') && patch.autoRandomAvatar !== undefined) {
    if (typeof patch.autoRandomAvatar !== 'boolean') {
      throw new ValidationError('autoRandomAvatar must be a boolean')
    }
    clean.autoRandomAvatar = patch.autoRandomAvatar
  }
  if (Object.hasOwn(patch, 'soundEnabled') && patch.soundEnabled !== undefined) {
    if (typeof patch.soundEnabled !== 'boolean') {
      throw new ValidationError('soundEnabled must be a boolean')
    }
    clean.soundEnabled = patch.soundEnabled
  }
  if (Object.hasOwn(patch, 'uiSoundEnabled') && patch.uiSoundEnabled !== undefined) {
    if (typeof patch.uiSoundEnabled !== 'boolean') {
      throw new ValidationError('uiSoundEnabled must be a boolean')
    }
    clean.uiSoundEnabled = patch.uiSoundEnabled
  }
  if (Object.hasOwn(patch, 'soundMode') && patch.soundMode !== undefined) {
    if (typeof patch.soundMode !== 'string' || !SOUND_MODES.includes(patch.soundMode as NotificationSoundMode)) {
      throw new ValidationError(`soundMode must be one of: ${SOUND_MODES.join(', ')}`)
    }
    clean.soundMode = patch.soundMode as NotificationSoundMode
  }
  if (Object.hasOwn(patch, 'soundVolume') && patch.soundVolume !== undefined) {
    if (
      typeof patch.soundVolume !== 'number' ||
      !Number.isInteger(patch.soundVolume) ||
      patch.soundVolume < 0 ||
      patch.soundVolume > 100
    ) {
      throw new ValidationError('soundVolume must be an integer between 0 and 100')
    }
    clean.soundVolume = patch.soundVolume
  }
  if (Object.hasOwn(patch, 'academyAccent') && patch.academyAccent !== undefined) {
    if (typeof patch.academyAccent !== 'string' || !ACADEMY_ACCENTS.includes(patch.academyAccent as AcademyAccent)) {
      throw new ValidationError(`academyAccent must be one of: ${ACADEMY_ACCENTS.join(', ')}`)
    }
    clean.academyAccent = patch.academyAccent as AcademyAccent
  }
  if (Object.hasOwn(patch, 'watermarkEnabled') && patch.watermarkEnabled !== undefined) {
    if (typeof patch.watermarkEnabled !== 'boolean') {
      throw new ValidationError('watermarkEnabled must be a boolean')
    }
    clean.watermarkEnabled = patch.watermarkEnabled
  }

  return clean
}

function validateWorkspaceKey(workspaceKey: unknown): string {
  if (typeof workspaceKey !== 'string') {
    throw new ValidationError('workspaceKey must be a string')
  }
  if (CONTROL_CHARS_RE.test(workspaceKey)) {
    throw new ValidationError('workspaceKey must not contain control characters')
  }
  const key = workspaceKey.trim()
  if (key.length === 0 || key.length > WORKSPACE_KEY_MAX) {
    throw new ValidationError(`workspaceKey must be 1..${WORKSPACE_KEY_MAX} characters`)
  }
  if (FORBIDDEN_KEYS.has(key)) {
    throw new ValidationError('invalid workspaceKey')
  }
  return key
}

function sanitizeOptionalText(value: unknown, field: string, maxLen: number): string | undefined {
  if (value === undefined || value === null) return undefined
  if (typeof value !== 'string') {
    throw new ValidationError(`${field} must be a string`)
  }
  const cleaned = value.replace(UNSAFE_HTML_RE, '').replace(CONTROL_CHARS_RE, '').trim().slice(0, maxLen)
  return cleaned.length > 0 ? cleaned : undefined
}

function sanitizeCharacterProfile(key: string, profile: unknown): WorkspaceCharacterProfile {
  if (!isPlainObject(profile)) {
    throw new ValidationError('character profile must be an object')
  }

  const sanitized: WorkspaceCharacterProfile = { workspaceKey: key }

  if (Object.hasOwn(profile, 'displayName')) {
    const displayName = sanitizeOptionalText(profile.displayName, 'displayName', DISPLAY_NAME_MAX)
    if (displayName !== undefined) sanitized.displayName = displayName
  }
  if (Object.hasOwn(profile, 'clubTag')) {
    const clubTag = sanitizeOptionalText(profile.clubTag, 'clubTag', CLUB_TAG_MAX)
    if (clubTag !== undefined) sanitized.clubTag = clubTag
  }
  if (Object.hasOwn(profile, 'bio')) {
    const bio = sanitizeOptionalText(profile.bio, 'bio', BIO_MAX)
    if (bio !== undefined) sanitized.bio = bio
  }
  if (Object.hasOwn(profile, 'greeting')) {
    const greeting = sanitizeOptionalText(profile.greeting, 'greeting', GREETING_MAX)
    if (greeting !== undefined) sanitized.greeting = greeting
  }
  if (Object.hasOwn(profile, 'accentColor') && profile.accentColor !== undefined && profile.accentColor !== null) {
    if (typeof profile.accentColor !== 'string') {
      throw new ValidationError('accentColor must be a #rrggbb hex string')
    }
    const trimmed = profile.accentColor.trim()
    if (trimmed.length > 0) {
      if (!HEX_COLOR_RE.test(trimmed)) {
        throw new ValidationError('accentColor must match /^#[0-9a-fA-F]{6}$/')
      }
      sanitized.accentColor = trimmed
    }
  }
  if (
    Object.hasOwn(profile, 'patternIndex') &&
    profile.patternIndex !== undefined &&
    profile.patternIndex !== null
  ) {
    if (
      typeof profile.patternIndex !== 'number' ||
      !Number.isInteger(profile.patternIndex) ||
      profile.patternIndex < 0 ||
      profile.patternIndex > 5
    ) {
      throw new ValidationError('patternIndex must be an integer between 0 and 5')
    }
    sanitized.patternIndex = profile.patternIndex
  }
  if (
    Object.hasOwn(profile, 'avatarDataUrl') &&
    profile.avatarDataUrl !== undefined &&
    profile.avatarDataUrl !== null
  ) {
    if (typeof profile.avatarDataUrl !== 'string') {
      throw new ValidationError('avatarDataUrl must be a string')
    }
    const trimmed = profile.avatarDataUrl.trim()
    if (trimmed.length > 0) {
      if (trimmed.length > AVATAR_DATA_URL_MAX) {
        throw new ValidationError(`avatarDataUrl must be at most ${AVATAR_DATA_URL_MAX} characters`)
      }
      if (!RASTER_DATA_URL_RE.test(trimmed)) {
        throw new ValidationError('avatarDataUrl must be a base64-encoded png, jpeg, or webp data URL')
      }
      sanitized.avatarDataUrl = trimmed
    }
  }
  if (
    Object.hasOwn(profile, 'avatarFile') &&
    profile.avatarFile !== undefined &&
    profile.avatarFile !== null
  ) {
    if (typeof profile.avatarFile !== 'string') {
      throw new ValidationError('avatarFile must be a string')
    }
    const trimmed = profile.avatarFile.trim()
    if (trimmed.length > 0) {
      const { safeName } = validateLocalAvatarFileName(trimmed)
      sanitized.avatarFile = safeName
    }
  }
  if (
    Object.hasOwn(profile, 'academyIcon') &&
    profile.academyIcon !== undefined &&
    profile.academyIcon !== null
  ) {
    if (typeof profile.academyIcon !== 'string') {
      throw new ValidationError('academyIcon must be a string')
    }
    const trimmed = profile.academyIcon.trim()
    if (trimmed.length > 0) {
      const { safeName } = validateLocalAvatarFileName(trimmed)
      sanitized.academyIcon = safeName
    }
  }
  if (
    Object.hasOwn(profile, 'watermarkDataUrl') &&
    profile.watermarkDataUrl !== undefined &&
    profile.watermarkDataUrl !== null
  ) {
    if (typeof profile.watermarkDataUrl !== 'string') {
      throw new ValidationError('watermarkDataUrl must be a string')
    }
    const trimmed = profile.watermarkDataUrl.trim()
    if (trimmed.length > 0) {
      if (trimmed.length > WATERMARK_DATA_URL_MAX) {
        throw new ValidationError(`watermarkDataUrl must be at most ${WATERMARK_DATA_URL_MAX} characters`)
      }
      if (!RASTER_DATA_URL_RE.test(trimmed)) {
        throw new ValidationError('watermarkDataUrl must be a base64-encoded png, jpeg, or webp data URL')
      }
      sanitized.watermarkDataUrl = trimmed
    }
  }

  return sanitized
}

function sanitizeCharactersFromDisk(raw: unknown): CharacterStoreMap {
  const clean: CharacterStoreMap = {}
  if (!isPlainObject(raw)) return clean

  for (const [rawKey, rawProfile] of Object.entries(raw)) {
    if (Object.keys(clean).length >= MAX_CHARACTERS) break
    try {
      const key = validateWorkspaceKey(rawKey)
      clean[key] = sanitizeCharacterProfile(key, rawProfile)
    } catch {
      // Skip malformed persisted entries so a single bad record never bricks state loading.
    }
  }
  return clean
}

function cloneCharacters(characters: CharacterStoreMap): CharacterStoreMap {
  const copy: CharacterStoreMap = {}
  for (const [key, profile] of Object.entries(characters)) {
    if (!FORBIDDEN_KEYS.has(key)) copy[key] = { ...profile }
  }
  return copy
}

function writeStateAtomic(rootDir: string, state: MomoTalkStateSnapshot): void {
  mkdirSync(rootDir, { recursive: true })
  const target = join(rootDir, STATE_FILE)
  const tmp = `${target}.${process.pid}.${Date.now()}.${++writeSeq}.tmp`
  try {
    writeFileSync(tmp, JSON.stringify(state, null, 2), 'utf8')
    for (let attempt = 0; attempt < 5; attempt += 1) {
      try {
        renameSync(tmp, target)
        return
      } catch (err) {
        const code = (err as NodeJS.ErrnoException)?.code
        if (code !== 'EPERM' && code !== 'EBUSY') throw err
        if (attempt === 4) {
          copyFileSync(tmp, target)
          rmSync(tmp, { force: true })
          return
        }
      }
    }
  } catch (error) {
    try {
      rmSync(tmp, { force: true })
    } catch {
      // Ignore cleanup errors on failed write.
    }
    throw error
  }
}

export function readState(ctx?: HostContextLike): MomoTalkStateSnapshot {
  const rootDir = resolveStorageRoot(ctx)
  const target = join(rootDir, STATE_FILE)
  let rawText: string
  try {
    rawText = readFileSync(target, 'utf8')
  } catch {
    return { config: defaultConfigCopy(), characters: {} }
  }

  try {
    const parsed = JSON.parse(rawText) as unknown
    if (!isPlainObject(parsed)) {
      return { config: defaultConfigCopy(), characters: {} }
    }
    return {
      config: sanitizeConfigFromDisk(parsed.config),
      characters: sanitizeCharactersFromDisk(parsed.characters),
    }
  } catch {
    return { config: defaultConfigCopy(), characters: {} }
  }
}

export function writeConfig(patch: unknown, ctx?: HostContextLike): MomoTalkConfig {
  const validPatch = validateConfigPatch(patch)
  const current = readState(ctx)
  const nextConfig: MomoTalkConfig = {
    ...current.config,
    ...validPatch,
  }
  writeStateAtomic(resolveStorageRoot(ctx), {
    config: nextConfig,
    characters: current.characters,
  })
  return { ...nextConfig }
}

export function upsertCharacter(
  workspaceKey: unknown,
  profile: unknown,
  ctx?: HostContextLike,
): CharacterStoreMap {
  const key = validateWorkspaceKey(workspaceKey)
  const sanitized = sanitizeCharacterProfile(key, profile)
  const current = readState(ctx)
  const exists = Object.hasOwn(current.characters, key)

  if (!exists && Object.keys(current.characters).length >= MAX_CHARACTERS) {
    throw new ValidationError(`character profile limit (${MAX_CHARACTERS}) reached`, 409)
  }

  const nextCharacters = cloneCharacters(current.characters)
  nextCharacters[key] = sanitized

  writeStateAtomic(resolveStorageRoot(ctx), {
    config: current.config,
    characters: nextCharacters,
  })
  return cloneCharacters(nextCharacters)
}

export function deleteCharacter(workspaceKey: unknown, ctx?: HostContextLike): CharacterStoreMap {
  const key = validateWorkspaceKey(workspaceKey)
  const current = readState(ctx)
  const nextCharacters = cloneCharacters(current.characters)

  if (Object.hasOwn(nextCharacters, key)) {
    delete nextCharacters[key]
    writeStateAtomic(resolveStorageRoot(ctx), {
      config: current.config,
      characters: nextCharacters,
    })
  }
  return cloneCharacters(nextCharacters)
}

export function createStorage(ctx?: HostContextLike) {
  return {
    rootDir: () => resolveStorageRoot(ctx),
    avatarsDir: () => resolveAvatarsDir(ctx),
    academiesDir: () => resolveAcademiesDir(ctx),
    readState: () => readState(ctx),
    writeConfig: (patch: unknown) => writeConfig(patch, ctx),
    upsertCharacter: (workspaceKey: unknown, profile: unknown) => upsertCharacter(workspaceKey, profile, ctx),
    deleteCharacter: (workspaceKey: unknown) => deleteCharacter(workspaceKey, ctx),
    listLocalAvatars: () => listLocalAvatars(ctx),
    readLocalAvatarFile: (fileName: unknown) => readLocalAvatarFile(fileName, ctx),
    openAvatarsDir: () => openAvatarsDir(ctx),
    listLocalAcademies: () => listLocalAcademies(ctx),
    readLocalAcademyFile: (fileName: unknown) => readLocalAcademyFile(fileName, ctx),
    openAcademiesDir: () => openAcademiesDir(ctx),
    syncCommunityAcademies: (options?: SyncAcademiesOptions) => syncCommunityAcademies(ctx, options),
  }
}
