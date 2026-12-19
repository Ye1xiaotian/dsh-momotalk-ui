import type { ClientContextLike } from '../shared/client-contract.ts'
import { PACKAGE_NAME } from '../shared/types.ts'
import { createDomBridge } from './runtime/dom-bridge.ts'
import { createMomoTalkStore } from './runtime/store.ts'
import { mountGlobalOverlay, registerSlots } from './ui/slots.ts'

export const name = PACKAGE_NAME
export const inject: string[] = []

export function apply(ctx: ClientContextLike): void {
  const store = createMomoTalkStore({ logger: ctx.logger })
  const domBridge = createDomBridge(store, ctx.logger)
  const disposeSlots = registerSlots(ctx, store)
  const disposeOverlay = mountGlobalOverlay(store)

  domBridge.start()
  void store.hydrate()

  const disposeAll = (): void => {
    domBridge.dispose()
    disposeOverlay()
    disposeSlots()
    store.dispose()
  }

  if (typeof ctx.effect === 'function') {
    ctx.effect(() => disposeAll, `${PACKAGE_NAME}:client`)
  }
}
