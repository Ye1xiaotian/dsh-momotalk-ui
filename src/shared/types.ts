export const PACKAGE_NAME = 'dsh-momotalk-ui'
export const SKIN_ID = 'momotalk'
export const BODY_ATTR = 'data-dsh-momotalk'
export const QUIET_ATTR = 'data-dsh-momotalk-quiet'
export const API_BASE = 'dsh-momotalk-ui/api'

export type ThemeMode = 'auto' | 'daylight' | 'schale-night'
export type RailMode = 'rail' | 'compact'
export type AssistantBubbleMode = 'classic-slate' | 'clean-card'
export type UserBubbleColor = 'sky' | 'coral'
export type NotificationSoundMode = 'all' | 'background'
export type AcademyAccent = 'schale' | 'millennium' | 'trinity' | 'abydos' | 'gehenna'

export const CONFIG_SCHEMA_VERSION = 2

export interface MomoTalkConfig {
  enabled: boolean
  themeMode: ThemeMode
  railMode: RailMode
  assistantBubble: AssistantBubbleMode
  userBubble: UserBubbleColor
  showBio: boolean
  showClubTag: boolean
  autoRandomAvatar: boolean
  soundEnabled: boolean
  uiSoundEnabled: boolean
  soundMode: NotificationSoundMode
  soundVolume: number
  academyAccent: AcademyAccent
  watermarkEnabled: boolean
}

export const DEFAULT_CONFIG: MomoTalkConfig = {
  enabled: true,
  themeMode: 'daylight',
  railMode: 'rail',
  assistantBubble: 'classic-slate',
  userBubble: 'sky',
  showBio: true,
  showClubTag: true,
  autoRandomAvatar: true,
  soundEnabled: true,
  uiSoundEnabled: true,
  soundMode: 'all',
  soundVolume: 60,
  academyAccent: 'schale',
  watermarkEnabled: false,
}

export interface WorkspaceCharacterProfile {
  workspaceKey: string
  displayName?: string
  clubTag?: string
  bio?: string
  greeting?: string
  accentColor?: string
  patternIndex?: number
  avatarDataUrl?: string
  avatarFile?: string
  academyIcon?: string
  watermarkDataUrl?: string
}

export type CharacterStoreMap = Record<string, WorkspaceCharacterProfile>

export interface MomoTalkStateSnapshot {
  config: MomoTalkConfig
  characters: CharacterStoreMap
}

export interface PeerSkinStatus {
  status: 'active' | 'disabled' | 'yielded'
  owner: string | null
  claudeStylePresent: boolean
}

export interface KnownWorkspaceInfo {
  workspaceKey: string
  label: string
  pathHint?: string
}

export interface LocalAvatarLibraryItem {
  fileName: string
  label: string
  url: string
  bytes: number
}

export interface LocalAvatarLibraryResponse {
  dir: string
  items: LocalAvatarLibraryItem[]
}

export interface LocalAcademyLibraryItem {
  fileName: string
  label: string
  url: string
  bytes: number
}

export interface LocalAcademyLibraryResponse {
  dir: string
  items: LocalAcademyLibraryItem[]
}

export interface SyncAcademiesResponse {
  dir: string
  downloaded: string[]
  skipped: string[]
  failed: Array<{ id: string; fileName: string; error: string }>
  items: LocalAcademyLibraryItem[]
}
