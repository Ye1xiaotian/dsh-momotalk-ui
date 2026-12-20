const RAIL_BTN =
  'body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button'
const COMPACT_BTN =
  'body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] button'
const SEND_BTN =
  'body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"]'
const COMPOSER_PILL_BTN =
  'body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button:not([data-mt-part="send-button"])'
const HERO_MENU_BTN =
  'body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"]'
const NEW_SESSION_BTN =
  'body[data-dsh-momotalk] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="sidebar-root"] [data-slot="sidebar.session.action"] > button'
const HEADER_PILL = 'body[data-dsh-momotalk] .mt-header-pill'
const TAB = 'body[data-dsh-momotalk] [data-conversation-tabs] [role="tab"]'
const PLAN_CTA_BTN =
  'body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section > div:last-child button'
const PLAN_CARD_BTN =
  'body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-artifacts] [data-plan-card]'
const SCROLL_BOTTOM_BTNS = [
  'body[data-dsh-momotalk] [data-slot="main.conversation"] [data-conversation-scroll] + button',
  'body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > button[aria-label]',
]
const SETTINGS_BTNS = [
  'body[data-dsh-momotalk] .mt-settings-option',
  'body[data-dsh-momotalk] .mt-settings-option-btn',
  'body[data-dsh-momotalk] .mt-settings-btn',
]

const resetActive = (sels: string[]): string =>
  `${sels.map((s) => `${s}:active:not(:disabled)`).join(',\n')} {\n    transform: none;\n  }`

