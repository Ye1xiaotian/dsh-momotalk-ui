export const KIVOTOS_ACCENTS = [
  '#FB90A7', // MomoTalk 珊瑚粉
  '#4A8ACA', // 沙勒天蓝
  '#5AC8D8', // 阿拜多斯青
  '#7B68EE', // 千年科学紫
  '#F5A623', // 圣三一琥珀
  '#E05263', // 格黑娜绯红
  '#48B884', // 百鬼夜行翠
  '#64748B', // SRT 深灰蓝
] as const

export interface CommunityAcademyMeta {
  id:
    | 'schale'
    | 'millennium'
    | 'trinity'
    | 'abydos'
    | 'gehenna'
    | 'hyakkiyako'
    | 'shanhaijing'
    | 'redwinter'
    | 'valkyrie'
    | 'srt'
    | 'arius'
  fileName: string
  name: string
  en: string
  defaultAccent: string
}

export const COMMUNITY_ACADEMY_META: ReadonlyArray<CommunityAcademyMeta> = [
  { id: 'schale', fileName: 'schale.png', name: '沙勒', en: 'SCHALE', defaultAccent: '#4A8ACA' },
  { id: 'millennium', fileName: 'millennium.png', name: '千年', en: 'Millennium', defaultAccent: '#2F86EB' },
  { id: 'trinity', fileName: 'trinity.png', name: '圣三一', en: 'Trinity', defaultAccent: '#E69F22' },
  { id: 'abydos', fileName: 'abydos.png', name: '阿拜多斯', en: 'Abydos', defaultAccent: '#28B5B5' },
  { id: 'gehenna', fileName: 'gehenna.png', name: '格黑娜', en: 'Gehenna', defaultAccent: '#DC4C64' },
  { id: 'hyakkiyako', fileName: 'hyakkiyako.png', name: '百鬼夜行', en: 'Hyakkiyako', defaultAccent: '#F07B9C' },
  { id: 'shanhaijing', fileName: 'shanhaijing.png', name: '山海经', en: 'Shanhaijing', defaultAccent: '#38A878' },
  { id: 'redwinter', fileName: 'redwinter.png', name: '红冬', en: 'Red Winter', defaultAccent: '#C0394B' },
  { id: 'valkyrie', fileName: 'valkyrie.png', name: '瓦尔基里', en: 'Valkyrie', defaultAccent: '#6B66DC' },
  { id: 'srt', fileName: 'srt.png', name: 'SRT', en: 'SRT', defaultAccent: '#4C5B70' },
  { id: 'arius', fileName: 'arius.png', name: '阿里乌斯', en: 'Arius', defaultAccent: '#3A4556' },
] as const

export function getAcademyMetaByFileName(fileName: string): CommunityAcademyMeta | undefined {
  const clean = fileName.trim().toLowerCase()
  if (!clean) return undefined
  const stem = clean.replace(/\.(png|jpe?g|webp)$/i, '')
  return COMMUNITY_ACADEMY_META.find(
    (entry) => entry.fileName.toLowerCase() === clean || entry.id === stem,
  )
}

export const AVATAR_PATTERN_COUNT = 6

const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/
const CJK_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/

export function fnv1aHash(input: string): number {
  let hash = 0x811c9dc5
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i)
    hash = Math.imul(hash, 0x01000193)
  }
  return hash >>> 0
}

export function getDefaultDisplayName(workspaceKey: string): string {
  const raw = workspaceKey.startsWith('workspace:')
    ? workspaceKey.slice('workspace:'.length)
    : workspaceKey
  const trimmed = raw.trim()
  const lower = trimmed.toLowerCase()
  if (
    !trimmed ||
    lower === 'ungrouped' ||
    lower === '__ungrouped__' ||
    lower === '__schale__' ||
    lower === 'schale'
  ) {
    return 'Schale'
  }
  const normalized = trimmed.replace(/[\\/]+$/g, '')
  const segments = normalized.split(/[\\/]/).filter(Boolean)
  const leaf = segments.length > 0 ? segments[segments.length - 1] : normalized
  return leaf.trim() || 'Schale'
}

export function getDefaultAccent(workspaceKey: string): string {
  const hash = fnv1aHash(workspaceKey || 'schale')
  return KIVOTOS_ACCENTS[hash % KIVOTOS_ACCENTS.length]
}

export function getDefaultPatternIndex(workspaceKey: string): number {
  const hash = fnv1aHash(workspaceKey || 'schale')
  return (hash >>> 4) % AVATAR_PATTERN_COUNT
}

