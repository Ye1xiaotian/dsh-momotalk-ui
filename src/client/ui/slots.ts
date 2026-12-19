import { createElement } from 'react'
import { createRoot } from 'react-dom/client'
import type {
  ClientContextLike,
  MomoTalkRuntimeStore,
  SlotsServiceLike,
} from '../../shared/client-contract.ts'
import { PACKAGE_NAME, QUIET_ATTR } from '../../shared/types.ts'
import { CharacterEditModal } from './CharacterEditModal.tsx'
import { HeaderCharacterPill } from './HeaderCharacterPill.tsx'
import { SettingsPanel } from './SettingsPanel.tsx'

function toDisposer(candidate: unknown): (() => void) | null {
  if (typeof candidate === 'function') {
    return candidate as () => void
  }
  if (
    candidate !== null &&
    typeof candidate === 'object' &&
    'dispose' in candidate &&
    typeof (candidate as { dispose?: unknown }).dispose === 'function'
  ) {
    const disposable = candidate as { dispose: () => void }
    return () => disposable.dispose()
  }
  return null
}

export function registerSlots(ctx: ClientContextLike, store: MomoTalkRuntimeStore): () => void {
  const disposers = new Set<() => void>()
  let disposed = false

  const addDisposer = (fn: unknown) => {
    const disposer = toDisposer(fn)
    if (!disposer) return
    if (disposed) {
      try {
        disposer()
      } catch {
        // ignore cleanup errors during late disposal
      }
      return
    }
    disposers.add(disposer)
  }

  const mountOnSlots = (slots: SlotsServiceLike) => {
    if (disposed || typeof slots.inject !== 'function' || typeof slots.register !== 'function') {
      return
    }

    const safeInject = (
      slotName: string,
      options: Record<string, unknown>,
      render: () => unknown,
    ) => {
      try {
        let regOff: (() => void) | null = null
        let injectOff: (() => void) | null = null
        injectOff = toDisposer(
          slots.inject(slotName, () => {
            if (disposed) return () => {}
            regOff = toDisposer(slots.register(options, render))
            return regOff ?? (() => {})
          }),
        )
        addDisposer(() => {
          if (injectOff) {
            injectOff()
          } else {
            regOff?.()
          }
        })
      } catch (err) {
        ctx.logger?.warn?.(`[${PACKAGE_NAME}] failed to register slot "${slotName}":`, err)
      }
    }

    safeInject(
      'settings.section',
      { name: 'settings.section', id: 'momotalk', order: 23, label: () => 'MomoTalk UI' },
      () => createElement(SettingsPanel, { store }),
    )

    safeInject(
      'plugins.bundle.config',
      { name: 'plugins.bundle.config', key: PACKAGE_NAME },
      () => createElement(SettingsPanel, { store }),
    )

    safeInject(
      'conversation.session.header.utilities',
      {
        name: 'conversation.session.header.utilities',
        id: 'momotalk-character-pill',
        order: 5,
      },
      () => createElement(HeaderCharacterPill, { store }),
    )
  }

  try {
    if (typeof ctx.inject === 'function') {
      const injectHandle = ctx.inject(['slots'], (scope) => {
        if (disposed) return
        const resolved = (scope?.slots ?? ctx.slots) as SlotsServiceLike | undefined
        if (resolved) {
          mountOnSlots(resolved)
        }
      })
      addDisposer(injectHandle)
    } else if (ctx.slots) {
      mountOnSlots(ctx.slots)
    }
  } catch (err) {
    ctx.logger?.warn?.(`[${PACKAGE_NAME}] failed to inject slots service:`, err)
  }

  return () => {
    if (disposed) return
    disposed = true
    const list = Array.from(disposers)
    disposers.clear()
    for (const dispose of list) {
      try {
        dispose()
      } catch {
        // ignore slot disposal errors on teardown
      }
    }
  }
}

export function mountGlobalOverlay(store: MomoTalkRuntimeStore): () => void {
  if (typeof document === 'undefined' || !document.body) {
    return () => {}
  }

  const host = document.createElement('div')
  host.setAttribute(QUIET_ATTR, 'true')
  host.className = 'mt-overlay-host'
  document.body.appendChild(host)

  const root = createRoot(host)
  root.render(createElement(CharacterEditModal, { store }))

  let unmounted = false
  return () => {
    if (unmounted) return
    unmounted = true
    try {
      root.unmount()
    } catch {
      // ignore unmount errors on teardown
    }
    host.remove()
  }
}
