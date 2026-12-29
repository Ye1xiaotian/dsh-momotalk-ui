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

/* ==========================================================================
   PLUGIN MANAGER & DSH-MARKET (插件管理与插件市场 MomoTalk 质感重塑)
   Hash-independent selectors targeting host PluginManagerPage + dshmarket.
   ========================================================================== */

/* Remove double-indicator & square box on PluginManagerPage top tabs (我的 / 插件市场) */
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageBarWorkspace"] {
  background: var(--mt-canvas-bg);
  border-bottom: 1px solid var(--mt-border);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"] {
  gap: 8px;
  margin-inline: 0;
  align-items: center;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"]:has(> [aria-hidden="true"]) {
  background: transparent;
  box-shadow: none;
  border: none;
  border-radius: 0;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"] > [aria-hidden="true"] {
  display: none;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"] button[role="tab"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"]:has(> [aria-hidden="true"]) button[role="tab"] {
  height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1.5px solid transparent;
  background: transparent;
  color: var(--mt-text-secondary);
  font-size: 14px;
  font-weight: 600;
  transition:
    background-color var(--mt-dur-fast) var(--mt-ease-standard),
    border-color var(--mt-dur-fast) var(--mt-ease-standard),
    color var(--mt-dur-fast) var(--mt-ease-standard),
    box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"] button[role="tab"]:hover:not([aria-selected="true"]),
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"]:has(> [aria-hidden="true"]) button[role="tab"]:hover:not([aria-selected="true"]) {
  background: var(--mt-row-hover);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"] button[role="tab"][aria-selected="true"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"]:has(> [aria-hidden="true"]) button[role="tab"][aria-selected="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  border-color: var(--mt-accent-border, var(--mt-selected-border));
  box-shadow: 0 2px 0 var(--mt-accent-cel, rgba(74, 159, 216, 0.20));
  font-weight: 700;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"][role="tablist"] button[role="tab"][aria-selected="true"]::after {
  display: none;
}

/* Plugin detail section tabs (设置 / 概述 inside UnifiedPluginDetail .sectionNavigation) */
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="sectionNavigation"] {
  border-bottom: 1px solid var(--mt-border);
  padding-bottom: 10px;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="sectionNavigation"] [role="tablist"] {
  gap: 8px;
  height: auto;
  padding: 0;
  margin: 0;
  background: transparent;
  box-shadow: none;
  border: none;
  border-radius: 0;
  align-items: center;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="sectionNavigation"] [role="tablist"] > [aria-hidden="true"] {
  display: none;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="sectionNavigation"] [role="tablist"] button[role="tab"] {
  height: 32px;
  padding: 0 14px;
  border-radius: 999px;
  border: 1.5px solid transparent;
  background: transparent;
  color: var(--mt-text-secondary);
  font-size: 14px;
  font-weight: 600;
  transition:
    background-color var(--mt-dur-fast) var(--mt-ease-standard),
    border-color var(--mt-dur-fast) var(--mt-ease-standard),
    color var(--mt-dur-fast) var(--mt-ease-standard),
    box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="sectionNavigation"] [role="tablist"] button[role="tab"]:hover:not([aria-selected="true"]) {
  background: var(--mt-row-hover);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="sectionNavigation"] [role="tablist"] button[role="tab"][aria-selected="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  border-color: var(--mt-accent-border, var(--mt-selected-border));
  box-shadow: 0 2px 0 var(--mt-accent-cel, rgba(74, 159, 216, 0.20));
  font-weight: 700;
}

/* Prevent double-bordered nested inputs inside DSH Input/.wrap and MyPluginsWorkspace/.searchField */
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="searchField"]:has(> input),
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] span[class*="wrap"]:has(> input),
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) span[class*="wrap"]:has(> input) {
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: 10px;
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.08);
  transition:
    border-color var(--mt-dur-fast) var(--mt-ease-standard),
    box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="searchField"]:has(> input),
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-mt-part="center-col"][data-mt-subpage="true"] span[class*="wrap"]:has(> input),
body[data-dsh-momotalk][data-mt-theme="schale-night"] [role="dialog"]:not(.mt-modal-card) span[class*="wrap"]:has(> input) {
  box-shadow: 0 2px 0 rgba(4, 8, 16, 0.36);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="searchField"]:has(> input):focus-within,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] span[class*="wrap"]:has(> input):focus-within,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) span[class*="wrap"]:has(> input):focus-within {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: 0 0 0 2.5px var(--mt-accent-cel, rgba(74, 159, 216, 0.22));
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="searchField"] > input,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="searchField"] > input:focus,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] span[class*="wrap"] > input,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] span[class*="wrap"] > input:focus,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) span[class*="wrap"] > input,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) span[class*="wrap"] > input:focus {
  background: transparent;
  border: none;
  border-radius: 0;
  box-shadow: none;
  outline: none;
}

