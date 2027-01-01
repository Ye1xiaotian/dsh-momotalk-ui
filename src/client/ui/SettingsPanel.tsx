import { useState, useSyncExternalStore } from 'react'
import type { CSSProperties } from 'react'
import { MOMOTALK_DSH_MARK_SVG } from '../../shared/brand-svg.ts'
import type { MomoTalkRuntimeStore } from '../../shared/client-contract.ts'
import type {
  AcademyAccent,
  AssistantBubbleMode,
  KnownWorkspaceInfo,
  NotificationSoundMode,
  RailMode,
  ThemeMode,
  UserBubbleColor,
} from '../../shared/types.ts'
import { openLocalAcademiesDir, openLocalAvatarsDir } from '../runtime/api.ts'
import { playMomoTalkChime, playUiSound } from '../runtime/sound.ts'

export interface SettingsPanelProps {
  store: MomoTalkRuntimeStore
}

interface WorkspaceDirectoryEntry {
  workspaceKey: string
  label: string
  pathHint?: string
}

const THEME_OPTIONS: ReadonlyArray<{ value: ThemeMode; label: string; desc: string }> = [
  { value: 'daylight', label: 'MomoTalk Daylight 经典浅色（推荐）', desc: '经典 MomoTalk 桃粉 + 明亮白底' },
  { value: 'schale-night', label: 'Schale Night 深色护眼', desc: '沙勒夜间模式，低眩光深海军蓝' },
  { value: 'auto', label: '跟随 DeepSeek Harness 系统明暗', desc: '自动同步 DeepSeek Harness 浅色 / 深色模式' },
]

const ACADEMY_ACCENT_OPTIONS: ReadonlyArray<{
  value: AcademyAccent
  label: string
  swatch: string
}> = [
  { value: 'schale', label: '沙勒青蓝', swatch: '#4A9FD8' },
  { value: 'millennium', label: '千年科技蓝', swatch: '#2F86EB' },
  { value: 'trinity', label: '圣三一暖金', swatch: '#D9962B' },
  { value: 'abydos', label: '阿拜多斯晴青', swatch: '#28B5B5' },
  { value: 'gehenna', label: '格黑娜绯红', swatch: '#DC4C64' },
]

const RAIL_OPTIONS: ReadonlyArray<{ value: RailMode; label: string; desc: string }> = [
  { value: 'rail', label: '经典 56px 竖排图标轨', desc: '左侧深灰蓝竖排图标导航条（滚动常驻）' },
  { value: 'compact', label: '顶部双列紧凑条', desc: '规整双列快捷导航，适合窄屏或小窗' },
]

const ASSISTANT_BUBBLE_OPTIONS: ReadonlyArray<{
  value: AssistantBubbleMode
  label: string
  desc: string
}> = [
  {
    value: 'classic-slate',
    label: '经典深灰蓝气泡 #4C5B70（MomoTalk 原味 · 推荐）',
    desc: '原味 MomoTalk 学生气泡，代码块与表格自动保持高对比可读性',
  },
  {
    value: 'clean-card',
    label: '纯白高对比卡片 #FFFFFF',
    desc: '纯白卡片风格，适合长时间阅读密集文档与 Diff',
  },
]

const USER_BUBBLE_OPTIONS: ReadonlyArray<{
  value: UserBubbleColor
  label: string
  swatch: string
}> = [
  { value: 'sky', label: '学院天蓝 #4A8ACA（推荐）', swatch: '#4A8ACA' },
  { value: 'coral', label: '桃粉 #FB90A7', swatch: '#FB90A7' },
]

const SOUND_MODE_OPTIONS: ReadonlyArray<{
  value: NotificationSoundMode
  label: string
  desc: string
}> = [
  { value: 'all', label: '全部回复完成', desc: '当前对话与后台工作区完成时都轻响一声' },
  { value: 'background', label: '仅后台工作区完成', desc: '仅在切到别的会话/工作区且后台跑完时提醒' },
]

interface MomoToggleSwitchProps {
  checked: boolean
  disabled?: boolean
  stateOn: string
  stateOff: string
  ariaLabel: string
  isSkinActive: boolean
  onChange: (next: boolean) => void
}