export const motionCss = `
/* ==========================================================================
   MOTION — CRISP MOMOTALK MICRO-INTERACTIONS (GPU transform/opacity only)
   ========================================================================== */
@keyframes mt-msg-enter {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
@keyframes mt-bubble-pop {
  0% { transform: scale(0.96, 0.98); }
  62% { transform: scale(1.01, 0.995); }
  100% { transform: none; }
}
@keyframes mt-fade-in {
  from { opacity: 0; }
  to { opacity: 1; }
}
@keyframes mt-modal-in {
  0% { opacity: 0; transform: translateY(8px) scale(0.96); }
  75% { opacity: 1; transform: translateY(-1px) scale(1.006); }
  100% { opacity: 1; transform: none; }
}
@keyframes mt-modal-out {
  to { opacity: 0; transform: translateY(6px) scale(0.96); }
}
@keyframes mt-backdrop-out {
  to { opacity: 0; }
}
@keyframes mt-logo-hop {
  0% { transform: none; }
  45% { transform: translateY(-2px) scale(1.04); }
  100% { transform: none; }
}
@keyframes mt-avatar-happy {
  0% { transform: scale(0.96); }
  55% { transform: scale(1.04); }
  100% { transform: none; }
}
@keyframes mt-tab-pop {
  0% { transform: scale(0.96); }
  60% { transform: scale(1.02); }
  100% { transform: none; }
}
@keyframes mt-morse-pulse {
  0%, 100% { opacity: 0.24; transform: scaleY(0.85); }
  40%, 60% { opacity: 1; transform: scaleY(1); }
}
@keyframes mt-status-pulse {
  0%, 100% { transform: scale(0.92); opacity: 0.78; }
  50% { transform: scale(1.12); opacity: 1; }
}
@keyframes mt-hero-swap {
  0% { opacity: 0.35; transform: translateY(4px) scale(0.99); }
  65% { opacity: 1; transform: translateY(-1px) scale(1.005); }
  100% { opacity: 1; transform: none; }
}
@keyframes mt-hero-reticle-tl-in {
  from { opacity: 0; transform: translate(-6px, -6px); }
  to { opacity: 0.72; transform: none; }
}
@keyframes mt-hero-reticle-br-in {
  from { opacity: 0; transform: translate(6px, 6px); }
  to { opacity: 0.72; transform: none; }
}
@keyframes mt-hero-pop-in {
  0% { opacity: 0; transform: scale(0.84) translateY(6px); }
  65% { opacity: 1; transform: scale(1.04) translateY(-1px); }
  100% { opacity: 1; transform: none; }
}
@keyframes mt-hero-skew-in {
  from { opacity: 0; transform: translateX(-10px); }
  to { opacity: 1; transform: none; }
}
@keyframes mt-hero-rise-in {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: none; }
}
@keyframes mt-hero-divider-in {
  from { opacity: 0; transform: scaleX(0.25); }
  to { opacity: 1; transform: scaleX(1); }
}
@keyframes mt-hero-sheen {
  0% { transform: translateX(-160%); opacity: 0; }
  18% { opacity: 1; }
  82% { opacity: 1; }
  100% { transform: translateX(260%); opacity: 0; }
}
@keyframes mt-online-breathe {
  0%, 100% { transform: scale(1); opacity: 0.92; }
  50% { transform: scale(1.12); opacity: 1; }
}
@keyframes mt-running-beam {
  0% { transform: translateX(-110%); }
  100% { transform: translateX(310%); }
}


/* ==========================================================================
   1. NEW TAIL MESSAGE ENTRANCE
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-enter] {
  animation: mt-msg-enter var(--mt-dur-enter) var(--mt-ease-out) both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-enter] [data-mt-bubble-host="user"] {
  animation: mt-bubble-pop var(--mt-dur-spring) var(--mt-ease-spring) both;
  transform-origin: right top;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-enter] [data-mt-bubble-host="assistant"] {
  animation: mt-bubble-pop var(--mt-dur-spring) var(--mt-ease-spring) both;
  transform-origin: left top;
}

/* ==========================================================================
   2. RESTRAINED MOMOTALK HOVER & PRESS MICRO-INTERACTIONS
   ========================================================================== */
/* MomoTalk Brand Logo crisp hop on hover */
body[data-dsh-momotalk] .mt-brand-lockup {
  cursor: default;
}
body[data-dsh-momotalk] .mt-brand-lockup:hover .mt-brand-mark {
  animation: mt-logo-hop 320ms var(--mt-ease-out);
}

/* Header Character Pill — outer button lifts/presses cleanly while inner .mt-header-pill-frame keeps -12deg skew */
${HEADER_PILL} {
  transition: transform var(--mt-dur-press) var(--mt-ease-out);
}
${HEADER_PILL}:hover {
  transform: translateY(-1px);
}
${HEADER_PILL}:active:not(:disabled) {
  transform: translateY(2px);
}
body[data-dsh-momotalk] .mt-header-pill-frame {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
body[data-dsh-momotalk] .mt-header-pill-avatar {
  transition: transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${HEADER_PILL}:hover .mt-header-pill-avatar {
  transform: scale(1.04);
  box-shadow: 0 0 0 2px var(--mt-accent-primary, var(--mt-coral));
}

/* Header Running Signal Beam (GPU transform-only, activated when data-mt-running="true") */
body[data-dsh-momotalk] .mt-running-beam-bar {
  transition: opacity var(--mt-dur-fast) var(--mt-ease-out);
}
body[data-dsh-momotalk][data-mt-running="true"] .mt-running-beam-bar {
  opacity: 1;
  animation: mt-running-beam 1.65s var(--mt-ease-out) infinite;
}

/* Conversation View Tabs */
${TAB} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${TAB}:hover {
  transform: translateY(-1px);
}
${TAB}[aria-selected="true"] {
  animation: mt-tab-pop 220ms var(--mt-ease-out);
}
${TAB}:active:not(:disabled) {
  transform: scale(0.96);
}

/* Left Icon Rail buttons */
${RAIL_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${RAIL_BTN}:hover {
  transform: scale(1.04);
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.22);
}
${RAIL_BTN}:active:not(:disabled) {
  transform: scale(0.96);
}

/* Compact Mode 2-col buttons */
${COMPACT_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${COMPACT_BTN}:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(76, 91, 112, 0.10);
}
${COMPACT_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

/* New Session button */
${NEW_SESSION_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${NEW_SESSION_BTN}:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 0 rgba(217, 100, 128, 0.28), 0 4px 10px rgba(251, 144, 167, 0.22);
}
${NEW_SESSION_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

/* Workspace Contact Rows: crisp avatar scale + coral ring + subtle name nudge */
body[data-dsh-momotalk] .mt-ws-avatar {
  transition: transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
body[data-dsh-momotalk] .mt-ws-name {
  transition: transform var(--mt-dur-base) var(--mt-ease-out), color var(--mt-dur-fast) var(--mt-ease-standard);
}
body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover .mt-ws-avatar {
  transform: scale(1.04);
  box-shadow: 0 0 0 2px var(--mt-coral), 0 2px 6px rgba(251, 144, 167, 0.24);
}
body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover .mt-ws-name {
  transform: translateX(2px);
}
body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-ws-pop="true"] .mt-ws-avatar {
  animation: mt-avatar-happy 260ms var(--mt-ease-out);
}
body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-status="ongoing"] .mt-ws-status-dot {
  animation: mt-status-pulse 1.4s var(--mt-ease-out) infinite;
}

/* Chat Student Avatar crisp hover highlight */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-avatar {
  transition: transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-avatar:hover {
  transform: scale(1.04);
  box-shadow: 0 0 0 2px var(--mt-coral), 0 2px 8px rgba(251, 144, 167, 0.26);
}

/* Composer Send Button, Plan CTAs & Toolbar Pills — Unified 2D Physical Tactile Key Press */
${SEND_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${SEND_BTN}:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 3px 0 #D96480, 0 5px 12px rgba(251, 144, 167, 0.34);
}
${SEND_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

${PLAN_CTA_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${PLAN_CTA_BTN}:hover:not(:disabled) {
  transform: translateY(-1px);
}
${PLAN_CTA_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

${PLAN_CARD_BTN}:hover {
  transform: translateY(-1px);
}
${PLAN_CARD_BTN}:active {
  transform: translateY(2px);
  box-shadow: none;
}

${SCROLL_BOTTOM_BTNS.map((s) => `${s}:hover:not(:disabled)`).join(',\n')} {
  transform: translateY(-1px);
}
${SCROLL_BOTTOM_BTNS.map((s) => `${s}:active:not(:disabled)`).join(',\n')} {
  transform: translateY(2px);
  box-shadow: none;
}

${COMPOSER_PILL_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${COMPOSER_PILL_BTN}:hover:not(:disabled) {
  transform: translateY(-1px);
}
${COMPOSER_PILL_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

${HERO_MENU_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${HERO_MENU_BTN}:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-accent-cel, rgba(251, 144, 167, 0.24));
}
${HERO_MENU_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

/* Hero Brand Mark & Arona 2D Halo micro-interactions */
body[data-dsh-momotalk] [data-mt-part="hero-shell"] [data-slot="conversation.hero.brand.mark"] {
  display: inline-flex;
  transition: transform var(--mt-dur-fast) var(--mt-ease-out);
}
body[data-dsh-momotalk] [data-mt-part="hero-shell"] > div:hover [data-slot="conversation.hero.brand.mark"] {
  animation: mt-logo-hop 340ms var(--mt-ease-out);
}
/* Staggered 2D Blue Archive Hero Entrance Choreography */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-reticle-tl {
  animation: mt-hero-reticle-tl-in 360ms var(--mt-ease-out) 40ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-reticle-br {
  animation: mt-hero-reticle-br-in 360ms var(--mt-ease-out) 40ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-wrap {
  animation: mt-hero-pop-in 380ms var(--mt-ease-spring) 40ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-dot {
  animation: mt-online-breathe 2.8s var(--mt-ease-standard) 700ms infinite;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-status-bar {
  animation: mt-hero-skew-in 340ms var(--mt-ease-out) 110ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge::after {
  animation: mt-hero-sheen 760ms var(--mt-ease-out) 520ms 1 both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge:hover::after {
  animation: mt-hero-sheen 620ms var(--mt-ease-out) 1 both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-headline {
  animation: mt-hero-rise-in 340ms var(--mt-ease-out) 170ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble {
  animation: mt-hero-rise-in 380ms var(--mt-ease-spring) 230ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider {
  animation: mt-hero-divider-in 380ms var(--mt-ease-out) 290ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-copy[data-mt-hero-swap="true"] {
  animation: mt-hero-swap 240ms var(--mt-ease-spring) both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn,
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag,
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:hover {
  transform: translateY(-1px) rotate(90deg);
  box-shadow: 0 3px 0 var(--mt-accent-cel, rgba(251, 144, 167, 0.24));
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag:hover {
  transform: skewX(-12deg) translateY(-1px);
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:hover:not(:disabled) {
  transform: translateY(-2px) scale(1.04);
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:active:not(:disabled) {
  transform: translateY(2px) rotate(180deg);
  box-shadow: none;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag:active:not(:disabled) {
  transform: skewX(-12deg) translateY(2px);
  box-shadow: none;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: inset 0 0 0 2px var(--mt-card-bg);
}

/* Settings & Modal buttons */
${SETTINGS_BTNS.map((s) => `${s}:hover:not(:disabled)`).join(',\n')} {
  transform: translateY(-1px);
}
${SETTINGS_BTNS.map((s) => `${s}:active:not(:disabled)`).join(',\n')} {
  transform: translateY(2px);
  box-shadow: none;
}

/* ==========================================================================
   3. POPOVER MENUS, AGENT DIALOGS & CHARACTER MODAL ENTRANCES
   (Opacity-only on host floating menus & dialogs to preserve Popper/Radix positioning)
   ========================================================================== */
body[data-dsh-momotalk] [role="menu"],
body[data-dsh-momotalk] [role="listbox"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) {
  animation: mt-fade-in 130ms var(--mt-ease-out) both;
}

body[data-dsh-momotalk] .mt-modal-backdrop {
  animation: mt-fade-in var(--mt-dur-base) var(--mt-ease-out) both;
}
body[data-dsh-momotalk] .mt-modal-card {
  transform-origin: center;
  animation: mt-modal-in 220ms var(--mt-ease-out) both;
}
body[data-dsh-momotalk] .mt-modal-backdrop[data-mt-state="closing"] {
  animation: mt-backdrop-out var(--mt-dur-exit) var(--mt-ease-out) forwards;
  pointer-events: none;
}
body[data-dsh-momotalk] .mt-modal-backdrop[data-mt-state="closing"] .mt-modal-card {
  animation: mt-modal-out var(--mt-dur-exit) var(--mt-ease-out) forwards;
}

/* ==========================================================================
   4. MORSE-CODE ANIMATED LOADING PILL (.mt-morse-loader)
   ========================================================================== */
body[data-dsh-momotalk] .mt-morse-loader {
  position: fixed;
  top: calc(var(--mt-header-h) + 6px);
  left: 0;
  right: 0;
  z-index: 38;
  pointer-events: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 4px 16px;
  background: transparent;
  opacity: 1;
  transition: opacity 280ms var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-morse-loader[data-mt-state="done"] {
  opacity: 0;
}

body[data-dsh-momotalk] .mt-morse-track {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 4px 12px;
  border-radius: 999px;
  background: rgba(76, 91, 112, 0.90);
  border: 1px solid rgba(251, 144, 167, 0.55);
  box-shadow: 0 4px 14px rgba(45, 55, 72, 0.22);
  overflow: hidden;
}

body[data-dsh-momotalk] .mt-morse-seg {
  display: inline-block;
  height: 4px;
  border-radius: 999px;
  background: var(--mt-coral);
  opacity: 0.24;
  animation: mt-morse-pulse 1.35s var(--mt-ease-out) infinite;
}

body[data-dsh-momotalk] .mt-morse-seg[data-kind="dot"] {
  width: 5px;
}

body[data-dsh-momotalk] .mt-morse-seg[data-kind="dash"] {
  width: 16px;
  background: #FFFFFF;
}

body[data-dsh-momotalk] .mt-morse-seg[data-kind="gap"] {
  width: 5px;
  background: transparent;
  animation: none;
  opacity: 0;
}

body[data-dsh-momotalk] .mt-morse-label {
  font-family: var(--mt-font-mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.12em;
  color: rgba(255, 255, 255, 0.92);
  margin-left: 6px;
  text-transform: uppercase;
}

/* Theme / surface switch: suppress transitions & running beam motion for the swap frame */
body[data-dsh-momotalk][data-mt-no-transition],
body[data-dsh-momotalk][data-mt-no-transition] *,
body[data-dsh-momotalk][data-mt-no-transition] .mt-running-beam-bar {
  transition: none !important;
  animation: none !important;
}

@media (prefers-reduced-motion: reduce) {
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-enter] {
    animation: mt-fade-in 160ms ease both;
  }
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-enter] [data-mt-bubble-host="user"],
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-enter] [data-mt-bubble-host="assistant"],
  body[data-dsh-momotalk] [role="menu"],
  body[data-dsh-momotalk] [role="listbox"],
  body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card),
  body[data-dsh-momotalk] .mt-brand-lockup:hover .mt-brand-mark,
  body[data-dsh-momotalk] [data-mt-part="hero-shell"] > div:hover [data-slot="conversation.hero.brand.mark"],
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-reticle-tl,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-reticle-br,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-wrap,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-dot,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-status-bar,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge::after,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge:hover::after,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-headline,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-copy[data-mt-hero-swap="true"],
  body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-ws-pop="true"] .mt-ws-avatar,
  body[data-dsh-momotalk] .mt-running-beam-bar,
  ${TAB}[aria-selected="true"] {
    animation: none;
  }
  body[data-dsh-momotalk] .mt-running-beam-bar {
    transition: none;
  }
  body[data-dsh-momotalk][data-mt-running="true"] .mt-running-beam-bar {
    width: 100%;
    transform: none;
    opacity: 0.7;
    animation: none;
  }
  body[data-dsh-momotalk] .mt-modal-card {
    animation: mt-fade-in 160ms ease both;
  }
  body[data-dsh-momotalk] .mt-modal-backdrop[data-mt-state="closing"] .mt-modal-card {
    animation: mt-backdrop-out var(--mt-dur-exit) ease forwards;
  }
  body[data-dsh-momotalk] .mt-morse-seg {
    animation: none;
    opacity: 0.9;
  }
  body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-status="ongoing"] .mt-ws-status-dot,
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running]::before {
    animation: none;
    opacity: 1;
  }
  body[data-dsh-momotalk] .mt-toggle-thumb,
  body[data-dsh-momotalk] .mt-toggle-track {
    transition: none;
  }
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag:hover,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag:active:not(:disabled) {
    transform: skewX(-12deg);
  }
  ${resetActive([SEND_BTN, RAIL_BTN, COMPACT_BTN, COMPOSER_PILL_BTN, HERO_MENU_BTN, HEADER_PILL, TAB, NEW_SESSION_BTN, PLAN_CTA_BTN, ...SCROLL_BOTTOM_BTNS, ...SETTINGS_BTNS])}
  ${PLAN_CARD_BTN}:hover,
  ${PLAN_CARD_BTN}:active,
  ${HEADER_PILL}:hover,
  ${HEADER_PILL}:hover .mt-header-pill-avatar,
  ${TAB}:hover,
  ${RAIL_BTN}:hover,
  ${COMPACT_BTN}:hover,
  ${NEW_SESSION_BTN}:hover,
  ${PLAN_CTA_BTN}:hover:not(:disabled),
  ${SCROLL_BOTTOM_BTNS.map((s) => `${s}:hover:not(:disabled)`).join(',\n  ')},
  ${SETTINGS_BTNS.map((s) => `${s}:hover:not(:disabled)`).join(',\n  ')},
  body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover .mt-ws-avatar,
  body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover .mt-ws-name,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-avatar:hover,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:hover,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:active:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:hover:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:active:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:hover:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:active:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:hover:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:active:not(:disabled),
  ${SEND_BTN}:hover:not(:disabled),
  ${COMPOSER_PILL_BTN}:hover:not(:disabled),
  ${HERO_MENU_BTN}:hover {
    transform: none;
  }
}
`
