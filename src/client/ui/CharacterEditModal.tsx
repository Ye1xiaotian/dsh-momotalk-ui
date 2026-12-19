import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ChangeEvent, CSSProperties, DragEvent, FormEvent } from 'react'
import type { MomoTalkRuntimeStore } from '../../shared/client-contract.ts'
import { QUIET_ATTR, type LocalAvatarLibraryItem } from '../../shared/types.ts'
import { fetchLocalAvatars } from '../runtime/api.ts'

export interface CharacterEditModalProps {
  store: MomoTalkRuntimeStore
}

const KIVOTOS_ACCENTS: ReadonlyArray<{ color: string; name: string }> = [
  { color: '#FB90A7', name: 'MomoTalk 珊瑚粉' },
  { color: '#4A8ACA', name: '夏莱天蓝' },
  { color: '#5AC8D8', name: '阿拜多斯青' },
  { color: '#7B68EE', name: '千年科学紫' },
  { color: '#F5A623', name: '圣三一琥珀' },
  { color: '#E05263', name: '格黑娜绯红' },
  { color: '#48B884', name: '百鬼夜行翠' },
  { color: '#64748B', name: 'SRT 深灰蓝' },
]

const PATTERN_INDICES = [0, 1, 2, 3, 4, 5] as const
const AVATAR_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/
const AVATAR_TARGET_CHARS = 31_000
const AVATAR_MAX_CHARS = 32_000
const SUPPORTED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp'])
const SUPPORTED_IMAGE_EXT_RE = /\.(png|jpe?g|webp)$/i

function isSupportedImageBlob(blob: Blob, nameHint?: string): boolean {
  const mime = blob.type.trim().toLowerCase()
  if (mime) {
    return SUPPORTED_IMAGE_MIME.has(mime)
  }
  return Boolean(nameHint && SUPPORTED_IMAGE_EXT_RE.test(nameHint))
}

async function loadImageFromBlob(blob: Blob): Promise<HTMLImageElement> {
  const objectUrl = URL.createObjectURL(blob)
  try {
    const img = await new Promise<HTMLImageElement>((resolve, reject) => {
      const image = new Image()
      image.onload = () => resolve(image)
      image.onerror = () => reject(new Error('无法解码所选图片，请确认文件为有效的 PNG / JPEG / WebP 图像'))
      image.src = objectUrl
    })
    if (img.naturalWidth <= 0 || img.naturalHeight <= 0) {
      throw new Error('图片尺寸无效，无法读取图像内容')
    }
    return img
  } finally {
    URL.revokeObjectURL(objectUrl)
  }
}

function renderSquareAvatarDataUrl(
  img: HTMLImageElement,
  size: number,
  mimeType: 'image/webp' | 'image/jpeg',
  quality: number,
): string {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = size
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('当前环境不支持 Canvas 图像处理')
  }
  const srcW = img.naturalWidth
  const srcH = img.naturalHeight
  const side = Math.min(srcW, srcH)
  const sx = Math.floor((srcW - side) / 2)
  const sy = Math.floor((srcH - side) / 2)

  if (mimeType === 'image/jpeg') {
    ctx.fillStyle = '#FFFFFF'
    ctx.fillRect(0, 0, size, size)
  }
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size)
  return canvas.toDataURL(mimeType, quality)
}

async function processCustomAvatarBlob(blob: Blob, nameHint?: string): Promise<string> {
  if (!isSupportedImageBlob(blob, nameHint)) {
    throw new Error('仅支持 PNG、JPEG 或 WebP 格式的图片文件')
  }
  const img = await loadImageFromBlob(blob)

  const webp128 = renderSquareAvatarDataUrl(img, 128, 'image/webp', 0.90)
  if (
    webp128.startsWith('data:image/webp;base64,') &&
    AVATAR_DATA_URL_RE.test(webp128) &&
    webp128.length <= AVATAR_TARGET_CHARS
  ) {
    return webp128
  }

  const jpeg128 = renderSquareAvatarDataUrl(img, 128, 'image/jpeg', 0.86)
  if (AVATAR_DATA_URL_RE.test(jpeg128) && jpeg128.length <= AVATAR_TARGET_CHARS) {
    return jpeg128
  }

  const jpeg96 = renderSquareAvatarDataUrl(img, 96, 'image/jpeg', 0.80)
  if (!AVATAR_DATA_URL_RE.test(jpeg96)) {
    throw new Error('生成的头像数据格式无效，请更换图片后重试')
  }
  if (jpeg96.length > AVATAR_MAX_CHARS) {
    throw new Error('图片压缩后仍超过 32 KB 上限，请换用更简洁或尺寸更小的图片')
  }
  return jpeg96
}

