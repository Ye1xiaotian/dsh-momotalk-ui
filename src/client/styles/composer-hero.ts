export const composerHeroCss = `
/* ==========================================================================
   COMPOSER SEAT & CARD — CRISP 2D CEL-SHADED MOMOTALK STYLE
   COMPATIBILITY GUARD: ZERO transform, filter, backdrop-filter, will-change,
   or overflow: hidden on [data-composer-seat] or [data-composer-card].
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] {
  padding-bottom: 12px;
  background: linear-gradient(180deg, transparent 0px, var(--mt-canvas-bg) 32px);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] {
  background: var(--mt-card-bg);
  border: 2px solid var(--mt-border-strong);
  border-radius: var(--mt-radius-xl);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.78), 0 3px 0 rgba(76, 91, 112, 0.13);
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card]:focus-within {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.84), 0 3px 0 var(--mt-accent-cel, rgba(251, 144, 167, 0.32)), 0 0 0 3px var(--mt-accent-cel, rgba(251, 144, 167, 0.16));
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-composer-card] {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 3px 0 rgba(4, 8, 16, 0.54);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-composer-card]:focus-within {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 3px 0 var(--mt-accent-cel, rgba(251, 144, 167, 0.36)), 0 0 0 3px var(--mt-accent-cel, rgba(251, 144, 167, 0.14));
}

/* Composer toolbar controls */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button:not([data-mt-part="send-button"]) {
  border-radius: 999px;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button:not([data-mt-part="send-button"]):hover:not(:disabled) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-border, var(--mt-selected-border));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button[aria-expanded="true"]:not([data-mt-part="send-button"]) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

/* Primary Coral-Pink 2D Cel Send Button ONLY (stamped [data-mt-part="send-button"] by dom-bridge) */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"] {
  background: var(--mt-coral);
  color: #FFFFFF;
  border-radius: 999px;
  box-shadow: 0 2px 0 #D96480;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"]:hover:not(:disabled) {
  background: var(--mt-coral-strong);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"]:active:not(:disabled) {
  box-shadow: 0 0 0 #D96480;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"]:disabled {
  opacity: 0.45;
  box-shadow: none;
  cursor: not-allowed;
}

/* ==========================================================================
   NEW CHAT / EMPTY HERO — BLUE ARCHIVE / SHITTIM CHEST 2D ANIME CANVAS
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] {
  background:
    radial-gradient(rgba(74, 138, 202, 0.11) 1px, transparent 1px),
    repeating-linear-gradient(-45deg, rgba(74, 138, 202, 0.028) 0 12px, transparent 12px 24px),
    transparent;
  background-size: 24px 24px, 100% 100%, auto;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-content-phase="hero"] {
  background:
    radial-gradient(rgba(148, 163, 184, 0.12) 1px, transparent 1px),
    repeating-linear-gradient(-45deg, rgba(148, 163, 184, 0.03) 0 12px, transparent 12px 24px),
    transparent;
  background-size: 24px 24px, 100% 100%, auto;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] {
  padding: 6px 16px 8px;
}

/* Fallback if hero-greeting has not mounted yet */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div:not([data-mt-hero-enhanced="true"]) {
  position: relative;
  background: transparent;
  padding: 12px 16px 8px;
}

/* Open, airy, native DSH alignment — zero heavy wrapper card */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-enhanced="true"] {
  --mt-hero-accent: var(--mt-accent-primary, #4A8ACA);
  --mt-hero-accent-strong: var(--mt-accent-strong, #2E6DA8);
  --mt-hero-brand-bg: #2D3B4E;
  --mt-hero-soft: var(--mt-accent-soft, #EAF5FC);
  --mt-hero-border: var(--mt-accent-border, #B5D7F0);
  --mt-hero-cel: var(--mt-accent-cel, rgba(74, 138, 202, 0.18));
  position: relative;
  background: transparent;
  border: none;
  box-shadow: none;
  padding: 4px 8px 4px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="morning"] {
  --mt-hero-accent: #FB90A7;
  --mt-hero-accent-strong: #D95776;
  --mt-hero-soft: #FFF0F3;
  --mt-hero-border: #F5B8C6;
  --mt-hero-cel: rgba(251, 144, 167, 0.22);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="afternoon"] {
  --mt-hero-accent: #4A8ACA;
  --mt-hero-accent-strong: #2B6BA8;
  --mt-hero-soft: #EAF5FC;
  --mt-hero-border: #B2D6F0;
  --mt-hero-cel: rgba(74, 138, 202, 0.20);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="evening"] {
  --mt-hero-accent: #F08B6E;
  --mt-hero-accent-strong: #C95E42;
  --mt-hero-soft: #FFF3EC;
  --mt-hero-border: #F3C4B0;
  --mt-hero-cel: rgba(240, 139, 110, 0.22);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="late-night"] {
  --mt-hero-accent: #7B68EE;
  --mt-hero-accent-strong: #5845C7;
  --mt-hero-soft: #F2EEFF;
  --mt-hero-border: #CBC0FA;
  --mt-hero-cel: rgba(123, 104, 238, 0.20);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-enhanced="true"] {
  --mt-hero-brand-bg: #121824;
  --mt-hero-soft: rgba(74, 138, 202, 0.16);
  --mt-hero-border: rgba(122, 184, 240, 0.34);
  --mt-hero-accent-strong: #93CAFA;
  --mt-hero-cel: rgba(6, 10, 18, 0.50);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="morning"] {
  --mt-hero-soft: rgba(251, 144, 167, 0.16);
  --mt-hero-border: rgba(251, 144, 167, 0.36);
  --mt-hero-accent-strong: #FFB3C3;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="evening"] {
  --mt-hero-soft: rgba(240, 139, 110, 0.16);
  --mt-hero-border: rgba(245, 166, 128, 0.36);
  --mt-hero-accent-strong: #FFC2AD;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="late-night"] {
  --mt-hero-soft: rgba(123, 104, 238, 0.20);
  --mt-hero-border: rgba(167, 152, 255, 0.38);
  --mt-hero-accent-strong: #CFC6FF;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] [data-mt-hero-native="hidden"] {
  display: none !important;
}

/* Centered 2D Blue Archive Hero Stage */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 11px;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  padding: 12px 20px 6px;
  box-sizing: border-box;
}

/* Subtle BA L-shaped corner reticle brackets (architectural 2D sci-fi academy accent) */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-reticle {
  position: absolute;
  width: 12px;
  height: 12px;
  pointer-events: none;
  opacity: 0.72;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-reticle-tl {
  top: 2px;
  left: 4px;
  border-top: 2px solid var(--mt-hero-border);
  border-left: 2px solid var(--mt-hero-border);
  border-top-left-radius: 3px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-reticle-br {
  bottom: 14px;
  right: 4px;
  border-bottom: 2px solid var(--mt-hero-border);
  border-right: 2px solid var(--mt-hero-border);
  border-bottom-right-radius: 3px;
}

/* Clean Double-Ring MomoTalk Portrait Emblem + Online Status Dot */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem {
  position: relative;
  appearance: none;
  padding: 0;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 2.5px solid var(--mt-hero-accent);
  background: var(--mt-card-bg);
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow:
    inset 0 0 0 2px var(--mt-card-bg),
    0 3px 0 var(--mt-hero-cel);
  overflow: hidden;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem[data-mt-mode="brand-import"]::after {
  content: "+";
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(45, 59, 78, 0.56);
  backdrop-filter: blur(4px);
  -webkit-backdrop-filter: blur(4px);
  color: #FFFFFF;
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
  opacity: 0;
  transition: opacity var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem[data-mt-mode="brand-import"]:hover::after {
  opacity: 1;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:disabled {
  cursor: default;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-dot {
  position: absolute;
  right: 1px;
  bottom: 1px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #48C78E;
  border: 2.5px solid var(--mt-canvas-bg);
  box-shadow: 0 1px 0 rgba(45, 55, 72, 0.16);
  pointer-events: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-avatar[hidden],
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-mark[hidden],
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag[hidden] {
  display: none !important;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-mark {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--mt-coral);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-mark svg {
  width: 100%;
  height: 100%;
  display: block;
}

/* Iconic Blue Archive Two-Tone Split Parallelogram Status Strip */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-status-bar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge {
  position: relative;
  display: inline-flex;
  align-items: stretch;
  border-radius: 5px;
  overflow: hidden;
  transform: skewX(-12deg);
  box-shadow: 2px 2px 0 var(--mt-hero-cel);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge::after {
  content: "";
  position: absolute;
  inset: 0;
  width: 48%;
  background: linear-gradient(110deg, transparent 15%, rgba(255, 255, 255, 0.48) 50%, transparent 85%);
  transform: translateX(-160%);
  pointer-events: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-brand {
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  background: var(--mt-hero-brand-bg);
  color: #FFFFFF;
  font-family: var(--mt-font-mono);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-period {
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  background: var(--mt-hero-accent);
  color: #FFFFFF;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-unskew {
  display: inline-flex;
  align-items: center;
  transform: skewX(12deg);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-skew-inner {
  gap: 5px;
  font-size: 11px;
  line-height: 16px;
  font-weight: 800;
  letter-spacing: 0.03em;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-period-icon {
  display: inline-flex;
  align-items: center;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-clock-sep {
  opacity: 0.65;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-clock {
  font-family: var(--mt-font-mono);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag {
  appearance: none;
  display: inline-flex;
  align-items: center;
  padding: 2px 10px;
  border-radius: 5px;
  border: 1.5px solid var(--mt-hero-border);
  background: rgba(255, 255, 255, 0.76);
  backdrop-filter: blur(10px) saturate(140%);
  -webkit-backdrop-filter: blur(10px) saturate(140%);
  color: var(--mt-hero-accent-strong);
  font-family: inherit;
  font-size: 11px;
  line-height: 16px;
  font-weight: 700;
  transform: skewX(-12deg);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.78), 2px 2px 0 var(--mt-hero-cel);
  cursor: pointer;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] .mt-hero-student-tag {
  background: rgba(30, 39, 54, 0.74);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.12), 2px 2px 0 var(--mt-hero-cel);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-name {
  display: inline-block;
  transform: skewX(12deg);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn {
  appearance: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border-radius: 50%;
  border: 1.5px solid var(--mt-border-strong);
  background: var(--mt-card-bg);
  color: var(--mt-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.10);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:hover {
  background: var(--mt-accent-soft, var(--mt-coral-soft));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

/* Open Native-Scale Headline + Crisp 2D MomoTalk Speech Bubble */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 11px;
  width: 100%;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-headline {
  font-size: 21px;
  line-height: 1.35;
  font-weight: 800;
  color: var(--mt-text-primary);
  letter-spacing: 0.01em;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble {
  position: relative;
  display: inline-block;
  max-width: 500px;
  padding: 9px 18px;
  border-radius: 13px;
  background: rgba(255, 255, 255, 0.80);
  backdrop-filter: blur(12px) saturate(150%);
  -webkit-backdrop-filter: blur(12px) saturate(150%);
  border: 2px solid var(--mt-hero-border);
  color: var(--mt-text-secondary);
  font-size: 13px;
  line-height: 1.55;
  font-weight: 600;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.88), 0 3px 0 var(--mt-hero-cel), 0 8px 20px rgba(74, 138, 202, 0.08);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] .mt-hero-arona-bubble {
  background: rgba(30, 39, 54, 0.78);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 3px 0 var(--mt-hero-cel), 0 8px 22px rgba(6, 10, 18, 0.36);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble[data-mt-custom-greeting="true"] {
  border-color: var(--mt-accent-border, var(--mt-hero-border));
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble[data-mt-custom-greeting="true"]::before {
  border-bottom-color: var(--mt-accent-border, var(--mt-hero-border));
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble::before {
  content: "";
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 7px solid transparent;
  border-right: 7px solid transparent;
  border-bottom: 7px solid var(--mt-hero-border);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble::after {
  content: "";
  position: absolute;
  top: -5px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-bottom: 6px solid rgba(255, 255, 255, 0.90);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] .mt-hero-arona-bubble::after {
  border-bottom-color: rgba(30, 39, 54, 0.88);
}

/* Minimal BA Diamond Tech Divider */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider {
  position: relative;
  width: 120px;
  height: 8px;
  margin-top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider::before,
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider::after {
  content: "";
  flex: 1;
  height: 1.5px;
  background: var(--mt-hero-border);
  opacity: 0.7;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-diamond {
  width: 6px;
  height: 6px;
  margin: 0 8px;
  background: var(--mt-hero-accent);
  transform: rotate(45deg);
  flex-shrink: 0;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] [data-slot="conversation.hero.brand.mark"] {
  color: var(--mt-coral);
}

/* Workspace & Mode dropdown pills directly above the new-chat composer */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"] {
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: 999px;
  color: var(--mt-text-primary);
  padding: 4px 12px;
  font-weight: 600;
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.08);
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"]:hover,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"][aria-expanded="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-banner {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 14px;
  margin-bottom: 6px;
  border-radius: var(--mt-radius-md);
  background: var(--mt-coral-soft);
  border: 1px solid var(--mt-selected-border);
  color: var(--mt-text-primary);
  font-size: 12.5px;
  font-weight: 500;
}

/* ==========================================================================
   BOTTOM TELEMETRY STATUS STRIP — SCHALE LINK MONOSPACE CAPSULE
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.input.dock"]:not(:empty):not(:has([data-composer-stat], [data-session-stats-usage])),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat]:not(:empty),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-usage]:not(:empty):not([data-composer-stat] *) {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  padding: 4px 13px;
  margin-top: 6px;
  max-width: 100%;
  box-sizing: border-box;
  border-radius: 999px;
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border-strong);
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.11);
  color: var(--mt-text-secondary);
  font-family: var(--mt-font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-slot="conversation.input.dock"]:not(:empty):not(:has([data-composer-stat], [data-session-stats-usage])),
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-composer-stat]:not(:empty),
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-session-stats-usage]:not(:empty):not([data-composer-stat] *) {
  background: var(--mt-subtle-bg);
  border-color: var(--mt-border);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.36);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat]:not(:empty)::before,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-usage]:not(:empty):not([data-composer-stat] *)::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--mt-accent-primary, var(--mt-sky));
  box-shadow: 0 0 0 2px var(--mt-accent-soft, var(--mt-subtle-bg));
  flex: none;
}

body[data-dsh-momotalk][data-mt-running="true"] [data-slot="main.conversation"] [data-composer-stat]:not(:empty)::before,
body[data-dsh-momotalk][data-mt-running="true"] [data-slot="main.conversation"] [data-session-stats-usage]:not(:empty):not([data-composer-stat] *)::before {
  background: var(--mt-coral);
  box-shadow: 0 0 0 2px var(--mt-coral-soft);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat] [data-session-stats-usage]:not(:empty),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-details]:not(:empty) {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-family: var(--mt-font-mono);
  font-size: 11px;
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat] [data-session-stats-usage]:not(:empty) {
  color: var(--mt-text-secondary);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-details]:not(:empty) {
  color: var(--mt-text-tertiary);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat] button,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-usage] button {
  color: var(--mt-text-secondary);
  border-radius: 999px;
  font-family: var(--mt-font-mono);
  font-variant-numeric: tabular-nums;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat] button:hover:not(:disabled),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-usage] button:hover:not(:disabled) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}
`;
