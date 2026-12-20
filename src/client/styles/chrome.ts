export const chromeCss = `
/* ==========================================================================
   WINDOWS TITLEBAR & SEAMLESS MOMOTALK APP-FRAME CONTINUITY
   ========================================================================== */
body[data-dsh-momotalk]:is(html[data-windows-titlebar] body) > span[style*="--dsw-specific-sidebar-fill"] {
  background-color: transparent !important;
}

body[data-dsh-momotalk] [data-mt-part="app-frame"] {
  background: var(--mt-canvas-bg);
}

body[data-dsh-momotalk] [data-mt-part="app-frame"]::before,
body[data-dsh-momotalk] [data-mt-part="sidebar-col"]::before {
  background: var(--mt-titlebar-bg, var(--mt-header-solid)) !important;
}

body[data-dsh-momotalk] [data-mt-part="app-frame"] > [data-mt-part="sidebar-col"] + div,
body[data-dsh-momotalk] [data-mt-part="conversation-shell"],
body[data-dsh-momotalk] [data-mt-part="header-shell"] {
  border-radius: 0 !important;
}

body[data-dsh-momotalk] [data-windows-menu] {
  color: var(--mt-header-text);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-windows-menu] button,
body[data-dsh-momotalk] [data-windows-menu] [role="menuitem"] {
  color: var(--mt-header-text);
}

body[data-dsh-momotalk] [data-windows-menu] button:hover,
body[data-dsh-momotalk] [data-windows-menu] [role="menuitem"]:hover {
  background: var(--mt-header-hover);
}

/* ==========================================================================
   UNIFIED MOMOTALK CORAL-PINK TOP BAR (SEAMLESS ACROSS SIDEBAR + CHAT)
   ========================================================================== */
/* Non-conversation pages (Settings, Plugins, etc.): seamless header bar locked to --mt-header-h */
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-no-header="true"]::before {
  content: "";
  display: block;
  flex: none;
  height: var(--mt-header-h);
  background-color: var(--mt-header-solid);
  background-image: var(--mt-header-bg-image, none);
  background-size: var(--mt-header-bg-size, auto);
  background-position: var(--mt-header-bg-position, 0 0);
  background-repeat: var(--mt-header-bg-repeat, repeat);
  border-bottom: 1px solid var(--mt-header-border);
  box-shadow: inset 0 -1px 0 var(--mt-header-bottom-highlight, transparent), var(--mt-header-telemetry-shadow, 0 2px 8px rgba(76, 91, 112, 0.08));
  box-sizing: border-box;
}

body[data-dsh-momotalk] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="sidebar-root"] [data-mt-part="sidebar-header"] {
  height: var(--mt-header-h);
  min-height: var(--mt-header-h);
  margin: 0 !important;
  padding: 0 14px !important;
  box-sizing: border-box;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  background-color: var(--mt-header-solid);
  background-image: var(--mt-header-sidebar-bg-image, var(--mt-header-bg-image, none));
  background-size: var(--mt-header-bg-size, auto);
  background-position: var(--mt-header-bg-position, 0 0);
  background-repeat: var(--mt-header-bg-repeat, repeat);
  color: var(--mt-header-text);
  border-radius: 0 !important;
  border-right: none !important;
  border-bottom: 1px solid var(--mt-header-border);
  box-shadow: inset 0 -1px 0 var(--mt-header-bottom-highlight, transparent), var(--mt-header-telemetry-shadow, 0 2px 8px rgba(76, 91, 112, 0.08));
  position: relative;
  z-index: 12;
  transition: background-color var(--mt-dur-base) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-mt-part="app-frame"][data-sidebar-collapsed="true"] [data-mt-part="sidebar-header"] {
  margin: 0 0 8px;
  padding: 0;
  height: 36px;
  min-height: 36px;
  justify-content: center;
  border-radius: var(--mt-radius-md);
  border-bottom: none;
}

html[data-windows-titlebar] body[data-dsh-momotalk] [data-mt-part="app-frame"][data-sidebar-collapsed="true"] [data-mt-part="sidebar-root"] [data-mt-part="sidebar-header"] {
  height: 0;
  min-height: 0;
  margin: 0;
  padding: 0;
  border: none;
  overflow: hidden;
}

/* Preserve toggle & interactive controls inside sidebar header */
body[data-dsh-momotalk] [data-mt-part="sidebar-header"] [data-sidebar-toggle],
body[data-dsh-momotalk] [data-mt-part="sidebar-header"] [data-window-drag] button {
  color: var(--mt-header-text);
  -webkit-app-region: no-drag;
}

body[data-dsh-momotalk] [data-mt-part="sidebar-header"] [data-sidebar-toggle]:hover {
  background: var(--mt-header-hover);
}

/* Hide original DeepSeek brand inside sidebar header when MomoTalk lockup is present */
body[data-dsh-momotalk] [data-mt-part="sidebar-header"]:has(.mt-brand-lockup) > button:not([data-sidebar-toggle]) > span:not([data-dsh-momotalk-quiet]),
body[data-dsh-momotalk] [data-mt-part="sidebar-header"]:has(.mt-brand-lockup) > span:not([data-dsh-momotalk-quiet]),
body[data-dsh-momotalk] [data-mt-part="sidebar-header"]:has(> .mt-brand-lockup) > button:not([data-sidebar-toggle]):not(:has(.mt-brand-lockup)) {
  display: none;
}

/* MomoTalk x DSH Brand Lockup */
body[data-dsh-momotalk] .mt-brand-lockup {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  min-width: 0;
  color: var(--mt-header-text);
  user-select: none;
}

body[data-dsh-momotalk] .mt-brand-lockup svg,
body[data-dsh-momotalk] .mt-brand-mark {
  width: 30px;
  height: 30px;
  flex: none;
  color: var(--mt-brand-mark-color, #FFFFFF);
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

body[data-dsh-momotalk] .mt-brand-title {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.01em;
  line-height: 22px;
  color: var(--mt-header-text, #FFFFFF);
  white-space: nowrap;
}

body[data-dsh-momotalk] .mt-brand-pill,
body[data-dsh-momotalk] .mt-brand-badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  height: 17px;
  padding: 0 7px;
  border-radius: var(--mt-brand-badge-radius, 999px);
  background: var(--mt-brand-badge-bg, rgba(255, 255, 255, 0.24));
  border: 1px solid var(--mt-brand-badge-border, rgba(255, 255, 255, 0.48));
  color: var(--mt-brand-badge-text, #FFFFFF);
  font-family: var(--mt-font-mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1;
  text-transform: uppercase;
  white-space: nowrap;
}

/* Right Conversation Top Header — pixel-locked to exact --mt-header-h & seamless static architecture texture */
body[data-dsh-momotalk] [data-mt-part="sidebar-col"] {
  border-right: none !important;
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"],
body[data-dsh-momotalk] [data-slot="main.conversation"] header[data-window-drag] {
  height: var(--mt-header-h) !important;
  min-height: var(--mt-header-h) !important;
  max-height: var(--mt-header-h) !important;
  margin: 0 !important;
  padding: 6px 20px !important;
  box-sizing: border-box !important;
  display: grid;
  grid-template-columns: auto minmax(0, 1fr);
  align-items: center;
  align-content: center;
  row-gap: 2px;
  background-color: var(--mt-header-solid) !important;
  background-image: var(--mt-header-bg-image, none) !important;
  background-size: var(--mt-header-bg-size, auto) !important;
  background-position: var(--mt-header-bg-position, 0 0) !important;
  background-repeat: var(--mt-header-bg-repeat, repeat) !important;
  color: var(--mt-header-text);
  --dsw-alias-label-primary: #FFFFFF;
  --dsw-alias-label-secondary: rgba(255, 255, 255, 0.94);
  --dsw-alias-label-tertiary: rgba(255, 255, 255, 0.88);
  --dsw-alias-label-caption: rgba(255, 255, 255, 0.86);
  --dsw-alias-interactive-bg-hover: var(--mt-header-hover, rgba(255, 255, 255, 0.22));
  --dsw-alias-border-l1: rgba(255, 255, 255, 0.28);
  --dsw-alias-border-l2: rgba(255, 255, 255, 0.34);
  border-left: none !important;
  border-bottom: 1px solid var(--mt-header-border);
  box-shadow: inset 0 -1px 0 var(--mt-header-bottom-highlight, transparent), var(--mt-header-telemetry-shadow, 0 2px 8px rgba(76, 91, 112, 0.08));
  position: relative;
  z-index: 12;
  overflow: visible;
  transition: background-color var(--mt-dur-base) var(--mt-ease-standard);
}

/* Header Bottom Telemetry Running Beam Track (injected by runtime dom-bridge, animated in motion.ts) */
body[data-dsh-momotalk] .mt-running-beam-track {
  position: absolute;
  left: 0;
  right: 0;
  bottom: 0;
  height: 2px;
  overflow: hidden;
  pointer-events: none;
  z-index: 20;
  contain: strict;
}

body[data-dsh-momotalk] .mt-running-beam-bar {
  position: absolute;
  top: 0;
  left: 0;
  width: 34%;
  height: 100%;
  opacity: 0;
  background: var(--mt-accent-beam, linear-gradient(90deg, transparent, #5AC8D8, #FB90A7, transparent));
  pointer-events: none;
}

/* Dual-row fit locked strictly inside 68px so left/right pink headers never stair-step */
body[data-dsh-momotalk] [data-mt-part="conversation-header"][data-mt-has-tabs="true"] {
  height: var(--mt-header-h) !important;
  min-height: var(--mt-header-h) !important;
  max-height: var(--mt-header-h) !important;
  padding: 6px 20px 6px 18px !important;
  row-gap: 4px;
  overflow: visible;
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] {
  min-height: 24px;
  height: auto;
  padding-top: 0;
  padding-bottom: 0;
  gap: 10px;
  align-items: center;
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] button:not(.mt-header-pill):not([role="tab"]) {
  min-height: 24px;
  height: 24px;
  color: #FFFFFF;
}

/* Fix low-contrast gray mode badges (e.g. "标准模式") inside header-title-row while preserving header-pill ink */
body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] span:not([class^="mt-header-pill"]),
body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] svg:not([class^="mt-header-pill"]) {
  color: var(--mt-header-text, #FFFFFF);
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] [role="button"][aria-haspopup],
body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] button[aria-haspopup]:not(.mt-header-pill) {
  background: var(--mt-header-chip-bg, rgba(255, 255, 255, 0.18));
  border: 1px solid var(--mt-header-chip-border, rgba(255, 255, 255, 0.34));
  border-radius: 999px;
  padding: 0 9px;
  color: var(--mt-header-text, #FFFFFF);
  font-weight: 600;
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] [role="button"][aria-haspopup]:hover,
body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] button[aria-haspopup]:not(.mt-header-pill):hover {
  background: var(--mt-header-chip-hover, rgba(255, 255, 255, 0.30));
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-tabs-row"] {
  margin-top: 0 !important;
  margin-bottom: 0 !important;
  padding: 0 !important;
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-conversation-header-leading],
body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-conversation-header-corner],
body[data-dsh-momotalk] [data-slot="main.conversation"] header[data-window-drag] [data-conversation-header-leading],
body[data-dsh-momotalk] [data-slot="main.conversation"] header[data-window-drag] [data-conversation-header-corner] {
  color: var(--mt-header-text);
  -webkit-app-region: no-drag;
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] nav,
body[data-dsh-momotalk] [data-mt-part="conversation-header"] nav span,
body[data-dsh-momotalk] [data-mt-part="conversation-header"] nav button,
body[data-dsh-momotalk] [data-slot="main.conversation"] header[data-window-drag] nav span,
body[data-dsh-momotalk] [data-slot="main.conversation"] header[data-window-drag] nav button {
  color: var(--mt-header-text);
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] button:not(.mt-header-pill):not([role="tab"]),
body[data-dsh-momotalk] [data-slot="main.conversation"] header[data-window-drag] button:not(.mt-header-pill):not([role="tab"]) {
  color: var(--mt-header-text);
  -webkit-app-region: no-drag;
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] button:not(.mt-header-pill):not([role="tab"]):hover,
body[data-dsh-momotalk] [data-slot="main.conversation"] header[data-window-drag] button:not(.mt-header-pill):not([role="tab"]):hover {
  background: var(--mt-header-hover);
}

/* Pill-Styled Conversation View Tabs with clean spacing */
body[data-dsh-momotalk] [data-conversation-tabs] {
  gap: 6px;
  min-height: 22px;
}

body[data-dsh-momotalk] [data-conversation-tabs] [role="tab"] {
  display: inline-flex;
  align-items: center;
  height: 22px;
  min-height: 22px;
  margin: 0;
  padding: 0 12px;
  border-radius: 999px;
  background: var(--mt-tab-bg, rgba(255, 255, 255, 0.20));
  color: var(--mt-tab-text, #FFFFFF);
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] [data-conversation-tabs] [role="tab"]::after {
  display: none;
}

body[data-dsh-momotalk] [data-conversation-tabs] [role="tab"]:hover {
  background: var(--mt-tab-hover-bg, rgba(255, 255, 255, 0.32));
  color: var(--mt-header-text, #FFFFFF);
}

body[data-dsh-momotalk] [data-conversation-tabs] [role="tab"][aria-selected="true"] {
  background: var(--mt-tab-active-bg, #FFFFFF);
  color: var(--mt-tab-active-text, #E06380);
  font-weight: 700;
  box-shadow: var(--mt-tab-active-shadow, 0 1px 3px rgba(154, 46, 74, 0.16));
}

/* Header Active Character Badge (HeaderCharacterPill.tsx — Blue Archive -12deg Two-Tone SCHALE Tactical Badge) */
body[data-dsh-momotalk] button.mt-header-pill {
  appearance: none;
  display: inline-flex;
  align-items: center;
  height: 26px;
  max-width: 248px;
  padding: 0 4px;
  border: none;
  border-radius: 5px;
  background: transparent;
  box-shadow: none;
  color: var(--mt-pill-text, #2D3748);
  font-family: inherit;
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  overflow: visible;
  -webkit-app-region: no-drag;
  transition: transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] button.mt-header-pill:hover,
body[data-dsh-momotalk] button.mt-header-pill:active:not(:disabled) {
  background: transparent;
  box-shadow: none;
}

body[data-dsh-momotalk] .mt-header-pill-frame {
  display: inline-flex;
  align-items: stretch;
  height: 26px;
  max-width: 100%;
  box-sizing: border-box;
  border-radius: 5px;
  overflow: hidden;
  border: 1.5px solid var(--mt-pill-border, rgba(45, 59, 78, 0.30));
  background: var(--mt-pill-body-bg, #FFFFFF);
  transform: skewX(-12deg);
  box-shadow: var(--mt-pill-shadow, 2px 2px 0 rgba(45, 59, 78, 0.24));
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] button.mt-header-pill:hover .mt-header-pill-frame {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: var(--mt-pill-shadow-hover, 2px 3px 0 rgba(45, 59, 78, 0.30));
}

body[data-dsh-momotalk] button.mt-header-pill:active:not(:disabled) .mt-header-pill-frame {
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-header-pill-lead {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  padding: 0 7px 0 6px;
  background: var(--mt-pill-lead-bg, #2D3B4E);
  border-right: 1px solid var(--mt-pill-divider, rgba(45, 59, 78, 0.16));
}

body[data-dsh-momotalk] .mt-header-pill-body {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  padding: 0 10px 0 8px;
  background: var(--mt-pill-body-bg, #FFFFFF);
  color: var(--mt-pill-text, #2D3748);
}

body[data-dsh-momotalk] .mt-header-pill-unskew {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  transform: skewX(12deg);
}

body[data-dsh-momotalk] .mt-header-pill-copy {
  gap: 6px;
  max-width: 100%;
}

body[data-dsh-momotalk] .mt-header-pill-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
  border: 1.5px solid rgba(255, 255, 255, 0.88);
  flex: none;
  display: block;
}

body[data-dsh-momotalk] .mt-header-pill-name {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  color: var(--mt-pill-text, #2D3748);
  font-size: 12px;
  font-weight: 700;
  line-height: 1;
}

body[data-dsh-momotalk] .mt-header-pill-club {
  font-size: 10px;
  font-weight: 700;
  padding: 1px 6px;
  border-radius: 3px;
  background: var(--mt-pill-club-bg, var(--mt-badge-bg));
  border: 1px solid var(--mt-pill-club-border, var(--mt-badge-border));
  color: var(--mt-pill-club-text, var(--mt-badge-text));
  max-width: 84px;
  flex: none;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  line-height: 1.25;
}

body[data-dsh-momotalk][data-mt-show-club="false"] .mt-header-pill-club {
  display: none;
}

/* Windows Titlebar Leading Controls (collapsed sidebar) */
body[data-dsh-momotalk] [data-sidebar-opener] {
  color: var(--mt-header-text);
  -webkit-app-region: no-drag;
}

body[data-dsh-momotalk] [data-sidebar-opener]:hover {
  background: var(--mt-header-hover);
}

/* ==========================================================================
   RIGHT SIDEBAR (Artifacts / Preview / Session Panel Harmonization)
   ========================================================================== */
body[data-dsh-momotalk] [data-mt-part="right-sidebar"],
body[data-dsh-momotalk] [data-rightbar-col] {
  background: var(--mt-list-bg);
  border-left: 1px solid var(--mt-border);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-session-panel] {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 12px;
  background: var(--mt-list-bg);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-session-panel-section] {
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border);
  border-top: 3px solid var(--mt-coral);
  border-radius: var(--mt-radius-lg);
  box-shadow: var(--mt-shadow-card);
  padding: 12px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

body[data-dsh-momotalk] [data-session-panel-section] h2 {
  margin: 0;
  padding-bottom: 6px;
  border-bottom: 1px solid var(--mt-border);
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: var(--mt-text-primary);
  display: flex;
  align-items: center;
  gap: 6px;
}

body[data-dsh-momotalk] [data-session-panel-section] h2::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--mt-coral);
  flex: none;
}

body[data-dsh-momotalk] [data-session-panel-row] {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 6px 8px;
  border-radius: var(--mt-radius-sm);
  color: var(--mt-text-primary);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-session-panel-row]:hover {
  background: var(--mt-row-hover);
}

body[data-dsh-momotalk] [data-session-panel] button:not([role="tab"]):not([role="switch"]):not([role="checkbox"]):not([role="radio"]) {
  border-radius: var(--mt-radius-sm);
  border: 1px solid var(--mt-border);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-primary);
  font-weight: 600;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-session-panel] button:not([role="tab"]):not([role="switch"]):not([role="checkbox"]):not([role="radio"]):hover {
  background: var(--mt-coral-soft);
  border-color: var(--mt-coral-border);
  color: var(--mt-coral-strong);
}

body[data-dsh-momotalk] [data-session-panel-section] {
  border-top-color: var(--mt-accent-primary, var(--mt-coral));
}

body[data-dsh-momotalk] [data-session-panel-section] h2::before {
  background: var(--mt-accent-primary, var(--mt-coral));
}

body[data-dsh-momotalk] [data-session-panel] button:not([role="tab"]):not([role="switch"]):not([role="checkbox"]):not([role="radio"]):hover {
  background: var(--mt-accent-soft, var(--mt-coral-soft));
  border-color: var(--mt-accent-border, var(--mt-coral-border));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

/* ==========================================================================
   ACCESSIBILITY: UNIFIED SCOPED KEYBOARD FOCUS RING
   ========================================================================== */
body[data-dsh-momotalk] :where(button, a, input, textarea, select, [role="tab"], [role="menuitem"], [tabindex]):focus-visible {
  outline: 2px solid var(--mt-accent-primary, var(--mt-coral));
  outline-offset: 2px;
}
`;
