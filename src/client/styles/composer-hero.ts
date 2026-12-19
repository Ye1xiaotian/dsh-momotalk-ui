export const composerHeroCss = `
/* ==========================================================================
   COMPOSER SEAT & CARD
   COMPATIBILITY GUARD: ZERO transform, filter, backdrop-filter, will-change,
   or overflow: hidden on [data-composer-seat] or [data-composer-card].
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] {
  padding-bottom: 12px;
  background: linear-gradient(180deg, transparent 0px, var(--mt-canvas-bg) 32px);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] {
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: var(--mt-radius-xl);
  box-shadow: 0 3px 12px rgba(76, 91, 112, 0.08);
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card]:focus-within {
  border-color: var(--mt-coral);
  box-shadow: 0 0 0 2.5px rgba(251, 144, 167, 0.24), 0 4px 16px rgba(251, 144, 167, 0.12);
}

/* Composer toolbar controls (完全权限 / 模型 / 协议选择按钮) */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button:not([data-mt-part="send-button"]) {
  border-radius: 999px;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button:not([data-mt-part="send-button"]):hover:not(:disabled) {
  background: var(--mt-selected-bg);
  border-color: var(--mt-selected-border);
  color: var(--mt-coral-strong);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button[aria-expanded="true"]:not([data-mt-part="send-button"]) {
  background: var(--mt-selected-bg);
  border-color: var(--mt-coral);
  color: var(--mt-coral-strong);
}

/* Primary Coral-Pink Send Button ONLY (stamped [data-mt-part="send-button"] by dom-bridge) */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"] {
  background: var(--mt-coral);
  color: #FFFFFF;
  border-radius: 999px;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"]:hover:not(:disabled) {
  background: var(--mt-coral-strong);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"]:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

/* ==========================================================================
   NEW CHAT / EMPTY HERO PREVIEW WINDOW — MOMOTALK SCHALE TERMINAL STYLE
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] {
  background:
    radial-gradient(circle at 18% 18%, rgba(251, 144, 167, 0.08) 0%, transparent 46%),
    radial-gradient(circle at 82% 80%, rgba(74, 138, 202, 0.07) 0%, transparent 48%),
    var(--mt-canvas-bg);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] {
  padding: 12px 16px 8px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div {
  position: relative;
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border);
  border-top: 4px solid var(--mt-coral);
  border-radius: var(--mt-radius-xl);
  padding: 22px 24px 18px;
  box-shadow: 0 6px 22px rgba(76, 91, 112, 0.08);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div::before {
  content: "MOMOTALK · SCHALE TERMINAL";
  display: inline-flex;
  align-items: center;
  margin-bottom: 10px;
  padding: 2px 10px;
  border-radius: 999px;
  background: var(--mt-coral-soft);
  border: 1px solid var(--mt-badge-border);
  color: var(--mt-coral-strong);
  font-family: var(--mt-font-mono);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.1em;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] [data-slot="conversation.hero.brand.mark"] {
  color: var(--mt-coral);
}

/* Workspace & Mode dropdown pills directly above the new-chat composer */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"] {
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border-strong);
  border-radius: 999px;
  color: var(--mt-text-primary);
  padding: 4px 12px;
  font-weight: 600;
  box-shadow: var(--mt-shadow-card);
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"]:hover,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"][aria-expanded="true"] {
  background: var(--mt-selected-bg);
  border-color: var(--mt-coral);
  color: var(--mt-coral-strong);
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
   BOTTOM TELEMETRY STATUS STRIP (Dock & Session Usage Pill)
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.input.dock"]:not(:empty):not(:has([data-composer-stat], [data-session-stats-usage])),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat]:not(:empty),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-usage]:not(:empty):not([data-composer-stat] *) {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px;
  padding: 3px 12px;
  margin-top: 6px;
  max-width: 100%;
  box-sizing: border-box;
  border-radius: 999px;
  background: var(--mt-subtle-bg);
  border: 1px solid var(--mt-border);
  color: var(--mt-text-secondary);
  font-size: 11.5px;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat] [data-session-stats-usage]:not(:empty),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-details]:not(:empty) {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-size: 11.5px;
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
  font-variant-numeric: tabular-nums;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat] button:hover:not(:disabled),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-usage] button:hover:not(:disabled) {
  background: var(--mt-selected-bg);
  color: var(--mt-coral-strong);
}
`;
