import { chatCss } from './chat.ts'
import { chromeCss } from './chrome.ts'
import { composerHeroCss } from './composer-hero.ts'
import { motionCss } from './motion.ts'
import { settingsCss } from './settings.ts'
import { sidebarCss } from './sidebar.ts'
import { surfacesCss } from './surfaces.ts'
import { tokensCss } from './tokens.ts'

export {
  chatCss,
  chromeCss,
  composerHeroCss,
  motionCss,
  settingsCss,
  sidebarCss,
  surfacesCss,
  tokensCss,
}

export function buildMomoTalkCss(): string {
  return [
    tokensCss,
    chromeCss,
    sidebarCss,
    chatCss,
    composerHeroCss,
    surfacesCss,
    settingsCss,
    motionCss,
  ].join('\n\n')
}
