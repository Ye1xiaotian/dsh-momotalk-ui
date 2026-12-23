import { MOMOTALK_DSH_ICON_STANDALONE_SVG } from '../shared/brand-svg.ts'
import type { ThemeMode } from '../shared/types.ts'
import type { IndexInjectionLike } from './storage.ts'

export const BOOT_SPLASH_MARKER = '/* mt-boot-splash */'

const STATUS_STEPS: ReadonlyArray<readonly [number, string]> = [
  [0, '正在唤醒沙勒终端…'],
  [20, '校准基沃托斯通讯频道…'],
  [45, '装载学生档案与插件模块…'],
  [72, '同步对话工作区与主题样式…'],
  [95, '准备就绪，欢迎回来，老师！'],
]

function escapeForInlineJson(value: unknown): string {
  return JSON.stringify(value)
    .replaceAll('<', '\\u003c')
    .replaceAll('</', '<\\/')
}

function buildBootSplashStyle(): string {
  const css = `${BOOT_SPLASH_MARKER}
html[data-mt-boot-active] [data-dsh-boot] {
  opacity: 0 !important;
  pointer-events: none !important;
}

#mt-boot-splash {
  --mt-b-bg: #EBF1F8;
  --mt-b-card: #FFFFFF;
  --mt-b-border: rgba(251, 144, 167, 0.45);
  --mt-b-shadow: 0 4px 0 rgba(76, 91, 112, 0.12), 0 18px 40px rgba(76, 91, 112, 0.14);
  --mt-b-title: #2B3646;
  --mt-b-sub: #64748B;
  --mt-b-track: #EDF1F7;
  --mt-b-track-border: rgba(76, 91, 112, 0.10);
  --mt-b-badge-bg: #FFEDF1;
  --mt-b-badge-fg: #E05A7A;
  --mt-b-coral: #FB90A7;
  --mt-b-sky: #4A8ACA;
  position: fixed;
  inset: 0;
  z-index: 9999;
  display: grid;
  place-items: center;
  padding: 24px;
  box-sizing: border-box;
  background: var(--mt-b-bg);
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Microsoft YaHei", sans-serif;
  opacity: 1;
  transform: scale(1);
  transition: opacity 240ms cubic-bezier(0.22, 1, 0.36, 1), transform 240ms cubic-bezier(0.22, 1, 0.36, 1);
  -webkit-user-select: none;
  user-select: none;
}

#mt-boot-splash[data-mt-boot-theme="schale-night"] {
  --mt-b-bg: #0D1420;
  --mt-b-card: #1B2638;
  --mt-b-border: rgba(251, 144, 167, 0.34);
  --mt-b-shadow: 0 4px 0 rgba(6, 10, 18, 0.45), 0 20px 44px rgba(0, 0, 0, 0.48);
  --mt-b-title: #F1F5F9;
  --mt-b-sub: #94A3B8;
  --mt-b-track: #252E40;
  --mt-b-track-border: rgba(255, 255, 255, 0.08);
  --mt-b-badge-bg: rgba(251, 144, 167, 0.16);
  --mt-b-badge-fg: #FFB3C3;
}

#mt-boot-splash[data-mt-state="done"] {
  opacity: 0;
  transform: scale(1.015);
  pointer-events: none;
}

#mt-boot-splash .mt-boot-card {
  width: min(396px, 100%);
  padding: 34px 30px 28px;
  border-radius: 26px;
  background: var(--mt-b-card);
  border: 1.5px solid var(--mt-b-border);
  box-shadow: var(--mt-b-shadow);
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 18px;
  box-sizing: border-box;
  animation: mt-boot-card-in 360ms cubic-bezier(0.22, 1, 0.36, 1) both;
}

#mt-boot-splash .mt-boot-emblem {
  position: relative;
  width: 96px;
  height: 96px;
  display: grid;
  place-items: center;
}

#mt-boot-splash .mt-boot-halo {
  position: absolute;
  inset: 2px;
  border-radius: 28px;
  background: radial-gradient(circle, rgba(251, 144, 167, 0.38) 0%, rgba(74, 138, 202, 0.18) 55%, transparent 74%);
  animation: mt-boot-halo 2.2s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

#mt-boot-splash .mt-boot-orbit {
  position: absolute;
  inset: -4px;
  border-radius: 50%;
  border: 1.5px dashed rgba(251, 144, 167, 0.55);
  animation: mt-boot-orbit 12s linear infinite;
}

#mt-boot-splash .mt-boot-icon {
  position: relative;
  width: 68px;
  height: 68px;
  border-radius: 18px;
  box-shadow: 0 10px 24px rgba(251, 144, 167, 0.36), 0 0 0 3px rgba(255, 255, 255, 0.85);
  animation: mt-boot-float 2.6s ease-in-out infinite;
  overflow: hidden;
  display: block;
}

#mt-boot-splash[data-mt-boot-theme="schale-night"] .mt-boot-icon {
  box-shadow: 0 10px 26px rgba(251, 144, 167, 0.32), 0 0 0 3px rgba(255, 255, 255, 0.16);
}

#mt-boot-splash .mt-boot-icon svg {
  width: 100%;
  height: 100%;
  display: block;
}

#mt-boot-splash .mt-boot-heading {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 6px;
  text-align: center;
}

#mt-boot-splash .mt-boot-title {
  margin: 0;
  font-size: 19px;
  line-height: 24px;
  font-weight: 800;
  letter-spacing: 0.02em;
  color: var(--mt-b-title);
  display: inline-flex;
  align-items: center;
  gap: 6px;
}

#mt-boot-splash .mt-boot-cross {
  color: var(--mt-b-coral);
  font-weight: 700;
}

#mt-boot-splash .mt-boot-harness {
  color: var(--mt-b-sky);
}

#mt-boot-splash .mt-boot-badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 9px;
  border-radius: 999px;
  background: var(--mt-b-badge-bg);
  color: var(--mt-b-badge-fg);
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.12em;
}

#mt-boot-splash .mt-boot-progress {
  width: 100%;
  display: flex;
  align-items: center;
  gap: 10px;
}

#mt-boot-splash .mt-boot-bar-track {
  position: relative;
  flex: 1 1 auto;
  height: 10px;
  border-radius: 999px;
  background: var(--mt-b-track);
  border: 1px solid var(--mt-b-track-border);
  box-shadow: inset 0 1px 2px rgba(15, 23, 42, 0.08);
  overflow: visible;
}

#mt-boot-splash .mt-boot-bar-clip {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  overflow: hidden;
}

#mt-boot-splash .mt-boot-bar-fill {
  position: relative;
  width: 100%;
  height: 100%;
  border-radius: 999px;
  background: linear-gradient(90deg, #FB90A7 0%, #F472B6 42%, #4A8ACA 100%);
  box-shadow: 0 2px 10px rgba(251, 144, 167, 0.36);
  transform-origin: left center;
  transform: scaleX(0.06);
}

#mt-boot-splash .mt-boot-bar-sheen {
  position: absolute;
  inset: 0;
  border-radius: inherit;
  overflow: hidden;
  pointer-events: none;
}

#mt-boot-splash .mt-boot-bar-sheen::before {
  content: "";
  position: absolute;
  top: 0;
  bottom: 0;
  left: 0;
  width: 48%;
  background: linear-gradient(90deg, transparent 0%, rgba(255, 255, 255, 0.55) 50%, transparent 100%);
  transform: translateX(-140%) skewX(-18deg);
  animation: mt-boot-shimmer 1.6s cubic-bezier(0.22, 1, 0.36, 1) infinite;
}

#mt-boot-splash .mt-boot-bar-dot-rail {
  position: absolute;
  inset: 0;
  pointer-events: none;
  transform: translateX(-94%);
}

#mt-boot-splash .mt-boot-bar-dot {
  position: absolute;
  right: -2px;
  top: 50%;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #FFFFFF;
  border: 2px solid #4A8ACA;
  box-shadow: 0 0 10px rgba(74, 138, 202, 0.72);
  transform: translateY(-50%);
}

#mt-boot-splash .mt-boot-pct {
  flex: none;
  width: 40px;
  text-align: right;
  font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
  font-size: 12px;
  font-weight: 700;
  font-variant-numeric: tabular-nums;
  color: var(--mt-b-title);
}

#mt-boot-splash .mt-boot-status-row {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  min-height: 20px;
  max-width: 100%;
}

#mt-boot-splash .mt-boot-dots {
  display: inline-flex;
  align-items: center;
  gap: 3px;
  flex: none;
}

#mt-boot-splash .mt-boot-dots span {
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--mt-b-coral);
  animation: mt-boot-dot 1.2s ease-in-out infinite;
}

#mt-boot-splash .mt-boot-dots span:nth-child(2) {
  animation-delay: 160ms;
  background: #F472B6;
}

#mt-boot-splash .mt-boot-dots span:nth-child(3) {
  animation-delay: 320ms;
  background: var(--mt-b-sky);
}

#mt-boot-splash .mt-boot-status {
  margin: 0;
  font-size: 12.5px;
  line-height: 18px;
  font-weight: 600;
  color: var(--mt-b-sub);
  opacity: 1;
  transform: translateY(0);
  transition: opacity 160ms ease, transform 160ms ease;
}

#mt-boot-splash .mt-boot-status[data-mt-swap="true"] {
  opacity: 0;
  transform: translateY(3px);
}

@keyframes mt-boot-card-in {
  from {
    opacity: 0;
    transform: translateY(10px) scale(0.97);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

@keyframes mt-boot-float {
  0%, 100% {
    transform: translateY(0);
  }
  50% {
    transform: translateY(-5px);
  }
}

@keyframes mt-boot-halo {
  0%, 100% {
    transform: scale(0.94);
    opacity: 0.7;
  }
  50% {
    transform: scale(1.08);
    opacity: 1;
  }
}

@keyframes mt-boot-orbit {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

@keyframes mt-boot-shimmer {
  0% {
    transform: translateX(-140%) skewX(-18deg);
  }
  100% {
    transform: translateX(300%) skewX(-18deg);
  }
}

@keyframes mt-boot-dot {
  0%, 80%, 100% {
    opacity: 0.35;
    transform: scale(0.85);
  }
  40% {
    opacity: 1;
    transform: scale(1.15);
  }
}

@media (prefers-reduced-motion: reduce) {
  #mt-boot-splash .mt-boot-card,
  #mt-boot-splash .mt-boot-icon,
  #mt-boot-splash .mt-boot-halo,
  #mt-boot-splash .mt-boot-orbit,
  #mt-boot-splash .mt-boot-bar-sheen::before,
  #mt-boot-splash .mt-boot-dots span {
    animation: none;
  }
  #mt-boot-splash .mt-boot-bar-fill,
  #mt-boot-splash .mt-boot-bar-dot-rail,
  #mt-boot-splash .mt-boot-status {
    transition: none;
  }
}`
  return css.replace(/<\/style/gi, '<\\/style')
}