const fallbackInputStyle: CSSProperties = {
  width: '100%',
  boxSizing: 'border-box',
  padding: '8px 10px',
  borderRadius: 8,
  border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.32))',
  background: 'var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.06))',
  color: 'var(--dsw-alias-label-primary, currentColor)',
  fontSize: 13,
  fontFamily: 'inherit',
  outline: 'none',
}

const fallbackBtnStyle: CSSProperties = {
  appearance: 'none',
  display: 'inline-flex',
  alignItems: 'center',
  justifyContent: 'center',
  padding: '7px 14px',
  borderRadius: 8,
  border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.32))',
  background: 'var(--dsw-alias-bg-layer-2, transparent)',
  color: 'var(--dsw-alias-label-primary, currentColor)',
  fontSize: 12,
  fontWeight: 500,
  cursor: 'pointer',
  fontFamily: 'inherit',
}

export function CharacterEditModal({ store }: CharacterEditModalProps) {
  const snapshot = useSyncExternalStore(store.subscribe, store.getSnapshot, store.getSnapshot)
  const workspaceKey = snapshot.editingWorkspaceKey

  const [displayName, setDisplayName] = useState('')
  const [clubTag, setClubTag] = useState('')
  const [bio, setBio] = useState('')
  const [accentColor, setAccentColor] = useState('#FB90A7')
  const [patternIndex, setPatternIndex] = useState<number>(0)
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | undefined>(undefined)
  const [processingAvatar, setProcessingAvatar] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [uploadNotice, setUploadNotice] = useState<string | null>(null)
  const [libraryDir, setLibraryDir] = useState('')
  const [libraryItems, setLibraryItems] = useState<LocalAvatarLibraryItem[]>([])
  const [libraryLoading, setLibraryLoading] = useState(false)
  const [libraryError, setLibraryError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [localError, setLocalError] = useState<string | null>(null)
  const [closing, setClosing] = useState(false)
  const closingRef = useRef(false)
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const fileInputRef = useRef<HTMLInputElement | null>(null)

  const requestClose = useCallback(() => {
    if (closingRef.current) return
    closingRef.current = true
    setClosing(true)
    closeTimerRef.current = setTimeout(() => {
      closeTimerRef.current = null
      store.openCharacterEditor(null)
    }, 160)
  }, [store])

  useEffect(
    () => () => {
      if (closeTimerRef.current !== null) clearTimeout(closeTimerRef.current)
    },
    [],
  )

  useEffect(() => {
    if (!workspaceKey) return
    const current = store.getSnapshot()
    const profile = current.characters[workspaceKey]
    const known = current.knownWorkspaces.find((w) => w.workspaceKey === workspaceKey)
    setDisplayName(profile?.displayName ?? known?.label ?? store.getDefaultDisplayName(workspaceKey))
    setClubTag(profile?.clubTag ?? '')
    setBio(profile?.bio ?? '')
    setAccentColor(profile?.accentColor ?? store.getDefaultAccent(workspaceKey))
    setPatternIndex(
      typeof profile?.patternIndex === 'number' &&
        profile.patternIndex >= 0 &&
        profile.patternIndex <= 5
        ? profile.patternIndex
        : store.getDefaultPatternIndex(workspaceKey),
    )
    setAvatarDataUrl(profile?.avatarDataUrl || undefined)
    setProcessingAvatar(false)
    setDragActive(false)
    setUploadNotice(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    setLocalError(null)
    setSubmitting(false)
    closingRef.current = false
    setClosing(false)
  }, [workspaceKey, store])

  const loadLibrary = useCallback(async () => {
    setLibraryLoading(true)
    setLibraryError(null)
    try {
      const res = await fetchLocalAvatars()
      setLibraryDir(res.dir)
      setLibraryItems(res.items)
    } catch (err) {
      setLibraryError(err instanceof Error ? err.message : String(err))
    } finally {
      setLibraryLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!workspaceKey) return
    void loadLibrary()
  }, [workspaceKey, loadLibrary])

  const applyAvatarBlob = useCallback(
    async (blob: Blob, nameHint?: string, successNotice?: string) => {
      if (submitting || processingAvatar) return
      setProcessingAvatar(true)
      setLocalError(null)
      setUploadNotice(null)
      try {
        const processed = await processCustomAvatarBlob(blob, nameHint)
        setAvatarDataUrl(processed)
        if (successNotice) setUploadNotice(successNotice)
      } catch (err) {
        setLocalError(err instanceof Error ? err.message : String(err))
      } finally {
        setProcessingAvatar(false)
      }
    },
    [submitting, processingAvatar],
  )

  useEffect(() => {
    if (!workspaceKey) return
    const onPaste = (event: ClipboardEvent) => {
      if (submitting || processingAvatar) return
      const items = event.clipboardData?.items
      if (!items) return
      for (const item of Array.from(items)) {
        if (item.type.startsWith('image/')) {
          const file = item.getAsFile()
          if (file) {
            event.preventDefault()
            void applyAvatarBlob(file, file.name, '已从剪贴板粘贴头像（点击保存生效）')
            return
          }
        }
      }
    }
    window.addEventListener('paste', onPaste)
    return () => window.removeEventListener('paste', onPaste)
  }, [workspaceKey, submitting, processingAvatar, applyAvatarBlob])

  useEffect(() => {
    if (!workspaceKey) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting && !processingAvatar) {
        event.preventDefault()
        requestClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [workspaceKey, submitting, processingAvatar, requestClose])

  if (!workspaceKey) {
    return null
  }

  const isSkinActive = snapshot.peerSkinStatus.status === 'active'
  const defaultName = store.getDefaultDisplayName(workspaceKey)
  const previewName = displayName.trim() || defaultName
  const previewUri =
    avatarDataUrl ||
    store.getAvatarDataUri(workspaceKey, previewName, accentColor, patternIndex)
  const hasSavedProfile = Boolean(snapshot.characters[workspaceKey])

  const handleClose = () => {
    if (submitting || processingAvatar) return
    requestClose()
  }

  const handleAvatarFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || submitting || processingAvatar) return
    await applyAvatarBlob(file, file.name, '已加载本地图片（点击保存生效）')
  }

  const handlePreviewDragOver = (event: DragEvent<HTMLDivElement>) => {
    if (submitting || processingAvatar) return
    event.preventDefault()
    if (!dragActive) setDragActive(true)
  }

  const handlePreviewDragLeave = (event: DragEvent<HTMLDivElement>) => {
    if (event.currentTarget.contains(event.relatedTarget as Node | null)) return
    setDragActive(false)
  }

  const handlePreviewDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault()
    setDragActive(false)
    if (submitting || processingAvatar) return
    const file = event.dataTransfer?.files?.[0]
    if (!file) return
    void applyAvatarBlob(file, file.name, '已拖入图片（点击保存生效）')
  }

  const handlePickLibraryAvatar = async (item: LocalAvatarLibraryItem) => {
    if (submitting || processingAvatar) return
    setProcessingAvatar(true)
    setLocalError(null)
    setUploadNotice(null)
    try {
      const response = await fetch(item.url, { credentials: 'same-origin', cache: 'no-store' })
      if (!response.ok) {
        throw new Error(`读取图库头像失败（${response.status}）`)
      }
      const blob = await response.blob()
      const processed = await processCustomAvatarBlob(blob, item.fileName)
      setAvatarDataUrl(processed)
      setUploadNotice(`已选取图库头像：${item.label}（点击保存生效）`)
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setProcessingAvatar(false)
    }
  }

  const handleRestoreGeometricAvatar = () => {
    if (submitting || processingAvatar) return
    setAvatarDataUrl(undefined)
    setUploadNotice(null)
    setLocalError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSave = async (event: FormEvent) => {
    event.preventDefault()
    if (submitting || processingAvatar) return
    setSubmitting(true)
    setLocalError(null)
    try {
      const trimmedName = displayName.trim()
      const trimmedClub = clubTag.trim()
      const trimmedBio = bio.trim()
      await store.upsertCharacter(workspaceKey, {
        displayName: trimmedName || undefined,
        clubTag: trimmedClub || undefined,
        bio: trimmedBio || undefined,
        accentColor,
        patternIndex,
        avatarDataUrl: avatarDataUrl || undefined,
      })
      requestClose()
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = async () => {
    if (submitting || processingAvatar) return
    setSubmitting(true)
    setLocalError(null)
    try {
      await store.resetCharacter(workspaceKey)
      requestClose()
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div
      className="mt-modal-backdrop"
      data-mt-state={closing ? 'closing' : 'open'}
      {...{ [QUIET_ATTR]: 'true' }}
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) handleClose()
      }}
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 40,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
        ...(isSkinActive ? {} : { background: 'rgba(15, 20, 30, 0.56)' }),
      }}
    >
      <div
        className="mt-modal-card"
        role="dialog"
        aria-modal="true"
        aria-labelledby="mt-character-modal-title"
        style={{
          position: 'relative',
          zIndex: 40,
          width: '100%',
          maxWidth: 480,
          maxHeight: 'calc(100vh - 32px)',
          overflowY: 'auto',
          boxSizing: 'border-box',
          ...(isSkinActive
            ? {}
            : {
                borderRadius: 14,
                border: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.3))',
                background: 'var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base, #FFFFFF))',
                color: 'var(--dsw-alias-label-primary, #1F2937)',
                boxShadow: '0 18px 48px rgba(0, 0, 0, 0.28)',
              }),
        }}
      >
        <div
          className="mt-modal-header"
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: 12,
            ...(isSkinActive
              ? {}
              : {
                  padding: '12px 16px',
                  background: '#FB90A7',
                  color: '#FFFFFF',
                  borderBottom: '1px solid #EA7E96',
                }),
          }}
        >
          <div style={{ minWidth: 0 }}>
            <h2
              id="mt-character-modal-title"
              className="mt-modal-title"
              style={{ margin: 0, fontSize: 16, fontWeight: 700 }}
            >
              编辑工作区角色资料
            </h2>
            <div
              className="mt-modal-workspace-key"
              title={workspaceKey}
              style={{
                fontSize: 11,
                fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                marginTop: 2,
                ...(isSkinActive ? {} : { opacity: 0.9 }),
              }}
            >
              {workspaceKey}
            </div>
          </div>
          <button
            type="button"
            className="mt-modal-close"
            onClick={handleClose}
            aria-label="关闭角色编辑弹窗"
            style={
              isSkinActive
                ? { fontSize: 16, lineHeight: 1 }
                : {
                    ...fallbackBtnStyle,
                    background: 'transparent',
                    borderColor: 'transparent',
                    color: '#FFFFFF',
                    padding: '4px 10px',
                    fontSize: 16,
                    lineHeight: 1,
                  }
            }
          >
            ×
          </button>
        </div>

        <form onSubmit={(e) => void handleSave(e)} style={{ display: 'flex', flexDirection: 'column' }}>
          <div
            className="mt-modal-body"
            style={
              isSkinActive
                ? undefined
                : {
                    padding: 16,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 14,
                  }
            }
          >
            <div
              className="mt-modal-preview-row"
              data-mt-drop-active={dragActive ? 'true' : 'false'}
              onDragOver={handlePreviewDragOver}
              onDragLeave={handlePreviewDragLeave}
              onDrop={handlePreviewDrop}
              style={
                isSkinActive
                  ? undefined
                  : {
                      display: 'flex',
                      alignItems: 'center',
                      gap: 14,
                      padding: 12,
                      borderRadius: 10,
                      border: dragActive
                        ? '1.5px dashed #FB90A7'
                        : '1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22))',
                      background: dragActive
                        ? 'rgba(251, 144, 167, 0.12)'
                        : 'var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.05))',
                    }
              }
            >
              <img
                className="mt-modal-avatar-preview"
                src={previewUri}
                alt={previewName}
                width={64}
                height={64}
                style={{
                  width: 64,
                  height: 64,
                  borderRadius: 999,
                  flexShrink: 0,
                  objectFit: 'cover',
                  border: `2px solid ${accentColor}`,
                }}
              />
              <div style={{ minWidth: 0, flex: 1 }}>
                <div style={{ fontWeight: 700, fontSize: 15 }}>{previewName}</div>
                {clubTag.trim() ? (
                  <span
                    className="mt-modal-club-badge"
                    style={
                      isSkinActive
                        ? undefined
                        : {
                            display: 'inline-block',
                            marginTop: 4,
                            fontSize: 11,
                            padding: '1px 7px',
                            borderRadius: 999,
                            background: 'rgba(251, 144, 167, 0.16)',
                            color: '#FB90A7',
                            fontWeight: 500,
                          }
                    }
                  >
                    {clubTag.trim()}
                  </span>
                ) : null}
                <div style={{ fontSize: 11, opacity: 0.78, marginTop: 4 }}>
                  {avatarDataUrl
                    ? '已选择自定义头像（保存后立即同步）'
                    : '默认几何占位 · 推荐上传你喜欢的角色图片'}
                </div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={(e) => void handleAvatarFileChange(e)}
                  style={{ display: 'none' }}
                />
                <div
                  className="mt-modal-avatar-controls"
                  style={
                    isSkinActive
                      ? undefined
                      : { display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }
                  }
                >
                  <button
                    type="button"
                    className="mt-modal-btn"
                    disabled={submitting || processingAvatar}
                    onClick={() => fileInputRef.current?.click()}
                    style={isSkinActive ? undefined : fallbackBtnStyle}
                  >
                    {processingAvatar ? '处理中…' : '上传自定义头像'}
                  </button>
                  {avatarDataUrl ? (
                    <button
                      type="button"
                      className="mt-modal-btn mt-modal-btn-danger"
                      disabled={submitting || processingAvatar}
                      onClick={handleRestoreGeometricAvatar}
                      style={
                        isSkinActive
                          ? undefined
                          : {
                              ...fallbackBtnStyle,
                              borderColor: '#FB90A7',
                              color: '#E06380',
                              background: 'transparent',
                            }
                      }
                    >
                      恢复几何头像
                    </button>
                  ) : null}
                </div>
                <div
                  className="mt-modal-upload-hint"
                  style={
                    isSkinActive
                      ? undefined
                      : { fontSize: 11, opacity: 0.72, marginTop: 4 }
                  }
                >
                  支持点击上传、拖入此处或按 Ctrl+V 直接粘贴图片（PNG/JPEG/WebP，自动压至 ≤32 KB）
                </div>
                {uploadNotice ? (
                  <div
                    className="mt-modal-upload-ok"
                    role="status"
                    style={
                      isSkinActive
                        ? undefined
                        : { fontSize: 11.5, fontWeight: 600, color: '#E06380', marginTop: 4 }
                    }
                  >
                    {uploadNotice}
                  </div>
                ) : null}
              </div>
            </div>

            <div className="mt-modal-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div
                className="mt-modal-library-header"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                  本地头像图库（{libraryItems.length}）
                </span>
                <button
                  type="button"
                  className="mt-modal-btn"
                  disabled={libraryLoading || processingAvatar || submitting}
                  onClick={() => void loadLibrary()}
                  style={
                    isSkinActive
                      ? { minHeight: 24, padding: '2px 9px', fontSize: 11.5 }
                      : { ...fallbackBtnStyle, minHeight: 24, padding: '2px 9px', fontSize: 11.5 }
                  }
                >
                  {libraryLoading ? '读取中…' : '刷新图库'}
                </button>
              </div>
              {libraryDir ? (
                <div
                  className="mt-modal-library-path"
                  title={libraryDir}
                  style={
                    isSkinActive
                      ? undefined
                      : {
                          fontFamily: 'ui-monospace, SFMono-Regular, Menlo, Consolas, monospace',
                          fontSize: 10.5,
                          opacity: 0.72,
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }
                  }
                >
                  目录：{libraryDir}
                </div>
              ) : null}
              {libraryError ? (
                <div
                  className="mt-modal-library-empty"
                  style={isSkinActive ? undefined : { fontSize: 11.5, color: '#E05263' }}
                >
                  读取图库失败：{libraryError}
                </div>
              ) : libraryItems.length > 0 ? (
                <div
                  className="mt-modal-library-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                    gap: 8,
                    maxHeight: 148,
                    overflowY: 'auto',
                  }}
                >
                  {libraryItems.map((item) => (
                    <button
                      key={item.fileName}
                      type="button"
                      className="mt-modal-library-item"
                      disabled={processingAvatar || submitting}
                      title={item.fileName}
                      aria-label={`选取头像 ${item.label}`}
                      onClick={() => void handlePickLibraryAvatar(item)}
                      style={
                        isSkinActive
                          ? undefined
                          : {
                              ...fallbackBtnStyle,
                              flexDirection: 'column',
                              gap: 4,
                              padding: '6px 4px',
                              fontSize: 10.5,
                            }
                      }
                    >
                      <img
                        className="mt-modal-library-thumb"
                        src={item.url}
                        alt={item.label}
                        loading="lazy"
                        decoding="async"
                        width={42}
                        height={42}
                        style={
                          isSkinActive
                            ? undefined
                            : { width: 42, height: 42, borderRadius: '50%', objectFit: 'cover' }
                        }
                      />
                      <span
                        className="mt-modal-library-name"
                        style={
                          isSkinActive
                            ? undefined
                            : {
                                width: '100%',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                textAlign: 'center',
                              }
                        }
                      >
                        {item.label}
                      </span>
                    </button>
                  ))}
                </div>
              ) : (
                <div
                  className="mt-modal-library-empty"
                  style={
                    isSkinActive
                      ? undefined
                      : {
                          padding: '10px 12px',
                          borderRadius: 8,
                          border: '1px dashed var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.32))',
                          fontSize: 11.5,
                          opacity: 0.78,
                        }
                  }
                >
                  图库暂无图片。你可以把喜欢的 PNG / JPEG / WebP 头像放进上面的目录后点「刷新图库」，也可直接拖入上方预览区或按 Ctrl+V 粘贴截图。
                </div>
              )}
            </div>

            <label className="mt-modal-field" style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                角色名称（Display Name）
              </span>
              <input
                type="text"
                className="mt-modal-input"
                style={isSkinActive ? undefined : fallbackInputStyle}
                maxLength={60}
                value={displayName}
                placeholder={defaultName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </label>

            <label className="mt-modal-field" style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                社团 / 部门标签（Club Tag）
              </span>
              <input
                type="text"
                className="mt-modal-input"
                style={isSkinActive ? undefined : fallbackInputStyle}
                maxLength={40}
                value={clubTag}
                placeholder="例如：夏莱工程部 / Veritas / 对策委员会"
                onChange={(e) => setClubTag(e.target.value)}
              />
            </label>

            <label className="mt-modal-field" style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                个人签名 / 简介（Bio）
              </span>
              <input
                type="text"
                className="mt-modal-input"
                style={isSkinActive ? undefined : fallbackInputStyle}
                maxLength={120}
                value={bio}
                placeholder="例如：随时准备帮老师处理这个仓库的任务！"
                onChange={(e) => setBio(e.target.value)}
              />
            </label>

            <div className="mt-modal-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                基沃托斯主题色（Accent Color）
              </span>
              <div
                className="mt-modal-swatches"
                style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}
              >
                {KIVOTOS_ACCENTS.map((item) => {
                  const selected = accentColor.toLowerCase() === item.color.toLowerCase()
                  return (
                    <button
                      key={item.color}
                      type="button"
                      className="mt-modal-swatch"
                      data-selected={selected ? 'true' : 'false'}
                      aria-label={item.name}
                      title={`${item.name} (${item.color})`}
                      aria-pressed={selected}
                      onClick={() => setAccentColor(item.color)}
                      style={
                        isSkinActive
                          ? { background: item.color }
                          : {
                              width: 28,
                              height: 28,
                              borderRadius: 999,
                              border: selected ? '2px solid currentColor' : '2px solid transparent',
                              outline: selected ? `2px solid ${item.color}` : 'none',
                              outlineOffset: 1,
                              background: item.color,
                              cursor: 'pointer',
                              padding: 0,
                            }
                      }
                    />
                  )
                })}
              </div>
            </div>

            <div className="mt-modal-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                几何纹样（Geometric Pattern）
              </span>
              <div
                className="mt-modal-patterns"
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(6, minmax(0, 1fr))',
                  gap: 8,
                }}
              >
                {PATTERN_INDICES.map((idx) => {
                  const selected = patternIndex === idx
                  const styleLabel = `纹样 ${idx + 1}`
                  const patternPreview = store.getAvatarDataUri(
                    workspaceKey,
                    previewName,
                    accentColor,
                    idx,
                  )
                  return (
                    <button
                      key={idx}
                      type="button"
                      className="mt-modal-pattern-btn"
                      data-selected={selected ? 'true' : 'false'}
                      aria-label={styleLabel}
                      title={styleLabel}
                      aria-pressed={selected}
                      onClick={() => setPatternIndex(idx)}
                      style={
                        isSkinActive
                          ? undefined
                          : {
                              ...fallbackBtnStyle,
                              padding: 6,
                              borderRadius: 10,
                              borderColor: selected
                                ? accentColor
                                : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                              background: selected ? 'rgba(251, 144, 167, 0.14)' : 'transparent',
                            }
                      }
                    >
                      <img
                        src={patternPreview}
                        alt={styleLabel}
                        width={34}
                        height={34}
                        style={{ width: 34, height: 34, borderRadius: 999, display: 'block' }}
                      />
                    </button>
                  )
                })}
              </div>
            </div>

            {localError ? (
              <div
                className="mt-modal-error"
                role="alert"
                style={
                  isSkinActive
                    ? undefined
                    : {
                        padding: '8px 10px',
                        borderRadius: 8,
                        background: 'rgba(224, 82, 99, 0.12)',
                        color: '#E05263',
                        fontSize: 12,
                      }
                }
              >
                操作提示：{localError}
              </div>
            ) : null}
          </div>

          <div
            className="mt-modal-footer"
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 10,
              ...(isSkinActive
                ? {}
                : {
                    padding: '12px 16px',
                    borderTop: '1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.24))',
                  }),
            }}
          >
            <button
              type="button"
              className="mt-modal-btn mt-modal-btn-reset"
              disabled={submitting || processingAvatar || !hasSavedProfile}
              onClick={() => void handleReset()}
              style={
                isSkinActive
                  ? undefined
                  : {
                      ...fallbackBtnStyle,
                      opacity: submitting || processingAvatar || !hasSavedProfile ? 0.5 : 1,
                      cursor:
                        submitting || processingAvatar || !hasSavedProfile
                          ? 'not-allowed'
                          : 'pointer',
                    }
              }
            >
              重置默认
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="mt-modal-btn mt-modal-btn-cancel"
                disabled={submitting || processingAvatar}
                onClick={handleClose}
                style={isSkinActive ? undefined : fallbackBtnStyle}
              >
                取消
              </button>
              <button
                type="submit"
                className="mt-modal-btn mt-modal-btn-save"
                disabled={submitting || processingAvatar}
                style={
                  isSkinActive
                    ? undefined
                    : {
                        ...fallbackBtnStyle,
                        background: '#FB90A7',
                        borderColor: '#EA7E96',
                        color: '#FFFFFF',
                        fontWeight: 600,
                      }
                }
              >
                {submitting ? '保存中…' : '保存'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}
