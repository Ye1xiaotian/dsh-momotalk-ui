export const settingsCss = `
/* ==========================================================================
   MOMOTALK SETTINGS PANEL (.mt-settings-*)
   ========================================================================== */
body[data-dsh-momotalk] .mt-settings-root,
body[data-dsh-momotalk] .mt-settings-panel {
  display: flex;
  flex-direction: column;
  gap: 14px;
  color: var(--mt-text-primary);
  font-family: var(--mt-font-sans);
}

body[data-dsh-momotalk] .mt-settings-card,
body[data-dsh-momotalk] .mt-settings-section {
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: 10px;
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 2px 0 var(--mt-border);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] .mt-settings-card,
body[data-dsh-momotalk][data-mt-theme="schale-night"] .mt-settings-section {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 2px 0 rgba(4, 8, 16, 0.44);
}

body[data-dsh-momotalk] .mt-settings-header {
  display: flex;
  align-items: center;
  justify-content: flex-start;
  gap: 12px;
}

body[data-dsh-momotalk] .mt-settings-header-text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}

body[data-dsh-momotalk] .mt-settings-brand-icon {
  flex: none;
  color: var(--mt-coral);
}

body[data-dsh-momotalk] .mt-settings-title,
body[data-dsh-momotalk] .mt-settings-section-title {
  margin: 0;
  font-size: 14px;
  font-weight: 700;
  line-height: 20px;
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] .mt-settings-subtitle,
body[data-dsh-momotalk] .mt-settings-desc,
body[data-dsh-momotalk] .mt-settings-note,
body[data-dsh-momotalk] .mt-settings-empty {
  margin: 0;
  font-size: 12px;
  line-height: 18px;
  color: var(--mt-text-tertiary);
}

body[data-dsh-momotalk] .mt-settings-error,
body[data-dsh-momotalk] .mt-modal-error {
  margin: 0;
  padding: 8px 10px;
  border-radius: var(--mt-radius-sm);
  border: 1px solid var(--mt-selected-border);
  background: var(--mt-coral-soft);
  font-size: 12px;
  line-height: 18px;
  color: var(--mt-coral-strong);
  opacity: 1;
  transform: translateY(0);
  transition: opacity 180ms var(--mt-ease-out), transform 180ms var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-settings-banner,
body[data-dsh-momotalk] .mt-settings-status,
body[data-dsh-momotalk] .mt-settings-alert {
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 10px;
  padding: 10px 14px;
  border-radius: var(--mt-radius-md);
  background: var(--mt-coral-soft);
  border: 1px solid var(--mt-selected-border);
  color: var(--mt-text-primary);
  font-size: 12.5px;
  line-height: 18px;
}

body[data-dsh-momotalk] .mt-settings-banner-text {
  flex: 1;
  min-width: 180px;
}

body[data-dsh-momotalk] .mt-settings-row,
body[data-dsh-momotalk] .mt-settings-toggle-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: nowrap;
}

body[data-dsh-momotalk] .mt-settings-toggle-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 4px;
}

body[data-dsh-momotalk] .mt-settings-toggle-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 10px 12px;
  border-radius: var(--mt-radius-md);
  border: 1.5px solid var(--mt-border);
  background: var(--mt-subtle-bg);
}

body[data-dsh-momotalk] .mt-toggle-btn,
body[data-dsh-momotalk] .mt-toggle-btn[role="switch"],
body[data-dsh-momotalk] .mt-toggle-btn[role="switch"][aria-checked="true"] {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 3px 4px;
  border: none;
  border-color: transparent;
  border-radius: 999px;
  background: transparent;
  cursor: pointer;
  flex: none;
  font-family: inherit;
}

body[data-dsh-momotalk] .mt-toggle-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

body[data-dsh-momotalk] .mt-toggle-state {
  font-size: 12px;
  font-weight: 600;
  min-width: 38px;
  text-align: right;
  color: var(--mt-text-tertiary);
  transition: color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] .mt-toggle-btn[aria-checked="true"] .mt-toggle-state {
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

body[data-dsh-momotalk] .mt-toggle-track {
  position: relative;
  width: 44px;
  height: 24px;
  border-radius: 999px;
  background: var(--mt-border-strong);
  border: 1.5px solid var(--mt-border-strong);
  box-sizing: border-box;
  flex: none;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] .mt-toggle-btn[aria-checked="true"] .mt-toggle-track {
  background: var(--mt-accent-primary, var(--mt-coral));
  border-color: var(--mt-accent-strong, var(--mt-header-border));
}

body[data-dsh-momotalk] .mt-toggle-thumb {
  position: absolute;
  top: 1.5px;
  left: 1.5px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background: #FFFFFF;
  box-shadow: 0 1px 2px rgba(45, 55, 72, 0.24);
  transform: translateX(0);
  transition: transform 160ms var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-toggle-btn[aria-checked="true"] .mt-toggle-thumb {
  transform: translateX(20px);
}

body[data-dsh-momotalk] .mt-toggle-btn:hover:not(:disabled) .mt-toggle-track {
  border-color: var(--mt-accent-primary, var(--mt-coral));
}

body[data-dsh-momotalk] .mt-toggle-btn:focus-visible,
body[data-dsh-momotalk] .mt-toggle-btn[role="switch"]:focus-visible {
  outline: none;
}

body[data-dsh-momotalk] .mt-toggle-btn:focus-visible .mt-toggle-track {
  outline: 2px solid var(--mt-accent-primary, var(--mt-coral));
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-settings-field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

body[data-dsh-momotalk] .mt-settings-label,
body[data-dsh-momotalk] .mt-settings-field-label {
  font-size: 13px;
  font-weight: 600;
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] .mt-settings-options,
body[data-dsh-momotalk] .mt-settings-option-grid,
body[data-dsh-momotalk] .mt-settings-segmented {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}

body[data-dsh-momotalk] .mt-settings-option,
body[data-dsh-momotalk] .mt-settings-option-btn,
body[data-dsh-momotalk] .mt-settings-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 30px;
  padding: 6px 12px;
  border-radius: var(--mt-radius-sm);
  border: 1.5px solid var(--mt-border);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-secondary);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
  box-shadow: 0 2px 0 var(--mt-border);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-press) var(--mt-ease-out), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-settings-option:hover:not(:disabled),
body[data-dsh-momotalk] .mt-settings-option-btn:hover:not(:disabled),
body[data-dsh-momotalk] .mt-settings-btn:hover:not(:disabled) {
  background: var(--mt-row-hover);
  border-color: var(--mt-border-strong);
  color: var(--mt-text-primary);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-border-strong);
}

body[data-dsh-momotalk] .mt-settings-option:active:not(:disabled),
body[data-dsh-momotalk] .mt-settings-option-btn:active:not(:disabled),
body[data-dsh-momotalk] .mt-settings-btn:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-settings-option:focus-visible,
body[data-dsh-momotalk] .mt-settings-option-btn:focus-visible,
body[data-dsh-momotalk] .mt-settings-btn:focus-visible {
  outline: 2px solid var(--mt-accent-primary, var(--mt-coral));
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-settings-option:disabled,
body[data-dsh-momotalk] .mt-settings-option-btn:disabled,
body[data-dsh-momotalk] .mt-settings-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-active="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-text-primary);
  box-shadow: 0 2px 0 var(--mt-accent-cel, var(--mt-accent-border, var(--mt-coral)));
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-active="true"]:hover:not(:disabled) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-strong, var(--mt-coral-strong));
  color: var(--mt-text-primary);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-accent-cel, var(--mt-accent-border, var(--mt-coral-strong)));
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-active="true"]:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="sky"][data-active="true"] {
  background: rgba(74, 138, 202, 0.14);
  border-color: var(--mt-sky);
  box-shadow: 0 2px 0 rgba(74, 138, 202, 0.36);
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="sky"][data-active="true"]:hover:not(:disabled) {
  background: rgba(74, 138, 202, 0.18);
  border-color: var(--mt-sky-hover);
  box-shadow: 0 3px 0 rgba(74, 138, 202, 0.42);
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="sky"][data-active="true"]:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="sky"]:focus-visible {
  outline: 2px solid var(--mt-sky);
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="coral"][data-active="true"] {
  background: var(--mt-coral-soft);
  border-color: var(--mt-coral);
  box-shadow: 0 2px 0 rgba(251, 144, 167, 0.45);
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="coral"][data-active="true"]:hover:not(:disabled) {
  border-color: var(--mt-coral-strong);
  box-shadow: 0 3px 0 rgba(224, 99, 128, 0.42);
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="coral"][data-active="true"]:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

/* Academy Accent Swatch Selector (.mt-academy-*) */
body[data-dsh-momotalk] .mt-academy-grid {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

body[data-dsh-momotalk] .mt-academy-chip {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 7px;
  min-height: 34px;
  padding: 6px 11px;
  border-radius: var(--mt-radius-sm);
  border: 1.5px solid var(--mt-border);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-secondary);
  font-family: inherit;
  font-size: 12px;
  font-weight: 600;
  line-height: 1.3;
  cursor: pointer;
  box-shadow: 0 2px 0 var(--mt-border);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-press) var(--mt-ease-out), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-academy-chip:hover:not(:disabled) {
  background: var(--mt-row-hover);
  border-color: var(--mt-chip-color, var(--mt-border-strong));
  color: var(--mt-text-primary);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-border-strong);
}

body[data-dsh-momotalk] .mt-academy-chip:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-academy-chip:focus-visible {
  outline: 2px solid var(--mt-chip-color, var(--mt-accent-primary, var(--mt-coral)));
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-academy-chip:disabled {
  opacity: 0.48;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

body[data-dsh-momotalk] .mt-academy-chip[data-active="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-chip-color, var(--mt-accent-primary, var(--mt-coral)));
  color: var(--mt-text-primary);
  box-shadow: 0 2px 0 var(--mt-chip-color, var(--mt-accent-primary, var(--mt-coral)));
}

body[data-dsh-momotalk] .mt-academy-chip[data-active="true"]:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-chip-color, var(--mt-accent-primary, var(--mt-coral)));
}

body[data-dsh-momotalk] .mt-academy-chip[data-active="true"]:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-academy-dot {
  width: 12px;
  height: 12px;
  border-radius: 50%;
  flex: none;
  display: inline-block;
  border: 1.5px solid rgba(255, 255, 255, 0.88);
  box-shadow: 0 0 0 1px rgba(45, 55, 72, 0.24);
  box-sizing: border-box;
}

body[data-dsh-momotalk] .mt-academy-chip[data-active="true"] .mt-academy-dot {
  box-shadow: 0 0 0 1.5px var(--mt-chip-color, var(--mt-accent-primary, var(--mt-coral)));
}

body[data-dsh-momotalk] .mt-academy-chip-hex {
  font-family: var(--mt-font-mono);
  font-size: 10.5px;
  font-weight: 500;
  color: var(--mt-text-tertiary);
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk] .mt-settings-btn-ghost {
  background: transparent;
  border-color: transparent;
  color: var(--mt-text-secondary);
  box-shadow: none;
}

body[data-dsh-momotalk] .mt-settings-btn-ghost:hover:not(:disabled) {
  background: var(--mt-row-hover);
  border-color: var(--mt-border);
  color: var(--mt-text-primary);
  transform: none;
  box-shadow: none;
}

body[data-dsh-momotalk] .mt-settings-btn-ghost:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow: none;
}

body[data-dsh-momotalk] .mt-settings-option-active,
body[data-dsh-momotalk] .mt-settings-btn-primary {
  background: var(--mt-accent-pill-bg, var(--mt-accent-primary, var(--mt-coral)));
  border-color: var(--mt-accent-strong, var(--mt-header-border));
  color: var(--mt-accent-on-primary, #FFFFFF);
  font-weight: 600;
  box-shadow: 0 2px 0 var(--mt-accent-cel, var(--mt-header-border));
}

body[data-dsh-momotalk] .mt-settings-option-active:hover:not(:disabled),
body[data-dsh-momotalk] .mt-settings-btn-primary:hover:not(:disabled) {
  background: var(--mt-accent-pill-bg, var(--mt-accent-strong, var(--mt-coral-strong)));
  background-image: linear-gradient(rgba(15, 23, 42, 0.12), rgba(15, 23, 42, 0.12));
  border-color: var(--mt-accent-strong, var(--mt-coral-strong));
  color: var(--mt-accent-on-primary, #FFFFFF);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-accent-cel, rgba(45, 55, 72, 0.28));
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] .mt-settings-option-active:hover:not(:disabled),
body[data-dsh-momotalk][data-mt-theme="schale-night"] .mt-settings-btn-primary:hover:not(:disabled) {
  background: var(--mt-accent-strong, var(--mt-coral-strong));
  background-image: none;
  border-color: var(--mt-accent-strong, var(--mt-coral-strong));
  color: var(--mt-accent-on-primary, #0F172A);
}

body[data-dsh-momotalk] .mt-settings-option-active:active:not(:disabled),
body[data-dsh-momotalk] .mt-settings-btn-primary:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-settings-btn-danger {
  border-color: var(--mt-selected-border);
  color: var(--mt-coral-strong);
  background: transparent;
  box-shadow: 0 2px 0 rgba(224, 99, 128, 0.20);
}

body[data-dsh-momotalk] .mt-settings-btn-danger:hover:not(:disabled) {
  background: var(--mt-coral-soft);
  border-color: var(--mt-coral-strong);
  box-shadow: 0 3px 0 rgba(224, 99, 128, 0.26);
}

body[data-dsh-momotalk] .mt-settings-btn-danger:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-settings-select {
  height: 32px;
  padding: 0 10px;
  border-radius: var(--mt-radius-sm);
  border: 1.5px solid var(--mt-border-strong);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-primary);
  font-size: 12.5px;
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] .mt-settings-select:hover:not(:disabled) {
  border-color: var(--mt-text-tertiary);
}

body[data-dsh-momotalk] .mt-settings-select:focus-visible {
  outline: none;
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: 0 0 0 2px var(--mt-accent-soft, rgba(251, 144, 167, 0.24));
}

body[data-dsh-momotalk] .mt-settings-checkbox {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-size: 13px;
  color: var(--mt-text-primary);
  cursor: pointer;
}

body[data-dsh-momotalk] .mt-settings-switch-input,
body[data-dsh-momotalk] .mt-settings-checkbox input {
  accent-color: var(--mt-accent-primary, var(--mt-coral));
  cursor: pointer;
}

body[data-dsh-momotalk] .mt-settings-switch-input:focus-visible,
body[data-dsh-momotalk] .mt-settings-checkbox input:focus-visible {
  outline: 2px solid var(--mt-accent-primary, var(--mt-coral));
  outline-offset: 2px;
}

/* Workspace Character Directory */
body[data-dsh-momotalk] .mt-settings-char-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

body[data-dsh-momotalk] .mt-settings-char-row {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 9px 12px;
  border-radius: var(--mt-radius-md);
  border: 1.5px solid var(--mt-border);
  background: var(--mt-subtle-bg);
}

body[data-dsh-momotalk] .mt-settings-char-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
  border: 1.5px solid var(--mt-border-strong);
  background: var(--mt-card-bg);
  box-sizing: border-box;
  --mt-avatar-pad: 5px;
}

body[data-dsh-momotalk] .mt-settings-char-info {
  flex: 1;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

body[data-dsh-momotalk] .mt-settings-char-name {
  font-size: 13px;
  font-weight: 600;
  color: var(--mt-text-primary);
  display: flex;
  align-items: center;
  gap: 6px;
}

body[data-dsh-momotalk] .mt-settings-char-club,
body[data-dsh-momotalk] .mt-settings-char-badge {
  font-size: 10px;
  font-weight: 600;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--mt-badge-bg);
  border: 1px solid var(--mt-badge-border);
  color: var(--mt-badge-text);
}

body[data-dsh-momotalk] .mt-settings-char-bio,
body[data-dsh-momotalk] .mt-settings-char-path,
body[data-dsh-momotalk] .mt-settings-char-key {
  font-size: 11.5px;
  color: var(--mt-text-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

body[data-dsh-momotalk] .mt-settings-char-actions {
  display: flex;
  align-items: center;
  gap: 6px;
  flex: none;
}

/* ==========================================================================
   CHARACTER EDIT MODAL (.mt-modal-*) — z-index <= 40 ceiling
   ========================================================================== */
body[data-dsh-momotalk] .mt-overlay-host {
  position: relative;
  z-index: 40;
}

body[data-dsh-momotalk] .mt-modal-backdrop {
  position: fixed;
  inset: 0;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 16px;
  background: var(--mt-overlay-bg);
}

body[data-dsh-momotalk] .mt-modal-card {
  position: relative;
  z-index: 40;
  width: min(480px, 100%);
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  border: 2px solid var(--mt-border-strong);
  border-radius: var(--mt-radius-lg);
  box-shadow: 0 4px 0 rgba(45, 55, 72, 0.14), var(--mt-shadow-popover);
  font-family: var(--mt-font-sans);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] .mt-modal-card {
  box-shadow: 0 4px 0 rgba(0, 0, 0, 0.44), var(--mt-shadow-popover);
}

body[data-dsh-momotalk] .mt-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  background: var(--mt-header-bg);
  color: var(--mt-header-text);
  border-bottom: 1.5px solid var(--mt-header-border);
}

body[data-dsh-momotalk] .mt-modal-title {
  margin: 0;
  font-size: 14.5px;
  font-weight: 700;
  color: #FFFFFF;
}

body[data-dsh-momotalk] .mt-modal-close {
  appearance: none;
  width: 28px;
  height: 28px;
  border-radius: var(--mt-radius-sm);
  border: none;
  background: transparent;
  color: #FFFFFF;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] .mt-modal-close:hover {
  background: var(--mt-header-hover);
}

body[data-dsh-momotalk] .mt-modal-close:focus-visible {
  outline: 2px solid rgba(255, 255, 255, 0.85);
  outline-offset: 1px;
}

body[data-dsh-momotalk] .mt-modal-body {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}

body[data-dsh-momotalk] .mt-modal-preview,
body[data-dsh-momotalk] .mt-modal-preview-row {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px;
  border-radius: var(--mt-radius-md);
  background: var(--mt-subtle-bg);
  border: 1.5px solid var(--mt-border);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] .mt-modal-preview-row[data-mt-drop-active="true"] {
  border-style: dashed;
  border-color: var(--mt-coral);
  background: var(--mt-coral-soft);
}

body[data-dsh-momotalk] .mt-modal-preview-row[data-mt-drop-active="true"] .mt-modal-avatar-preview {
  transform: scale(1.04);
}

body[data-dsh-momotalk] .mt-modal-library-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

body[data-dsh-momotalk] .mt-modal-library-path {
  font-family: var(--mt-font-mono);
  font-size: 10.5px;
  color: var(--mt-text-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

body[data-dsh-momotalk] .mt-modal-library-grid {
  display: grid;
  grid-template-columns: repeat(5, minmax(0, 1fr));
  gap: 8px;
  max-height: 148px;
  overflow-y: auto;
  padding: 2px;
}

body[data-dsh-momotalk] .mt-modal-library-item {
  appearance: none;
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 4px;
  padding: 6px 4px;
  border-radius: var(--mt-radius-md);
  border: 1.5px solid var(--mt-border);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-secondary);
  font-family: inherit;
  font-size: 10.5px;
  cursor: pointer;
  min-width: 0;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-modal-library-item:hover:not(:disabled),
body[data-dsh-momotalk] .mt-modal-library-item:focus-visible,
body[data-dsh-momotalk] .mt-modal-library-item[data-active="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

body[data-dsh-momotalk] .mt-modal-library-item[data-active="true"] {
  box-shadow: 0 2px 0 var(--mt-accent-cel, var(--mt-accent-border, var(--mt-coral-soft)));
}

body[data-dsh-momotalk] .mt-volume-slider {
  accent-color: var(--mt-accent-primary, var(--mt-coral));
}

body[data-dsh-momotalk] .mt-modal-library-item:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

body[data-dsh-momotalk] .mt-modal-library-thumb {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
  border: 1.5px solid var(--mt-card-bg);
  box-shadow: 0 0 0 1px var(--mt-border-strong);
  background: var(--mt-card-bg);
  flex: none;
  box-sizing: border-box;
  --mt-avatar-pad: 6px;
}

body[data-dsh-momotalk] .mt-modal-library-name {
  width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  text-align: center;
}

body[data-dsh-momotalk] .mt-modal-library-empty {
  padding: 10px 12px;
  border-radius: var(--mt-radius-md);
  border: 1px dashed var(--mt-border-strong);
  background: var(--mt-subtle-bg);
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--mt-text-tertiary);
}

body[data-dsh-momotalk] .mt-modal-upload-ok {
  font-size: 11.5px;
  font-weight: 600;
  color: var(--mt-coral-strong);
  margin-top: 4px;
  opacity: 1;
  transform: translateY(0);
  transition: opacity 180ms var(--mt-ease-out), transform 180ms var(--mt-ease-out);
}

@starting-style {
  body[data-dsh-momotalk] .mt-modal-upload-ok,
  body[data-dsh-momotalk] .mt-settings-error,
  body[data-dsh-momotalk] .mt-modal-error {
    opacity: 0;
    transform: translateY(4px);
  }
}

body[data-dsh-momotalk] .mt-modal-avatar,
body[data-dsh-momotalk] .mt-modal-avatar-preview {
  width: 64px;
  height: 64px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
  border: 2px solid var(--mt-coral);
  background: var(--mt-card-bg);
  box-sizing: border-box;
  --mt-avatar-pad: 9px;
  opacity: 1;
  transform: scale(1);
  transition: opacity 160ms var(--mt-ease-out), transform 180ms var(--mt-ease-out);
}

@starting-style {
  body[data-dsh-momotalk] .mt-modal-avatar-preview {
    opacity: 0;
    transform: scale(0.94);
  }
}

body[data-dsh-momotalk] .mt-modal-club-badge {
  display: inline-block;
  margin-top: 4px;
  font-size: 11px;
  font-weight: 600;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--mt-badge-bg);
  border: 1px solid var(--mt-badge-border);
  color: var(--mt-badge-text);
}

body[data-dsh-momotalk] .mt-modal-avatar-controls {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-top: 8px;
}

body[data-dsh-momotalk] .mt-modal-upload-hint {
  margin-top: 5px;
  font-size: 11px;
  line-height: 1.45;
  color: var(--mt-text-tertiary);
}

body[data-dsh-momotalk] .mt-modal-workspace-key {
  font-family: var(--mt-font-mono);
  font-size: 11px;
  color: var(--mt-text-tertiary);
  word-break: break-all;
}

body[data-dsh-momotalk] .mt-modal-header .mt-modal-workspace-key {
  color: var(--mt-header-text-muted);
}

body[data-dsh-momotalk] .mt-modal-field {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

body[data-dsh-momotalk] .mt-modal-label {
  font-size: 12px;
  font-weight: 600;
  color: var(--mt-text-secondary);
}

body[data-dsh-momotalk] .mt-modal-input,
body[data-dsh-momotalk] .mt-modal-textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 8px 10px;
  border-radius: var(--mt-radius-sm);
  border: 1.5px solid var(--mt-border-strong);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-primary);
  font-family: var(--mt-font-sans);
  font-size: 13px;
  line-height: 18px;
  outline: none;
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), background-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] .mt-modal-input:hover:not(:disabled),
body[data-dsh-momotalk] .mt-modal-textarea:hover:not(:disabled) {
  border-color: var(--mt-text-tertiary);
}

body[data-dsh-momotalk] .mt-modal-input:focus,
body[data-dsh-momotalk] .mt-modal-textarea:focus {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  background: var(--mt-card-bg);
  box-shadow: 0 0 0 2px var(--mt-accent-soft, rgba(251, 144, 167, 0.24));
}

/* Watermark Transparency Preview (.mt-watermark-*) */
body[data-dsh-momotalk] .mt-modal-watermark-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}

body[data-dsh-momotalk] .mt-modal-watermark-tag {
  font-size: 10.5px;
  font-weight: 600;
  color: var(--mt-text-tertiary);
  font-family: var(--mt-font-mono);
}

body[data-dsh-momotalk] .mt-watermark-box {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 10px 12px;
  border-radius: var(--mt-radius-md);
  border: 1.5px solid var(--mt-border);
  background: var(--mt-subtle-bg);
}

body[data-dsh-momotalk] .mt-watermark-preview {
  width: 72px;
  height: 72px;
  flex: none;
  border-radius: var(--mt-radius-sm);
  border: 1.5px solid var(--mt-border-strong);
  background-color: #FFFFFF;
  background-image:
    linear-gradient(45deg, #E2E8F0 25%, transparent 25%),
    linear-gradient(-45deg, #E2E8F0 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #E2E8F0 75%),
    linear-gradient(-45deg, transparent 75%, #E2E8F0 75%);
  background-size: 12px 12px;
  background-position: 0 0, 0 6px, 6px -6px, -6px 0;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 4px;
  box-sizing: border-box;
  overflow: hidden;
  box-shadow: 0 2px 0 var(--mt-border);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] .mt-watermark-preview {
  background-color: #161D28;
  background-image:
    linear-gradient(45deg, #263245 25%, transparent 25%),
    linear-gradient(-45deg, #263245 25%, transparent 25%),
    linear-gradient(45deg, transparent 75%, #263245 75%),
    linear-gradient(-45deg, transparent 75%, #263245 75%);
}

body[data-dsh-momotalk] .mt-watermark-preview-img {
  max-width: 100%;
  max-height: 100%;
  object-fit: contain;
  display: block;
}

body[data-dsh-momotalk] .mt-modal-swatches {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

body[data-dsh-momotalk] .mt-modal-swatch {
  appearance: none;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  border: 2px solid transparent;
  cursor: pointer;
  padding: 0;
  transition: transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] .mt-modal-swatch:hover {
  transform: scale(1.1);
  box-shadow: 0 0 0 2px var(--mt-border-strong);
}

body[data-dsh-momotalk] .mt-modal-swatch:focus-visible {
  outline: 2px solid var(--mt-coral);
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-modal-swatch-active,
body[data-dsh-momotalk] .mt-modal-swatch[data-selected="true"] {
  border-color: var(--mt-card-bg);
  box-shadow: 0 0 0 2px var(--mt-text-primary);
}

body[data-dsh-momotalk] .mt-modal-patterns {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 8px;
}

body[data-dsh-momotalk] .mt-modal-pattern,
body[data-dsh-momotalk] .mt-modal-pattern-btn {
  appearance: none;
  display: inline-flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 4px;
  min-height: 62px;
  padding: 6px 4px;
  border-radius: var(--mt-radius-md);
  border: 1.5px solid var(--mt-border);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-secondary);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  box-shadow: 0 2px 0 var(--mt-border);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-press) var(--mt-ease-out), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-modal-pattern-label {
  font-size: 10.5px;
  line-height: 1.2;
  white-space: nowrap;
}

@media (max-width: 460px) {
  body[data-dsh-momotalk] .mt-modal-patterns {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

body[data-dsh-momotalk] .mt-modal-pattern:hover,
body[data-dsh-momotalk] .mt-modal-pattern-btn:hover {
  background: var(--mt-row-hover);
  border-color: var(--mt-border-strong);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-border-strong);
}

body[data-dsh-momotalk] .mt-modal-pattern:active,
body[data-dsh-momotalk] .mt-modal-pattern-btn:active {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-modal-pattern:focus-visible,
body[data-dsh-momotalk] .mt-modal-pattern-btn:focus-visible {
  outline: 2px solid var(--mt-accent-primary, var(--mt-coral));
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-modal-pattern-active,
body[data-dsh-momotalk] .mt-modal-pattern-btn[data-selected="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  box-shadow: 0 2px 0 var(--mt-accent-cel, var(--mt-accent-border, var(--mt-coral)));
}

body[data-dsh-momotalk] .mt-modal-pattern-active:hover,
body[data-dsh-momotalk] .mt-modal-pattern-btn[data-selected="true"]:hover {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-strong, var(--mt-coral-strong));
  box-shadow: 0 3px 0 var(--mt-accent-cel, var(--mt-accent-border, var(--mt-coral-strong)));
}

body[data-dsh-momotalk] .mt-modal-pattern-active:active,
body[data-dsh-momotalk] .mt-modal-pattern-btn[data-selected="true"]:active {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1.5px solid var(--mt-border);
  background: var(--mt-subtle-bg);
}

body[data-dsh-momotalk] .mt-modal-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  margin-left: auto;
}

body[data-dsh-momotalk] .mt-modal-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  min-height: 30px;
  padding: 6px 14px;
  border-radius: var(--mt-radius-sm);
  border: 1.5px solid var(--mt-border-strong);
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
  box-shadow: 0 2px 0 var(--mt-border);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-press) var(--mt-ease-out), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-modal-btn:hover:not(:disabled) {
  background: var(--mt-row-hover);
  border-color: var(--mt-text-tertiary);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-border-strong);
}

body[data-dsh-momotalk] .mt-modal-btn:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-modal-btn:focus-visible {
  outline: 2px solid var(--mt-accent-primary, var(--mt-coral));
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-modal-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
  box-shadow: none;
  transform: none;
}

body[data-dsh-momotalk] .mt-modal-btn-primary,
body[data-dsh-momotalk] .mt-modal-btn-save {
  background: var(--mt-accent-pill-bg, var(--mt-accent-primary, var(--mt-coral)));
  border-color: var(--mt-accent-strong, var(--mt-header-border));
  color: var(--mt-accent-on-primary, #FFFFFF);
  font-weight: 600;
  box-shadow: 0 2px 0 var(--mt-accent-cel, var(--mt-header-border));
}

body[data-dsh-momotalk] .mt-modal-btn-primary:hover:not(:disabled),
body[data-dsh-momotalk] .mt-modal-btn-save:hover:not(:disabled) {
  background: var(--mt-accent-pill-bg, var(--mt-accent-strong, var(--mt-coral-strong)));
  background-image: linear-gradient(rgba(15, 23, 42, 0.12), rgba(15, 23, 42, 0.12));
  border-color: var(--mt-accent-strong, var(--mt-coral-strong));
  color: var(--mt-accent-on-primary, #FFFFFF);
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-accent-cel, rgba(45, 55, 72, 0.28));
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] .mt-modal-btn-primary:hover:not(:disabled),
body[data-dsh-momotalk][data-mt-theme="schale-night"] .mt-modal-btn-save:hover:not(:disabled) {
  background: var(--mt-accent-strong, var(--mt-coral-strong));
  background-image: none;
  border-color: var(--mt-accent-strong, var(--mt-coral-strong));
  color: var(--mt-accent-on-primary, #0F172A);
}

body[data-dsh-momotalk] .mt-modal-btn-primary:active:not(:disabled),
body[data-dsh-momotalk] .mt-modal-btn-save:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-modal-btn-danger,
body[data-dsh-momotalk] .mt-modal-btn-reset {
  border-color: var(--mt-selected-border);
  color: var(--mt-coral-strong);
  background: transparent;
  box-shadow: 0 2px 0 rgba(224, 99, 128, 0.20);
}

body[data-dsh-momotalk] .mt-modal-btn-danger:hover:not(:disabled),
body[data-dsh-momotalk] .mt-modal-btn-reset:hover:not(:disabled) {
  background: var(--mt-coral-soft);
  border-color: var(--mt-coral-strong);
  box-shadow: 0 3px 0 rgba(224, 99, 128, 0.26);
}

body[data-dsh-momotalk] .mt-modal-btn-danger:active:not(:disabled),
body[data-dsh-momotalk] .mt-modal-btn-reset:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: 0 0 0 transparent;
}
`;
