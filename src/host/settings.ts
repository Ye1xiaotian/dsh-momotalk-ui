import { DEFAULT_CONFIG, PACKAGE_NAME } from '../shared/types.ts'
import type { HostContextLike } from './storage.ts'

interface SchemaLike {
  volatile?: () => SchemaLike
  default?: (value: unknown) => SchemaLike
}

interface SchemaFactoryLike {
  object(dict: Record<string, SchemaLike>): SchemaLike
  boolean(): SchemaLike & { default(value: boolean): SchemaLike }
  union(values: readonly unknown[]): SchemaLike & { default(value: unknown): SchemaLike }
  number?: () => SchemaLike & { default(value: number): SchemaLike }
}

async function resolveSchemaFactory(): Promise<SchemaFactoryLike | null> {
  try {
    const { createRequire } = await import('node:module')
    const anchor = typeof process.argv[1] === 'string' && process.argv[1] !== '' ? process.argv[1] : import.meta.url
    const factory = createRequire(anchor)('@deepseek-ai/schemastery') as SchemaFactoryLike | undefined
    if (factory !== null && factory !== undefined && typeof factory.object === 'function') return factory
  } catch {
    // Fall through to ESM / local resolution.
  }
  try {
    const { createRequire } = await import('node:module')
    const factory = createRequire(import.meta.url)('@deepseek-ai/schemastery') as SchemaFactoryLike | undefined
    if (factory !== null && factory !== undefined && typeof factory.object === 'function') return factory
  } catch {
    // Fall through to dynamic import.
  }
  try {
    const specifier = '@deepseek-ai/schemastery'
    const resolved = (await import(specifier)) as { default?: SchemaFactoryLike; Schema?: SchemaFactoryLike }
    const factory = resolved?.default ?? resolved?.Schema ?? null
    return factory !== null && factory !== undefined && typeof factory.object === 'function' ? factory : null
  } catch {
    return null
  }
}

function volatileField(field: SchemaLike): SchemaLike {
  return typeof field?.volatile === 'function' ? field.volatile() : field
}

const SchemaFactory = await resolveSchemaFactory()

export const Config =
  SchemaFactory === null
    ? undefined
    : SchemaFactory.object({
        enabled: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.enabled)),
        themeMode: volatileField(
          SchemaFactory.union(['auto', 'daylight', 'schale-night']).default(DEFAULT_CONFIG.themeMode),
        ),
        railMode: volatileField(SchemaFactory.union(['rail', 'compact']).default(DEFAULT_CONFIG.railMode)),
        assistantBubble: volatileField(
          SchemaFactory.union(['classic-slate', 'clean-card']).default(DEFAULT_CONFIG.assistantBubble),
        ),
        userBubble: volatileField(SchemaFactory.union(['sky', 'coral']).default(DEFAULT_CONFIG.userBubble)),
        showBio: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.showBio)),
        showClubTag: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.showClubTag)),
        autoRandomAvatar: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.autoRandomAvatar)),
        soundEnabled: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.soundEnabled)),
        uiSoundEnabled: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.uiSoundEnabled)),
        soundMode: volatileField(SchemaFactory.union(['all', 'background']).default(DEFAULT_CONFIG.soundMode)),
        ...(typeof SchemaFactory.number === 'function'
          ? { soundVolume: volatileField(SchemaFactory.number().default(DEFAULT_CONFIG.soundVolume)) }
          : {}),
        academyAccent: volatileField(
          SchemaFactory.union(['schale', 'millennium', 'trinity', 'abydos', 'gehenna']).default(
            DEFAULT_CONFIG.academyAccent,
          ),
        ),
        watermarkEnabled: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.watermarkEnabled)),
      })

export function registerSettings(ctx: HostContextLike): void {
  const report = (message: string, error: unknown) =>
    ctx.logger?.warn?.(`${PACKAGE_NAME}: ${message}: ${error instanceof Error ? error.message : String(error)}`)

  if (typeof ctx.inject !== 'function') {
    report('settings registration skipped', new Error('the host context offers no inject'))
    return
  }

  ctx.inject(['settings'], (scope) => {
    const settings = scope.settings
    if (typeof settings?.configure !== 'function') {
      report('settings registration skipped', new Error('the settings service offers no configure'))
      return
    }
    if (typeof scope.effect === 'function') {
      scope.effect(() => settings.configure({ auto: false }, ctx.fiber), `${PACKAGE_NAME}: settings presentation`)
    } else {
      settings.configure({ auto: false }, ctx.fiber)
    }
  })
}
