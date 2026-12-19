import type { MomoTalkRuntimeSnapshot, MomoTalkRuntimeStore } from '../../shared/client-contract.ts'
import {
  DEFAULT_CONFIG,
  type KnownWorkspaceInfo,
  type MomoTalkConfig,
  type PeerSkinStatus,
  type WorkspaceCharacterProfile,
} from '../../shared/types.ts'
import {
  deleteCharacter,
  fetchState,
  normalizeConfig,
  putCharacter,
  putConfig,
  readCachedState,
  writeCachedState,
} from './api.ts'
import {
  generateAvatarDataUri,
  getDefaultAccent,
  getDefaultDisplayName,
  getDefaultPatternIndex,
} from './avatar-gen.ts'
import { createSkinGuard } from './skin-guard.ts'
import { createStyleMount } from './style-mount.ts'

export interface MomoTalkStoreController extends MomoTalkRuntimeStore {
  hydrate(): Promise<void>
  setKnownWorkspaces(workspaces: readonly KnownWorkspaceInfo[]): void
  setActiveWorkspaceKey(workspaceKey: string | null): void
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
    editingWorkspaceKey: null,
    loading: true,
    error: null,
  }

  let disposed = false
  let configMutationSeq = 0
  let characterMutationSeq = 0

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

    const nextEntry: WorkspaceCharacterProfile = {
      workspaceKey: key,
      ...(profile.displayName !== undefined ? { displayName: profile.displayName } : {}),
      ...(profile.clubTag !== undefined ? { clubTag: profile.clubTag } : {}),
      ...(profile.bio !== undefined ? { bio: profile.bio } : {}),
      ...(profile.accentColor !== undefined ? { accentColor: profile.accentColor } : {}),
      ...(profile.patternIndex !== undefined ? { patternIndex: profile.patternIndex } : {}),
      ...(typeof profile.avatarDataUrl === 'string' && profile.avatarDataUrl.trim().length > 0
        ? { avatarDataUrl: profile.avatarDataUrl.trim() }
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
      writeCachedState({ config: nextConfig, characters: nextCharacters })
      commit({
        ...snapshot,
        config: nextConfig,
        characters: nextCharacters,
        peerSkinStatus: nextPeer,
        loading: false,
        error: null,
      })
    } catch (err) {
      if (disposed) return
      // Host API may not be mounted yet; keep cached/default state cleanly.
      const nextPeer = syncSkinAndStyles(snapshot.config)
      const message = err instanceof Error ? err.message : String(err)
      options.logger?.warn?.('[dsh-momotalk-ui] state hydration fell back to cache:', message)
      commit({
        ...snapshot,
        peerSkinStatus: nextPeer,
        loading: false,
      })
    }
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
    getAvatarDataUri: generateAvatarDataUri,
    getDefaultDisplayName,
    getDefaultAccent,
    getDefaultPatternIndex,
    hydrate,
    setKnownWorkspaces,
    setActiveWorkspaceKey,
    dispose,
  }
}
