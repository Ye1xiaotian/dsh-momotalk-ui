import { PACKAGE_NAME } from '../shared/types.ts'
import { registerRoutes } from './routes.ts'
import { Config, registerSettings } from './settings.ts'
import type { HostContextLike } from './storage.ts'

export const name = PACKAGE_NAME
export { Config }

export function apply(ctx: HostContextLike): void {
  if (typeof ctx.inject === 'function') {
    ctx.inject(['webServer'], (scope) => {
      registerRoutes(ctx, scope)
    })
  } else {
    registerRoutes(ctx, ctx)
  }
  registerSettings(ctx)
}
