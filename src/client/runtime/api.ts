import {
  API_BASE,
  DEFAULT_CONFIG,
  type AssistantBubbleMode,
  type CharacterStoreMap,
  type LocalAvatarLibraryItem,
  type LocalAvatarLibraryResponse,
  type MomoTalkConfig,
  type MomoTalkStateSnapshot,
  type RailMode,
  type ThemeMode,
  type UserBubbleColor,
  type WorkspaceCharacterProfile,
} from '../../shared/types.ts'

export const CACHE_STORAGE_KEY = 'dsh-momotalk-ui:cache:v2'

const THEME_MODES: readonly ThemeMode[] = ['auto', 'daylight', 'schale-night']
const RAIL_MODES: readonly RailMode[] = ['rail', 'compact']
const ASSISTANT_BUBBLES: readonly AssistantBubbleMode[] = ['classic-slate', 'clean-card']
const USER_BUBBLES: readonly UserBubbleColor[] = ['sky', 'coral']
const AVATAR_DATA_URL_MAX = 32_000
const AVATAR_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/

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
    if (typeof entry.accentColor === 'string') profile.accentColor = entry.accentColor
    if (typeof entry.patternIndex === 'number' && Number.isInteger(entry.patternIndex)) {
      profile.patternIndex = entry.patternIndex
    }
    if (
      typeof entry.avatarDataUrl === 'string' &&
      entry.avatarDataUrl.length > 0 &&
      entry.avatarDataUrl.length <= AVATAR_DATA_URL_MAX &&
      AVATAR_DATA_URL_RE.test(entry.avatarDataUrl)
    ) {
      profile.avatarDataUrl = entry.avatarDataUrl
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
  return new URL(`${API_BASE}/${clean}`, baseUri).pathname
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
        url: resolveApiUrl(`avatars/file?name=${encodeURIComponent(fileName)}`),
      })
    }
  }
  return { dir, items }
}
