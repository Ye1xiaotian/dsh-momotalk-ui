import { spawn } from "node:child_process";
import { copyFileSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, extname, join, resolve, sep } from "node:path";
//#region src/shared/types.ts
const PACKAGE_NAME = "dsh-momotalk-ui";
const API_BASE = "dsh-momotalk-ui/api";
const DEFAULT_CONFIG = {
	enabled: true,
	themeMode: "daylight",
	railMode: "rail",
	assistantBubble: "classic-slate",
	userBubble: "sky",
	showBio: true,
	showClubTag: true,
	autoRandomAvatar: true,
	soundEnabled: true,
	uiSoundEnabled: true,
	soundMode: "all",
	soundVolume: 60,
	academyAccent: "schale",
	watermarkEnabled: false
};
//#endregion
//#region src/shared/brand-svg.ts
const MOMOTALK_DSH_ICON_STANDALONE_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">
  <rect width="64" height="64" rx="16" fill="#FB90A7"/>
  <path d="M32 10C18.74 10 8.5 18.92 8.5 30.7c0 5.98 2.74 11.24 7.3 14.9-.36 3.16-1.54 6.12-3.46 8.4-.38.46.04 1.18.62 1.02 4.06-.98 7.74-2.76 10.64-5.08 2.54.78 5.24 1.22 8.4 1.22 13.26 0 23.5-8.92 23.5-20.46C55.5 18.92 45.26 10 32 10Z" fill="#FFFFFF" fill-opacity="0.22" stroke="#FFFFFF" stroke-width="3" stroke-linejoin="round"/>
  <path d="M20.2 32.8c0-6.15 4.9-10.85 11.5-10.85 5.5 0 9.88 3.2 11 7.92.5 2.04 2.46 2.34 3.98 1.34.82-.54 1.74-.22 1.86.74.28 2.58-1.04 5.26-3.34 6.54-1.1.6-2.1 1.56-3.34 2.64-2.58 2.2-6.14 3.24-10.16 3.24-6.72 0-11.5-4.66-11.5-11.57Z" fill="#FFFFFF"/>
  <path d="M25.4 29.1c1.5-1.46 3.7-1.46 5.2 0 1.5-1.46 3.7-1.46 5.2 0 1.32 1.26 1.32 3.32 0 4.58l-5.2 4.98-5.2-4.98a3.25 3.25 0 0 1 0-4.58Z" fill="#FB90A7"/>
  <circle cx="37.6" cy="29.45" r="1.7" fill="#FB90A7"/>
