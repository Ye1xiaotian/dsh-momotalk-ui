import type {
  MomoTalkRuntimeSnapshot,
  MomoTalkRuntimeStore,
  ResolvedAvatarResult,
} from '../../shared/client-contract.ts'
import {
  DEFAULT_CONFIG,
  type KnownWorkspaceInfo,
  type LocalAcademyLibraryItem,
  type MomoTalkConfig,
  type PeerSkinStatus,
  type SyncAcademiesResponse,
  type WorkspaceCharacterProfile,
} from '../../shared/types.ts'
import {
  deleteCharacter,
  fetchLocalAcademies,
  fetchLocalAvatars,
  fetchState,
  normalizeConfig,
  putCharacter,
  putConfig,
  readCachedState,
  resolveApiUrl,
  resolveLocalAcademyFileUrl,
  syncLocalAcademies,
  writeCachedState,
} from './api.ts'
import {
  COMMUNITY_ACADEMY_META,
  fnv1aHash,
  generateAvatarDataUri,
  getAcademyMetaByFileName,
  getDefaultAccent,
  getDefaultDisplayName,
  getDefaultPatternIndex,
} from './avatar-gen.ts'
import { pickRandomUnusedAvatar } from './avatar-pool.ts'
import { createSkinGuard } from './skin-guard.ts'
import { createStyleMount } from './style-mount.ts'

const AVATAR_LIB_CACHE_TTL_MS = 15_000
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/

export interface MomoTalkStoreController extends MomoTalkRuntimeStore {
  hydrate(): Promise<void>
  setKnownWorkspaces(workspaces: readonly KnownWorkspaceInfo[]): void
  setActiveWorkspaceKey(workspaceKey: string | null): void
  ensureAutoRandomAvatars(workspaceKeys: readonly string[]): void
  dispose(): void
}

export interface CreateMomoTalkStoreOptions {
  logger?: {
    warn?: (...args: unknown[]) => void
    error?: (...args: unknown[]) => void
  }
}

function samePeerSkinStatus(a: PeerSkinStatus, b: PeerSkinStatus): boolean {
  return a.status === b.status && a.owner === b.owner && a.claudeStylePresent === b.claudeStylePresent
}

function sameKnownWorkspaces(a: readonly KnownWorkspaceInfo[], b: readonly KnownWorkspaceInfo[]): boolean {
  if (a.length !== b.length) return false
  for (let i = 0; i < a.length; i += 1) {
    if (
      a[i].workspaceKey !== b[i].workspaceKey ||
      a[i].label !== b[i].label ||
      a[i].pathHint !== b[i].pathHint
    ) {
      return false
    }
  }
  return true
}

