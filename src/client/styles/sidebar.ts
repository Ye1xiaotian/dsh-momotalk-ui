export const sidebarCss = `
/* ==========================================================================
   SHARED SIDEBAR SHELL (BOTH RAIL & COMPACT MODES — ZERO FLOATING STICKER GAP)
   ========================================================================== */
body[data-dsh-momotalk] [data-mt-part="sidebar-root"] {
  background-color: var(--mt-list-bg);
  background-image: var(--mt-list-dot-bg, none);
  background-size: 16px 16px;
  color: var(--mt-text-primary);
  border-right: none !important;
  font-family: var(--mt-font-sans);
}

/* Remove DSH outer sidebar padding in BOTH rail & compact expanded states so the header is edge-to-edge */
body[data-dsh-momotalk] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="sidebar-root"] {
  position: relative;
  padding: 0 !important;
  background-color: var(--mt-list-bg);
  background-image: var(--mt-list-dot-bg, none);
  background-size: 16px 16px;
}

/* Right divider starts strictly BELOW the pink header so no white vertical seam cuts across the top bar */
body[data-dsh-momotalk] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="sidebar-root"]::after {
  content: "";
  position: absolute;
  top: var(--mt-header-h);
  bottom: 0;
  right: 0;
  width: 1px;
  background: var(--mt-border);
  pointer-events: none;
  z-index: 6;
}

/* ==========================================================================
   FULL-HEIGHT #4C5B70 LEFT RAIL + MOMOTALK CONTACT LIST ([data-mt-rail="rail"])
   ========================================================================== */
/* Full-height #4C5B70 vertical rail backdrop from --mt-header-h header to bottom */
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="sidebar-root"]::before {
  content: "";
  position: absolute;
  left: 0;
  top: var(--mt-header-h);
  bottom: 0;
  width: 56px;
  background: var(--mt-rail-bg);
  border-right: 1px solid var(--mt-rail-border);
  box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.05);
  pointer-events: none;
  z-index: 1;
}

/* Offset New Session row & Footer right of the 56px rail */
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="new-session-row"] {
  margin: 0 0 0 56px !important;
  padding: 10px 10px 8px;
  background: var(--mt-list-bg);
  border-bottom: 1px solid var(--mt-border);
  position: relative;
  z-index: 2;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="sidebar-footer"] {
  margin: 0 0 0 56px !important;
  padding: 8px 10px;
  background: var(--mt-list-footer-bg);
  border-top: 1px solid var(--mt-border);
  position: relative;
  z-index: 2;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="scroll-region"] {
  margin-top: 0;
  position: relative;
  z-index: 2;
}

/* Keep scrollFade clear of the 56px dark rail */
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="scroll-region"] > span[aria-hidden="true"] {
  left: 56px;
  background: linear-gradient(to bottom, transparent, var(--mt-list-bg));
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="scroll-area"] {
  margin: 0 !important;
  padding: 0 !important;
  grid-template-columns: 56px minmax(0, 1fr) 0px !important;
  grid-template-rows: max-content !important;
  align-items: start;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="scroll-area"]::before,
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="scroll-area"]::after {
  display: none;
}

/* Sticky icon rail so navigation icons stay pinned while scrolling workspaces */
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] {
  grid-column: 1 !important;
  grid-row: 1 !important;
  position: sticky !important;
  top: 0 !important;
  align-self: start !important;
  width: 56px !important;
  margin: 0 !important;
  padding: 10px 8px !important;
  box-sizing: border-box !important;
  display: flex !important;
  flex-direction: column !important;
  align-items: center !important;
  gap: 8px !important;
  z-index: 5;
  background: transparent;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"]::after {
  content: "";
  display: block;
  width: 24px;
  height: 1px;
  margin-top: 2px;
  background: linear-gradient(90deg, transparent, var(--mt-rail-divider, rgba(255, 255, 255, 0.20)), transparent);
  pointer-events: none;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="workspaces-region"] {
  grid-column: 2 !important;
  grid-row: 1 !important;
  min-width: 0;
  padding: 0 0 10px 0 !important;
  background-image: var(--mt-list-dot-bg, none);
  background-size: 16px 16px;
}

/* Uniform 40x40 Rail Icon Slots — resilient against varying DSH nav item wrappers */
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] > * {
  width: 40px !important;
  min-width: 40px !important;
  max-width: 40px !important;
  height: 40px !important;
  min-height: 40px !important;
  flex: none !important;
  margin: 0 !important;
  padding: 0 !important;
  border: 0 !important;
  border-inline: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  box-sizing: border-box !important;
  border-radius: var(--mt-radius-md) !important;
  background: transparent !important;
  overflow: visible !important;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] > div > :not(:first-child) {
  display: none !important;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] > div > :first-child {
  width: 40px !important;
  height: 40px !important;
  margin: 0 !important;
  padding: 0 !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex: none !important;
}

/* Match ALL rail buttons/links (whether or not aria-label is present) */
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button,
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a {
  position: relative !important;
  width: 40px !important;
  height: 40px !important;
  min-width: 40px !important;
  min-height: 40px !important;
  max-width: 40px !important;
  padding: 0 !important;
  margin: 0 !important;
  border: 0 !important;
  border-inline: 0 !important;
  gap: 0 !important;
  box-sizing: border-box !important;
  border-radius: var(--mt-radius-md) !important;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  text-align: center !important;
  color: var(--mt-rail-icon) !important;
  background: transparent !important;
  cursor: pointer;
  overflow: hidden !important;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

/* Hide every non-SVG text label inside rail buttons while keeping SVG icon dead-center */
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button > :not(svg):not(:has(svg)),
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a > :not(svg):not(:has(svg)) {
  display: none !important;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button > :has(svg),
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a > :has(svg),
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button > svg,
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a > svg {
  margin: 0 !important;
  padding: 0 !important;
  width: 20px !important;
  height: 20px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  flex: none !important;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button span[id],
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a span[id] {
  min-width: 0 !important;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button span[id]:empty,
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a span[id]:empty {
  display: none !important;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button:hover,
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button:focus-visible,
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a:hover,
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a:focus-visible {
  background: var(--mt-rail-hover-bg) !important;
  color: var(--mt-rail-icon-hover) !important;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button[aria-current="page"],
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a[aria-current="page"] {
  background: var(--mt-rail-active-bg) !important;
  color: #FFFFFF !important;
  box-shadow: inset 3px 0 0 var(--mt-rail-accent) !important;
  border-radius: var(--mt-radius-md) !important;
}

/* SCHALE Terminal tactical rail indicator bar */
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button[aria-current="page"],
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a[aria-current="page"] {
  box-shadow: inset 0 0 0 1px var(--mt-accent-border, rgba(255, 255, 255, 0.22)) !important;
  border-radius: 8px !important;
}

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] button[aria-current="page"]::before,
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="panel-list"] a[aria-current="page"]::before {
  content: "";
  position: absolute;
  left: 0;
  top: 8px;
  bottom: 8px;
  width: 3px;
  border-radius: 0 2px 2px 0;
  background: var(--mt-accent-primary, var(--mt-rail-accent));
  pointer-events: none;
}

/* ==========================================================================
   NEW SESSION BUTTON & WORKSPACE SECTION HEADER
   ========================================================================== */
body[data-dsh-momotalk] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="sidebar-root"] [data-slot="sidebar.session.action"] > button {
  border: 1px solid var(--mt-border);
  border-radius: var(--mt-radius-md);
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  font-weight: 600;
  box-shadow: var(--mt-shadow-card);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] [data-mt-part="sidebar-root"] [data-slot="sidebar.session.action"] > button:hover {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-selected-border));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

body[data-dsh-momotalk] [data-sidebar-workspace-header] {
  background: var(--mt-list-footer-bg);
  border-bottom: 1px solid var(--mt-border);
  padding: 7px 12px !important;
  margin: 0 !important;
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: var(--mt-text-secondary);
}

body[data-dsh-momotalk] [data-sidebar-workspace-header] button {
  border-radius: var(--mt-radius-sm);
  color: var(--mt-text-tertiary);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-sidebar-workspace-header] button:hover,
body[data-dsh-momotalk] [data-sidebar-workspace-header] button:focus-visible {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  border-radius: var(--mt-radius-sm);
}

/* ==========================================================================
   SIDEBAR FOOTER & USER SETTINGS ROW
   ========================================================================== */
body[data-dsh-momotalk] [data-mt-part="sidebar-footer"] {
  background: var(--mt-list-footer-bg);
  border-top: 1px solid var(--mt-border);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-mt-part="sidebar-footer"] [data-slot="sidebar.settings"] {
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-slot="sidebar.settings"] img {
  border-radius: 50%;
  box-shadow: 0 0 0 1.5px var(--mt-coral);
}

body[data-dsh-momotalk] [data-mt-part="sidebar-footer"] button[aria-haspopup="menu"],
body[data-dsh-momotalk] [data-mt-part="sidebar-footer"] [data-slot="sidebar.settings"] > button:first-child {
  border-radius: var(--mt-radius-md);
  color: var(--mt-text-primary);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-mt-part="sidebar-footer"] button[aria-haspopup="menu"]:hover,
body[data-dsh-momotalk] [data-mt-part="sidebar-footer"] [data-slot="sidebar.settings"] > button:first-child:hover {
  background: var(--mt-row-hover);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-mt-part="sidebar-footer"] [data-slot="sidebar.settings"] > button:not(:first-child):last-of-type:not([aria-haspopup]):not(:has(img)),
body[data-dsh-momotalk] [data-dsh-sidebar-settings-actions] button:not([aria-haspopup]):not(:has(img)) {
  background: var(--mt-coral-soft);
  border: 1px solid var(--mt-selected-border);
  color: var(--mt-coral-strong);
  border-radius: 999px;
  font-weight: 600;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-mt-part="sidebar-footer"] [data-slot="sidebar.settings"] > button:not(:first-child):last-of-type:not([aria-haspopup]):not(:has(img)):hover,
body[data-dsh-momotalk] [data-dsh-sidebar-settings-actions] button:not([aria-haspopup]):not(:has(img)):hover {
  background: var(--dsw-alias-button-ghost-active-hover);
  border-color: var(--mt-coral);
  color: var(--mt-coral-strong);
}

/* ==========================================================================
   COMPACT 2-COLUMN STRUCTURED NAV BAR ([data-mt-rail="compact"])
   ========================================================================== */
body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="new-session-row"] {
  margin: 0 !important;
  padding: 10px 10px 6px !important;
  background: var(--mt-list-bg);
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="sidebar-footer"] {
  margin: 0 !important;
  padding: 8px 10px !important;
  background: var(--mt-list-footer-bg);
  border-top: 1px solid var(--mt-border);
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="scroll-area"] {
  margin: 0 !important;
  padding: 0 !important;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] {
  display: grid !important;
  grid-template-columns: repeat(2, minmax(0, 1fr)) !important;
  gap: 5px !important;
  padding: 4px 10px 10px !important;
  margin: 0 0 2px !important;
  border-bottom: 1px solid var(--mt-border);
  background: var(--mt-list-bg);
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] > * {
  min-width: 0 !important;
  width: 100% !important;
  margin: 0 !important;
  padding: 0 !important;
  border-inline: 0 !important;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] > div > :not(:first-child) {
  display: none !important;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] > div > :first-child {
  width: 100% !important;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] button,
body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] a {
  width: 100% !important;
  min-height: 30px !important;
  height: 30px !important;
  padding: 0 7px !important;
  margin: 0 !important;
  border-inline: 0;
  border-radius: 7px !important;
  border: 1px solid var(--mt-border) !important;
  background: var(--mt-card-bg) !important;
  color: var(--mt-text-secondary) !important;
  font-size: 11.5px !important;
  font-weight: 500;
  line-height: 18px !important;
  display: flex !important;
  align-items: center !important;
  justify-content: flex-start !important;
  gap: 5px !important;
  box-sizing: border-box !important;
  overflow: hidden;
  white-space: nowrap;
  text-overflow: ellipsis;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] button svg,
body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] a svg {
  width: 14px;
  height: 14px;
  flex: none;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] button > span:not(:has(svg)),
body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] a > span:not(:has(svg)) {
  min-width: 0;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] button span[id],
body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] a span[id] {
  min-width: 0 !important;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] button span[id]:empty,
body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] a span[id]:empty {
  display: none !important;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] button:hover,
body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] a:hover {
  background: var(--mt-row-hover) !important;
  border-color: var(--mt-border-strong) !important;
  color: var(--mt-text-primary) !important;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] button[aria-current="page"],
body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] a[aria-current="page"] {
  background: var(--mt-selected-bg) !important;
  border-color: var(--mt-selected-border) !important;
  color: var(--mt-coral-strong) !important;
  font-weight: 600 !important;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] button[aria-current="page"],
body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="panel-list"] a[aria-current="page"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg)) !important;
  border-color: var(--mt-accent-primary, var(--mt-selected-border)) !important;
  color: var(--mt-accent-strong, var(--mt-coral-strong)) !important;
}

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="workspaces-region"] {
  padding: 0 0 10px 0 !important;
  background-image: var(--mt-list-dot-bg, none);
  background-size: 16px 16px;
}

/* ==========================================================================
   STUDENT CONTACT DOSSIER CARDS ([data-row-key^="workspace:"])
   Modular floating cards with 3px left accent strip, top bevel, zero blur.
   ========================================================================== */
body[data-dsh-momotalk] [data-row-key^="workspace:"] {
  position: relative;
  min-height: 52px !important;
  height: auto !important;
  padding: 8px 10px 8px 11px !important;
  margin: 6px 8px 0 !important;
  border-radius: 8px !important;
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border) !important;
  border-left: 3px solid var(--mt-ws-idle-rail, transparent) !important;
  gap: 8px !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.75), 0 1px 0 rgba(76, 91, 112, 0.08) !important;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-row-key^="workspace:"] {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 1px 0 rgba(4, 8, 16, 0.36) !important;
}

body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover {
  background: var(--mt-row-hover);
  border-color: var(--mt-border-strong) !important;
  border-left-color: var(--mt-accent-border, var(--mt-border-strong)) !important;
}

body[data-dsh-momotalk] [data-row-key^="workspace:"][aria-expanded="true"] {
  background: var(--mt-card-bg);
  border-left: 3px solid var(--mt-accent-border, var(--mt-coral)) !important;
}

body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-active="true"] {
  z-index: 1;
  background: var(--mt-ws-active-bg, var(--mt-selected-bg));
  border-color: var(--mt-accent-border, var(--mt-selected-border)) !important;
  border-left: 3px solid var(--mt-accent-primary, var(--mt-coral)) !important;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.65), var(--mt-ws-active-shadow, 0 2px 0 var(--mt-accent-cel)) !important;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-row-key^="workspace:"][data-mt-active="true"] {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), var(--mt-ws-active-shadow, 0 2px 0 rgba(4, 8, 16, 0.54)) !important;
}

body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-active="true"] .mt-ws-avatar {
  box-shadow: 0 0 0 2px var(--mt-accent-primary, var(--mt-coral));
}

/* Suppress native folder/chevron/title text only when .mt-ws-decorator is mounted */
body[data-dsh-momotalk] [data-row-key^="workspace:"]:has(.mt-ws-decorator) > span:not(.mt-ws-decorator):not([data-dsh-momotalk-quiet]):not(:has(button)) {
  display: none;
}

body[data-dsh-momotalk] .mt-ws-decorator {
  display: flex;
  align-items: center;
  gap: 10px;
  flex: 1;
  min-width: 0;
}

body[data-dsh-momotalk] .mt-ws-avatar-wrap {
  position: relative;
  width: 36px;
  height: 36px;
  flex: none;
  display: inline-flex;
  cursor: pointer;
}

body[data-dsh-momotalk] .mt-ws-avatar {
  width: 36px !important;
  height: 36px !important;
  border-radius: 50% !important;
  object-fit: cover;
  flex: none;
  border: none !important;
  box-shadow: 0 0 0 1.5px rgba(76, 91, 112, 0.14);
  background: transparent !important;
}

body[data-dsh-momotalk] .mt-ws-status-dot {
  position: absolute;
  top: -1px;
  right: -1px;
  width: 10px;
  height: 10px;
  border-radius: 50%;
  border: 2px solid var(--mt-card-bg);
  box-sizing: border-box;
  opacity: 0;
  pointer-events: none;
}

body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-status="ongoing"] .mt-ws-status-dot {
  opacity: 1;
  background: var(--mt-coral);
}

body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-status="unread"] .mt-ws-status-dot {
  opacity: 1;
  background: #F45D80;
  box-shadow: 0 0 0 1px rgba(244, 93, 128, 0.35);
}

body[data-dsh-momotalk] .mt-ws-meta,
body[data-dsh-momotalk] .mt-ws-info {
  display: flex;
  flex-direction: column;
  flex: 1;
  min-width: 0;
  gap: 2px;
}

body[data-dsh-momotalk] .mt-ws-name-row,
body[data-dsh-momotalk] .mt-ws-top {
  display: flex;
  align-items: center;
  gap: 6px;
  min-width: 0;
}

body[data-dsh-momotalk] .mt-ws-name {
  font-size: 13.5px;
  font-weight: 700;
  line-height: 18px;
  color: var(--mt-text-primary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Blue Archive -10deg Parallelogram Club Badge (pseudo-element skewed, text stays razor-sharp) */
body[data-dsh-momotalk] .mt-ws-club {
  position: relative;
  z-index: 0;
  isolation: isolate;
  display: inline-block;
  vertical-align: middle;
  flex: none;
  max-width: 96px;
  padding: 0 8px;
  box-sizing: border-box;
  border-radius: 0;
  background: transparent;
  border: none;
  color: var(--mt-ws-club-text, var(--mt-badge-text));
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

body[data-dsh-momotalk] .mt-ws-club::before {
  content: "";
  position: absolute;
  inset: 0 2px;
  z-index: -1;
  border-radius: 3px;
  background: var(--mt-ws-club-bg, var(--mt-badge-bg));
  border: 1px solid var(--mt-ws-club-border, var(--mt-badge-border));
  transform: skewX(-10deg);
  pointer-events: none;
}

body[data-dsh-momotalk] .mt-ws-club[hidden] {
  display: none !important;
}

body[data-dsh-momotalk] .mt-ws-bio {
  font-size: 11.5px;
  line-height: 15px;
  color: var(--mt-text-tertiary);
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

/* Smooth opacity reveal without layout jump */
body[data-dsh-momotalk] .mt-ws-edit-btn {
  flex: none;
  display: inline-flex;
  opacity: 0;
  pointer-events: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border-radius: var(--mt-radius-sm);
  border: 1px solid transparent;
  background: transparent;
  color: var(--mt-text-tertiary);
  align-items: center;
  justify-content: center;
  font-size: 12px;
  cursor: pointer;
  transition: opacity var(--mt-dur-fast) var(--mt-ease-standard), background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover .mt-ws-edit-btn,
body[data-dsh-momotalk] [data-row-key^="workspace:"]:focus-within .mt-ws-edit-btn {
  opacity: 1;
  pointer-events: auto;
}

body[data-dsh-momotalk] .mt-ws-edit-btn:hover {
  background: var(--mt-card-bg);
  border-color: var(--mt-accent-border, var(--mt-selected-border));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

body[data-dsh-momotalk][data-mt-show-bio="false"] .mt-ws-bio {
  display: none;
}

body[data-dsh-momotalk][data-mt-show-club="false"] .mt-ws-club {
  display: none;
}

/* ==========================================================================
   DATED MOMOTALK THREAD SUB-ROWS ([data-row-key^="session:"])
   ========================================================================== */
body[data-dsh-momotalk] [data-row-key^="session:"] {
  height: 34px;
  min-height: 34px;
  padding-right: 10px;
  border-radius: 0;
  background-color: transparent;
  color: var(--mt-text-secondary);
  border-bottom: 1px solid var(--dsw-alias-border-l1, var(--mt-border));
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="sidebar.workspaces"] [data-mt-ws-container="true"] > [data-row-key^="session:"] {
  margin-left: 12px;
  margin-right: 8px;
  padding-left: 14px;
  border-left: 2.5px solid var(--mt-thread-guide);
}

body[data-dsh-momotalk] [data-row-key^="session:"]:hover {
  background-color: var(--mt-row-hover);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-row-key^="session:"][aria-selected="true"] {
  background-color: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-text-primary);
  font-weight: 600;
}

body[data-dsh-momotalk] [data-slot="sidebar.workspaces"] [data-mt-ws-container="true"] > [data-row-key^="session:"][aria-selected="true"] {
  border-left-color: var(--mt-accent-primary, var(--mt-coral));
}

/* Relative date pills (#DCE5EC border / active highlight) */
body[data-dsh-momotalk] [data-row-key^="session:"] > span:nth-child(3):not(:has(button)) > span:first-child {
  font-size: 10.5px;
  font-weight: 600;
  line-height: 15px;
  padding: 1px 7px;
  border-radius: 999px;
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border);
  color: var(--mt-text-tertiary);
}

body[data-dsh-momotalk] [data-row-key^="session:"][aria-selected="true"] > span:nth-child(3):not(:has(button)) > span:first-child {
  background: var(--mt-accent-pill-bg, var(--mt-accent-primary, var(--mt-coral)));
  border-color: var(--mt-accent-pill-bg, var(--mt-accent-primary, var(--mt-coral)));
  color: var(--mt-accent-on-primary, #FFFFFF);
}

/* Compact overflow button ("展开其余 N 个会话") */
body[data-dsh-momotalk] [data-row-key^="overflow:"] {
  margin-left: 12px;
  margin-right: 8px;
  width: calc(100% - 20px);
  height: 28px;
  padding: 0 12px 0 14px;
  border-radius: 0;
  border-left: 2.5px solid var(--mt-thread-guide);
  border-bottom: 1px solid var(--mt-border);
  background-color: transparent;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--mt-text-tertiary);
  transition: color var(--mt-dur-fast) var(--mt-ease-standard), background-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-row-key^="overflow:"]:hover {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}
`;