</svg>`;
//#endregion
//#region src/host/boot-splash.ts
const BOOT_SPLASH_MARKER = "/* mt-boot-splash */";
const STATUS_STEPS = [
	[0, "正在唤醒沙勒终端…"],
	[20, "校准基沃托斯通讯频道…"],
	[45, "装载学生档案与插件模块…"],
	[72, "同步对话工作区与主题样式…"],
	[95, "准备就绪，欢迎回来，老师！"]
];
function escapeForInlineJson(value) {
	return JSON.stringify(value).replaceAll("<", "\\u003c").replaceAll("</", "<\\/");
}
function buildBootSplashStyle() {
	return `${BOOT_SPLASH_MARKER}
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
}`.replace(/<\/style/gi, "<\\/style");
}
function buildBootSplashScript(themeMode) {
	const iconJson = escapeForInlineJson(MOMOTALK_DSH_ICON_STANDALONE_SVG);
	const modeJson = escapeForInlineJson(themeMode);
	return `(() => {
  const MARKER = ${escapeForInlineJson(BOOT_SPLASH_MARKER)};
  const MODE = ${modeJson};
  const ICON_SVG = ${iconJson};
  const STEPS = ${escapeForInlineJson(STATUS_STEPS)};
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
})();`.replace(/<\/script/gi, "<\\/script");
}
function buildBootSplashInjections(themeMode) {
	return [{
		kind: "style",
		text: buildBootSplashStyle()
	}, {
		kind: "script",
		placement: "body",
		text: buildBootSplashScript(themeMode)
	}];
}
//#endregion
//#region src/host/storage.ts
var ValidationError = class extends Error {
	statusCode;
	constructor(message, statusCode = 400) {
		super(message);
		this.name = "ValidationError";
		this.statusCode = statusCode;
	}
};
const STATE_FILE = "state.json";
let writeSeq = 0;
const MAX_CHARACTERS = 200;
const WORKSPACE_KEY_MAX = 300;
const DISPLAY_NAME_MAX = 60;
const CLUB_TAG_MAX = 40;
const BIO_MAX = 120;
const GREETING_MAX = 60;
const AVATAR_DATA_URL_MAX = 32e3;
const WATERMARK_DATA_URL_MAX = 12e4;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const RASTER_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
const UNSAFE_HTML_RE = /[<>]/g;
const FORBIDDEN_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
const THEME_MODES = [
	"auto",
	"daylight",
	"schale-night"
];
const RAIL_MODES = ["rail", "compact"];
const ASSISTANT_BUBBLES = ["classic-slate", "clean-card"];
const USER_BUBBLES = ["sky", "coral"];
const SOUND_MODES = ["all", "background"];
const ACADEMY_ACCENTS = [
	"schale",
	"millennium",
	"trinity",
	"abydos",
	"gehenna"
];
const AVATARS_SUBDIR = "avatars";
const ACADEMIES_SUBDIR = "academies";
const MAX_LOCAL_AVATARS = 120;
const MAX_LOCAL_AVATAR_BYTES = 2 * 1024 * 1024;
const PNG_MAGIC = [
	137,
	80,
	78,
	71,
	13,
	10,
	26,
	10
];
const COMMUNITY_ACADEMY_BASES = ["https://schaledb.com/", "https://raw.githubusercontent.com/SchaleDB/SchaleDB/main/"];
const COMMUNITY_ACADEMY_SOURCES = [
	{
		id: "schale",
		fileName: "schale.png",
		path: "images/schale.png"
	},
	{
		id: "millennium",
		fileName: "millennium.png",
		path: "images/schoolicon/School_Icon_MILLENNIUM_W.png"
	},
	{
		id: "trinity",
		fileName: "trinity.png",
		path: "images/schoolicon/School_Icon_TRINITY_W.png"
	},
	{
		id: "abydos",
		fileName: "abydos.png",
		path: "images/schoolicon/School_Icon_ABYDOS_W.png"
	},
	{
		id: "gehenna",
		fileName: "gehenna.png",
		path: "images/schoolicon/School_Icon_GEHENNA_W.png"
	},
	{
		id: "hyakkiyako",
		fileName: "hyakkiyako.png",
		path: "images/schoolicon/School_Icon_HYAKKIYAKO_W.png"
	},
	{
		id: "shanhaijing",
		fileName: "shanhaijing.png",
		path: "images/schoolicon/School_Icon_SHANHAIJING_W.png"
	},
	{
		id: "redwinter",
		fileName: "redwinter.png",
		path: "images/schoolicon/School_Icon_REDWINTER_W.png"
	},
	{
		id: "valkyrie",
		fileName: "valkyrie.png",
		path: "images/schoolicon/School_Icon_VALKYRIE_W.png"
	},
	{
		id: "srt",
		fileName: "srt.png",
		path: "images/schoolicon/School_Icon_SRT_W.png"
	},
	{
		id: "arius",
		fileName: "arius.png",
		path: "images/schoolicon/School_Icon_ARIUS_W.png"
	}
];
const LOCAL_AVATAR_MIME_BY_EXT = {
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp"
};
function normalizeAssistantBubble(value) {
	if (value === "classic-slate-prose") return "classic-slate";
	if (typeof value === "string" && ASSISTANT_BUBBLES.includes(value)) return value;
}
function isPlainObject(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
function resolveStorageRoot(ctx) {
	const resolvePath = ctx?.get?.("dshHomePath");
	if (typeof resolvePath === "function") {
		const resolved = resolvePath(PACKAGE_NAME);
		if (typeof resolved === "string" && resolved.length > 0) return resolved;
	}
	const envHome = process.env.DSH_HOME;
	return join(typeof envHome === "string" && envHome.length > 0 ? envHome : join(homedir(), ".dsh"), PACKAGE_NAME);
}
function resolveAvatarsDir(ctx) {
	return join(resolveStorageRoot(ctx), AVATARS_SUBDIR);
}
function resolveAcademiesDir(ctx) {
	return join(resolveStorageRoot(ctx), ACADEMIES_SUBDIR);
}
function isPngBuffer(buffer) {
	if (buffer.byteLength < PNG_MAGIC.length) return false;
	for (let i = 0; i < PNG_MAGIC.length; i += 1) if (buffer[i] !== PNG_MAGIC[i]) return false;
	return true;
}
function writeBinaryAtomic(targetPath, data) {
	mkdirSync(resolve(targetPath, ".."), { recursive: true });
	const tmp = `${targetPath}.${process.pid}.${Date.now()}.${++writeSeq}.tmp`;
	try {
		writeFileSync(tmp, data);
		for (let attempt = 0; attempt < 5; attempt += 1) try {
			renameSync(tmp, targetPath);
			return;
		} catch (err) {
			const code = err?.code;
			if (code !== "EPERM" && code !== "EBUSY") throw err;
			if (attempt === 4) {
				copyFileSync(tmp, targetPath);
				rmSync(tmp, { force: true });
				return;
			}
		}
	} catch (error) {
		try {
			rmSync(tmp, { force: true });
		} catch {}
		throw error;
	}
}
function listLocalImageDir(dir) {
	try {
		mkdirSync(dir, { recursive: true });
	} catch {
		return {
			dir,
			items: []
		};
	}
	let entries;
	try {
		entries = readdirSync(dir);
	} catch {
		return {
			dir,
			items: []
		};
	}
	const items = [];
	for (const name of entries) {
		if (name.includes("/") || name.includes("\\") || name.includes("..")) continue;
		const mimeType = getLocalAvatarMime(name);
		if (!mimeType) continue;
		try {
			const stat = statSync(join(dir, name));
			if (!stat.isFile() || stat.size < 1 || stat.size > MAX_LOCAL_AVATAR_BYTES) continue;
			const ext = extname(name);
			items.push({
				fileName: name,
				label: name.slice(0, name.length - ext.length) || name,
				bytes: stat.size,
				mimeType
			});
		} catch {}
	}
	items.sort((a, b) => a.fileName.localeCompare(b.fileName, "zh-Hans-CN"));
	return {
		dir,
		items: items.slice(0, MAX_LOCAL_AVATARS)
	};
}
function readLocalImageFile(baseDir, fileName) {
	const { safeName, mimeType } = validateLocalAvatarFileName(fileName);
	const dir = resolve(baseDir);
	const target = resolve(dir, safeName);
	if (!target.startsWith(`${dir}${sep}`)) throw new ValidationError("invalid avatar path", 400);
	let stat;
	try {
		stat = statSync(target);
	} catch {
		throw new ValidationError("avatar file not found", 404);
	}
	if (!stat.isFile()) throw new ValidationError("avatar file not found", 404);
	if (stat.size < 1 || stat.size > MAX_LOCAL_AVATAR_BYTES) throw new ValidationError("avatar file exceeds size limit (2 MiB)", 413);
	let buffer;
	try {
		buffer = readFileSync(target);
	} catch {
		throw new ValidationError("avatar file unreadable", 404);
	}
	return {
		fileName: safeName,
		mimeType,
		buffer
	};
}
function openDirInOs(dir) {
	mkdirSync(dir, { recursive: true });
	if (process.env.DSH_MOMOTALK_NO_OPEN === "1") return {
		dir,
		opened: false
	};
	const cmd = process.platform === "win32" ? "explorer.exe" : process.platform === "darwin" ? "open" : "xdg-open";
	try {
		const child = spawn(cmd, [dir], {
			detached: true,
			stdio: "ignore",
			windowsHide: true
		});
		child.on("error", () => {});
		child.unref();
		return {
			dir,
			opened: true
		};
	} catch {
		return {
			dir,
			opened: false
		};
	}
}
function getLocalAvatarMime(fileName) {
	return LOCAL_AVATAR_MIME_BY_EXT[extname(fileName).toLowerCase()];
}
function validateLocalAvatarFileName(fileName) {
	if (typeof fileName !== "string") throw new ValidationError("avatar file name must be a string", 400);
	const trimmed = fileName.trim();
	if (trimmed.length === 0 || trimmed.length > 180 || CONTROL_CHARS_RE.test(trimmed) || trimmed.includes("..") || trimmed.includes("/") || trimmed.includes("\\") || basename(trimmed) !== trimmed) throw new ValidationError("invalid avatar file name", 400);
	const mimeType = getLocalAvatarMime(trimmed);
	if (!mimeType) throw new ValidationError("unsupported avatar format (allowed: png, jpg, jpeg, webp)", 400);
	return {
		safeName: trimmed,
		mimeType
	};
}
function listLocalAvatars(ctx) {
	return listLocalImageDir(resolveAvatarsDir(ctx));
}
function readLocalAvatarFile(fileName, ctx) {
	return readLocalImageFile(resolveAvatarsDir(ctx), fileName);
}
function openAvatarsDir(ctx) {
	return openDirInOs(resolveAvatarsDir(ctx));
}
function listLocalAcademies(ctx) {
	return listLocalImageDir(resolveAcademiesDir(ctx));
}
function readLocalAcademyFile(fileName, ctx) {
	return readLocalImageFile(resolveAcademiesDir(ctx), fileName);
}
function openAcademiesDir(ctx) {
	return openDirInOs(resolveAcademiesDir(ctx));
}
async function syncCommunityAcademies(ctx, options = {}) {
	const dir = resolveAcademiesDir(ctx);
	mkdirSync(dir, { recursive: true });
	const fetchFn = options.fetchImpl ?? globalThis.fetch;
	const force = Boolean(options.force);
	const timeoutMs = typeof options.timeoutMs === "number" && Number.isFinite(options.timeoutMs) && options.timeoutMs > 0 ? options.timeoutMs : 12e3;
	const downloaded = [];
	const skipped = [];
	const failed = [];
	const processItem = async (entry) => {
		const targetPath = join(dir, entry.fileName);
		if (!force) try {
			const stat = statSync(targetPath);
			if (stat.isFile() && stat.size > 0 && stat.size <= MAX_LOCAL_AVATAR_BYTES) {
				skipped.push(entry.fileName);
				return;
			}
		} catch {}
		if (typeof fetchFn !== "function") {
			failed.push({
				id: entry.id,
				fileName: entry.fileName,
				error: "fetch unavailable in host runtime"
			});
			return;
		}
		let lastError = "all sources failed";
		for (const base of COMMUNITY_ACADEMY_BASES) {
			const url = `${base}${entry.path}`;
			try {
				const signal = typeof AbortSignal !== "undefined" && typeof AbortSignal.timeout === "function" ? AbortSignal.timeout(timeoutMs) : void 0;
				const res = await fetchFn(url, {
					method: "GET",
					headers: { "user-agent": "dsh-momotalk-ui/0.1.0" },
					...signal ? { signal } : {}
				});
				if (!res.ok) {
					lastError = `HTTP ${res.status}`;
					continue;
				}
				const arrayBuf = await res.arrayBuffer();
				const buf = Buffer.from(arrayBuf);
				if (buf.byteLength < 1 || buf.byteLength > MAX_LOCAL_AVATAR_BYTES) {
					lastError = `invalid size (${buf.byteLength} bytes)`;
					continue;
				}
				if (!isPngBuffer(buf)) {
					lastError = "response is not a valid PNG file";
					continue;
				}
				writeBinaryAtomic(targetPath, buf);
				downloaded.push(entry.fileName);
				return;
			} catch (err) {
				lastError = err instanceof Error ? err.message : String(err);
			}
		}
		failed.push({
			id: entry.id,
			fileName: entry.fileName,
			error: lastError
		});
	};
	const concurrency = 4;
	let cursor = 0;
	const workers = Array.from({ length: Math.min(concurrency, COMMUNITY_ACADEMY_SOURCES.length) }, async () => {
		while (cursor < COMMUNITY_ACADEMY_SOURCES.length) {
			const entry = COMMUNITY_ACADEMY_SOURCES[cursor];
			cursor += 1;
			await processItem(entry);
		}
	});
	await Promise.all(workers);
	return {
		dir,
		downloaded,
		skipped,
		failed,
		items: listLocalAcademies(ctx).items
	};
}
function defaultConfigCopy() {
	return { ...DEFAULT_CONFIG };
}
function sanitizeConfigFromDisk(raw) {
	const next = defaultConfigCopy();
	if (!isPlainObject(raw)) return next;
	if (typeof raw.enabled === "boolean") next.enabled = raw.enabled;
	if (typeof raw.themeMode === "string" && THEME_MODES.includes(raw.themeMode)) next.themeMode = raw.themeMode;
	if (typeof raw.railMode === "string" && RAIL_MODES.includes(raw.railMode)) next.railMode = raw.railMode;
	const normalizedBubble = normalizeAssistantBubble(raw.assistantBubble);
	if (normalizedBubble !== void 0) next.assistantBubble = normalizedBubble;
	if (typeof raw.userBubble === "string" && USER_BUBBLES.includes(raw.userBubble)) next.userBubble = raw.userBubble;
	if (typeof raw.showBio === "boolean") next.showBio = raw.showBio;
	if (typeof raw.showClubTag === "boolean") next.showClubTag = raw.showClubTag;
	if (typeof raw.autoRandomAvatar === "boolean") next.autoRandomAvatar = raw.autoRandomAvatar;
	if (typeof raw.soundEnabled === "boolean") next.soundEnabled = raw.soundEnabled;
	if (typeof raw.uiSoundEnabled === "boolean") next.uiSoundEnabled = raw.uiSoundEnabled;
	if (typeof raw.soundMode === "string" && SOUND_MODES.includes(raw.soundMode)) next.soundMode = raw.soundMode;
	if (typeof raw.soundVolume === "number" && Number.isFinite(raw.soundVolume)) next.soundVolume = Math.max(0, Math.min(100, Math.round(raw.soundVolume)));
	if (typeof raw.academyAccent === "string" && ACADEMY_ACCENTS.includes(raw.academyAccent)) next.academyAccent = raw.academyAccent;
	if (typeof raw.watermarkEnabled === "boolean") next.watermarkEnabled = raw.watermarkEnabled;
	return next;
}
function validateConfigPatch(patch) {
	if (!isPlainObject(patch)) throw new ValidationError("config patch must be a JSON object");
	const clean = {};
	if (Object.hasOwn(patch, "enabled") && patch.enabled !== void 0) {
		if (typeof patch.enabled !== "boolean") throw new ValidationError("enabled must be a boolean");
		clean.enabled = patch.enabled;
	}
	if (Object.hasOwn(patch, "themeMode") && patch.themeMode !== void 0) {
		if (typeof patch.themeMode !== "string" || !THEME_MODES.includes(patch.themeMode)) throw new ValidationError(`themeMode must be one of: ${THEME_MODES.join(", ")}`);
		clean.themeMode = patch.themeMode;
	}
	if (Object.hasOwn(patch, "railMode") && patch.railMode !== void 0) {
		if (typeof patch.railMode !== "string" || !RAIL_MODES.includes(patch.railMode)) throw new ValidationError(`railMode must be one of: ${RAIL_MODES.join(", ")}`);
		clean.railMode = patch.railMode;
	}
	if (Object.hasOwn(patch, "assistantBubble") && patch.assistantBubble !== void 0) {
		const normalizedBubble = normalizeAssistantBubble(patch.assistantBubble);
		if (normalizedBubble === void 0) throw new ValidationError(`assistantBubble must be one of: ${ASSISTANT_BUBBLES.join(", ")}`);
		clean.assistantBubble = normalizedBubble;
	}
	if (Object.hasOwn(patch, "userBubble") && patch.userBubble !== void 0) {
		if (typeof patch.userBubble !== "string" || !USER_BUBBLES.includes(patch.userBubble)) throw new ValidationError(`userBubble must be one of: ${USER_BUBBLES.join(", ")}`);
		clean.userBubble = patch.userBubble;
	}
	if (Object.hasOwn(patch, "showBio") && patch.showBio !== void 0) {
		if (typeof patch.showBio !== "boolean") throw new ValidationError("showBio must be a boolean");
		clean.showBio = patch.showBio;
	}
	if (Object.hasOwn(patch, "showClubTag") && patch.showClubTag !== void 0) {
		if (typeof patch.showClubTag !== "boolean") throw new ValidationError("showClubTag must be a boolean");
		clean.showClubTag = patch.showClubTag;
	}
	if (Object.hasOwn(patch, "autoRandomAvatar") && patch.autoRandomAvatar !== void 0) {
		if (typeof patch.autoRandomAvatar !== "boolean") throw new ValidationError("autoRandomAvatar must be a boolean");
		clean.autoRandomAvatar = patch.autoRandomAvatar;
	}
	if (Object.hasOwn(patch, "soundEnabled") && patch.soundEnabled !== void 0) {
		if (typeof patch.soundEnabled !== "boolean") throw new ValidationError("soundEnabled must be a boolean");
		clean.soundEnabled = patch.soundEnabled;
	}
	if (Object.hasOwn(patch, "uiSoundEnabled") && patch.uiSoundEnabled !== void 0) {
		if (typeof patch.uiSoundEnabled !== "boolean") throw new ValidationError("uiSoundEnabled must be a boolean");
		clean.uiSoundEnabled = patch.uiSoundEnabled;
	}
	if (Object.hasOwn(patch, "soundMode") && patch.soundMode !== void 0) {
		if (typeof patch.soundMode !== "string" || !SOUND_MODES.includes(patch.soundMode)) throw new ValidationError(`soundMode must be one of: ${SOUND_MODES.join(", ")}`);
		clean.soundMode = patch.soundMode;
	}
	if (Object.hasOwn(patch, "soundVolume") && patch.soundVolume !== void 0) {
		if (typeof patch.soundVolume !== "number" || !Number.isInteger(patch.soundVolume) || patch.soundVolume < 0 || patch.soundVolume > 100) throw new ValidationError("soundVolume must be an integer between 0 and 100");
		clean.soundVolume = patch.soundVolume;
	}
	if (Object.hasOwn(patch, "academyAccent") && patch.academyAccent !== void 0) {
		if (typeof patch.academyAccent !== "string" || !ACADEMY_ACCENTS.includes(patch.academyAccent)) throw new ValidationError(`academyAccent must be one of: ${ACADEMY_ACCENTS.join(", ")}`);
		clean.academyAccent = patch.academyAccent;
	}
	if (Object.hasOwn(patch, "watermarkEnabled") && patch.watermarkEnabled !== void 0) {
		if (typeof patch.watermarkEnabled !== "boolean") throw new ValidationError("watermarkEnabled must be a boolean");
		clean.watermarkEnabled = patch.watermarkEnabled;
	}
	return clean;
}
function validateWorkspaceKey(workspaceKey) {
	if (typeof workspaceKey !== "string") throw new ValidationError("workspaceKey must be a string");
	if (CONTROL_CHARS_RE.test(workspaceKey)) throw new ValidationError("workspaceKey must not contain control characters");
	const key = workspaceKey.trim();
	if (key.length === 0 || key.length > WORKSPACE_KEY_MAX) throw new ValidationError(`workspaceKey must be 1..${WORKSPACE_KEY_MAX} characters`);
	if (FORBIDDEN_KEYS.has(key)) throw new ValidationError("invalid workspaceKey");
	return key;
}
function sanitizeOptionalText(value, field, maxLen) {
	if (value === void 0 || value === null) return void 0;
	if (typeof value !== "string") throw new ValidationError(`${field} must be a string`);
	const cleaned = value.replace(UNSAFE_HTML_RE, "").replace(CONTROL_CHARS_RE, "").trim().slice(0, maxLen);
	return cleaned.length > 0 ? cleaned : void 0;
}
function sanitizeCharacterProfile(key, profile) {
	if (!isPlainObject(profile)) throw new ValidationError("character profile must be an object");
	const sanitized = { workspaceKey: key };
	if (Object.hasOwn(profile, "displayName")) {
		const displayName = sanitizeOptionalText(profile.displayName, "displayName", DISPLAY_NAME_MAX);
		if (displayName !== void 0) sanitized.displayName = displayName;
	}
	if (Object.hasOwn(profile, "clubTag")) {
		const clubTag = sanitizeOptionalText(profile.clubTag, "clubTag", CLUB_TAG_MAX);
		if (clubTag !== void 0) sanitized.clubTag = clubTag;
	}
	if (Object.hasOwn(profile, "bio")) {
		const bio = sanitizeOptionalText(profile.bio, "bio", BIO_MAX);
		if (bio !== void 0) sanitized.bio = bio;
	}
	if (Object.hasOwn(profile, "greeting")) {
		const greeting = sanitizeOptionalText(profile.greeting, "greeting", GREETING_MAX);
		if (greeting !== void 0) sanitized.greeting = greeting;
	}
	if (Object.hasOwn(profile, "accentColor") && profile.accentColor !== void 0 && profile.accentColor !== null) {
		if (typeof profile.accentColor !== "string") throw new ValidationError("accentColor must be a #rrggbb hex string");
		const trimmed = profile.accentColor.trim();
		if (trimmed.length > 0) {
			if (!HEX_COLOR_RE.test(trimmed)) throw new ValidationError("accentColor must match /^#[0-9a-fA-F]{6}$/");
			sanitized.accentColor = trimmed;
		}
	}
	if (Object.hasOwn(profile, "patternIndex") && profile.patternIndex !== void 0 && profile.patternIndex !== null) {
		if (typeof profile.patternIndex !== "number" || !Number.isInteger(profile.patternIndex) || profile.patternIndex < 0 || profile.patternIndex > 5) throw new ValidationError("patternIndex must be an integer between 0 and 5");
		sanitized.patternIndex = profile.patternIndex;
	}
	if (Object.hasOwn(profile, "avatarDataUrl") && profile.avatarDataUrl !== void 0 && profile.avatarDataUrl !== null) {
		if (typeof profile.avatarDataUrl !== "string") throw new ValidationError("avatarDataUrl must be a string");
		const trimmed = profile.avatarDataUrl.trim();
		if (trimmed.length > 0) {
			if (trimmed.length > AVATAR_DATA_URL_MAX) throw new ValidationError(`avatarDataUrl must be at most ${AVATAR_DATA_URL_MAX} characters`);
			if (!RASTER_DATA_URL_RE.test(trimmed)) throw new ValidationError("avatarDataUrl must be a base64-encoded png, jpeg, or webp data URL");
			sanitized.avatarDataUrl = trimmed;
		}
	}
	if (Object.hasOwn(profile, "avatarFile") && profile.avatarFile !== void 0 && profile.avatarFile !== null) {
		if (typeof profile.avatarFile !== "string") throw new ValidationError("avatarFile must be a string");
		const trimmed = profile.avatarFile.trim();
		if (trimmed.length > 0) {
			const { safeName } = validateLocalAvatarFileName(trimmed);
			sanitized.avatarFile = safeName;
		}
	}
	if (Object.hasOwn(profile, "academyIcon") && profile.academyIcon !== void 0 && profile.academyIcon !== null) {
		if (typeof profile.academyIcon !== "string") throw new ValidationError("academyIcon must be a string");
		const trimmed = profile.academyIcon.trim();
		if (trimmed.length > 0) {
			const { safeName } = validateLocalAvatarFileName(trimmed);
			sanitized.academyIcon = safeName;
		}
	}
	if (Object.hasOwn(profile, "watermarkDataUrl") && profile.watermarkDataUrl !== void 0 && profile.watermarkDataUrl !== null) {
		if (typeof profile.watermarkDataUrl !== "string") throw new ValidationError("watermarkDataUrl must be a string");
		const trimmed = profile.watermarkDataUrl.trim();
		if (trimmed.length > 0) {
			if (trimmed.length > WATERMARK_DATA_URL_MAX) throw new ValidationError(`watermarkDataUrl must be at most ${WATERMARK_DATA_URL_MAX} characters`);
			if (!RASTER_DATA_URL_RE.test(trimmed)) throw new ValidationError("watermarkDataUrl must be a base64-encoded png, jpeg, or webp data URL");
			sanitized.watermarkDataUrl = trimmed;
		}
	}
	return sanitized;
}
function sanitizeCharactersFromDisk(raw) {
	const clean = {};
	if (!isPlainObject(raw)) return clean;
	for (const [rawKey, rawProfile] of Object.entries(raw)) {
		if (Object.keys(clean).length >= MAX_CHARACTERS) break;
		try {
			const key = validateWorkspaceKey(rawKey);
			clean[key] = sanitizeCharacterProfile(key, rawProfile);
		} catch {}
	}
	return clean;
}
function cloneCharacters(characters) {
	const copy = {};
	for (const [key, profile] of Object.entries(characters)) if (!FORBIDDEN_KEYS.has(key)) copy[key] = { ...profile };
	return copy;
}
function writeStateAtomic(rootDir, state) {
	mkdirSync(rootDir, { recursive: true });
	const target = join(rootDir, STATE_FILE);
	const tmp = `${target}.${process.pid}.${Date.now()}.${++writeSeq}.tmp`;
	try {
		writeFileSync(tmp, JSON.stringify(state, null, 2), "utf8");
		for (let attempt = 0; attempt < 5; attempt += 1) try {
			renameSync(tmp, target);
			return;
		} catch (err) {
			const code = err?.code;
			if (code !== "EPERM" && code !== "EBUSY") throw err;
			if (attempt === 4) {
				copyFileSync(tmp, target);
				rmSync(tmp, { force: true });
				return;
			}
		}
	} catch (error) {
		try {
			rmSync(tmp, { force: true });
		} catch {}
		throw error;
	}
}
function readState(ctx) {
	const target = join(resolveStorageRoot(ctx), STATE_FILE);
	let rawText;
	try {
		rawText = readFileSync(target, "utf8");
	} catch {
		return {
			config: defaultConfigCopy(),
			characters: {}
		};
	}
	try {
		const parsed = JSON.parse(rawText);
		if (!isPlainObject(parsed)) return {
			config: defaultConfigCopy(),
			characters: {}
		};
		return {
			config: sanitizeConfigFromDisk(parsed.config),
			characters: sanitizeCharactersFromDisk(parsed.characters)
		};
	} catch {
		return {
			config: defaultConfigCopy(),
			characters: {}
		};
	}
}
function writeConfig(patch, ctx) {
	const validPatch = validateConfigPatch(patch);
	const current = readState(ctx);
	const nextConfig = {
		...current.config,
		...validPatch
	};
	writeStateAtomic(resolveStorageRoot(ctx), {
		config: nextConfig,
		characters: current.characters
	});
	return { ...nextConfig };
}
function upsertCharacter(workspaceKey, profile, ctx) {
	const key = validateWorkspaceKey(workspaceKey);
	const sanitized = sanitizeCharacterProfile(key, profile);
	const current = readState(ctx);
	if (!Object.hasOwn(current.characters, key) && Object.keys(current.characters).length >= MAX_CHARACTERS) throw new ValidationError(`character profile limit (${MAX_CHARACTERS}) reached`, 409);
	const nextCharacters = cloneCharacters(current.characters);
	nextCharacters[key] = sanitized;
	writeStateAtomic(resolveStorageRoot(ctx), {
		config: current.config,
		characters: nextCharacters
	});
	return cloneCharacters(nextCharacters);
}
function deleteCharacter(workspaceKey, ctx) {
	const key = validateWorkspaceKey(workspaceKey);
	const current = readState(ctx);
	const nextCharacters = cloneCharacters(current.characters);
	if (Object.hasOwn(nextCharacters, key)) {
		delete nextCharacters[key];
		writeStateAtomic(resolveStorageRoot(ctx), {
			config: current.config,
			characters: nextCharacters
		});
	}
	return cloneCharacters(nextCharacters);
}
function createStorage(ctx) {
	return {
		rootDir: () => resolveStorageRoot(ctx),
		avatarsDir: () => resolveAvatarsDir(ctx),
		academiesDir: () => resolveAcademiesDir(ctx),
		readState: () => readState(ctx),
		writeConfig: (patch) => writeConfig(patch, ctx),
		upsertCharacter: (workspaceKey, profile) => upsertCharacter(workspaceKey, profile, ctx),
		deleteCharacter: (workspaceKey) => deleteCharacter(workspaceKey, ctx),
		listLocalAvatars: () => listLocalAvatars(ctx),
		readLocalAvatarFile: (fileName) => readLocalAvatarFile(fileName, ctx),
		openAvatarsDir: () => openAvatarsDir(ctx),
		listLocalAcademies: () => listLocalAcademies(ctx),
		readLocalAcademyFile: (fileName) => readLocalAcademyFile(fileName, ctx),
		openAcademiesDir: () => openAcademiesDir(ctx),
		syncCommunityAcademies: (options) => syncCommunityAcademies(ctx, options)
	};
}
//#endregion
//#region src/host/routes.ts
const MAX_BODY_BYTES = 256 * 1024;
const STATE_PATH = `/${API_BASE}/state`;
const CONFIG_PATH = `/${API_BASE}/config`;
const CHARACTERS_PATH = `/${API_BASE}/characters`;
const AVATARS_PATH = `/${API_BASE}/avatars`;
const AVATAR_FILE_PATH = `/${API_BASE}/avatars/file`;
const AVATARS_OPEN_DIR_PATH = `/${API_BASE}/avatars/open-dir`;
const ACADEMIES_PATH = `/${API_BASE}/academies`;
const ACADEMY_FILE_PATH = `/${API_BASE}/academies/file`;
const ACADEMIES_OPEN_DIR_PATH = `/${API_BASE}/academies/open-dir`;
const ACADEMIES_SYNC_PATH = `/${API_BASE}/academies/sync`;
function isLoopbackPeer(address) {
	if (typeof address !== "string") return false;
	const plain = address.startsWith("::ffff:") ? address.slice(7) : address;
	return plain === "::1" || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(plain);
}
function refusalOf(ctx, req, peer) {
	if (peer !== void 0) {
		if (peer === null || typeof peer !== "object" || peer.signal?.aborted === true) return 403;
		return peer.principal?.kind === "owner" ? void 0 : 403;
	}
	const connection = ctx?.get?.("connection");
	if (typeof connection?.requestRejection === "function") return connection.requestRejection(req);
	if (!isLoopbackPeer(req?.socket?.remoteAddress)) return 403;
	const host = req?.headers?.host;
	if (typeof host !== "string" || host === "" || /[@/?#\\\s]/.test(host) || !URL.canParse(`http://${host}`)) return 403;
	const parsedHost = new URL(`http://${host}`);
	if (parsedHost.username !== "" || parsedHost.password !== "" || parsedHost.pathname !== "/") return 403;
	const name = parsedHost.hostname;
	if (name !== "localhost" && name !== "[::1]" && !/^127\.\d+\.\d+\.\d+$/.test(name)) return 403;
	const site = req?.headers?.["sec-fetch-site"];
	if (site !== void 0 && site !== "same-origin" && site !== "none") return 403;
	const origin = req?.headers?.origin;
	if (origin === void 0) return void 0;
	if (typeof origin !== "string" || !URL.canParse(origin)) return 403;
	return new URL(origin).host === parsedHost.host ? void 0 : 403;
}
function sendJson(res, status, payload, method) {
	const body = Buffer.from(JSON.stringify(payload));
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"content-length": String(body.byteLength),
		"cache-control": "no-store"
	});
	res.end(method === "HEAD" ? void 0 : body);
}
function routeFailure(res, error) {
	if (error instanceof ValidationError) {
		if (!res.headersSent) sendJson(res, error.statusCode, {
			ok: false,
			error: error.message
		});
		return;
	}
	if (res.headersSent) res.destroy();
	else sendJson(res, 500, {
		ok: false,
		error: error instanceof Error ? error.message : String(error)
	});
}
function methodRefused(req, res, methods) {
	if (typeof req?.method === "string" && methods.includes(req.method)) return false;
	res.writeHead(405, { allow: methods.join(", ") });
	res.end();
	return true;
}
function fenceRefused(ctx, req, res, peer) {
	const refused = refusalOf(ctx, req, peer);
	if (refused === void 0) return false;
	sendJson(res, refused, {
		ok: false,
		error: refused === 401 ? "unauthorized" : "forbidden"
	});
	return true;
}
function readBoundedBody(req, limit) {
	return new Promise((settle) => {
		const chunks = [];
		let size = 0;
		let done = false;
		req.on("data", (chunk) => {
			if (done) return;
			const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), "utf8");
			size += bytes.byteLength;
			if (size > limit) {
				done = true;
				settle({
					ok: false,
					reason: "overflow"
				});
				return;
			}
			chunks.push(bytes);
		});
		req.on("end", () => {
			if (done) return;
			done = true;
			settle({
				ok: true,
				body: Buffer.concat(chunks)
			});
		});
		req.on("error", () => {
			if (done) return;
			done = true;
			settle({
				ok: false,
				reason: "error"
			});
		});
	});
}
async function readJsonBody(req, res, limit) {
	const read = await readBoundedBody(req, limit);
	if (!read.ok) {
		if (read.reason === "overflow") {
			res.once?.("finish", () => req.destroy?.());
			sendJson(res, 413, {
				ok: false,
				error: "request body too large"
			});
		} else if (!res.headersSent) sendJson(res, 400, {
			ok: false,
			error: "request body unreadable"
		});
		return { ok: false };
	}
	try {
		return {
			ok: true,
			value: JSON.parse(read.body.toString("utf8"))
		};
	} catch {
		sendJson(res, 400, {
			ok: false,
			error: "request body is not JSON"
		});
		return { ok: false };
	}
}
function registerRoutes(ctx, scope) {
	const storage = createStorage(ctx);
	const report = (message, error) => ctx.logger?.warn?.(`${PACKAGE_NAME}: ${message}: ${error instanceof Error ? error.message : String(error)}`);
	const attach = () => {
		const server = scope?.webServer;
		if (server === void 0 || server === null) {
			report("web server unavailable", /* @__PURE__ */ new Error("the host carries no webServer service, so no route of this plugin is registered"));
			return;
		}
		const disposers = [];
		const register = (label, path, methods, handle) => {
			try {
				const dispose = server.register({
					kind: "exact",
					path,
					handler: (req, res, peer) => {
						if (methodRefused(req, res, methods)) return;
						if (fenceRefused(ctx, req, res, peer)) return;
						Promise.resolve(handle(req, res)).catch((error) => routeFailure(res, error));
					}
				});
				if (typeof dispose === "function") disposers.push(dispose);
			} catch (error) {
				report(`${label} route unavailable`, error);
			}
		};
		register("state", STATE_PATH, ["GET", "HEAD"], (req, res) => {
			const snapshot = storage.readState();
			sendJson(res, 200, {
				ok: true,
				config: snapshot.config,
				characters: snapshot.characters
			}, req.method);
		});
		register("config", CONFIG_PATH, ["PUT"], async (req, res) => {
			const parsed = await readJsonBody(req, res, MAX_BODY_BYTES);
			if (!parsed.ok) return;
			sendJson(res, 200, {
				ok: true,
				config: storage.writeConfig(parsed.value)
			});
		});
		register("characters", CHARACTERS_PATH, ["PUT", "DELETE"], async (req, res) => {
			if (req.method === "PUT") {
				const parsed = await readJsonBody(req, res, MAX_BODY_BYTES);
				if (!parsed.ok) return;
				if (!isPlainObject(parsed.value)) throw new ValidationError("request body must be a JSON object");
				sendJson(res, 200, {
					ok: true,
					characters: storage.upsertCharacter(parsed.value.workspaceKey, parsed.value.profile)
				});
				return;
			}
			const queryKey = new URL(req.url ?? "/", "http://local").searchParams.get("workspaceKey");
			let workspaceKey = queryKey;
			if (queryKey === null) {
				const parsed = await readJsonBody(req, res, MAX_BODY_BYTES);
				if (!parsed.ok) return;
				if (!isPlainObject(parsed.value)) throw new ValidationError("request body must be a JSON object");
				workspaceKey = parsed.value.workspaceKey;
			}
			sendJson(res, 200, {
				ok: true,
				characters: storage.deleteCharacter(workspaceKey)
			});
		});
		register("avatars", AVATARS_PATH, ["GET", "HEAD"], (req, res) => {
			const { dir, items } = storage.listLocalAvatars();
			sendJson(res, 200, {
				ok: true,
				dir,
				items: items.map((item) => ({
					fileName: item.fileName,
					label: item.label,
					bytes: item.bytes,
					url: `${AVATAR_FILE_PATH}?name=${encodeURIComponent(item.fileName)}`
				}))
			}, req.method);
		});
		register("avatar-file", AVATAR_FILE_PATH, ["GET", "HEAD"], async (req, res) => {
			const name = new URL(req.url ?? "/", "http://local").searchParams.get("name");
			const file = storage.readLocalAvatarFile(name);
			res.writeHead(200, {
				"content-type": file.mimeType,
				"content-length": String(file.buffer.byteLength),
				"cache-control": "private, max-age=300",
				"x-content-type-options": "nosniff"
			});
			res.end(req.method === "HEAD" ? void 0 : file.buffer);
		});
		register("avatars-open-dir", AVATARS_OPEN_DIR_PATH, ["POST"], (_req, res) => {
			sendJson(res, 200, {
				ok: true,
				...storage.openAvatarsDir()
			});
		});
		register("academies", ACADEMIES_PATH, ["GET", "HEAD"], (req, res) => {
			const { dir, items } = storage.listLocalAcademies();
			sendJson(res, 200, {
				ok: true,
				dir,
				items: items.map((item) => ({
					fileName: item.fileName,
					label: item.label,
					bytes: item.bytes,
					url: `${ACADEMY_FILE_PATH}?name=${encodeURIComponent(item.fileName)}`
				}))
			}, req.method);
		});
		register("academy-file", ACADEMY_FILE_PATH, ["GET", "HEAD"], async (req, res) => {
			const name = new URL(req.url ?? "/", "http://local").searchParams.get("name");
			const file = storage.readLocalAcademyFile(name);
			res.writeHead(200, {
				"content-type": file.mimeType,
				"content-length": String(file.buffer.byteLength),
				"cache-control": "private, max-age=300",
				"x-content-type-options": "nosniff"
			});
			res.end(req.method === "HEAD" ? void 0 : file.buffer);
		});
		register("academies-open-dir", ACADEMIES_OPEN_DIR_PATH, ["POST"], (_req, res) => {
			sendJson(res, 200, {
				ok: true,
				...storage.openAcademiesDir()
			});
		});
		register("academies-sync", ACADEMIES_SYNC_PATH, ["POST"], async (req, res) => {
			let force = false;
			const read = await readBoundedBody(req, MAX_BODY_BYTES);
			if (!read.ok) {
				if (read.reason === "overflow") {
					res.once?.("finish", () => req.destroy?.());
					sendJson(res, 413, {
						ok: false,
						error: "request body too large"
					});
				} else if (!res.headersSent) sendJson(res, 400, {
					ok: false,
					error: "request body unreadable"
				});
				return;
			}
			if (read.body.byteLength > 0) try {
				const parsed = JSON.parse(read.body.toString("utf8"));
				if (isPlainObject(parsed) && typeof parsed.force === "boolean") force = parsed.force;
			} catch {
				sendJson(res, 400, {
					ok: false,
					error: "request body is not JSON"
				});
				return;
			}
			const result = await storage.syncCommunityAcademies({ force });
			sendJson(res, 200, {
				ok: true,
				dir: result.dir,
				downloaded: result.downloaded,
				skipped: result.skipped,
				failed: result.failed,
				items: result.items.map((item) => ({
					fileName: item.fileName,
					label: item.label,
					bytes: item.bytes,
					url: `${ACADEMY_FILE_PATH}?name=${encodeURIComponent(item.fileName)}`
				}))
			});
		});
		return () => {
			for (const dispose of disposers) try {
				dispose();
			} catch (error) {
				report("route disposal failed", error);
			}
		};
	};
	const effectFn = typeof scope?.effect === "function" ? scope.effect.bind(scope) : typeof ctx?.effect === "function" ? ctx.effect.bind(ctx) : void 0;
	if (effectFn) {
		effectFn(attach, `${PACKAGE_NAME}: host routes`);
		return;
	}
	return attach();
}
//#endregion
//#region src/host/settings.ts
async function resolveSchemaFactory() {
	try {
		const { createRequire } = await import("node:module");
		const factory = createRequire(typeof process.argv[1] === "string" && process.argv[1] !== "" ? process.argv[1] : import.meta.url)("@deepseek-ai/schemastery");
		if (factory !== null && factory !== void 0 && typeof factory.object === "function") return factory;
	} catch {}
	try {
		const { createRequire } = await import("node:module");
		const factory = createRequire(import.meta.url)("@deepseek-ai/schemastery");
		if (factory !== null && factory !== void 0 && typeof factory.object === "function") return factory;
	} catch {}
	try {
		const resolved = await import("@deepseek-ai/schemastery");
		const factory = resolved?.default ?? resolved?.Schema ?? null;
		return factory !== null && factory !== void 0 && typeof factory.object === "function" ? factory : null;
	} catch {
		return null;
	}
}
function volatileField(field) {
	return typeof field?.volatile === "function" ? field.volatile() : field;
}
const SchemaFactory = await resolveSchemaFactory();
const Config = SchemaFactory === null ? void 0 : SchemaFactory.object({
	enabled: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.enabled)),
	themeMode: volatileField(SchemaFactory.union([
		"auto",
		"daylight",
		"schale-night"
	]).default(DEFAULT_CONFIG.themeMode)),
	railMode: volatileField(SchemaFactory.union(["rail", "compact"]).default(DEFAULT_CONFIG.railMode)),
	assistantBubble: volatileField(SchemaFactory.union(["classic-slate", "clean-card"]).default(DEFAULT_CONFIG.assistantBubble)),
	userBubble: volatileField(SchemaFactory.union(["sky", "coral"]).default(DEFAULT_CONFIG.userBubble)),
	showBio: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.showBio)),
	showClubTag: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.showClubTag)),
	autoRandomAvatar: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.autoRandomAvatar)),
	soundEnabled: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.soundEnabled)),
	uiSoundEnabled: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.uiSoundEnabled)),
	soundMode: volatileField(SchemaFactory.union(["all", "background"]).default(DEFAULT_CONFIG.soundMode)),
	...typeof SchemaFactory.number === "function" ? { soundVolume: volatileField(SchemaFactory.number().default(DEFAULT_CONFIG.soundVolume)) } : {},
	academyAccent: volatileField(SchemaFactory.union([
		"schale",
		"millennium",
		"trinity",
		"abydos",
		"gehenna"
	]).default(DEFAULT_CONFIG.academyAccent)),
	watermarkEnabled: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.watermarkEnabled))
});
function registerSettings(ctx) {
	const report = (message, error) => ctx.logger?.warn?.(`${PACKAGE_NAME}: ${message}: ${error instanceof Error ? error.message : String(error)}`);
	if (typeof ctx.inject !== "function") {
		report("settings registration skipped", /* @__PURE__ */ new Error("the host context offers no inject"));
		return;
	}
	ctx.inject(["settings"], (scope) => {
		const settings = scope.settings;
		if (typeof settings?.configure !== "function") {
			report("settings registration skipped", /* @__PURE__ */ new Error("the settings service offers no configure"));
			return;
		}
		if (typeof scope.effect === "function") scope.effect(() => settings.configure({ auto: false }, ctx.fiber), `${PACKAGE_NAME}: settings presentation`);
		else settings.configure({ auto: false }, ctx.fiber);
	});
}
//#endregion
//#region src/host/index.ts
const name = PACKAGE_NAME;
function registerBootSplash(ctx) {
	if (typeof ctx.on !== "function") return;
	const dispose = ctx.on("webserver/index-inject", (table) => {
		if (!Array.isArray(table)) return;
		const state = readState(ctx);
		if (!state.config.enabled) return;
		table.push(...buildBootSplashInjections(state.config.themeMode));
	});
	if (typeof ctx.effect === "function" && typeof dispose === "function") ctx.effect(() => dispose, `${PACKAGE_NAME}:boot-splash`);
}
function apply(ctx) {
	registerBootSplash(ctx);
	if (typeof ctx.inject === "function") ctx.inject(["webServer"], (scope) => {
		registerRoutes(ctx, scope);
	});
	else registerRoutes(ctx, ctx);
	registerSettings(ctx);
}
//#endregion
export { Config, apply, name };