function buildBootSplashScript(themeMode: ThemeMode): string {
  const iconJson = escapeForInlineJson(MOMOTALK_DSH_ICON_STANDALONE_SVG)
  const modeJson = escapeForInlineJson(themeMode)
  const markerJson = escapeForInlineJson(BOOT_SPLASH_MARKER)
  const stepsJson = escapeForInlineJson(STATUS_STEPS)

  const script = `(() => {
  const MARKER = ${markerJson};
  const MODE = ${modeJson};
  const ICON_SVG = ${iconJson};
  const STEPS = ${stepsJson};
  const MAX_WAIT_MS = 15000;
  const HOLD_DONE_MS = 180;
  const EXIT_MS = 260;
  const PRE_MOUNT_WAIT_MS = 1200;

  if (typeof document === 'undefined' || !document.documentElement) return;
  if (document.getElementById('mt-boot-splash')) return;

  const removeInjectedStyle = () => {
    const styles = document.head ? document.head.querySelectorAll('style') : [];
    for (const styleEl of styles) {
      if (styleEl.textContent && styleEl.textContent.indexOf(MARKER) === 0) {
        styleEl.remove();
      }
    }
  };

  const resolveTheme = () => {
    if (MODE === 'schale-night') return 'schale-night';
    if (MODE === 'daylight') return 'daylight';
    const bodyDark = document.body && document.body.hasAttribute('data-ds-dark-theme');
    const sysDark = typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches;
    return bodyDark || sysDark ? 'schale-night' : 'daylight';
  };

  const statusFor = (pct) => {
    let text = STEPS[0][1];
    for (let i = 0; i < STEPS.length; i += 1) {
      if (pct >= STEPS[i][0]) text = STEPS[i][1];
    }
    return text;
  };

  const mount = () => {
    if (!document.body) return;
    if (document.getElementById('mt-boot-splash')) return;
    const bootEl = document.querySelector('[data-dsh-boot]');
    if (!bootEl) {
      removeInjectedStyle();
      return;
    }

    const html = document.documentElement;
    html.setAttribute('data-mt-boot-active', 'true');

    const root = document.createElement('div');
    root.id = 'mt-boot-splash';
    root.setAttribute('data-mt-boot-theme', resolveTheme());
    root.setAttribute('role', 'status');
    root.setAttribute('aria-live', 'polite');
    root.setAttribute('aria-label', 'MomoTalk Harness 正在加载');

    const card = document.createElement('div');
    card.className = 'mt-boot-card';

    const emblem = document.createElement('div');
    emblem.className = 'mt-boot-emblem';
    const halo = document.createElement('span');
    halo.className = 'mt-boot-halo';
    const orbit = document.createElement('span');
    orbit.className = 'mt-boot-orbit';
    const icon = document.createElement('span');
    icon.className = 'mt-boot-icon';
    icon.innerHTML = ICON_SVG;
    emblem.append(halo, orbit, icon);

    const heading = document.createElement('div');
    heading.className = 'mt-boot-heading';
    const title = document.createElement('div');
    title.className = 'mt-boot-title';
    const nameLeft = document.createElement('span');
    nameLeft.textContent = 'MomoTalk';
    const cross = document.createElement('span');
    cross.className = 'mt-boot-cross';
    cross.textContent = '×';
    const nameRight = document.createElement('span');
    nameRight.className = 'mt-boot-harness';
    nameRight.textContent = 'Harness';
    title.append(nameLeft, cross, nameRight);
    const badge = document.createElement('span');
    badge.className = 'mt-boot-badge';
    badge.textContent = 'SCHALE TERMINAL';
    heading.append(title, badge);

    const progress = document.createElement('div');
    progress.className = 'mt-boot-progress';
    const track = document.createElement('div');
    track.className = 'mt-boot-bar-track';
    const clip = document.createElement('div');
    clip.className = 'mt-boot-bar-clip';
    const fill = document.createElement('div');
    fill.className = 'mt-boot-bar-fill';
    const sheen = document.createElement('span');
    sheen.className = 'mt-boot-bar-sheen';
    fill.append(sheen);
    clip.append(fill);
    const dotRail = document.createElement('div');
    dotRail.className = 'mt-boot-bar-dot-rail';
    const dot = document.createElement('span');
    dot.className = 'mt-boot-bar-dot';
    dotRail.append(dot);
    track.append(clip, dotRail);
    const pctEl = document.createElement('span');
    pctEl.className = 'mt-boot-pct';
    pctEl.textContent = '6%';
    progress.append(track, pctEl);

    const statusRow = document.createElement('div');
    statusRow.className = 'mt-boot-status-row';
    const dots = document.createElement('span');
    dots.className = 'mt-boot-dots';
    dots.setAttribute('aria-hidden', 'true');
    dots.append(document.createElement('span'), document.createElement('span'), document.createElement('span'));
    const statusEl = document.createElement('p');
    statusEl.className = 'mt-boot-status';
    let currentStatus = STEPS[0][1];
    statusEl.textContent = currentStatus;
    statusRow.append(dots, statusEl);

    card.append(emblem, heading, progress, statusRow);
    root.append(card);
    document.body.append(root);

    const startedAt = Date.now();
    let displayed = 6;
    let realTarget = 10;
    let disposed = false;
    let completing = false;
    let rafId = 0;
    let holdTimer = 0;
    let exitTimer = 0;
    let swapTimer = 0;
    let safetyTimer = 0;
    let observer = null;

    const cleanup = () => {
      if (disposed) return;
      disposed = true;
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (rafId) cancelAnimationFrame(rafId);
      if (holdTimer) clearTimeout(holdTimer);
      if (exitTimer) clearTimeout(exitTimer);
      if (swapTimer) clearTimeout(swapTimer);
      if (safetyTimer) clearTimeout(safetyTimer);
      html.removeAttribute('data-mt-boot-active');
      root.remove();
      removeInjectedStyle();
    };

    const setStatusText = (next) => {
      if (next === currentStatus) return;
      currentStatus = next;
      statusEl.setAttribute('data-mt-swap', 'true');
      if (swapTimer) clearTimeout(swapTimer);
      swapTimer = window.setTimeout(() => {
        statusEl.textContent = next;
        statusEl.removeAttribute('data-mt-swap');
      }, 90);
    };

    let lastRenderKey = '';

    const renderBar = (value) => {
      const clamped = Math.max(0, Math.min(100, value));
      const key = clamped.toFixed(1);
      if (key === lastRenderKey) return;
      lastRenderKey = key;
      fill.style.transform = 'scaleX(' + (clamped / 100).toFixed(4) + ')';
      dotRail.style.transform = 'translateX(' + (clamped - 100).toFixed(2) + '%)';
      pctEl.textContent = Math.round(clamped) + '%';
      setStatusText(statusFor(clamped));
    };

    const finish = () => {
      if (disposed || completing) return;
      completing = true;
      if (observer) {
        observer.disconnect();
        observer = null;
      }
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      renderBar(100);
      holdTimer = window.setTimeout(() => {
        if (disposed) return;
        root.setAttribute('data-mt-state', 'done');
        html.removeAttribute('data-mt-boot-active');
        exitTimer = window.setTimeout(cleanup, EXIT_MS);
      }, HOLD_DONE_MS);
    };

    const scheduleTick = () => {
      if (disposed || completing || rafId) return;
      rafId = requestAnimationFrame(tick);
    };

    const inspectDom = () => {
      if (disposed || completing) return;
      const liveBoot = document.querySelector('[data-dsh-boot]');
      if (!liveBoot) {
        finish();
        return;
      }
      const spinner = liveBoot.querySelector('[data-dsh-boot-spinner]');
      if (!spinner) {
        // DSH replaced the spinner with a startup error list; reveal native errors immediately.
        cleanup();
        return;
      }
      const rawArc = spinner.style.getPropertyValue('--dsh-boot-arc');
      const arcDeg = Number.parseFloat(rawArc);
      if (Number.isFinite(arcDeg)) {
        const ratio = Math.max(0, Math.min(1, (arcDeg - 72) / 216));
        const mapped = 14 + ratio * 80;
        if (mapped > realTarget) {
          realTarget = mapped;
          scheduleTick();
        }
      }
    };

    const tick = () => {
      rafId = 0;
      if (disposed || completing) return;
      const elapsed = Date.now() - startedAt;
      const floorCreep = Math.min(22, 6 + (elapsed / 2200) * 16);
      const target = Math.min(94, Math.max(realTarget, floorCreep));
      displayed += (target - displayed) * 0.16;
      if (target - displayed < 0.2) displayed = target;
      renderBar(displayed);
      if (elapsed < 2200 || displayed < target) {
        scheduleTick();
      }
    };

    const observeTarget = document.getElementById('root') || document.body;
    observer = new MutationObserver(inspectDom);
    observer.observe(observeTarget, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ['style', 'data-dsh-boot', 'data-dsh-boot-spinner'],
    });

    safetyTimer = window.setTimeout(cleanup, MAX_WAIT_MS);
    inspectDom();
    scheduleTick();
  };

  if (document.querySelector('[data-dsh-boot]')) {
    mount();
    return;
  }

  const alreadyMounted = Boolean(
    document.querySelector('[data-slot="main.conversation"], [data-mt-part="app-frame"]'),
  );
  if (alreadyMounted) {
    removeInjectedStyle();
    return;
  }

  let waitObserver = null;
  let waitTimer = 0;
  const stopWait = () => {
    if (waitObserver) {
      waitObserver.disconnect();
      waitObserver = null;
    }
    if (waitTimer) {
      clearTimeout(waitTimer);
      waitTimer = 0;
    }
  };

  waitObserver = new MutationObserver(() => {
    if (document.querySelector('[data-dsh-boot]')) {
      stopWait();
      mount();
      return;
    }
    if (document.querySelector('[data-slot="main.conversation"], [data-mt-part="app-frame"]')) {
      stopWait();
      removeInjectedStyle();
    }
  });
  waitObserver.observe(document.documentElement, { childList: true, subtree: true });
  waitTimer = window.setTimeout(() => {
    stopWait();
    if (!document.getElementById('mt-boot-splash')) removeInjectedStyle();
  }, PRE_MOUNT_WAIT_MS);
})();`

  return script.replace(/<\/script/gi, '<\\/script')
}

export function buildBootSplashInjections(themeMode: ThemeMode): IndexInjectionLike[] {
  return [
    { kind: 'style', text: buildBootSplashStyle() },
    { kind: 'script', placement: 'body', text: buildBootSplashScript(themeMode) },
  ]
}
