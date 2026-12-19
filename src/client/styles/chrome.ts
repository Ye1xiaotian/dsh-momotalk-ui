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
/* Non-conversation pages (Settings, Plugins, etc.): seamless coral-pink header bar locked to --mt-header-h */
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-no-header="true"]::before {
  content: "";
  display: block;
  flex: none;
  height: var(--mt-header-h);
  background: var(--mt-header-solid);
  border-bottom: 1px solid var(--mt-header-border);
  box-shadow: 0 2px 8px rgba(76, 91, 112, 0.08);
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
  background: var(--mt-header-solid);
  color: var(--mt-header-text);
  border-radius: 0 !important;
  border-right: none !important;
  border-bottom: 1px solid var(--mt-header-border);
  box-shadow: 0 2px 8px rgba(76, 91, 112, 0.08);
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
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

body[data-dsh-momotalk] .mt-brand-title {
  font-size: 18px;
  font-weight: 800;
  letter-spacing: 0.01em;
  line-height: 22px;
  color: #FFFFFF;
  white-space: nowrap;
}

body[data-dsh-momotalk] .mt-brand-pill,
body[data-dsh-momotalk] .mt-brand-badge {
  flex: none;
  display: inline-flex;
  align-items: center;
  height: 17px;
  padding: 0 7px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.24);
  border: 1px solid rgba(255, 255, 255, 0.48);
  color: #FFFFFF;
  font-family: var(--mt-font-mono);
  font-size: 9.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  line-height: 1;
  text-transform: uppercase;
  white-space: nowrap;
}

/* Right Conversation Top Pink Header — pixel-locked to exact --mt-header-h & solid color */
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
  background: var(--mt-header-solid) !important;
  color: var(--mt-header-text);
  --dsw-alias-label-primary: #FFFFFF;
  --dsw-alias-label-secondary: rgba(255, 255, 255, 0.94);
  --dsw-alias-label-tertiary: rgba(255, 255, 255, 0.88);
  --dsw-alias-label-caption: rgba(255, 255, 255, 0.86);
  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.22);
  --dsw-alias-border-l1: rgba(255, 255, 255, 0.28);
  --dsw-alias-border-l2: rgba(255, 255, 255, 0.34);
  border-left: none !important;
  border-bottom: 1px solid var(--mt-header-border);
  box-shadow: 0 2px 8px rgba(76, 91, 112, 0.08);
  position: relative;
  z-index: 12;
  overflow: visible;
  transition: background-color var(--mt-dur-base) var(--mt-ease-standard);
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

/* Fix low-contrast gray mode badges (e.g. "标准模式") inside header-title-row */
body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] span,
body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] svg {
  color: #FFFFFF;
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] [role="button"][aria-haspopup],
body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] button[aria-haspopup]:not(.mt-header-pill) {
  background: rgba(255, 255, 255, 0.18);
  border: 1px solid rgba(255, 255, 255, 0.34);
  border-radius: 999px;
  padding: 0 9px;
  color: #FFFFFF;
  font-weight: 600;
}

body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] [role="button"][aria-haspopup]:hover,
body[data-dsh-momotalk] [data-mt-part="conversation-header"] [data-mt-part="header-title-row"] button[aria-haspopup]:not(.mt-header-pill):hover {
  background: rgba(255, 255, 255, 0.30);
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
  background: rgba(255, 255, 255, 0.20);
  color: #FFFFFF;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] [data-conversation-tabs] [role="tab"]::after {
  display: none;
}

body[data-dsh-momotalk] [data-conversation-tabs] [role="tab"]:hover {
  background: rgba(255, 255, 255, 0.32);
  color: #FFFFFF;
}

body[data-dsh-momotalk] [data-conversation-tabs] [role="tab"][aria-selected="true"] {
  background: #FFFFFF;
  color: #E06380;
  font-weight: 700;
  box-shadow: 0 1px 3px rgba(154, 46, 74, 0.16);
}

/* Header Active Character Pill (HeaderCharacterPill.tsx — no conflicting inline styles) */
body[data-dsh-momotalk] .mt-header-pill {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  height: 26px;
  max-width: 220px;
  padding: 2px 10px 2px 3px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.48);
  background: rgba(255, 255, 255, 0.22);
  color: #FFFFFF;
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  line-height: 1;
  cursor: pointer;
  white-space: nowrap;
  overflow: hidden;
  -webkit-app-region: no-drag;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-header-pill:hover {
  background: rgba(255, 255, 255, 0.34);
  border-color: rgba(255, 255, 255, 0.72);
}

body[data-dsh-momotalk] .mt-header-pill-avatar {
  width: 20px;
  height: 20px;
  border-radius: 50%;
  object-fit: cover;
  border: 1px solid rgba(255, 255, 255, 0.82);
  flex: none;
}

body[data-dsh-momotalk] .mt-header-pill-name {
  max-width: 120px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

body[data-dsh-momotalk] .mt-header-pill-club {
  font-size: 10px;
  font-weight: 600;
  padding: 1px 6px;
  border-radius: 999px;
  background: rgba(76, 91, 112, 0.44);
  color: #FFFFFF;
  max-width: 84px;
  flex: none;
  overflow: hidden;
  text-overflow: ellipsis;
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

/* ==========================================================================
   ACCESSIBILITY: UNIFIED SCOPED KEYBOARD FOCUS RING
   ========================================================================== */
body[data-dsh-momotalk] :where(button, a, input, textarea, select, [role="tab"], [role="menuitem"], [tabindex]):focus-visible {
  outline: 2px solid var(--mt-coral);
  outline-offset: 2px;
}
`;