function MomoToggleSwitch({
  checked,
  disabled,
  stateOn,
  stateOff,
  ariaLabel,
  isSkinActive,
  onChange,
}: MomoToggleSwitchProps) {
  return (
    <button
      type="button"
      role="switch"
      className="mt-toggle-btn"
      aria-checked={checked}
      aria-label={ariaLabel}
      disabled={disabled}
      onClick={() => onChange(!checked)}
      style={
        isSkinActive
          ? undefined
          : {
              appearance: 'none',
              display: 'inline-flex',
              alignItems: 'center',
              gap: 8,
              padding: '3px 4px',
              border: 'none',
              borderRadius: 999,
              background: 'transparent',
              cursor: disabled ? 'not-allowed' : 'pointer',
              flexShrink: 0,
              fontFamily: 'inherit',
              opacity: disabled ? 0.5 : 1,
            }
      }
    >
      <span
        className="mt-toggle-state"
        style={
          isSkinActive
            ? undefined
            : {
                fontSize: 12,
                fontWeight: 600,
                minWidth: 38,
                textAlign: 'right',
                color: checked ? '#E06380' : 'var(--dsw-alias-label-tertiary, #8A99AD)',
              }
        }
      >
        {checked ? stateOn : stateOff}
      </span>
      <span
        className="mt-toggle-track"
        aria-hidden="true"
        style={
          isSkinActive
            ? undefined
            : {
                position: 'relative',
                width: 44,
                height: 24,
                borderRadius: 999,
                background: checked ? '#FB90A7' : 'rgba(138, 153, 173, 0.45)',
                border: `1px solid ${checked ? '#EA7E96' : 'rgba(138, 153, 173, 0.6)'}`,
                boxSizing: 'border-box',
                flexShrink: 0,
                display: 'inline-block',
              }
        }
      >
        <span
          className="mt-toggle-thumb"
          style={
            isSkinActive
              ? undefined
              : {
                  position: 'absolute',
                  top: 2,
                  left: 2,
                  width: 18,
                  height: 18,
                  borderRadius: '50%',
                  background: '#FFFFFF',
                  boxShadow: '0 1px 2px rgba(45, 55, 72, 0.24)',
                  transform: checked ? 'translateX(20px)' : 'translateX(0)',
                  transition: 'transform 160ms cubic-bezier(0.23, 1, 0.32, 1)',
                }
          }
        />
      </span>
    </button>
  )
}

const rootStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 16,
  color: 'var(--mt-text-primary, var(--dsw-alias-label-primary, currentColor))',
  fontSize: 13,
  lineHeight: 1.5,
  maxWidth: 780,
}

const cardStyle: CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 12,
  padding: 16,
  borderRadius: 12,
  border: '1px solid var(--mt-border, var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28)))',
  background: 'var(--mt-surface, var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.05)))',
}

const sectionTitleStyle: CSSProperties = {
  margin: 0,
  fontSize: 14,
  fontWeight: 600,
  color: 'var(--mt-text-primary, var(--dsw-alias-label-primary, currentColor))',
}

const mutedStyle: CSSProperties = {
  margin: 0,
  fontSize: 12,
  color: 'var(--mt-text-secondary, var(--dsw-alias-label-secondary, currentColor))',
  opacity: 0.82,
}

const fallbackBtnStyle: CSSProperties = {
  appearance: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  gap: 6,
  padding: '6px 12px',
  borderRadius: 8,
  border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.32))',
  background: 'var(--dsw-alias-bg-layer-2, transparent)',
  color: 'var(--dsw-alias-label-primary, currentColor)',
  fontSize: 12,
  fontWeight: 500,
  cursor: 'pointer',
  fontFamily: 'inherit',
  lineHeight: 1.4,
}

const fallbackPrimaryBtnStyle: CSSProperties = {
  ...fallbackBtnStyle,
  background: '#FB90A7',
  borderColor: '#EA7E96',
  color: '#FFFFFF',
  fontWeight: 600,
}

const optionBtnLayoutStyle: CSSProperties = {
  flexDirection: 'column',
  alignItems: 'flex-start',
  padding: '10px 12px',
  textAlign: 'left',
}

function buildDirectoryEntries(
  knownWorkspaces: readonly KnownWorkspaceInfo[],
  savedKeys: readonly string[],
  store: MomoTalkRuntimeStore,
): WorkspaceDirectoryEntry[] {
  const seen = new Set<string>()
  const entries: WorkspaceDirectoryEntry[] = []

  for (const ws of knownWorkspaces) {
    if (!ws.workspaceKey || seen.has(ws.workspaceKey)) continue
    seen.add(ws.workspaceKey)
    entries.push({
      workspaceKey: ws.workspaceKey,
      label: ws.label || store.getDefaultDisplayName(ws.workspaceKey),
      pathHint: ws.pathHint,
    })
  }

  for (const key of savedKeys) {
    if (!key || seen.has(key)) continue
    seen.add(key)
    entries.push({
      workspaceKey: key,
      label: store.getDefaultDisplayName(key),
      pathHint: key,
    })
  }

  return entries
}

