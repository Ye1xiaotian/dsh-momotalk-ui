import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { ChangeEvent, CSSProperties, DragEvent, FormEvent } from 'react'
import type { MomoTalkRuntimeStore } from '../../shared/client-contract.ts'
import { QUIET_ATTR, type LocalAvatarLibraryItem } from '../../shared/types.ts'
import {
  fetchLocalAvatars,
  openLocalAcademiesDir,
  openLocalAvatarsDir,
} from '../runtime/api.ts'
import { getAcademyMetaByFileName } from '../runtime/avatar-gen.ts'
import { pickRandomUnusedAvatar } from '../runtime/avatar-pool.ts'

export interface CharacterEditModalProps {
  store: MomoTalkRuntimeStore
}

const KIVOTOS_ACCENTS: ReadonlyArray<{ color: string; name: string }> = [
  { color: '#FB90A7', name: 'MomoTalk 珊瑚粉' },
  { color: '#4A8ACA', name: '沙勒天蓝' },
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
const WATERMARK_MAX_DIM = 420
const WATERMARK_TARGET_CHARS = 115_000
const SUPPORTED_IMAGE_MIME = new Set(['image/png', 'image/jpeg', 'image/webp'])
const SUPPORTED_IMAGE_EXT_RE = /\.(png|jpe?g|webp)$/i
const SVG_MIME_RE = /svg/i
const SVG_EXT_RE = /\.svgz?$/i

function isSvgBlob(blob: Blob, nameHint?: string): boolean {
  const mime = blob.type.trim().toLowerCase()
  if (mime && SVG_MIME_RE.test(mime)) return true
  return Boolean(nameHint && SVG_EXT_RE.test(nameHint))
}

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

function renderWatermarkDataUrl(
  img: HTMLImageElement,
  maxDim: number,
  mimeType: 'image/webp' | 'image/png',
  quality?: number,
): string {
  const srcW = img.naturalWidth
  const srcH = img.naturalHeight
  const scale = Math.min(1, maxDim / Math.max(srcW, srcH))
  const targetW = Math.max(1, Math.round(srcW * scale))
  const targetH = Math.max(1, Math.round(srcH * scale))

  const canvas = document.createElement('canvas')
  canvas.width = targetW
  canvas.height = targetH
  const ctx = canvas.getContext('2d')
  if (!ctx) {
    throw new Error('当前环境不支持 Canvas 图像处理')
  }
  ctx.clearRect(0, 0, targetW, targetH)
  ctx.imageSmoothingEnabled = true
  ctx.imageSmoothingQuality = 'high'
  ctx.drawImage(img, 0, 0, targetW, targetH)
  return mimeType === 'image/webp'
    ? canvas.toDataURL('image/webp', quality)
    : canvas.toDataURL('image/png')
}

async function processWatermarkBlob(blob: Blob, nameHint?: string): Promise<string> {
  if (isSvgBlob(blob, nameHint)) {
    throw new Error('出于安全限制，暂不支持 SVG 矢量图作为水印，请改用透明底 PNG / WebP 或 JPEG 图片')
  }
  if (!isSupportedImageBlob(blob, nameHint)) {
    throw new Error('水印图仅支持 PNG、JPEG 或 WebP 格式的图片文件')
  }
  const img = await loadImageFromBlob(blob)

  const initialWebp = renderWatermarkDataUrl(img, WATERMARK_MAX_DIM, 'image/webp', 0.86)
  const webpSupported = initialWebp.startsWith('data:image/webp;base64,')
  if (AVATAR_DATA_URL_RE.test(initialWebp) && initialWebp.length <= WATERMARK_TARGET_CHARS) {
    return initialWebp
  }

  if (webpSupported) {
    const webpSteps: ReadonlyArray<{ dim: number; qualities: readonly number[] }> = [
      { dim: WATERMARK_MAX_DIM, qualities: [0.76, 0.66, 0.56] },
      { dim: 360, qualities: [0.82, 0.72, 0.62, 0.52] },
      { dim: 300, qualities: [0.78, 0.68, 0.58] },
      { dim: 240, qualities: [0.74, 0.62, 0.52] },
      { dim: 192, qualities: [0.70, 0.58] },
      { dim: 160, qualities: [0.66, 0.54] },
    ]
    for (const step of webpSteps) {
      for (const quality of step.qualities) {
        const candidate = renderWatermarkDataUrl(img, step.dim, 'image/webp', quality)
        if (
          candidate.startsWith('data:image/webp;base64,') &&
          AVATAR_DATA_URL_RE.test(candidate) &&
          candidate.length <= WATERMARK_TARGET_CHARS
        ) {
          return candidate
        }
      }
    }
  }

  const pngDims = webpSupported
    ? [WATERMARK_MAX_DIM, 340, 280, 220, 180, 144, 120]
    : [340, 280, 220, 180, 144, 120]
  for (const dim of pngDims) {
    const candidate = renderWatermarkDataUrl(img, dim, 'image/png')
    if (AVATAR_DATA_URL_RE.test(candidate) && candidate.length <= WATERMARK_TARGET_CHARS) {
      return candidate
    }
  }

  throw new Error('水印图片压缩后仍超过大小上限（115 KB），请换用构图更简洁或尺寸更小的图片')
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
  const [greeting, setGreeting] = useState('')
  const [accentColor, setAccentColor] = useState('#FB90A7')
  const [patternIndex, setPatternIndex] = useState<number>(0)
  const [avatarDataUrl, setAvatarDataUrl] = useState<string | undefined>(undefined)
  const [avatarFile, setAvatarFile] = useState<string | undefined>(undefined)
  const [academyIcon, setAcademyIcon] = useState<string | undefined>(undefined)
  const [watermarkDataUrl, setWatermarkDataUrl] = useState<string | undefined>(undefined)
  const [openingDir, setOpeningDir] = useState(false)
  const [openingAcademiesDir, setOpeningAcademiesDir] = useState(false)
  const [syncingAcademies, setSyncingAcademies] = useState(false)
  const [academyNotice, setAcademyNotice] = useState<string | null>(null)
  const [processingAvatar, setProcessingAvatar] = useState(false)
  const [processingWatermark, setProcessingWatermark] = useState(false)
  const [dragActive, setDragActive] = useState(false)
  const [uploadNotice, setUploadNotice] = useState<string | null>(null)
  const [watermarkNotice, setWatermarkNotice] = useState<string | null>(null)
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
  const watermarkInputRef = useRef<HTMLInputElement | null>(null)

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
    setGreeting(profile?.greeting ?? '')
    setAccentColor(profile?.accentColor ?? store.getDefaultAccent(workspaceKey))
    setPatternIndex(
      typeof profile?.patternIndex === 'number' &&
        profile.patternIndex >= 0 &&
        profile.patternIndex <= 5
        ? profile.patternIndex
        : store.getDefaultPatternIndex(workspaceKey),
    )
    setAvatarDataUrl(profile?.avatarDataUrl || undefined)
    setAvatarFile(profile?.avatarFile || undefined)
    setAcademyIcon(profile?.academyIcon || undefined)
    setWatermarkDataUrl(profile?.watermarkDataUrl || undefined)
    setOpeningDir(false)
    setOpeningAcademiesDir(false)
    setSyncingAcademies(false)
    setAcademyNotice(null)
    setProcessingAvatar(false)
    setProcessingWatermark(false)
    setDragActive(false)
    setUploadNotice(null)
    setWatermarkNotice(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
    if (watermarkInputRef.current) {
      watermarkInputRef.current.value = ''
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
    void store.refreshAcademyLibrary()
  }, [workspaceKey, loadLibrary, store])

  const applyAvatarBlob = useCallback(
    async (blob: Blob, nameHint?: string, successNotice?: string) => {
      if (submitting || processingAvatar || processingWatermark) return
      setProcessingAvatar(true)
      setLocalError(null)
      setUploadNotice(null)
      try {
        const processed = await processCustomAvatarBlob(blob, nameHint)
        setAvatarDataUrl(processed)
        setAvatarFile(undefined)
        setAcademyIcon(undefined)
        if (successNotice) setUploadNotice(successNotice)
      } catch (err) {
        setLocalError(err instanceof Error ? err.message : String(err))
      } finally {
        setProcessingAvatar(false)
      }
    },
    [submitting, processingAvatar, processingWatermark],
  )

  useEffect(() => {
    if (!workspaceKey) return
    const onPaste = (event: ClipboardEvent) => {
      if (submitting || processingAvatar || processingWatermark) return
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
  }, [workspaceKey, submitting, processingAvatar, processingWatermark, applyAvatarBlob])

  useEffect(() => {
    if (!workspaceKey) return
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting && !processingAvatar && !processingWatermark) {
        event.preventDefault()
        requestClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [workspaceKey, submitting, processingAvatar, processingWatermark, requestClose])

  if (!workspaceKey) {
    return null
  }

  const isSkinActive = snapshot.peerSkinStatus.status === 'active'
  const academyLibrary = snapshot.academyLibrary
  const isBusy = submitting || processingAvatar || processingWatermark || syncingAcademies
  const defaultName = store.getDefaultDisplayName(workspaceKey)
  const previewName = displayName.trim() || defaultName
  const previewResolved = store.resolveAvatarUrl(
    workspaceKey,
    {
      workspaceKey,
      displayName: previewName,
      accentColor,
      patternIndex,
      avatarDataUrl,
      avatarFile,
      academyIcon,
    },
    previewName,
  )
  const geometricFallbackUri = previewResolved.fallback
  const previewIsAcademy = previewResolved.isAcademyEmblem
  const previewAcademyMeta = academyIcon ? getAcademyMetaByFileName(academyIcon) : undefined
  const previewBadgeColor = previewResolved.badgeColor || accentColor || '#4A8ACA'
  const previewUri = previewResolved.primary
  const hasCustomAvatar = Boolean(avatarDataUrl || avatarFile)
  const hasSavedProfile = Boolean(snapshot.characters[workspaceKey])

  const handleClose = () => {
    if (isBusy) return
    requestClose()
  }

  const handleAvatarFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || isBusy) return
    await applyAvatarBlob(file, file.name, '已加载本地图片（点击保存生效）')
  }

  const handleWatermarkFileChange = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file || isBusy) return
    setProcessingWatermark(true)
    setLocalError(null)
    setWatermarkNotice(null)
    try {
      const processed = await processWatermarkBlob(file, file.name)
      setWatermarkDataUrl(processed)
      setWatermarkNotice(`已加载水印图（约 ${Math.max(1, Math.round(processed.length / 1024))} KB，点击保存生效）`)
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setProcessingWatermark(false)
    }
  }

  const handleClearWatermark = () => {
    if (isBusy) return
    setWatermarkDataUrl(undefined)
    setWatermarkNotice('已清除水印图（点击保存生效）')
    setLocalError(null)
    if (watermarkInputRef.current) {
      watermarkInputRef.current.value = ''
    }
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

  const handlePickLibraryAvatar = (item: LocalAvatarLibraryItem) => {
    if (submitting || processingAvatar) return
    setLocalError(null)
    setAvatarDataUrl(undefined)
    setAvatarFile(item.fileName)
    setAcademyIcon(undefined)
    setUploadNotice(`已选取图库头像：${item.label}（点击保存生效）`)
  }

  const handlePickRandomLibraryAvatar = () => {
    if (submitting || processingAvatar || libraryItems.length === 0) return
    const picked = pickRandomUnusedAvatar(libraryItems, snapshot.characters, avatarFile)
    if (!picked) return
    const item = libraryItems.find((entry) => entry.fileName === picked)
    setLocalError(null)
    setAvatarDataUrl(undefined)
    setAvatarFile(picked)
    setAcademyIcon(undefined)
    setUploadNotice(`已随机抽取：${item?.label || picked}（点击保存生效）`)
  }

  const handlePickAcademyIcon = (fileName: string, label: string) => {
    if (isBusy) return
    setLocalError(null)
    setAvatarDataUrl(undefined)
    setAvatarFile(undefined)
    setAcademyIcon(fileName)
    setAcademyNotice(`已选择学院校徽：${label}（点击保存生效）`)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSyncAcademies = async () => {
    if (syncingAcademies || submitting) return
    setSyncingAcademies(true)
    setLocalError(null)
    try {
      const res = await store.syncAcademyLibrary()
      const failNote =
        res.failed.length > 0 ? `，${res.failed.length} 枚失败（可重试或手动放图）` : ''
      setAcademyNotice(
        `已就绪 ${res.items.length} 枚校徽（新增 ${res.downloaded.length}，跳过 ${res.skipped.length}）${failNote}`,
      )
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setSyncingAcademies(false)
    }
  }

  const handleOpenAcademiesDir = async () => {
    if (openingAcademiesDir || submitting) return
    setOpeningAcademiesDir(true)
    setLocalError(null)
    try {
      const res = await openLocalAcademiesDir()
      setAcademyNotice(
        res.opened
          ? '已打开学院图标目录，放入 PNG/WebP 后点「刷新」即可选用'
          : `学院图标目录：${res.dir || '~/.dsh/dsh-momotalk-ui/academies/'}`,
      )
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setOpeningAcademiesDir(false)
    }
  }

  const handleOpenLibraryDir = async () => {
    if (openingDir || submitting) return
    setOpeningDir(true)
    setLocalError(null)
    try {
      const res = await openLocalAvatarsDir()
      if (res.dir) setLibraryDir(res.dir)
      setUploadNotice(
        res.opened
          ? '已打开本地头像图库文件夹，放入图片后点「刷新图库」即可选用'
          : `本地图库路径：${res.dir || '~/.dsh/dsh-momotalk-ui/avatars/'}`,
      )
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setOpeningDir(false)
    }
  }

  const handleRestoreGeometricAvatar = () => {
    if (submitting || processingAvatar) return
    setAvatarDataUrl(undefined)
    setAvatarFile(undefined)
    setAcademyIcon(undefined)
    setUploadNotice(null)
    setAcademyNotice(null)
    setLocalError(null)
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSave = async (event: FormEvent) => {
    event.preventDefault()
    if (isBusy) return
    setSubmitting(true)
    setLocalError(null)
    try {
      const trimmedName = displayName.trim()
      const trimmedClub = clubTag.trim()
      const trimmedBio = bio.trim()
      const trimmedGreeting = greeting.trim()
      await store.upsertCharacter(workspaceKey, {
        displayName: trimmedName || undefined,
        clubTag: trimmedClub || undefined,
        bio: trimmedBio || undefined,
        greeting: trimmedGreeting,
        accentColor,
        patternIndex,
        avatarDataUrl: avatarDataUrl || undefined,
        avatarFile: avatarDataUrl ? undefined : avatarFile || undefined,
        academyIcon: avatarDataUrl || avatarFile ? undefined : academyIcon || undefined,
        watermarkDataUrl: watermarkDataUrl || '',
      })
      requestClose()
    } catch (err) {
      setLocalError(err instanceof Error ? err.message : String(err))
    } finally {
      setSubmitting(false)
    }
  }

  const handleReset = async () => {
    if (isBusy) return
    setSubmitting(true)
    setLocalError(null)
    try {
      await store.resetCharacter(workspaceKey)
      setGreeting('')
      setWatermarkDataUrl(undefined)
      setWatermarkNotice(null)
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
                key={previewUri}
                className="mt-modal-avatar-preview"
                src={previewUri}
                alt={previewName}
                width={64}
                height={64}
                data-mt-avatar-kind={previewIsAcademy ? 'academy' : undefined}
                onError={(event) => {
                  const img = event.currentTarget
                  if (img.src === geometricFallbackUri) return
                  img.removeAttribute('data-mt-avatar-kind')
                  img.style.removeProperty('--mt-avatar-badge-bg')
                  img.src = geometricFallbackUri
                }}
                style={
                  isSkinActive
                    ? ({
                        border: `2px solid ${accentColor}`,
                        ...(previewIsAcademy ? { '--mt-avatar-badge-bg': previewBadgeColor } : {}),
                      } as CSSProperties)
                    : ({
                        width: 64,
                        height: 64,
                        borderRadius: 999,
                        flexShrink: 0,
                        boxSizing: 'border-box',
                        objectFit: previewIsAcademy ? 'contain' : 'cover',
                        ...(previewIsAcademy
                          ? { backgroundColor: previewBadgeColor, padding: 9 }
                          : {}),
                        border: `2px solid ${accentColor}`,
                      } as CSSProperties)
                }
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
                    ? '已选择自定义图片（保存后立即同步）'
                    : avatarFile
                      ? `已选用本地图库：${avatarFile}（保存后立即同步）`
                      : academyIcon
                        ? `已选用学院校徽：${previewAcademyMeta?.name || academyIcon}（保存后立即同步）`
                        : previewIsAcademy
                          ? '当前使用自动匹配的学院校徽（可在下方任选或上传自定义头像）'
                          : '默认字母占位 · 可一键导入原版学院校徽或上传头像'}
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
                  <button
                    type="button"
                    className="mt-modal-btn"
                    disabled={submitting || processingAvatar || libraryItems.length === 0}
                    onClick={handlePickRandomLibraryAvatar}
                    title={libraryItems.length === 0 ? '先往本地头像目录放入图片再随机抽取' : '从本地图库随机挑一张'}
                    style={isSkinActive ? undefined : fallbackBtnStyle}
                  >
                    🎲 随机换一张
                  </button>
                  {hasCustomAvatar ? (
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
                <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <button
                    type="button"
                    className="mt-modal-btn"
                    disabled={openingDir || submitting}
                    onClick={() => void handleOpenLibraryDir()}
                    style={
                      isSkinActive
                        ? { minHeight: 24, padding: '2px 9px', fontSize: 11.5 }
                        : { ...fallbackBtnStyle, minHeight: 24, padding: '2px 9px', fontSize: 11.5 }
                    }
                  >
                    {openingDir ? '打开中…' : '📂 打开头像目录'}
                  </button>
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
                  {libraryItems.map((item) => {
                    const isSelected = !avatarDataUrl && avatarFile === item.fileName
                    return (
                    <button
                      key={item.fileName}
                      type="button"
                      className="mt-modal-library-item"
                      data-active={isSelected ? 'true' : 'false'}
                      aria-pressed={isSelected}
                      disabled={processingAvatar || submitting}
                      title={item.fileName}
                      aria-label={`选取头像 ${item.label}`}
                      onClick={() => handlePickLibraryAvatar(item)}
                      style={
                        isSkinActive
                          ? undefined
                          : {
                              ...fallbackBtnStyle,
                              flexDirection: 'column',
                              gap: 4,
                              padding: '6px 4px',
                              fontSize: 10.5,
                              borderColor: isSelected
                                ? '#FB90A7'
                                : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                              background: isSelected
                                ? 'rgba(251, 144, 167, 0.14)'
                                : 'var(--dsw-alias-bg-layer-2, transparent)',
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
                    )
                  })}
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
                placeholder="例如：沙勒工程部 / Veritas / 对策委员会"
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

            <label className="mt-modal-field" style={{ display: 'flex', flexDirection: 'column', gap: 5 }}>
              <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                专属新会话开场白（Greeting）
              </span>
              <input
                type="text"
                className="mt-modal-input"
                style={isSkinActive ? undefined : fallbackInputStyle}
                maxLength={60}
                value={greeting}
                placeholder="例：老师，今天先推进哪个 PR？留空则使用阿罗娜时段问候"
                onChange={(e) => setGreeting(e.target.value)}
              />
            </label>

            <div className="mt-modal-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <div
                className="mt-modal-watermark-header"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 8,
                }}
              >
                <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                  右下角陪伴立绘 / 水印图（可选）
                </span>
                <span
                  className="mt-modal-watermark-tag"
                  style={isSkinActive ? undefined : { fontSize: 10.5, opacity: 0.72 }}
                >
                  PNG / WebP 透明底最佳
                </span>
              </div>
              <input
                ref={watermarkInputRef}
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => void handleWatermarkFileChange(e)}
                style={{ display: 'none' }}
              />
              <div
                className="mt-watermark-box"
                style={
                  isSkinActive
                    ? undefined
                    : {
                        display: 'flex',
                        alignItems: 'center',
                        gap: 12,
                        padding: 10,
                        borderRadius: 10,
                        border: '1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.24))',
                        background: 'var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.05))',
                      }
                }
              >
                {watermarkDataUrl ? (
                  <div
                    className="mt-watermark-preview"
                    style={
                      isSkinActive
                        ? undefined
                        : {
                            width: 72,
                            height: 72,
                            borderRadius: 8,
                            border: '1px solid rgba(128, 128, 128, 0.3)',
                            backgroundImage:
                              'linear-gradient(45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.16) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.16) 75%)',
                            backgroundSize: '12px 12px',
                            backgroundPosition: '0 0, 0 6px, 6px -6px, -6px 0',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            overflow: 'hidden',
                            flexShrink: 0,
                            padding: 4,
                            boxSizing: 'border-box',
                          }
                    }
                  >
                    <img
                      className="mt-watermark-preview-img"
                      src={watermarkDataUrl}
                      alt={`${previewName} 陪伴水印预览`}
                      style={{
                        maxWidth: '100%',
                        maxHeight: '100%',
                        objectFit: 'contain',
                        display: 'block',
                      }}
                    />
                  </div>
                ) : null}
                <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 6 }}>
                    <button
                      type="button"
                      className="mt-modal-btn"
                      disabled={isBusy}
                      onClick={() => watermarkInputRef.current?.click()}
                      style={isSkinActive ? undefined : fallbackBtnStyle}
                    >
                      {processingWatermark
                        ? '压缩处理中…'
                        : watermarkDataUrl
                          ? '更换水印图'
                          : '上传立绘 / 水印图'}
                    </button>
                    {watermarkDataUrl ? (
                      <button
                        type="button"
                        className="mt-modal-btn mt-modal-btn-danger"
                        disabled={isBusy}
                        onClick={handleClearWatermark}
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
                        清除水印图
                      </button>
                    ) : null}
                  </div>
                  <div
                    className="mt-modal-upload-hint"
                    style={
                      isSkinActive
                        ? { marginTop: 0 }
                        : { fontSize: 11, opacity: 0.72, marginTop: 0 }
                    }
                  >
                    在设置中开启「右下角陪伴水印层」后生效；支持 PNG / JPEG / WebP（不支持 SVG），自动保留透明通道并缩放压至 ≤420px。
                  </div>
                  {watermarkNotice ? (
                    <div
                      className="mt-modal-upload-ok"
                      role="status"
                      style={
                        isSkinActive
                          ? { marginTop: 0 }
                          : { fontSize: 11.5, fontWeight: 600, color: '#E06380', marginTop: 0 }
                      }
                    >
                      {watermarkNotice}
                    </div>
                  ) : null}
                </div>
              </div>
            </div>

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
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: 6,
                }}
              >
                <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                  工作区学院校徽（本地 academies/）
                </span>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                  <button
                    type="button"
                    className="mt-modal-btn"
                    disabled={isBusy}
                    onClick={() => void handleSyncAcademies()}
                    style={isSkinActive ? undefined : fallbackBtnStyle}
                  >
                    {syncingAcademies ? '导入中…' : '⬇ 一键导入原版校徽'}
                  </button>
                  <button
                    type="button"
                    className="mt-modal-btn"
                    disabled={isBusy}
                    onClick={() => void store.refreshAcademyLibrary()}
                    style={isSkinActive ? undefined : fallbackBtnStyle}
                  >
                    刷新
                  </button>
                  <button
                    type="button"
                    className="mt-modal-btn"
                    disabled={openingAcademiesDir || submitting}
                    onClick={() => void handleOpenAcademiesDir()}
                    style={isSkinActive ? undefined : fallbackBtnStyle}
                  >
                    {openingAcademiesDir ? '打开中…' : '🏫 打开目录'}
                  </button>
                </div>
              </div>
              {academyLibrary.length > 0 ? (
                <div
                  className="mt-modal-library-grid"
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(5, minmax(0, 1fr))',
                    gap: 8,
                    maxHeight: 164,
                    overflowY: 'auto',
                  }}
                >
                  {academyLibrary.map((item) => {
                    const meta = getAcademyMetaByFileName(item.fileName)
                    const label = meta?.name || item.label
                    const isSelected = !hasCustomAvatar && academyIcon === item.fileName
                    const bg = meta?.defaultAccent || accentColor
                    return (
                      <button
                        key={item.fileName}
                        type="button"
                        className="mt-modal-library-item"
                        data-active={isSelected ? 'true' : 'false'}
                        aria-pressed={isSelected}
                        disabled={isBusy}
                        title={`${label} (${item.fileName})`}
                        aria-label={`选取学院校徽 ${label}`}
                        onClick={() => handlePickAcademyIcon(item.fileName, label)}
                        style={
                          isSkinActive
                            ? undefined
                            : {
                                ...fallbackBtnStyle,
                                flexDirection: 'column',
                                gap: 4,
                                padding: '6px 4px',
                                fontSize: 10.5,
                                borderColor: isSelected
                                  ? bg
                                  : 'var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))',
                                background: isSelected
                                  ? 'rgba(251, 144, 167, 0.14)'
                                  : 'var(--dsw-alias-bg-layer-2, transparent)',
                              }
                        }
                      >
                        <img
                          className="mt-modal-library-thumb"
                          src={item.url}
                          alt={label}
                          loading="lazy"
                          decoding="async"
                          width={40}
                          height={40}
                          data-mt-avatar-kind="academy"
                          style={
                            {
                              '--mt-avatar-badge-bg': bg,
                              ...(isSkinActive
                                ? {}
                                : {
                                    width: 40,
                                    height: 40,
                                    borderRadius: '50%',
                                    backgroundColor: bg,
                                    objectFit: 'contain',
                                    padding: 6,
                                    boxSizing: 'border-box',
                                  }),
                            } as CSSProperties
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
                          {label}
                        </span>
                      </button>
                    )
                  })}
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
                  本地学院目录暂无校徽。点击上方「⬇ 一键导入原版校徽」可从 SchaleDB 社区图库拉取 11 所学院校徽到本机目录，也可手动放入 PNG / WebP 后点击「刷新」。
                </div>
              )}
              {academyNotice ? (
                <div
                  className="mt-modal-upload-ok"
                  role="status"
                  style={
                    isSkinActive
                      ? { marginTop: 0 }
                      : { fontSize: 11.5, fontWeight: 600, color: '#E06380', marginTop: 0 }
                  }
                >
                  {academyNotice}
                </div>
              ) : null}
            </div>

            <div className="mt-modal-field" style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span className="mt-modal-label" style={{ fontSize: 12, fontWeight: 600 }}>
                几何纹样（无图片时的默认回退）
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
                  const selected = !hasCustomAvatar && !academyIcon && patternIndex === idx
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
                      onClick={() => {
                        setPatternIndex(idx)
                        if (avatarDataUrl || avatarFile || academyIcon) {
                          setAvatarDataUrl(undefined)
                          setAvatarFile(undefined)
                          setAcademyIcon(undefined)
                          setUploadNotice('已切回默认字母纹样（点击保存生效）')
                        }
                      }}
                      style={
                        isSkinActive
                          ? undefined
                          : {
                              ...fallbackBtnStyle,
                              flexDirection: 'column',
                              gap: 4,
                              padding: '6px 4px',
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
                        width={32}
                        height={32}
                        style={{ width: 32, height: 32, borderRadius: 999, display: 'block' }}
                      />
                      <span
                        className="mt-modal-pattern-label"
                        style={
                          isSkinActive
                            ? undefined
                            : { fontSize: 10.5, lineHeight: 1.2, whiteSpace: 'nowrap' }
                        }
                      >
                        {styleLabel}
                      </span>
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
              disabled={isBusy || !hasSavedProfile}
              onClick={() => void handleReset()}
              style={
                isSkinActive
                  ? undefined
                  : {
                      ...fallbackBtnStyle,
                      opacity: isBusy || !hasSavedProfile ? 0.5 : 1,
                      cursor: isBusy || !hasSavedProfile ? 'not-allowed' : 'pointer',
                    }
              }
            >
              重置默认
            </button>

            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <button
                type="button"
                className="mt-modal-btn mt-modal-btn-cancel"
                disabled={isBusy}
                onClick={handleClose}
                style={isSkinActive ? undefined : fallbackBtnStyle}
              >
                取消
              </button>
              <button
                type="submit"
                className="mt-modal-btn mt-modal-btn-save"
                disabled={isBusy}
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
