import { PACKAGE_NAME } from '../../shared/types.ts'
import { buildMomoTalkCss } from '../styles/index.ts'

export const STYLE_ELEMENT_ID = 'dsh-momotalk-style'
export const STYLE_PLUGIN_CSS = `${PACKAGE_NAME}/client.css`

export interface StyleMountController {
  sync(active: boolean): void
  dispose(): void
}

export function createStyleMount(): StyleMountController {
  let cachedCss: string | null = null
  let mountedEl: HTMLStyleElement | null = null

  const getCss = (): string => {
    if (cachedCss !== null) {
      return cachedCss
    }
    const built = buildMomoTalkCss()
    cachedCss = built
    return built
  }

  const removeExisting = (): void => {
    if (mountedEl) {
      mountedEl.remove()
      mountedEl = null
    }
    if (typeof document !== 'undefined') {
      const stale = document.getElementById(STYLE_ELEMENT_ID)
      if (stale) stale.remove()
    }
  }

  const sync = (active: boolean): void => {
    if (typeof document === 'undefined' || !document.head) return
    if (!active) {
      removeExisting()
      return
    }

    const css = getCss()
    let styleEl = mountedEl
    if (!styleEl || !styleEl.isConnected) {
      const existing = document.getElementById(STYLE_ELEMENT_ID)
      if (existing instanceof HTMLStyleElement) {
        styleEl = existing
      } else {
        if (existing) existing.remove()
        styleEl = document.createElement('style')
        styleEl.id = STYLE_ELEMENT_ID
      }
      mountedEl = styleEl
    }

    if (styleEl.getAttribute('data-plugin') !== PACKAGE_NAME) {
      styleEl.setAttribute('data-plugin', PACKAGE_NAME)
    }
    if (styleEl.getAttribute('data-plugin-css') !== STYLE_PLUGIN_CSS) {
      styleEl.setAttribute('data-plugin-css', STYLE_PLUGIN_CSS)
    }
    if (styleEl.textContent !== css) {
      styleEl.textContent = css
    }
    if (styleEl.parentElement !== document.head) {
      document.head.appendChild(styleEl)
    }
  }

  const dispose = (): void => {
    removeExisting()
  }

  return { sync, dispose }
}
