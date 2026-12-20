import type { CharacterStoreMap } from '../../shared/types.ts'

export function pickRandomUnusedAvatar(
  items: readonly { fileName: string }[],
  characters: CharacterStoreMap,
  excludeFileName?: string,
  rng: () => number = Math.random,
): string | null {
  if (items.length === 0) return null

  const used = new Set<string>()
  for (const profile of Object.values(characters)) {
    const file = profile?.avatarFile?.trim()
    if (file) used.add(file)
  }

  const unused = items.filter((item) => !used.has(item.fileName) && item.fileName !== excludeFileName)
  const candidates =
    unused.length > 0
      ? unused
      : items.filter((item) => item.fileName !== excludeFileName)
  const pool = candidates.length > 0 ? candidates : items

  const raw = rng()
  const clamped = Number.isFinite(raw) ? Math.max(0, Math.min(0.999999, raw)) : 0
  const index = Math.floor(clamped * pool.length)
  return pool[index]?.fileName ?? null
}
