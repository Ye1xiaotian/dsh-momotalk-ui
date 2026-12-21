export const surfacesCss = `
/* ==========================================================================
   INNER DSH SURFACES: MENUS, PERMISSION PICKERS, AGENT DIALOGS & PLUGIN PAGES
   Harmonizes popovers, [role="menu"], [role="listbox"], and [role="dialog"]
   with Blue Archive MomoTalk / SCHALE design language without blocking clicks.
   ========================================================================== */

/* Dropdown Menus & Listboxes (交互权限菜单、模式菜单、工作区与模型选择器) */
body[data-dsh-momotalk] [role="menu"],
body[data-dsh-momotalk] [role="listbox"] {
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: var(--mt-radius-lg);
  box-shadow: 0 3px 0 rgba(76, 91, 112, 0.14), var(--mt-shadow-popover);
  padding: 5px;
  font-family: var(--mt-font-sans);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [role="menu"],
body[data-dsh-momotalk][data-mt-theme="schale-night"] [role="listbox"] {
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.44), var(--mt-shadow-popover);
}

body[data-dsh-momotalk] [role="menu"] [role="separator"],
body[data-dsh-momotalk] [role="listbox"] [role="separator"] {
  background: var(--mt-border);
  margin: 4px 6px;
}

body[data-dsh-momotalk] [role="menuitem"],
body[data-dsh-momotalk] [role="menuitemradio"],
body[data-dsh-momotalk] [role="menuitemcheckbox"],
body[data-dsh-momotalk] [role="option"] {
  border-radius: 8px;
  color: var(--mt-text-primary);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [role="menuitem"]:hover,
body[data-dsh-momotalk] [role="menuitem"][data-highlighted],
body[data-dsh-momotalk] [role="menuitemradio"]:hover,
body[data-dsh-momotalk] [role="menuitemradio"][data-highlighted],
body[data-dsh-momotalk] [role="menuitemcheckbox"]:hover,
body[data-dsh-momotalk] [role="menuitemcheckbox"][data-highlighted],
body[data-dsh-momotalk] [role="option"]:hover,
body[data-dsh-momotalk] [role="option"][data-highlighted] {
  background: var(--mt-row-hover);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [role="menuitemradio"][aria-checked="true"],
body[data-dsh-momotalk] [role="menuitemcheckbox"][aria-checked="true"],
body[data-dsh-momotalk] [role="option"][aria-selected="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  box-shadow: inset 3px 0 0 var(--mt-accent-primary, var(--mt-coral));
  font-weight: 600;
}

body[data-dsh-momotalk] [role="menuitemradio"][aria-checked="true"] svg,
body[data-dsh-momotalk] [role="menuitemcheckbox"][aria-checked="true"] svg,
body[data-dsh-momotalk] [role="option"][aria-selected="true"] svg {
  color: var(--mt-accent-primary, var(--mt-coral));
}

/* Native DSH Dialogs & Modals (智能体弹窗、权限设置、快捷命令、预览弹窗) */
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) {
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  border: 2px solid var(--mt-border-strong);
  border-top: 4px solid var(--mt-accent-primary, var(--mt-coral));
  border-radius: var(--mt-radius-lg);
  box-shadow: 0 3px 0 rgba(76, 91, 112, 0.16), var(--mt-shadow-popover);
  font-family: var(--mt-font-sans);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [role="dialog"]:not(.mt-modal-card) {
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.48), var(--mt-shadow-popover);
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="text"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="search"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="url"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="number"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="email"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="password"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) textarea,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) select {
  background: var(--mt-subtle-bg);
  color: var(--mt-text-primary);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: 8px;
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="text"]:focus,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="search"]:focus,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="url"]:focus,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="number"]:focus,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="email"]:focus,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="password"]:focus,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) textarea:focus,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) select:focus {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: 0 0 0 2.5px var(--mt-accent-cel, rgba(251, 144, 167, 0.24));
  outline: none;
}

/* Dialog & Sub-page Tablists (智能体/插件/设置内页标签栏) */
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"]:not(:has(> [aria-hidden="true"])),
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"]:not(:has(> [aria-hidden="true"])) {
  gap: 6px;
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"]:not(:has(> [aria-hidden="true"])) [role="tab"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"]:not(:has(> [aria-hidden="true"])) [role="tab"] {
  border-radius: 999px;
  padding: 5px 14px;
  border: 1.5px solid transparent;
  font-weight: 600;
  color: var(--mt-text-secondary);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"]:not(:has(> [aria-hidden="true"])) [role="tab"]:hover,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"]:not(:has(> [aria-hidden="true"])) [role="tab"]:hover {
  background: var(--mt-row-hover);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"]:not(:has(> [aria-hidden="true"])) [role="tab"][aria-selected="true"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"]:not(:has(> [aria-hidden="true"])) [role="tab"][aria-selected="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  border-color: var(--mt-accent-border, var(--mt-selected-border));
  box-shadow: 0 2px 0 var(--mt-accent-cel, rgba(251, 144, 167, 0.20));
}

/* Segmented Tabs / Segmented Controls with sliding [aria-hidden="true"] indicator */
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"]:has(> [aria-hidden="true"]),
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"]:has(> [aria-hidden="true"]) {
  background: var(--mt-subtle-bg);
  box-shadow: inset 0 0 0 1px var(--mt-border);
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"]:has(> [aria-hidden="true"]) > [aria-hidden="true"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"]:has(> [aria-hidden="true"]) > [aria-hidden="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border: 1.5px solid var(--mt-accent-border, var(--mt-selected-border));
  box-shadow: 0 1px 0 var(--mt-accent-cel, rgba(74, 159, 216, 0.18));
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"]:has(> [aria-hidden="true"]) [role="tab"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"]:has(> [aria-hidden="true"]) [role="tab"] {
  background: transparent;
  border: none;
  box-shadow: none;
  font-weight: 600;
  color: var(--mt-text-secondary);
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"]:has(> [aria-hidden="true"]) [role="tab"]:hover,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"]:has(> [aria-hidden="true"]) [role="tab"]:hover {
  background: transparent;
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"]:has(> [aria-hidden="true"]) [role="tab"][aria-selected="true"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"]:has(> [aria-hidden="true"]) [role="tab"][aria-selected="true"] {
  background: transparent;
  border: none;
  box-shadow: none;
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  font-weight: 700;
}

/* Non-conversation sub-pages (插件管理、插件市场、自动化任务、设置页 — non-destructive for canvas plugins) */
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] {
  background: var(--mt-canvas-bg);
  color: var(--mt-text-primary);
  font-family: var(--mt-font-sans);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tabpanel"] {
  padding-top: 8px;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] fieldset,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] details,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [data-settings-section],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [data-settings-card],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [data-plugin-card] {
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: var(--mt-radius-lg);
  padding: 14px 16px;
  box-shadow: 0 3px 0 rgba(76, 91, 112, 0.10), var(--mt-shadow-card);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-mt-part="center-col"][data-mt-subpage="true"] fieldset,
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-mt-part="center-col"][data-mt-subpage="true"] details,
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-mt-part="center-col"][data-mt-subpage="true"] [data-settings-section],
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-mt-part="center-col"][data-mt-subpage="true"] [data-settings-card],
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-mt-part="center-col"][data-mt-subpage="true"] [data-plugin-card] {
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.36), var(--mt-shadow-card);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] details > summary {
  cursor: pointer;
  font-weight: 600;
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] table {
  border-collapse: separate;
  border-spacing: 0;
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: var(--mt-radius-lg);
  box-shadow: 0 3px 0 rgba(76, 91, 112, 0.08);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-mt-part="center-col"][data-mt-subpage="true"] table {
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.34);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] th {
  color: var(--mt-text-secondary);
  font-weight: 600;
  border-bottom: 1px solid var(--mt-border);
  padding: 10px 14px;
  text-align: left;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] td {
  color: var(--mt-text-primary);
  border-bottom: 1px solid var(--mt-border);
  padding: 10px 14px;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] tr:last-child td {
  border-bottom: none;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] hr,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="separator"] {
  border-color: var(--mt-border);
  background-color: var(--mt-border);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="text"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="search"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="url"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="number"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="email"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="password"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] textarea,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] select,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="combobox"] {
  background: var(--mt-subtle-bg);
  color: var(--mt-text-primary);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: 8px;
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="text"]:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="search"]:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="url"]:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="number"]:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="email"]:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="password"]:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] textarea:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] select:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="combobox"]:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="combobox"]:focus-visible {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: 0 0 0 2.5px var(--mt-accent-cel, rgba(251, 144, 167, 0.24));
  outline: none;
}

/* Switches, Checkboxes, Radios & Focus Rings across DSH inner surfaces */
body[data-dsh-momotalk] [role="switch"]:not(.mt-toggle-btn) {
  background-color: var(--mt-border-strong);
  border-color: var(--mt-border-strong);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [role="switch"]:not(.mt-toggle-btn)[aria-checked="true"] {
  background-color: var(--mt-accent-primary, var(--mt-coral));
  border-color: var(--mt-accent-primary, var(--mt-coral));
}

body[data-dsh-momotalk] [role="switch"]:not(.mt-toggle-btn):focus-visible {
  box-shadow: 0 0 0 2.5px var(--mt-accent-cel, rgba(251, 144, 167, 0.28));
  outline: none;
}

body[data-dsh-momotalk] [role="checkbox"][aria-checked="true"],
body[data-dsh-momotalk] [role="radio"][aria-checked="true"] {
  background-color: var(--mt-accent-primary, var(--mt-coral));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-on-primary, #FFFFFF);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="checkbox"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="radio"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="checkbox"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="radio"] {
  accent-color: var(--mt-accent-primary, var(--mt-coral));
}

body[data-dsh-momotalk] [role="menuitem"]:focus-visible,
body[data-dsh-momotalk] [role="option"]:focus-visible,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tab"]:focus-visible,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tab"]:focus-visible {
  outline: 2px solid var(--mt-accent-primary, var(--mt-coral));
  outline-offset: 1px;
}
`;
