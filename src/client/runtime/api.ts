import {
  API_BASE,
  DEFAULT_CONFIG,
  type AcademyAccent,
  type AssistantBubbleMode,
  type CharacterStoreMap,
  type LocalAcademyLibraryItem,
  type LocalAcademyLibraryResponse,
  type LocalAvatarLibraryItem,
  type LocalAvatarLibraryResponse,
  type MomoTalkConfig,
  type MomoTalkStateSnapshot,
  type NotificationSoundMode,
  type RailMode,
  type SyncAcademiesResponse,
  type ThemeMode,
  type UserBubbleColor,
  type WorkspaceCharacterProfile,
} from '../../shared/types.ts'

export const CACHE_STORAGE_KEY = 'dsh-momotalk-ui:cache:v2'

const THEME_MODES: readonly ThemeMode[] = ['auto', 'daylight', 'schale-night']
const RAIL_MODES: readonly RailMode[] = ['rail', 'compact']
const ASSISTANT_BUBBLES: readonly AssistantBubbleMode[] = ['classic-slate', 'clean-card']
const USER_BUBBLES: readonly UserBubbleColor[] = ['sky', 'coral']
const SOUND_MODES: readonly NotificationSoundMode[] = ['all', 'background']
const ACADEMY_ACCENTS: readonly AcademyAccent[] = ['schale', 'millennium', 'trinity', 'abydos', 'gehenna']
const GREETING_MAX = 60
const AVATAR_DATA_URL_MAX = 32_000
const WATERMARK_DATA_URL_MAX = 120_000
const RASTER_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/
const AVATAR_FILE_EXT_RE = /\.(png|jpe?g|webp)$/i
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/

function isValidAvatarFileName(name: string): boolean {
  const trimmed = name.trim()
  return (
    trimmed.length > 0 &&
    trimmed.length <= 180 &&
    !CONTROL_CHARS_RE.test(trimmed) &&
    !trimmed.includes('..') &&
    !trimmed.includes('/') &&
    !trimmed.includes('\\') &&
    AVATAR_FILE_EXT_RE.test(trimmed)
  )
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return value !== null && typeof value === 'object' && !Array.isArray(value)
}

