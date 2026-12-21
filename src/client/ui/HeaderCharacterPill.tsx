import { useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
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
  const resolvedAvatar = store.resolveAvatarUrl(activeWorkspaceKey, profile, displayName)

  return (
    <button
      type="button"
      className="mt-header-pill"
      onClick={() => store.openCharacterEditor(activeWorkspaceKey)}
      title={`编辑当前工作区角色：${displayName}`}
      aria-label={`编辑当前工作区角色：${displayName}`}
    >
      <span className="mt-header-pill-frame">
        <span className="mt-header-pill-lead">
          <span className="mt-header-pill-unskew">
            <img
              key={resolvedAvatar.primary}
              className="mt-header-pill-avatar"
              src={resolvedAvatar.primary}
              alt=""
              aria-hidden="true"
              width={20}
              height={20}
              data-mt-avatar-kind={resolvedAvatar.isAcademyEmblem ? 'academy' : undefined}
              style={
                resolvedAvatar.isAcademyEmblem && resolvedAvatar.badgeColor
                  ? ({ '--mt-avatar-badge-bg': resolvedAvatar.badgeColor } as CSSProperties)
                  : undefined
              }
              onError={(event) => {
                const img = event.currentTarget
                if (img.dataset.mtFallbackApplied === 'true') return
                img.dataset.mtFallbackApplied = 'true'
                img.removeAttribute('data-mt-avatar-kind')
                img.style.removeProperty('--mt-avatar-badge-bg')
                img.src = resolvedAvatar.fallback
              }}
            />
          </span>
        </span>
        <span className="mt-header-pill-body">
          <span className="mt-header-pill-unskew mt-header-pill-copy">
            <span className="mt-header-pill-name">{displayName}</span>
            {clubTag ? <span className="mt-header-pill-club">{clubTag}</span> : null}
          </span>
        </span>
      </span>
    </button>
  )
}
