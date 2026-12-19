import { useSyncExternalStore } from 'react'
import type { MomoTalkRuntimeStore } from '../../shared/client-contract.ts'

export interface HeaderCharacterPillProps {
  store: MomoTalkRuntimeStore
}

export function HeaderCharacterPill({ store }: HeaderCharacterPillProps) {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const { config, peerSkinStatus, activeWorkspaceKey, characters, knownWorkspaces } = snapshot

  if (!config.enabled || peerSkinStatus.status !== 'active' || !activeWorkspaceKey) {
    return null
  }

  const profile = characters[activeWorkspaceKey]
  const known = knownWorkspaces.find((w) => w.workspaceKey === activeWorkspaceKey)
  const displayName =
    profile?.displayName?.trim() || known?.label || store.getDefaultDisplayName(activeWorkspaceKey)
  const clubTag = config.showClubTag ? profile?.clubTag?.trim() : ''
  const avatarUri =
    profile?.avatarDataUrl ||
    store.getAvatarDataUri(
      activeWorkspaceKey,
      displayName,
      profile?.accentColor,
      profile?.patternIndex,
    )

  return (
    <button
      type="button"
      className="mt-header-pill"
      onClick={() => store.openCharacterEditor(activeWorkspaceKey)}
      title={`编辑当前工作区角色：${displayName}`}
      aria-label={`编辑当前工作区角色：${displayName}`}
    >
      <img
        className="mt-header-pill-avatar"
        src={avatarUri}
        alt=""
        aria-hidden="true"
        width={20}
        height={20}
      />
      <span className="mt-header-pill-name">{displayName}</span>
      {clubTag ? <span className="mt-header-pill-club">{clubTag}</span> : null}
    </button>
  )
}