export function normalizeConfig(raw: unknown, base: MomoTalkConfig = DEFAULT_CONFIG): MomoTalkConfig {
  const next: MomoTalkConfig = { ...base }
  if (!isRecord(raw)) return next

  if (typeof raw.enabled === 'boolean') next.enabled = raw.enabled
  if (typeof raw.themeMode === 'string' && THEME_MODES.includes(raw.themeMode as ThemeMode)) {
    next.themeMode = raw.themeMode as ThemeMode
  }
  if (typeof raw.railMode === 'string' && RAIL_MODES.includes(raw.railMode as RailMode)) {
    next.railMode = raw.railMode as RailMode
  }
  if (raw.assistantBubble === 'classic-slate-prose') {
    next.assistantBubble = 'classic-slate'
  } else if (
    typeof raw.assistantBubble === 'string' &&
    ASSISTANT_BUBBLES.includes(raw.assistantBubble as AssistantBubbleMode)
  ) {
    next.assistantBubble = raw.assistantBubble as AssistantBubbleMode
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
  if (typeof raw.soundVolume === 'number' && Number.isFinite(raw.soundVolume)) {
    next.soundVolume = Math.max(0, Math.min(100, Math.round(raw.soundVolume)))
  }
  if (typeof raw.academyAccent === 'string' && ACADEMY_ACCENTS.includes(raw.academyAccent as AcademyAccent)) {
    next.academyAccent = raw.academyAccent as AcademyAccent
  }
  if (typeof raw.watermarkEnabled === 'boolean') next.watermarkEnabled = raw.watermarkEnabled
  return next
}

export function normalizeCharacters(raw: unknown): CharacterStoreMap {
  if (!isRecord(raw)) return {}
  const result: CharacterStoreMap = {}
  for (const [key, entry] of Object.entries(raw)) {
    if (!key || !isRecord(entry)) continue
    const profile: WorkspaceCharacterProfile = {
      workspaceKey: typeof entry.workspaceKey === 'string' && entry.workspaceKey ? entry.workspaceKey : key,
    }
    if (typeof entry.displayName === 'string') profile.displayName = entry.displayName
    if (typeof entry.clubTag === 'string') profile.clubTag = entry.clubTag
    if (typeof entry.bio === 'string') profile.bio = entry.bio
    if (typeof entry.greeting === 'string') {
      const greeting = entry.greeting.trim().slice(0, GREETING_MAX).trim()
      if (greeting.length > 0) profile.greeting = greeting
    }
    if (typeof entry.accentColor === 'string') profile.accentColor = entry.accentColor
    if (typeof entry.patternIndex === 'number' && Number.isInteger(entry.patternIndex)) {
      profile.patternIndex = entry.patternIndex
    }
    if (
      typeof entry.avatarDataUrl === 'string' &&
      entry.avatarDataUrl.length > 0 &&
      entry.avatarDataUrl.length <= AVATAR_DATA_URL_MAX &&
      RASTER_DATA_URL_RE.test(entry.avatarDataUrl)
    ) {
      profile.avatarDataUrl = entry.avatarDataUrl
    }
    if (typeof entry.avatarFile === 'string' && isValidAvatarFileName(entry.avatarFile)) {
      profile.avatarFile = entry.avatarFile.trim()
    }
    if (typeof entry.academyIcon === 'string' && isValidAvatarFileName(entry.academyIcon)) {
      profile.academyIcon = entry.academyIcon.trim()
    }
    if (typeof entry.watermarkDataUrl === 'string') {
      const watermarkDataUrl = entry.watermarkDataUrl.trim()
      if (
        watermarkDataUrl.length > 0 &&
        watermarkDataUrl.length <= WATERMARK_DATA_URL_MAX &&
        RASTER_DATA_URL_RE.test(watermarkDataUrl)
      ) {
        profile.watermarkDataUrl = watermarkDataUrl
      }
    }
    result[key] = profile
  }
  return result
}

export function resolveApiUrl(endpoint: string): string {
  const clean = endpoint.replace(/^\/+/, '')
  const baseUri =
    typeof document !== 'undefined' && typeof document.baseURI === 'string' && document.baseURI
      ? document.baseURI
      : typeof window !== 'undefined' && window.location?.href
        ? window.location.href
        : 'http://localhost/'
  const resolved = new URL(`${API_BASE}/${clean}`, baseUri)
  return `${resolved.pathname}${resolved.search}`
}

export function readCachedState(): MomoTalkStateSnapshot | null {
  try {
    if (typeof localStorage === 'undefined') return null
    const raw = localStorage.getItem(CACHE_STORAGE_KEY)
    if (!raw) return null
    const parsed: unknown = JSON.parse(raw)
    if (!isRecord(parsed)) return null
    return {
      config: normalizeConfig(parsed.config),
      characters: normalizeCharacters(parsed.characters),
    }
  } catch {
    return null
  }
}

export function writeCachedState(snapshot: MomoTalkStateSnapshot): void {
  try {
    if (typeof localStorage === 'undefined') return
    localStorage.setItem(
      CACHE_STORAGE_KEY,
      JSON.stringify({
        config: snapshot.config,
        characters: snapshot.characters,
      }),
    )
  } catch {
    // ignore storage quota or private browsing restrictions
  }
}

async function requestJson<T>(endpoint: string, init: RequestInit): Promise<T> {
  const url = resolveApiUrl(endpoint)
  const response = await fetch(url, {
    credentials: 'same-origin',
    cache: 'no-store',
    ...init,
    headers: {
      accept: 'application/json',
      ...(init.body !== undefined ? { 'content-type': 'application/json' } : {}),
      ...init.headers,
    },
  })

  let data: unknown = null
  try {
    data = await response.json()
  } catch {
    data = null
  }

  if (!response.ok) {
    const message =
      isRecord(data) && typeof data.error === 'string'
        ? data.error
        : `Request failed with status ${response.status}`
    throw new Error(message)
  }

  if (isRecord(data) && data.ok === false) {
    const message = typeof data.error === 'string' ? data.error : 'API returned ok: false'
    throw new Error(message)
  }

  return data as T
}

export async function fetchState(): Promise<MomoTalkStateSnapshot> {
  const data = await requestJson<{ ok: true; config?: unknown; characters?: unknown }>('state', {
    method: 'GET',
  })
  const snapshot: MomoTalkStateSnapshot = {
    config: normalizeConfig(data.config),
    characters: normalizeCharacters(data.characters),
  }
  writeCachedState(snapshot)
  return snapshot
}

export async function putConfig(patch: Partial<MomoTalkConfig>): Promise<MomoTalkConfig> {
  const data = await requestJson<{ ok: true; config?: unknown }>('config', {
    method: 'PUT',
    body: JSON.stringify(patch),
  })
  return normalizeConfig(data.config)
}

export async function putCharacter(
  workspaceKey: string,
  profile: Omit<WorkspaceCharacterProfile, 'workspaceKey'>,
): Promise<CharacterStoreMap> {
  const data = await requestJson<{ ok: true; characters?: unknown }>('characters', {
    method: 'PUT',
    body: JSON.stringify({ workspaceKey, profile }),
  })
  return normalizeCharacters(data.characters)
}

export async function deleteCharacter(workspaceKey: string): Promise<CharacterStoreMap> {
  const query = `characters?workspaceKey=${encodeURIComponent(workspaceKey)}`
  const data = await requestJson<{ ok: true; characters?: unknown }>(query, {
    method: 'DELETE',
  })
  return normalizeCharacters(data.characters)
}

export async function fetchLocalAvatars(): Promise<LocalAvatarLibraryResponse> {
  const data = await requestJson<{ ok: true; dir?: unknown; items?: unknown }>('avatars', {
    method: 'GET',
  })
  const dir = typeof data.dir === 'string' ? data.dir : ''
  const items: LocalAvatarLibraryItem[] = []
  if (Array.isArray(data.items)) {
    for (const raw of data.items) {
      if (!isRecord(raw) || typeof raw.fileName !== 'string' || !raw.fileName.trim()) continue
      const fileName = raw.fileName.trim()
      const label = typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim() : fileName
      const bytes = typeof raw.bytes === 'number' && Number.isFinite(raw.bytes) ? raw.bytes : 0
      items.push({
        fileName,
        label,
        bytes,
        url: resolveLocalAvatarFileUrl(fileName),
      })
    }
  }
  return { dir, items }
}

export function resolveLocalAvatarFileUrl(fileName: string): string {
  return resolveApiUrl(`avatars/file?name=${encodeURIComponent(fileName)}`)
}

export async function openLocalAvatarsDir(): Promise<{ dir: string; opened: boolean }> {
  const data = await requestJson<{ ok: true; dir?: unknown; opened?: unknown }>('avatars/open-dir', {
    method: 'POST',
  })
  return {
    dir: typeof data.dir === 'string' ? data.dir : '',
    opened: Boolean(data.opened),
  }
}

export function resolveLocalAcademyFileUrl(fileName: string): string {
  return resolveApiUrl(`academies/file?name=${encodeURIComponent(fileName)}`)
}

function parseAcademyLibraryItems(rawItems: unknown): LocalAcademyLibraryItem[] {
  const items: LocalAcademyLibraryItem[] = []
  if (Array.isArray(rawItems)) {
    for (const raw of rawItems) {
      if (!isRecord(raw) || typeof raw.fileName !== 'string' || !raw.fileName.trim()) continue
      const fileName = raw.fileName.trim()
      const label = typeof raw.label === 'string' && raw.label.trim() ? raw.label.trim() : fileName
      const bytes = typeof raw.bytes === 'number' && Number.isFinite(raw.bytes) ? raw.bytes : 0
      items.push({
        fileName,
        label,
        bytes,
        url: resolveLocalAcademyFileUrl(fileName),
      })
    }
  }
  return items
}

export async function fetchLocalAcademies(): Promise<LocalAcademyLibraryResponse> {
  const data = await requestJson<{ ok: true; dir?: unknown; items?: unknown }>('academies', {
    method: 'GET',
  })
  return {
    dir: typeof data.dir === 'string' ? data.dir : '',
    items: parseAcademyLibraryItems(data.items),
  }
}

export async function openLocalAcademiesDir(): Promise<{ dir: string; opened: boolean }> {
  const data = await requestJson<{ ok: true; dir?: unknown; opened?: unknown }>('academies/open-dir', {
    method: 'POST',
  })
  return {
    dir: typeof data.dir === 'string' ? data.dir : '',
    opened: Boolean(data.opened),
  }
}

export async function syncLocalAcademies(force = false): Promise<SyncAcademiesResponse> {
  const data = await requestJson<{
    ok: true
    dir?: unknown
    downloaded?: unknown
    skipped?: unknown
    failed?: unknown
    items?: unknown
  }>('academies/sync', {
    method: 'POST',
    body: JSON.stringify({ force: Boolean(force) }),
  })
  return {
    dir: typeof data.dir === 'string' ? data.dir : '',
    downloaded: Array.isArray(data.downloaded)
      ? data.downloaded.filter((x): x is string => typeof x === 'string')
      : [],
    skipped: Array.isArray(data.skipped)
      ? data.skipped.filter((x): x is string => typeof x === 'string')
      : [],
    failed: Array.isArray(data.failed)
      ? data.failed
          .filter((x): x is Record<string, unknown> => isRecord(x))
          .map((x) => ({
            id: typeof x.id === 'string' ? x.id : '',
            fileName: typeof x.fileName === 'string' ? x.fileName : '',
            error: typeof x.error === 'string' ? x.error : 'unknown error',
          }))
      : [],
    items: parseAcademyLibraryItems(data.items),
  }
}