function extractInitials(name: string): string {
  const cleaned = name.trim()
  if (!cleaned) return 'S'

  const chars = Array.from(cleaned)
  if (CJK_RE.test(chars[0] ?? '')) {
    const cjkChars = chars.filter((ch) => !/[\s._\-/\\]/.test(ch))
    return cjkChars.slice(0, 2).join('') || 'S'
  }

  const tokens = cleaned
    .split(/[\s._\-/\\]+/)
    .map((part) => part.replace(/[^a-zA-Z0-9\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g, ''))
    .filter(Boolean)

  if (tokens.length >= 2) {
    const first = Array.from(tokens[0])[0] ?? ''
    const second = Array.from(tokens[1])[0] ?? ''
    return (first + second).toUpperCase() || 'S'
  }

  const single = tokens[0] ?? cleaned
  return Array.from(single).slice(0, 2).join('').toUpperCase() || 'S'
}

function escapeXml(value: string): string {
  return value
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;')
}

function clampByte(value: number): number {
  return Math.max(0, Math.min(255, Math.round(value)))
}

function shiftHexColor(hex: string, delta: number): string {
  const clean = hex.slice(1)
  const r = clampByte(Number.parseInt(clean.slice(0, 2), 16) + delta)
  const g = clampByte(Number.parseInt(clean.slice(2, 4), 16) + delta)
  const b = clampByte(Number.parseInt(clean.slice(4, 6), 16) + delta)
  const toHex = (n: number) => n.toString(16).padStart(2, '0')
  return `#${toHex(r)}${toHex(g)}${toHex(b)}`
}

function renderPatternOverlay(patternIndex: number): string {
  switch (patternIndex) {
    case 0:
      // Concentric Kivotos halo ring + cardinal ticks
      return [
        '<circle cx="32" cy="32" r="24" stroke="#FFFFFF" stroke-opacity="0.34" stroke-width="1.6" stroke-dasharray="18 6 4 6"/>',
        '<circle cx="32" cy="32" r="28" stroke="#FFFFFF" stroke-opacity="0.16" stroke-width="1"/>',
      ].join('')
    case 1:
      // Rotated diamond frame
      return [
        '<rect x="13" y="13" width="38" height="38" rx="6" transform="rotate(45 32 32)" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1.5"/>',
        '<circle cx="32" cy="10" r="2.2" fill="#FFFFFF" fill-opacity="0.55"/>',
      ].join('')
    case 2:
      // Dual orbital arc + star dot
      return [
        '<ellipse cx="32" cy="32" rx="26" ry="15" transform="rotate(-24 32 32)" stroke="#FFFFFF" stroke-opacity="0.34" stroke-width="1.5"/>',
        '<ellipse cx="32" cy="32" rx="26" ry="15" transform="rotate(24 32 32)" stroke="#FFFFFF" stroke-opacity="0.2" stroke-width="1.2"/>',
        '<circle cx="49" cy="18" r="2.4" fill="#FFFFFF" fill-opacity="0.7"/>',
      ].join('')
    case 3:
      // Hexagonal geometric ring
      return [
        '<polygon points="32,7 53,19 53,45 32,57 11,45 11,19" stroke="#FFFFFF" stroke-opacity="0.3" stroke-width="1.6" stroke-linejoin="round"/>',
        '<circle cx="32" cy="32" r="20" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="1"/>',
      ].join('')
    case 4:
      // Reticle corners + inner ring
      return [
        '<circle cx="32" cy="32" r="22" stroke="#FFFFFF" stroke-opacity="0.32" stroke-width="1.5"/>',
        '<path d="M32 6V13M32 51V58M6 32H13M51 32H58" stroke="#FFFFFF" stroke-opacity="0.48" stroke-width="1.8" stroke-linecap="round"/>',
      ].join('')
    case 5:
    default:
      // Diagonal ribbon + four-point sparkle
      return [
        '<path d="M-4 46L46 -4M18 68L68 18" stroke="#FFFFFF" stroke-opacity="0.18" stroke-width="7"/>',
        '<path d="M49 12L50.8 15.6L54.5 17.4L50.8 19.2L49 22.8L47.2 19.2L43.5 17.4L47.2 15.6Z" fill="#FFFFFF" fill-opacity="0.68"/>',
      ].join('')
  }
}

export function generateAvatarDataUri(
  workspaceKey: string,
  displayName?: string,
  accentOverride?: string,
  patternIndex?: number,
): string {
  const resolvedName =
    typeof displayName === 'string' && displayName.trim().length > 0
      ? displayName.trim()
      : getDefaultDisplayName(workspaceKey)

  const accent =
    typeof accentOverride === 'string' && HEX_COLOR_RE.test(accentOverride)
      ? accentOverride
      : getDefaultAccent(workspaceKey)

  const resolvedPattern =
    typeof patternIndex === 'number' && Number.isInteger(patternIndex)
      ? ((patternIndex % AVATAR_PATTERN_COUNT) + AVATAR_PATTERN_COUNT) % AVATAR_PATTERN_COUNT
      : getDefaultPatternIndex(workspaceKey)

  const initials = escapeXml(extractInitials(resolvedName))
  const lightStop = shiftHexColor(accent, 22)
  const darkStop = shiftHexColor(accent, -24)
  const fontSize = Array.from(initials).length >= 2 ? 22 : 26
  const patternSvg = renderPatternOverlay(resolvedPattern)

  const svg = [
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" width="64" height="64" fill="none">',
    `<title>${initials}</title>`,
    '<defs>',
    '<linearGradient id="bg" x1="8" y1="6" x2="56" y2="58" gradientUnits="userSpaceOnUse">',
    `<stop offset="0%" stop-color="${lightStop}"/>`,
    `<stop offset="100%" stop-color="${darkStop}"/>`,
    '</linearGradient>',
    '</defs>',
    '<rect width="64" height="64" rx="32" fill="url(#bg)"/>',
    '<circle cx="24" cy="20" r="26" fill="#FFFFFF" fill-opacity="0.1"/>',
    patternSvg,
    `<text x="32" y="33.5" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="system-ui,-apple-system,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif" font-size="${fontSize}" font-weight="700" letter-spacing="-0.02em">${initials}</text>`,
    '</svg>',
  ].join('')

  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`
}