export function createMomoTalkStore(options: CreateMomoTalkStoreOptions = {}): MomoTalkStoreController {
  const skinGuard = createSkinGuard()
  const styleMount = createStyleMount()
  const listeners = new Set<() => void>()

  const cached = readCachedState()
  const initialConfig: MomoTalkConfig = cached ? { ...cached.config } : { ...DEFAULT_CONFIG }
  const initialCharacters = cached ? { ...cached.characters } : {}
  const initialPeerStatus = skinGuard.apply(initialConfig)
  styleMount.sync(initialPeerStatus.status === 'active')

  let snapshot: MomoTalkRuntimeSnapshot = {
    config: initialConfig,
    characters: initialCharacters,
    peerSkinStatus: initialPeerStatus,
    activeWorkspaceKey: null,
    knownWorkspaces: [],
    academyLibrary: [],
    editingWorkspaceKey: null,
    loading: true,
    error: null,
  }

  let disposed = false
  let hydrated = false
  let configMutationSeq = 0
  let characterMutationSeq = 0
  let avatarLibraryCache: { fetchedAt: number; items: Array<{ fileName: string }> } | null = null
  let avatarLibraryInFlight: Promise<Array<{ fileName: string }>> | null = null
  const manuallyResetKeys = new Set<string>()
  const autoAssignAttempted = new Set<string>()

  const emit = (): void => {
    for (const listener of Array.from(listeners)) {
      try {
        listener()
      } catch (err) {
        options.logger?.warn?.('[dsh-momotalk-ui] store subscriber threw:', err)
      }
    }
  }

  const commit = (next: MomoTalkRuntimeSnapshot): void => {
    snapshot = next
    emit()
  }

  const syncSkinAndStyles = (config: MomoTalkConfig): PeerSkinStatus => {
    const nextPeer = skinGuard.apply(config)
    styleMount.sync(nextPeer.status === 'active')
    return nextPeer
  }

  const stopSkinObserver = skinGuard.observe(() => {
    if (disposed) return
    const nextPeer = syncSkinAndStyles(snapshot.config)
    if (!samePeerSkinStatus(snapshot.peerSkinStatus, nextPeer)) {
      commit({ ...snapshot, peerSkinStatus: nextPeer })
    }
  })

  const getSnapshot = (): MomoTalkRuntimeSnapshot => snapshot

  const subscribe = (listener: () => void): (() => void) => {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  }

  const updateConfig = async (patch: Partial<MomoTalkConfig>): Promise<void> => {
    if (disposed) return
    const seq = ++configMutationSeq
    const nextConfig = normalizeConfig(patch, snapshot.config)
    const nextPeer = syncSkinAndStyles(nextConfig)
    writeCachedState({ config: nextConfig, characters: snapshot.characters })
    commit({
      ...snapshot,
      config: nextConfig,
      peerSkinStatus: nextPeer,
      error: null,
    })

    try {
      const persisted = await putConfig(patch)
      if (disposed || seq !== configMutationSeq) return
      const persistedPeer = syncSkinAndStyles(persisted)
      writeCachedState({ config: persisted, characters: snapshot.characters })
      commit({
        ...snapshot,
        config: persisted,
        peerSkinStatus: persistedPeer,
        error: null,
      })
    } catch (err) {
      if (disposed || seq !== configMutationSeq) return
      const message = err instanceof Error ? err.message : String(err)
      options.logger?.warn?.('[dsh-momotalk-ui] failed to persist config:', message)
      commit({ ...snapshot, error: message })
    }
  }

  const claimSkin = async (): Promise<void> => {
    if (disposed) return
    const seq = ++configMutationSeq
    const nextConfig: MomoTalkConfig = { ...snapshot.config, enabled: true }
    const nextPeer = skinGuard.claim(nextConfig)
    styleMount.sync(nextPeer.status === 'active')
    writeCachedState({ config: nextConfig, characters: snapshot.characters })
    commit({
      ...snapshot,
      config: nextConfig,
      peerSkinStatus: nextPeer,
      error: null,
    })

    try {
      const persisted = await putConfig({ enabled: true })
      if (disposed || seq !== configMutationSeq) return
      const persistedPeer = syncSkinAndStyles(persisted)
      writeCachedState({ config: persisted, characters: snapshot.characters })
      commit({
        ...snapshot,
        config: persisted,
        peerSkinStatus: persistedPeer,
        error: null,
      })
    } catch (err) {
      if (disposed || seq !== configMutationSeq) return
      const message = err instanceof Error ? err.message : String(err)
      options.logger?.warn?.('[dsh-momotalk-ui] failed to persist claimSkin:', message)
      commit({ ...snapshot, error: message })
    }
  }

  const upsertCharacter = async (
    workspaceKey: string,
    profile: Omit<WorkspaceCharacterProfile, 'workspaceKey'>,
  ): Promise<void> => {
    if (disposed) return
    const key = workspaceKey.trim()
    if (!key) return
    const seq = ++characterMutationSeq
    manuallyResetKeys.delete(key)

    const nextEntry: WorkspaceCharacterProfile = {
      workspaceKey: key,
      ...(profile.displayName !== undefined ? { displayName: profile.displayName } : {}),
      ...(profile.clubTag !== undefined ? { clubTag: profile.clubTag } : {}),
      ...(profile.bio !== undefined ? { bio: profile.bio } : {}),
      ...(typeof profile.greeting === 'string' && profile.greeting.trim().length > 0
        ? { greeting: profile.greeting.trim() }
        : {}),
      ...(profile.accentColor !== undefined ? { accentColor: profile.accentColor } : {}),
      ...(profile.patternIndex !== undefined ? { patternIndex: profile.patternIndex } : {}),
      ...(typeof profile.avatarDataUrl === 'string' && profile.avatarDataUrl.trim().length > 0
        ? { avatarDataUrl: profile.avatarDataUrl.trim() }
        : {}),
      ...(typeof profile.avatarFile === 'string' && profile.avatarFile.trim().length > 0
        ? { avatarFile: profile.avatarFile.trim() }
        : {}),
      ...(typeof profile.academyIcon === 'string' && profile.academyIcon.trim().length > 0
        ? { academyIcon: profile.academyIcon.trim() }
        : {}),
      ...(typeof profile.watermarkDataUrl === 'string' && profile.watermarkDataUrl.trim().length > 0
        ? { watermarkDataUrl: profile.watermarkDataUrl.trim() }
        : {}),
    }

    const nextCharacters = {
      ...snapshot.characters,
      [key]: nextEntry,
    }
    writeCachedState({ config: snapshot.config, characters: nextCharacters })
    commit({
      ...snapshot,
      characters: nextCharacters,
      error: null,
    })

    try {
      const persistedCharacters = await putCharacter(key, profile)
      if (disposed || seq !== characterMutationSeq) return
      writeCachedState({ config: snapshot.config, characters: persistedCharacters })
      commit({
        ...snapshot,
        characters: persistedCharacters,
        error: null,
      })
    } catch (err) {
      if (disposed || seq !== characterMutationSeq) return
      const message = err instanceof Error ? err.message : String(err)
      options.logger?.warn?.('[dsh-momotalk-ui] failed to persist character:', message)
      commit({ ...snapshot, error: message })
    }
  }

  const resetCharacter = async (workspaceKey: string): Promise<void> => {
    if (disposed) return
    const key = workspaceKey.trim()
    if (!key) return
    const seq = ++characterMutationSeq
    manuallyResetKeys.add(key)

    const nextCharacters = { ...snapshot.characters }
    delete nextCharacters[key]
    writeCachedState({ config: snapshot.config, characters: nextCharacters })
    commit({
      ...snapshot,
      characters: nextCharacters,
      error: null,
    })

    try {
      const persistedCharacters = await deleteCharacter(key)
      if (disposed || seq !== characterMutationSeq) return
      writeCachedState({ config: snapshot.config, characters: persistedCharacters })
      commit({
        ...snapshot,
        characters: persistedCharacters,
        error: null,
      })
    } catch (err) {
      if (disposed || seq !== characterMutationSeq) return
      const message = err instanceof Error ? err.message : String(err)
      options.logger?.warn?.('[dsh-momotalk-ui] failed to reset character:', message)
      commit({ ...snapshot, error: message })
    }
  }

  const openCharacterEditor = (workspaceKey: string | null): void => {
    if (disposed) return
    const nextKey = workspaceKey === null ? null : workspaceKey.trim() || null
    if (nextKey !== null) {
      avatarLibraryCache = null
    }
    if (snapshot.editingWorkspaceKey === nextKey) return
    commit({ ...snapshot, editingWorkspaceKey: nextKey })
  }

  const setKnownWorkspaces = (workspaces: readonly KnownWorkspaceInfo[]): void => {
    if (disposed) return
    if (sameKnownWorkspaces(snapshot.knownWorkspaces, workspaces)) return
    commit({
      ...snapshot,
      knownWorkspaces: workspaces.map((w) => ({ ...w })),
    })
  }

  const setActiveWorkspaceKey = (workspaceKey: string | null): void => {
    if (disposed) return
    if (snapshot.activeWorkspaceKey === workspaceKey) return
    commit({
      ...snapshot,
      activeWorkspaceKey: workspaceKey,
    })
  }

  const getCachedLocalAvatarItems = async (): Promise<Array<{ fileName: string }>> => {
    const now = Date.now()
    if (avatarLibraryCache && now - avatarLibraryCache.fetchedAt < AVATAR_LIB_CACHE_TTL_MS) {
      return avatarLibraryCache.items
    }
    if (avatarLibraryInFlight) return avatarLibraryInFlight
    avatarLibraryInFlight = fetchLocalAvatars()
      .then((res) => {
        const items = res.items.map((item) => ({ fileName: item.fileName }))
        avatarLibraryCache = { fetchedAt: Date.now(), items }
        return items
      })
      .catch(() => [])
      .finally(() => {
        avatarLibraryInFlight = null
      })
    return avatarLibraryInFlight
  }

  const ensureAutoRandomAvatars = (workspaceKeys: readonly string[]): void => {
    if (disposed || !hydrated || !snapshot.config.enabled || !snapshot.config.autoRandomAvatar) return
    const pendingKeys = workspaceKeys.filter(
      (key) =>
        key &&
        !snapshot.characters[key] &&
        !manuallyResetKeys.has(key) &&
        !autoAssignAttempted.has(key),
    )
    if (pendingKeys.length === 0) return
    for (const key of pendingKeys) {
      autoAssignAttempted.add(key)
    }

    void getCachedLocalAvatarItems().then((items) => {
      if (disposed || !snapshot.config.enabled || !snapshot.config.autoRandomAvatar) return
      if (items.length === 0) return
      const workingCharacters = { ...snapshot.characters }
      for (const key of pendingKeys) {
        if (snapshot.characters[key] || manuallyResetKeys.has(key)) continue
        const picked = pickRandomUnusedAvatar(items, workingCharacters)
        if (!picked) continue
        workingCharacters[key] = { workspaceKey: key, avatarFile: picked }
        void upsertCharacter(key, { avatarFile: picked })
      }
    })
  }

  const sameAcademyItems = (
    a: readonly LocalAcademyLibraryItem[],
    b: readonly LocalAcademyLibraryItem[],
  ): boolean => {
    if (a.length !== b.length) return false
    for (let i = 0; i < a.length; i += 1) {
      if (a[i].fileName !== b[i].fileName || a[i].bytes !== b[i].bytes) return false
    }
    return true
  }

  const refreshAcademyLibrary = async (): Promise<LocalAcademyLibraryItem[]> => {
    if (disposed) return snapshot.academyLibrary
    try {
      const res = await fetchLocalAcademies()
      if (disposed) return snapshot.academyLibrary
      if (!sameAcademyItems(snapshot.academyLibrary, res.items)) {
        commit({ ...snapshot, academyLibrary: res.items })
      }
      return res.items
    } catch {
      return snapshot.academyLibrary
    }
  }

  const syncAcademyLibrary = async (force = false): Promise<SyncAcademiesResponse> => {
    const res = await syncLocalAcademies(force)
    if (!disposed) {
      commit({ ...snapshot, academyLibrary: res.items })
    }
    return res
  }

  const hydrate = async (): Promise<void> => {
    if (disposed) return
    const startConfigSeq = configMutationSeq
    const startCharacterSeq = characterMutationSeq
    try {
      const remote = await fetchState()
      if (disposed) return
      const nextConfig = configMutationSeq > startConfigSeq ? snapshot.config : remote.config
      const nextCharacters =
        characterMutationSeq > startCharacterSeq ? snapshot.characters : remote.characters
      const nextPeer = syncSkinAndStyles(nextConfig)
      hydrated = true
      writeCachedState({ config: nextConfig, characters: nextCharacters })
      commit({
        ...snapshot,
        config: nextConfig,
        characters: nextCharacters,
        peerSkinStatus: nextPeer,
        loading: false,
        error: null,
      })
      void refreshAcademyLibrary()
    } catch (err) {
      if (disposed) return
      // Host API may not be mounted yet; keep cached/default state cleanly.
      const nextPeer = syncSkinAndStyles(snapshot.config)
      hydrated = true
      const message = err instanceof Error ? err.message : String(err)
      options.logger?.warn?.('[dsh-momotalk-ui] state hydration fell back to cache:', message)
      commit({
        ...snapshot,
        peerSkinStatus: nextPeer,
        loading: false,
      })
      void refreshAcademyLibrary()
    }
  }

  const resolveAcademyBadgeColor = (
    workspaceKey: string,
    fileName: string,
    profile?: WorkspaceCharacterProfile,
  ): string => {
    const override = profile?.accentColor?.trim()
    if (override && HEX_COLOR_RE.test(override)) return override
    const meta = getAcademyMetaByFileName(fileName)
    if (meta) return meta.defaultAccent
    return getDefaultAccent(workspaceKey)
  }

  const resolveAvatarUrl = (
    workspaceKey: string,
    profile?: WorkspaceCharacterProfile,
    displayName?: string,
  ): ResolvedAvatarResult => {
    const resolvedProfile = profile ?? snapshot.characters[workspaceKey]
    const fallback = generateAvatarDataUri(
      workspaceKey,
      displayName ?? resolvedProfile?.displayName,
      resolvedProfile?.accentColor,
      resolvedProfile?.patternIndex,
    )
    if (resolvedProfile?.avatarDataUrl) {
      return { primary: resolvedProfile.avatarDataUrl, fallback, isAcademyEmblem: false }
    }
    const avatarFile = resolvedProfile?.avatarFile?.trim()
    if (avatarFile) {
      return {
        primary: resolveApiUrl(`avatars/file?name=${encodeURIComponent(avatarFile)}`),
        fallback,
        isAcademyEmblem: false,
      }
    }
    const academyIcon = resolvedProfile?.academyIcon?.trim()
    if (academyIcon) {
      return {
        primary: resolveLocalAcademyFileUrl(academyIcon),
        fallback,
        isAcademyEmblem: true,
        badgeColor: resolveAcademyBadgeColor(workspaceKey, academyIcon, resolvedProfile),
      }
    }
    if (snapshot.academyLibrary.length > 0) {
      const idx =
        typeof resolvedProfile?.patternIndex === 'number' &&
        Number.isInteger(resolvedProfile.patternIndex)
          ? ((resolvedProfile.patternIndex % COMMUNITY_ACADEMY_META.length) +
              COMMUNITY_ACADEMY_META.length) %
            COMMUNITY_ACADEMY_META.length
          : getDefaultPatternIndex(workspaceKey)
      const preferredName = COMMUNITY_ACADEMY_META[idx]?.fileName.toLowerCase()
      const matched = preferredName
        ? snapshot.academyLibrary.find((item) => item.fileName.toLowerCase() === preferredName)
        : undefined
      const picked =
        matched ??
        snapshot.academyLibrary[fnv1aHash(workspaceKey || 'schale') % snapshot.academyLibrary.length]
      if (picked) {
        return {
          primary: picked.url,
          fallback,
          isAcademyEmblem: true,
          badgeColor: resolveAcademyBadgeColor(workspaceKey, picked.fileName, resolvedProfile),
        }
      }
    }
    return { primary: fallback, fallback, isAcademyEmblem: false }
  }

  const dispose = (): void => {
    if (disposed) return
    disposed = true
    stopSkinObserver()
    styleMount.dispose()
    skinGuard.dispose()
    listeners.clear()
  }

  return {
    getSnapshot,
    subscribe,
    updateConfig,
    claimSkin,
    upsertCharacter,
    resetCharacter,
    openCharacterEditor,
    refreshAcademyLibrary,
    syncAcademyLibrary,
    getAvatarDataUri: generateAvatarDataUri,
    resolveAvatarUrl,
    getDefaultDisplayName,
    getDefaultAccent,
    getDefaultPatternIndex,
    hydrate,
    setKnownWorkspaces,
    setActiveWorkspaceKey,
    ensureAutoRandomAvatars,
    dispose,
  }
}