/* MyPluginsWorkspace left navigation rail harmonization */
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="navigationShell"] {
  background: var(--mt-list-bg);
  border-inline-end: 1px solid var(--mt-border);
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="navigationShell"] [class*="heading"] {
  font-size: 12px;
  font-weight: 700;
  color: var(--mt-text-tertiary);
  letter-spacing: 0.03em;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="navigationShell"] [class*="entryRow"] {
  border-radius: 9px;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="navigationShell"] [class*="scrollList"]::-webkit-scrollbar {
  width: 5px;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="navigationShell"] [class*="scrollList"]::-webkit-scrollbar-thumb {
  background: var(--mt-scrollbar-thumb);
  border-radius: 999px;
}

/* dshmarket root canvas & sticky header integration */
body[data-dsh-momotalk] [data-dsh-market-root] {
  --dshm-sticky-bg: var(--mt-canvas-bg);
  --dshm-stuck-bg: var(--mt-canvas-bg);
  font-family: var(--mt-font-sans);
  color: var(--mt-text-primary);
}

/* Sub-navigation tabs (发现 / 主题 / 收藏 / 已安装) -> tactile MomoTalk pills */
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_tabs"] {
  gap: 6px;
  margin-left: 0;
  padding: 2px 0 4px;
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_tabs"] > button[class*="_tab"] {
  border-radius: 999px;
  padding: 0 13px;
  border: 1px solid transparent;
  color: var(--mt-text-secondary);
  font-weight: 600;
  transition:
    background-color var(--mt-dur-fast) var(--mt-ease-standard),
    border-color var(--mt-dur-fast) var(--mt-ease-standard),
    color var(--mt-dur-fast) var(--mt-ease-standard),
    box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_tabs"] > button[class*="_tab"]:hover:not([class*="_on"]) {
  background: var(--mt-row-hover);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_tabs"] > button[class*="_tab"][class*="_on"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  border-color: var(--mt-accent-border, var(--mt-selected-border));
  box-shadow: 0 2px 0 var(--mt-accent-cel, rgba(74, 159, 216, 0.20));
  font-weight: 700;
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_tabs"] > button[class*="_tab"][class*="_on"]::after {
  display: none;
}

/* Search input & filter bar */
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_searchInput"] {
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: 12px;
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.08);
  transition:
    border-color var(--mt-dur-fast) var(--mt-ease-standard),
    box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_searchInput"] {
  box-shadow: 0 2px 0 rgba(4, 8, 16, 0.36);
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_searchInput"]:focus {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: 0 0 0 3px var(--mt-accent-cel, rgba(74, 159, 216, 0.22));
  outline: none;
}

/* Category filter pills (全部 / AGI 架构探索 / UI 增强 ...) */
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_catsWrap"] button {
  background: var(--mt-card-bg);
  color: var(--mt-text-secondary);
  border: 1px solid var(--mt-border-strong);
  border-radius: 999px;
  font-weight: 500;
  box-shadow: 0 1.5px 0 rgba(76, 91, 112, 0.08);
  transition:
    background-color var(--mt-dur-fast) var(--mt-ease-standard),
    border-color var(--mt-dur-fast) var(--mt-ease-standard),
    color var(--mt-dur-fast) var(--mt-ease-standard),
    box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_catsWrap"] button:hover {
  background: var(--mt-row-hover);
  color: var(--mt-text-primary);
  border-color: var(--mt-accent-border, var(--mt-coral-border));
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_catsWrap"] button[aria-pressed="true"],
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_catsWrap"] button[data-on="true"],
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_catsWrap"] button[class*="_on"] {
  background: var(--mt-coral);
  color: #FFFFFF;
  border-color: var(--mt-coral-strong);
  box-shadow: 0 2px 0 rgba(224, 99, 128, 0.26);
  font-weight: 600;
}

/* Cel-shaded MomoTalk plugin cards (scoped to direct card containers to avoid child collisions) */
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_masonryCol"] > [class*="_card"],
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_masonryCol"] > [class*="_irow"],
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_recentRow"] > [class*="_recentTile"],
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_themeGallery"] > [class*="_themeCard"],
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_themesGrid"] > [class*="_themeCard"] {
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border);
  border-radius: 14px;
  box-shadow: 0 3px 0 rgba(76, 91, 112, 0.10), 0 4px 12px rgba(45, 55, 72, 0.04);
  transition:
    transform var(--mt-dur-fast) var(--mt-ease-out),
    border-color var(--mt-dur-fast) var(--mt-ease-standard),
    box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_masonryCol"] > [class*="_card"],
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_masonryCol"] > [class*="_irow"],
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_recentRow"] > [class*="_recentTile"],
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_themeGallery"] > [class*="_themeCard"],
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_themesGrid"] > [class*="_themeCard"] {
  box-shadow: 0 3px 0 rgba(4, 8, 16, 0.44), 0 6px 16px rgba(0, 0, 0, 0.22);
}

