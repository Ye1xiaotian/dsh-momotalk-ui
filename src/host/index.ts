import { PACKAGE_NAME } from '../shared/types.ts'
import { buildBootSplashInjections } from './boot-splash.ts'
import { registerRoutes } from './routes.ts'
import { Config, registerSettings } from './settings.ts'
import { readState, type HostContextLike, type IndexInjectionLike } from './storage.ts'

export const name = PACKAGE_NAME
export { Config }

function registerBootSplash(ctx: HostContextLike): void {
  if (typeof ctx.on !== 'function') return
  const dispose = ctx.on('webserver/index-inject', (table: IndexInjectionLike[]) => {
    if (!Array.isArray(table)) return
    const state = readState(ctx)
    if (!state.config.enabled) return
    table.push(...buildBootSplashInjections(state.config.themeMode))
  })
  if (typeof ctx.effect === 'function' && typeof dispose === 'function') {
    ctx.effect(() => dispose, `${PACKAGE_NAME}:boot-splash`)
  }
}

export function apply(ctx: HostContextLike): void {
  registerBootSplash(ctx)
  if (typeof ctx.inject === 'function') {
    ctx.inject(['webServer'], (scope) => {
      registerRoutes(ctx, scope)
    })
  } else {
    registerRoutes(ctx, ctx)
  }
  registerSettings(ctx)
}