export function SettingsPanel({ store }: SettingsPanelProps) {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const [pendingAction, setPendingAction] = useState<string | null>(null)
  const [localError, setLocalError] = useState<string | null>(null)
  const [dirNotice, setDirNotice] = useState<string | null>(null)
  const [academyNotice, setAcademyNotice] = useState<string | null>(null)

  const { config, characters, peerSkinStatus, knownWorkspaces, loading, error } = snapshot
  const normalizedAssistantBubble: AssistantBubbleMode =
    (config.assistantBubble as string) === 'classic-slate-prose'
      ? 'classic-slate'
      : config.assistantBubble
  const directoryEntries = buildDirectoryEntries(
    knownWorkspaces,
    Object.keys(characters),
    store,
  )

  const runAction = async (key: string, task: () => Promise<void>) => {
    setPendingAction(key)
    setLocalError(null)
    try {
      await task()
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setPendingAction(null)
    }
  }

  const showSkinBanner = peerSkinStatus.claudeStylePresent || peerSkinStatus.status === 'yielded'
  const isSkinActive = peerSkinStatus.status === 'active'
  const effectiveError = localError ?? error

  return (
    <div className="mt-settings-root" style={rootStyle}>
      <header
        className="mt-settings-header"
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'flex-start',
          gap: 12,
          paddingBottom: 4,
        }}
      >
        <span
          className="mt-settings-brand-icon"
          aria-hidden="true"
          style={{
            display: 'inline-flex',
            alignItems: 'center',
            justifyContent: 'center',
            width: 36,
            height: 36,
            borderRadius: 10,
            background: 'rgba(251, 144, 167, 0.16)',
            color: 'var(--mt-coral, #FB90A7)',
            flexShrink: 0,
            padding: 4,
            boxSizing: 'border-box',
          }}
          dangerouslySetInnerHTML={{ __html: MOMOTALK_DSH_MARK_SVG }}
        />
        <div className="mt-settings-header-text" style={{ minWidth: 0 }}>
          <h2
            className="mt-settings-title"
            style={{
              margin: 0,
              fontSize: 16,
              fontWeight: 700,
              color: 'var(--mt-text-primary, var(--dsw-alias-label-primary, currentColor))',
            }}
          >
            MomoTalk UI 主题与角色设置
          </h2>
          <p className="mt-settings-subtitle" style={mutedStyle}>
            蔚蓝档案 MomoTalk 风格界面皮肤 · 独立存储于 ~/.dsh/dsh-momotalk-ui/，不修改会话数据
          </p>
        </div>
      </header>

      {effectiveError ? (
        <div
          className="mt-settings-error"
          role="alert"
          style={{
            padding: '10px 12px',
            borderRadius: 8,
            border: '1px solid var(--dsw-alias-state-error-primary, #E05263)',
            background: 'rgba(224, 82, 99, 0.1)',
            color: 'var(--dsw-alias-state-error-primary, #E05263)',
            fontSize: 12,
          }}
        >
          操作失败：{effectiveError}
        </div>
      ) : null}

      <section className="mt-settings-card" style={isSkinActive ? undefined : cardStyle}>
        <div
          className="mt-settings-toggle-row"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 16,
            flexWrap: 'nowrap',
          }}
        >
          <div style={{ minWidth: 0, flex: 1 }}>
            <div className="mt-settings-label" style={sectionTitleStyle}>
              启用 MomoTalk UI 主题
            </div>
            <p className="mt-settings-desc" style={{ ...mutedStyle, marginTop: 4 }}>
              支持 &lt;1 帧瞬时切换；启用后自动休眠 dsh-claude-style，关闭时自动恢复原皮肤且零残留。
            </p>
          </div>
          <MomoToggleSwitch
            checked={config.enabled}
            disabled={loading || pendingAction === 'enabled'}
            stateOn="已启用"
            stateOff="已关闭"
            ariaLabel="启用 MomoTalk UI 主题"
            isSkinActive={isSkinActive}
            onChange={(next) => {
              void runAction('enabled', () => store.updateConfig({ enabled: next }))
            }}
          />
        </div>

        {showSkinBanner ? (
          <div
            className="mt-settings-banner"
            data-skin-status={peerSkinStatus.status}
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '10px 12px',
              borderRadius: 8,
              border:
                peerSkinStatus.status === 'yielded'
                  ? '1px solid rgba(251, 144, 167, 0.65)'
                  : '1px solid var(--mt-border, var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28)))',
              background:
                peerSkinStatus.status === 'yielded'
                  ? 'rgba(251, 144, 167, 0.12)'
                  : 'var(--mt-surface-elevated, var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.08)))',
            }}
          >
            <div className="mt-settings-banner-text" style={{ flex: '1 1 240px', fontSize: 12 }}>
              {peerSkinStatus.status === 'yielded' ? (
                <>
                  <strong>皮肤控制权已让位：</strong>
                  当前由 <code>{peerSkinStatus.owner ?? '其他皮肤插件'}</code> 接管界面
                  {peerSkinStatus.claudeStylePresent ? '（检测到 dsh-claude-style 正在运行）' : ''}
                  。
                </>
              ) : peerSkinStatus.status === 'active' ? (
                <>
                  <strong>多皮肤协同中：</strong>
                  已检测到 <code>dsh-claude-style</code>，当前已为其自动休眠；关闭 MomoTalk 后将自动恢复。
                </>
              ) : (
                <>
                  <strong>检测到共存皮肤：</strong>
                  <code>dsh-claude-style</code>
                  {peerSkinStatus.owner ? `（当前持有者：${peerSkinStatus.owner}）` : ''}
                  ，可随时一键切换为 MomoTalk。
                </>
              )}
            </div>
            {peerSkinStatus.status !== 'active' ? (
              <button
                type="button"
                className="mt-settings-btn mt-settings-btn-primary"
                style={isSkinActive ? undefined : fallbackPrimaryBtnStyle}
                disabled={pendingAction === 'claim'}
                onClick={() => void runAction('claim', () => store.claimSkin())}
              >
                {pendingAction === 'claim' ? '切换中…' : '切换为 MomoTalk 皮肤'}
              </button>
            ) : null}
          </div>
        ) : null}
      </section>

      <section className="mt-settings-card" style={isSkinActive ? undefined : cardStyle}>
        <h3 className="mt-settings-section-title" style={sectionTitleStyle}>
          视觉与布局控制
        </h3>

        <div className="mt-settings-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="mt-settings-field-label" style={{ fontWeight: 500 }}>
            主题模式（Theme Mode）
          </div>
          <div
            className="mt-settings-option-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
              gap: 8,
            }}
          >
            {THEME_OPTIONS.map((opt) => {
              const active = config.themeMode === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className="mt-settings-option-btn"
                  data-active={active ? 'true' : 'false'}
                  aria-pressed={active}
                  disabled={pendingAction === 'themeMode'}
                  onClick={() =>
                    void runAction('themeMode', () => store.updateConfig({ themeMode: opt.value }))
                  }
                  style={
                    isSkinActive
                      ? optionBtnLayoutStyle
                      : {
                          ...fallbackBtnStyle,
                          ...optionBtnLayoutStyle,
                          borderColor: active
                            ? '#FB90A7'
                            : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                          background: active
                            ? 'rgba(251, 144, 167, 0.14)'
                            : 'var(--dsw-alias-bg-layer-2, transparent)',
                        }
                  }
                >
                  <span style={{ fontWeight: 600 }}>{opt.label}</span>
                  <span style={{ ...mutedStyle, fontSize: 11 }}>{opt.desc}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-settings-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="mt-settings-field-label" style={{ fontWeight: 500 }}>
            学院点缀色卡（Academy Accent）
          </div>
          <div
            className="mt-academy-grid"
            style={
              isSkinActive
                ? undefined
                : { display: 'flex', flexWrap: 'wrap', gap: 8 }
            }
          >
            {ACADEMY_ACCENT_OPTIONS.map((opt) => {
              const active = config.academyAccent === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className="mt-academy-chip"
                  data-active={active ? 'true' : 'false'}
                  data-academy={opt.value}
                  aria-pressed={active}
                  title={`${opt.label} (${opt.swatch})`}
                  disabled={pendingAction === 'academyAccent'}
                  onClick={() =>
                    void runAction('academyAccent', () =>
                      store.updateConfig({ academyAccent: opt.value }),
                    )
                  }
                  style={
                    isSkinActive
                      ? ({ '--mt-chip-color': opt.swatch } as CSSProperties)
                      : {
                          ...fallbackBtnStyle,
                          padding: '7px 11px',
                          borderColor: active
                            ? opt.swatch
                            : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                          background: active
                            ? `${opt.swatch}22`
                            : 'var(--dsw-alias-bg-layer-2, transparent)',
                        }
                  }
                >
                  <span
                    className="mt-academy-dot"
                    aria-hidden="true"
                    style={{
                      background: opt.swatch,
                      ...(isSkinActive
                        ? {}
                        : {
                            width: 12,
                            height: 12,
                            borderRadius: 999,
                            display: 'inline-block',
                            flexShrink: 0,
                          }),
                    }}
                  />
                  <span className="mt-academy-chip-label" style={{ fontWeight: 600 }}>
                    {opt.label}
                  </span>
                  <span
                    className="mt-academy-chip-hex"
                    style={
                      isSkinActive
                        ? undefined
                        : {
                            fontSize: 10.5,
                            fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                            opacity: 0.72,
                          }
                    }
                  >
                    {opt.swatch}
                  </span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-settings-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="mt-settings-field-label" style={{ fontWeight: 500 }}>
            左侧导航轨（Left Rail Mode）
          </div>
          <div
            className="mt-settings-option-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 8,
            }}
          >
            {RAIL_OPTIONS.map((opt) => {
              const active = config.railMode === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className="mt-settings-option-btn"
                  data-active={active ? 'true' : 'false'}
                  aria-pressed={active}
                  disabled={pendingAction === 'railMode'}
                  onClick={() =>
                    void runAction('railMode', () => store.updateConfig({ railMode: opt.value }))
                  }
                  style={
                    isSkinActive
                      ? optionBtnLayoutStyle
                      : {
                          ...fallbackBtnStyle,
                          ...optionBtnLayoutStyle,
                          borderColor: active
                            ? '#FB90A7'
                            : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                          background: active
                            ? 'rgba(251, 144, 167, 0.14)'
                            : 'var(--dsw-alias-bg-layer-2, transparent)',
                        }
                  }
                >
                  <span style={{ fontWeight: 600 }}>{opt.label}</span>
                  <span style={{ ...mutedStyle, fontSize: 11 }}>{opt.desc}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-settings-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="mt-settings-field-label" style={{ fontWeight: 500 }}>
            助手 / 学生消息气泡（Assistant Bubble）
          </div>
          <div
            className="mt-settings-option-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 8,
            }}
          >
            {ASSISTANT_BUBBLE_OPTIONS.map((opt) => {
              const active = normalizedAssistantBubble === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className="mt-settings-option-btn"
                  data-active={active ? 'true' : 'false'}
                  aria-pressed={active}
                  disabled={pendingAction === 'assistantBubble'}
                  onClick={() =>
                    void runAction('assistantBubble', () =>
                      store.updateConfig({ assistantBubble: opt.value }),
                    )
                  }
                  style={
                    isSkinActive
                      ? optionBtnLayoutStyle
                      : {
                          ...fallbackBtnStyle,
                          ...optionBtnLayoutStyle,
                          borderColor: active
                            ? '#FB90A7'
                            : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                          background: active
                            ? 'rgba(251, 144, 167, 0.14)'
                            : 'var(--dsw-alias-bg-layer-2, transparent)',
                        }
                  }
                >
                  <span style={{ fontWeight: 600 }}>{opt.label}</span>
                  <span style={{ ...mutedStyle, fontSize: 11 }}>{opt.desc}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-settings-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="mt-settings-field-label" style={{ fontWeight: 500 }}>
            用户 / 老师气泡配色（User Bubble）
          </div>
          <div
            className="mt-settings-option-grid"
            style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
          >
            {USER_BUBBLE_OPTIONS.map((opt) => {
              const active = config.userBubble === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className="mt-settings-option-btn"
                  data-active={active ? 'true' : 'false'}
                  data-user-bubble={opt.value}
                  aria-pressed={active}
                  disabled={pendingAction === 'userBubble'}
                  onClick={() =>
                    void runAction('userBubble', () =>
                      store.updateConfig({ userBubble: opt.value }),
                    )
                  }
                  style={
                    isSkinActive
                      ? undefined
                      : {
                          ...fallbackBtnStyle,
                          padding: '8px 14px',
                          borderColor: active
                            ? opt.swatch
                            : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                          background: active
                            ? opt.value === 'sky'
                              ? 'rgba(74, 138, 202, 0.14)'
                              : 'rgba(251, 144, 167, 0.14)'
                            : 'var(--dsw-alias-bg-layer-2, transparent)',
                        }
                  }
                >
                  <span
                    aria-hidden="true"
                    style={{
                      width: 12,
                      height: 12,
                      borderRadius: 999,
                      background: opt.swatch,
                      display: 'inline-block',
                    }}
                  />
                  <span style={{ fontWeight: 600 }}>{opt.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div
          className="mt-settings-toggle-list"
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: 8,
            paddingTop: 4,
          }}
        >
          <div
            className="mt-settings-toggle-item"
            style={
              isSkinActive
                ? undefined
                : {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                    background: 'var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04))',
                  }
            }
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>显示社团标签（Show Club Tag）</div>
              <div style={{ ...mutedStyle, fontSize: 11.5, marginTop: 2 }}>
                在联系人列表、顶栏胶囊和聊天气泡旁展示学生社团徽章
              </div>
            </div>
            <MomoToggleSwitch
              checked={config.showClubTag}
              disabled={pendingAction === 'showClubTag'}
              stateOn="开启"
              stateOff="关闭"
              ariaLabel="显示社团标签"
              isSkinActive={isSkinActive}
              onChange={(next) => {
                void runAction('showClubTag', () => store.updateConfig({ showClubTag: next }))
              }}
            />
          </div>

          <div
            className="mt-settings-toggle-item"
            style={
              isSkinActive
                ? undefined
                : {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                    background: 'var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04))',
                  }
            }
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>显示角色签名 / 简介（Show Bio）</div>
              <div style={{ ...mutedStyle, fontSize: 11.5, marginTop: 2 }}>
                在左侧工作区联系人下方展示个性签名或路径副信息
              </div>
            </div>
            <MomoToggleSwitch
              checked={config.showBio}
              disabled={pendingAction === 'showBio'}
              stateOn="开启"
              stateOff="关闭"
              ariaLabel="显示角色签名 / 简介"
              isSkinActive={isSkinActive}
              onChange={(next) => {
                void runAction('showBio', () => store.updateConfig({ showBio: next }))
              }}
            />
          </div>

          <div
            className="mt-settings-toggle-item"
            style={
              isSkinActive
                ? undefined
                : {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                    background: 'var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04))',
                  }
            }
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>右下角陪伴水印层（Companion Watermark）</div>
              <div style={{ ...mutedStyle, fontSize: 11.5, marginTop: 2 }}>
                在对话区右下角独立静态层以极低透明度展示当前工作区立绘/头像，零滚动性能损耗
              </div>
            </div>
            <MomoToggleSwitch
              checked={config.watermarkEnabled}
              disabled={pendingAction === 'watermarkEnabled'}
              stateOn="开启"
              stateOff="关闭"
              ariaLabel="右下角陪伴水印层"
              isSkinActive={isSkinActive}
              onChange={(next) => {
                void runAction('watermarkEnabled', () =>
                  store.updateConfig({ watermarkEnabled: next }),
                )
              }}
            />
          </div>
        </div>
      </section>

      <section className="mt-settings-card" style={isSkinActive ? undefined : cardStyle}>
        <h3 className="mt-settings-section-title" style={sectionTitleStyle}>
          互动提示音与本地头像库
        </h3>

        <div
          className="mt-settings-toggle-list"
          style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
        >
          <div
            className="mt-settings-toggle-item"
            style={
              isSkinActive
                ? undefined
                : {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                    background: 'var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04))',
                  }
            }
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>新工作区自动随机分配图库头像</div>
              <div style={{ ...mutedStyle, fontSize: 11.5, marginTop: 2 }}>
                将 PNG / JPEG / WebP 放入本地头像目录后，新发现的工作区会自动抽一张不重复的头像
              </div>
            </div>
            <MomoToggleSwitch
              checked={config.autoRandomAvatar}
              disabled={pendingAction === 'autoRandomAvatar'}
              stateOn="开启"
              stateOff="关闭"
              ariaLabel="新工作区自动随机分配图库头像"
              isSkinActive={isSkinActive}
              onChange={(next) => {
                void runAction('autoRandomAvatar', () =>
                  store.updateConfig({ autoRandomAvatar: next }),
                )
              }}
            />
          </div>

          <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
            <button
              type="button"
              className="mt-settings-btn"
              disabled={pendingAction === 'openAvatarsDir'}
              style={isSkinActive ? undefined : fallbackBtnStyle}
              onClick={() =>
                void runAction('openAvatarsDir', async () => {
                  const res = await openLocalAvatarsDir()
                  setDirNotice(
                    res.opened
                      ? `已打开头像目录：${res.dir}`
                      : `头像目录路径：${res.dir || '~/.dsh/dsh-momotalk-ui/avatars/'}`,
                  )
                })
              }
            >
              {pendingAction === 'openAvatarsDir' ? '打开中…' : '📂 打开头像目录'}
            </button>
            <button
              type="button"
              className="mt-settings-btn"
              disabled={pendingAction === 'syncAcademies'}
              style={isSkinActive ? undefined : fallbackBtnStyle}
              onClick={() =>
                void runAction('syncAcademies', async () => {
                  const res = await store.syncAcademyLibrary()
                  const readyCount = res.items.length
                  const failNote =
                    res.failed.length > 0 ? `，${res.failed.length} 枚失败（可重试或手动放入目录）` : ''
                  setAcademyNotice(
                    `已就绪 ${readyCount} 枚学院校徽（新增 ${res.downloaded.length}，跳过 ${res.skipped.length}）${failNote}`,
                  )
                })
              }
            >
              {pendingAction === 'syncAcademies' ? '导入中…' : '⬇ 导入原版学院校徽（SchaleDB）'}
            </button>
            <button
              type="button"
              className="mt-settings-btn"
              disabled={pendingAction === 'openAcademiesDir'}
              style={isSkinActive ? undefined : fallbackBtnStyle}
              onClick={() =>
                void runAction('openAcademiesDir', async () => {
                  const res = await openLocalAcademiesDir()
                  setAcademyNotice(
                    res.opened
                      ? `已打开学院图标目录：${res.dir}`
                      : `学院图标目录：${res.dir || '~/.dsh/dsh-momotalk-ui/academies/'}`,
                  )
                })
              }
            >
              {pendingAction === 'openAcademiesDir' ? '打开中…' : '🏫 打开学院目录'}
            </button>
            {dirNotice ? (
              <span style={{ ...mutedStyle, fontSize: 11.5 }}>{dirNotice}</span>
            ) : null}
          </div>
          <div style={{ ...mutedStyle, fontSize: 11.5 }}>
            学院校徽仅在你点击「导入」时从第三方社区图库 SchaleDB 拉取到本机{' '}
            <code>~/.dsh/dsh-momotalk-ui/academies/</code>（默认绝不静默联网，仓库零原作素材）；断网时也可手动放入 PNG / WebP。
          </div>
          {academyNotice ? (
            <div style={{ ...mutedStyle, fontSize: 11.5, color: 'var(--mt-accent-strong, var(--mt-coral-strong))' }}>
              {academyNotice}
            </div>
          ) : null}

          <div
            className="mt-settings-toggle-item"
            style={
              isSkinActive
                ? undefined
                : {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                    background: 'var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04))',
                  }
            }
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>MomoTalk 完成提示音</div>
              <div style={{ ...mutedStyle, fontSize: 11.5, marginTop: 2 }}>
                原版 MomoTalk 通知提示音（SE_MomoTalk_01），内置离线解码、零合成电子音
              </div>
            </div>
            <MomoToggleSwitch
              checked={config.soundEnabled}
              disabled={pendingAction === 'soundEnabled'}
              stateOn="开启"
              stateOff="关闭"
              ariaLabel="MomoTalk 完成提示音"
              isSkinActive={isSkinActive}
              onChange={(next) => {
                void runAction('soundEnabled', () => store.updateConfig({ soundEnabled: next }))
              }}
            />
          </div>

          <div
            className="mt-settings-toggle-item"
            style={
              isSkinActive
                ? undefined
                : {
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 16,
                    padding: '10px 12px',
                    borderRadius: 10,
                    border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                    background: 'var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04))',
                  }
            }
          >
            <div style={{ minWidth: 0, flex: 1 }}>
              <div style={{ fontWeight: 600, fontSize: 13 }}>平板触控交互音效</div>
              <div style={{ ...mutedStyle, fontSize: 11.5, marginTop: 2 }}>
                点击按钮、切换工作区/标签与返回确认时播放原版什亭之匣平板玻璃触控音（UI_Button_Touch）
              </div>
            </div>
            <MomoToggleSwitch
              checked={config.uiSoundEnabled}
              disabled={pendingAction === 'uiSoundEnabled'}
              stateOn="开启"
              stateOff="关闭"
              ariaLabel="平板触控交互音效"
              isSkinActive={isSkinActive}
              onChange={(next) => {
                void runAction('uiSoundEnabled', () => store.updateConfig({ uiSoundEnabled: next }))
              }}
            />
          </div>
        </div>

        <div className="mt-settings-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div className="mt-settings-field-label" style={{ fontWeight: 500 }}>
            提示音触发时机
          </div>
          <div
            className="mt-settings-option-grid"
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))',
              gap: 8,
            }}
          >
            {SOUND_MODE_OPTIONS.map((opt) => {
              const active = config.soundMode === opt.value
              return (
                <button
                  key={opt.value}
                  type="button"
                  className="mt-settings-option-btn"
                  data-active={active ? 'true' : 'false'}
                  aria-pressed={active}
                  disabled={!config.soundEnabled || pendingAction === 'soundMode'}
                  onClick={() =>
                    void runAction('soundMode', () => store.updateConfig({ soundMode: opt.value }))
                  }
                  style={
                    isSkinActive
                      ? optionBtnLayoutStyle
                      : {
                          ...fallbackBtnStyle,
                          ...optionBtnLayoutStyle,
                          borderColor: active
                            ? '#FB90A7'
                            : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                          background: active
                            ? 'rgba(251, 144, 167, 0.14)'
                            : 'var(--dsw-alias-bg-layer-2, transparent)',
                        }
                  }
                >
                  <span style={{ fontWeight: 600 }}>{opt.label}</span>
                  <span style={{ ...mutedStyle, fontSize: 11 }}>{opt.desc}</span>
                </button>
              )
            })}
          </div>
        </div>

        <div className="mt-settings-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <label htmlFor="mt-sound-volume" className="mt-settings-field-label" style={{ fontWeight: 500 }}>
              音效音量：{config.soundVolume}%
            </label>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
              <button
                type="button"
                className="mt-settings-btn"
                data-mt-sfx="none"
                disabled={config.soundVolume <= 0}
                style={isSkinActive ? undefined : fallbackBtnStyle}
                onClick={() => {
                  playMomoTalkChime({ volume: config.soundVolume, force: true })
                }}
              >
                🔊 试听通知音
              </button>
              <button
                type="button"
                className="mt-settings-btn"
                data-mt-sfx="none"
                disabled={config.soundVolume <= 0}
                style={isSkinActive ? undefined : fallbackBtnStyle}
                onClick={() => {
                  playUiSound('touch', { volume: config.soundVolume, force: true })
                }}
              >
                👆 试听平板按键
              </button>
            </div>
          </div>
          <input
            id="mt-sound-volume"
            className="mt-volume-slider"
            type="range"
            min={0}
            max={100}
            step={5}
            value={config.soundVolume}
            disabled={!config.soundEnabled && !config.uiSoundEnabled}
            onChange={(event) => {
              const nextVol = Math.max(0, Math.min(100, Math.round(Number(event.target.value))))
              void runAction('soundVolume', () => store.updateConfig({ soundVolume: nextVol }))
            }}
            style={
              isSkinActive
                ? { width: '100%', cursor: config.soundEnabled || config.uiSoundEnabled ? 'pointer' : 'not-allowed' }
                : { width: '100%', accentColor: '#FB90A7', cursor: config.soundEnabled || config.uiSoundEnabled ? 'pointer' : 'not-allowed' }
            }
          />
        </div>
      </section>

      <section className="mt-settings-card" style={isSkinActive ? undefined : cardStyle}>
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
          }}
        >
          <h3 className="mt-settings-section-title" style={sectionTitleStyle}>
            工作区角色名录（Workspace Character Directory）
          </h3>
          <span className="mt-settings-count" style={mutedStyle}>
            共 {directoryEntries.length} 个工作区
          </span>
        </div>

        <p className="mt-settings-note" style={mutedStyle}>
          说明：默认使用干净字母占位图标；可点击上方一键导入原版学院校徽到 <code>~/.dsh/dsh-momotalk-ui/academies/</code>，也可在「编辑」弹窗中上传自定义图片、直接 <code>Ctrl+V</code> 粘贴截图、拖入预览区，或将高清 PNG/JPEG/WebP 放入 <code>~/.dsh/dsh-momotalk-ui/avatars/</code> 从本地图库一键选取。
        </p>

        {directoryEntries.length === 0 ? (
          <div
            className="mt-settings-empty"
            style={{
              padding: 16,
              borderRadius: 8,
              border: '1px dashed var(--mt-border, var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28)))',
              textAlign: 'center',
              ...mutedStyle,
            }}
          >
            暂无已发现的工作区。打开或切换到任意工作区后，它会自动出现在此列表中供你自定义学生资料。
          </div>
        ) : (
          <div
            className="mt-settings-char-list"
            style={{ display: 'flex', flexDirection: 'column', gap: 8 }}
          >
            {directoryEntries.map((entry) => {
              const saved = characters[entry.workspaceKey]
              const displayName = saved?.displayName?.trim() || entry.label
              const clubTag = saved?.clubTag?.trim()
              const bio = saved?.bio?.trim()
              const resolvedAvatar = store.resolveAvatarUrl(entry.workspaceKey, saved, displayName)
              const isResetting = pendingAction === `reset:${entry.workspaceKey}`

              return (
                  <div
                    key={entry.workspaceKey}
                    className="mt-settings-char-row"
                    style={
                      isSkinActive
                        ? undefined
                        : {
                            display: 'flex',
                            alignItems: 'center',
                            gap: 12,
                            padding: '10px 12px',
                            borderRadius: 10,
                            border:
                              '1px solid var(--mt-border, var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22)))',
                            background:
                              'var(--mt-surface-elevated, var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04)))',
                          }
                    }
                  >
                  <img
                    key={resolvedAvatar.primary}
                    className="mt-settings-char-avatar"
                    src={resolvedAvatar.primary}
                    alt={displayName}
                    width={40}
                    height={40}
                    data-mt-avatar-kind={resolvedAvatar.isAcademyEmblem ? 'academy' : undefined}
                    onError={(event) => {
                      const img = event.currentTarget
                      if (img.dataset.mtFallbackApplied === 'true') return
                      img.dataset.mtFallbackApplied = 'true'
                      img.removeAttribute('data-mt-avatar-kind')
                      img.style.removeProperty('--mt-avatar-badge-bg')
                      img.src = resolvedAvatar.fallback
                    }}
                    style={
                      isSkinActive
                        ? resolvedAvatar.isAcademyEmblem && resolvedAvatar.badgeColor
                          ? ({ '--mt-avatar-badge-bg': resolvedAvatar.badgeColor } as CSSProperties)
                          : undefined
                        : ({
                            width: 40,
                            height: 40,
                            borderRadius: 999,
                            flexShrink: 0,
                            boxSizing: 'border-box',
                            objectFit: resolvedAvatar.isAcademyEmblem ? 'contain' : 'cover',
                            ...(resolvedAvatar.isAcademyEmblem
                              ? {
                                  backgroundColor: resolvedAvatar.badgeColor || '#4A8ACA',
                                  padding: 6,
                                }
                              : {}),
                            border: '1px solid rgba(128, 128, 128, 0.2)',
                          } as CSSProperties)
                    }
                  />
                  <div className="mt-settings-char-info" style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: 6,
                      }}
                    >
                      <span
                        className="mt-settings-char-name"
                        style={{
                          fontWeight: 600,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {displayName}
                      </span>
                      {clubTag ? (
                        <span
                          className="mt-settings-char-club"
                          style={
                            isSkinActive
                              ? undefined
                              : {
                                  fontSize: 11,
                                  padding: '1px 6px',
                                  borderRadius: 999,
                                  background: 'rgba(251, 144, 167, 0.16)',
                                  color: '#FB90A7',
                                  fontWeight: 500,
                                }
                          }
                        >
                          {clubTag}
                        </span>
                      ) : null}
                      {saved ? (
                        <span
                          className="mt-settings-char-badge"
                          style={{
                            fontSize: 10,
                            padding: '1px 5px',
                            borderRadius: 4,
                            border:
                              '1px solid var(--mt-border, var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.3)))',
                            opacity: 0.78,
                          }}
                        >
                          已自定义
                        </span>
                      ) : null}
                    </div>
                    {bio ? (
                      <div
                        className="mt-settings-char-bio"
                        style={{
                          ...mutedStyle,
                          marginTop: 2,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {bio}
                      </div>
                    ) : null}
                    <div
                      className="mt-settings-char-key"
                      title={entry.workspaceKey}
                      style={{
                        ...mutedStyle,
                        fontSize: 11,
                        marginTop: 2,
                        fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {entry.pathHint || entry.workspaceKey}
                    </div>
                  </div>
                  <div
                    className="mt-settings-char-actions"
                    style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}
                  >
                    <button
                      type="button"
                      className="mt-settings-btn"
                      style={isSkinActive ? undefined : fallbackBtnStyle}
                      onClick={() => store.openCharacterEditor(entry.workspaceKey)}
                    >
                      编辑
                    </button>
                    <button
                      type="button"
                      className="mt-settings-btn mt-settings-btn-ghost"
                      style={
                        isSkinActive
                          ? undefined
                          : {
                              ...fallbackBtnStyle,
                              opacity: !saved || isResetting ? 0.5 : 1,
                              cursor: !saved || isResetting ? 'not-allowed' : 'pointer',
                            }
                      }
                      disabled={!saved || isResetting}
                      onClick={() =>
                        void runAction(`reset:${entry.workspaceKey}`, () =>
                          store.resetCharacter(entry.workspaceKey),
                        )
                      }
                    >
                      {isResetting ? '重置中…' : '重置'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>
    </div>
  )
}