@media (hover: hover) and (pointer: fine) {
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_masonryCol"] > [class*="_card"]:hover,
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_recentRow"] > [class*="_recentTile"]:hover,
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_themeGallery"] > [class*="_themeCard"]:hover,
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_themesGrid"] > [class*="_themeCard"]:hover {
    transform: translateY(-2px);
    border-color: var(--mt-accent-border, var(--mt-coral-border));
    box-shadow: 0 5px 0 var(--mt-accent-cel, rgba(74, 159, 216, 0.22)), 0 10px 20px rgba(45, 55, 72, 0.08);
  }

  body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_masonryCol"] > [class*="_card"]:hover,
  body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_recentRow"] > [class*="_recentTile"]:hover,
  body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_themeGallery"] > [class*="_themeCard"]:hover,
  body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-dsh-market-root] [class*="_themesGrid"] > [class*="_themeCard"]:hover {
    box-shadow: 0 5px 0 rgba(4, 8, 16, 0.56), 0 12px 24px rgba(0, 0, 0, 0.34);
  }
}

/* Masonry grid breathing room & card preview thumbnails */
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_masonry"] {
  gap: 14px;
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_masonryCol"] {
  gap: 14px;
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_recentRow"] {
  gap: 12px;
  padding: 2px 0 10px;
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_recentRow"]::-webkit-scrollbar {
  height: 5px;
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_recentRow"]::-webkit-scrollbar-thumb {
  background: var(--mt-scrollbar-thumb);
  border-radius: 999px;
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_cardShot"]:not([class*="_cardShots"]) {
  border-radius: 10px;
  border: 1px solid var(--mt-border);
  background: var(--mt-subtle-bg);
}

/* Primary Install action button (tactile MomoTalk academy accent pill) */
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_installBtn"] {
  border-radius: 9px;
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  border: 1.5px solid var(--mt-accent-border, var(--mt-selected-border));
  font-weight: 700;
  box-shadow: 0 2px 0 var(--mt-accent-cel, rgba(74, 159, 216, 0.20));
  transition:
    background-color var(--mt-dur-fast) var(--mt-ease-standard),
    border-color var(--mt-dur-fast) var(--mt-ease-standard),
    color var(--mt-dur-fast) var(--mt-ease-standard),
    transform var(--mt-dur-press) var(--mt-ease-out),
    box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

@media (hover: hover) and (pointer: fine) {
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_installBtn"]:hover:not(:disabled) {
    background: var(--mt-accent-primary, var(--mt-sky));
    color: var(--mt-accent-on-primary, #FFFFFF);
    border-color: var(--mt-accent-primary, var(--mt-sky));
    box-shadow: 0 2px 0 rgba(43, 122, 179, 0.28);
  }
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_installBtn"]:active:not(:disabled) {
  transform: translateY(1px);
  box-shadow: none;
}

/* Soft metadata tags & callout banners */
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_tag"],
body[data-dsh-momotalk] [data-dsh-market-root] [class*="_capChip"] {
  background: var(--mt-subtle-bg);
  border: 1px solid var(--mt-border);
  color: var(--mt-text-secondary);
  border-radius: 999px;
  padding: 2px 9px;
  font-weight: 500;
}

body[data-dsh-momotalk] [data-dsh-market-root] [class*="_banner"]:not([class*="_bannerClose"]):not([class*="_bannerHint"]):not([class*="_bannerIcon"]):not([class*="_bannerSub"]) {
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border);
  border-left: 3px solid var(--mt-accent-primary, var(--mt-coral));
  border-radius: 10px;
  box-shadow: var(--mt-shadow-card);
}

@media (prefers-reduced-motion: reduce) {
  body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="pageTabList"] button[role="tab"],
  body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [class*="sectionNavigation"] [role="tablist"] button[role="tab"],
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_masonryCol"] > [class*="_card"],
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_masonryCol"] > [class*="_irow"],
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_recentRow"] > [class*="_recentTile"],
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_themeGallery"] > [class*="_themeCard"],
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_themesGrid"] > [class*="_themeCard"],
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_installBtn"],
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_tabs"] > button[class*="_tab"],
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_catsWrap"] button {
    transition: none;
  }

  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_masonryCol"] > [class*="_card"]:hover,
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_recentRow"] > [class*="_recentTile"]:hover,
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_themeGallery"] > [class*="_themeCard"]:hover,
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_themesGrid"] > [class*="_themeCard"]:hover,
  body[data-dsh-momotalk] [data-dsh-market-root] [class*="_installBtn"]:active:not(:disabled) {
    transform: none;
  }
}
`;
