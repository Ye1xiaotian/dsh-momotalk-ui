import type {
  CharacterStoreMap,
  KnownWorkspaceInfo,
  LocalAcademyLibraryItem,
  MomoTalkConfig,
  PeerSkinStatus,
  SyncAcademiesResponse,
  WorkspaceCharacterProfile,
} from './types.ts'

export interface ResolvedAvatarResult {
  primary: string
  fallback: string
  isAcademyEmblem: boolean
  badgeColor?: string
}

export interface MomoTalkRuntimeSnapshot {
  config: MomoTalkConfig
  characters: CharacterStoreMap
  peerSkinStatus: PeerSkinStatus
  activeWorkspaceKey: string | null
  knownWorkspaces: KnownWorkspaceInfo[]
  academyLibrary: LocalAcademyLibraryItem[]
  editingWorkspaceKey: string | null
  loading: boolean
  error: string | null
}

export interface MomoTalkRuntimeStore {
  getSnapshot(): MomoTalkRuntimeSnapshot
  subscribe(listener: () => void): () => void
  updateConfig(patch: Partial<MomoTalkConfig>): Promise<void>
  claimSkin(): Promise<void>
  upsertCharacter(
    workspaceKey: string,
    profile: Omit<WorkspaceCharacterProfile, 'workspaceKey'>,
  ): Promise<void>
  resetCharacter(workspaceKey: string): Promise<void>
  openCharacterEditor(workspaceKey: string | null): void
  refreshAcademyLibrary(): Promise<LocalAcademyLibraryItem[]>
  syncAcademyLibrary(force?: boolean): Promise<SyncAcademiesResponse>
  getAvatarDataUri(
    workspaceKey: string,
    displayName?: string,
    accentOverride?: string,
    patternOverride?: number,
  ): string
  resolveAvatarUrl(
    workspaceKey: string,
    profile?: WorkspaceCharacterProfile,
    displayName?: string,
  ): ResolvedAvatarResult
  getDefaultDisplayName(workspaceKey: string): string
  getDefaultAccent(workspaceKey: string): string
  getDefaultPatternIndex(workspaceKey: string): number
}

export interface SlotsServiceLike {
  inject(slot: string, register: () => unknown): unknown
  register(options: Record<string, unknown>, render: (...args: unknown[]) => unknown): unknown
}

export interface ClientContextLike {
  inject?: (deps: string[], callback: (scope: Record<string, unknown>) => void) => unknown
  effect?: (callback: () => void | (() => void), label?: string) => unknown
  slots?: SlotsServiceLike
  logger?: {
    warn?: (...args: unknown[]) => void
    error?: (...args: unknown[]) => void
  }
}
