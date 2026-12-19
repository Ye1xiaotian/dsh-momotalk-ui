export const tokensCss = `
body[data-dsh-momotalk] {
  /* Motion tokens (Phase 2 + Q-Bounce Spring Physics) */
  --mt-dur-fast: 140ms;
  --mt-dur-base: 200ms;
  --mt-dur-press: 120ms;
  --mt-dur-enter: 240ms;
  --mt-dur-exit: 160ms;
  --mt-dur-spring: 220ms;
  --mt-ease-standard: ease;
  --mt-ease-out: cubic-bezier(0.23, 1, 0.32, 1);
  --mt-ease-spring: cubic-bezier(0.22, 1.18, 0.36, 1);
  --mt-ease-bounce: cubic-bezier(0.22, 1.12, 0.36, 1);

  /* Typography */
  --mt-font-sans: 'Noto Sans SC', 'Noto Sans JP', 'Noto Sans', 'PingFang SC', 'Microsoft YaHei', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
  --mt-font-mono: var(--dsh-font-family-code, 'JetBrains Mono', 'Fira Code', Consolas, 'PingFang SC', 'Microsoft YaHei');
  --dsw-font-family: var(--mt-font-sans);

  /* Geometry & Scrollbar */
  --mt-header-h: 68px;
  --mt-radius-sm: 6px;
  --mt-radius-md: 10px;
  --mt-radius-lg: 12px;
  --mt-radius-xl: 16px;
  --dsh-scrollbar-width: 6px;
  --dsh-scrollbar-thumb: var(--mt-scrollbar-thumb);
  --dsh-scrollbar-thumb-hover: var(--mt-scrollbar-thumb-hover);
}

/* ==========================================================================
   MOMOTALK DAYLIGHT (Canonical Light — forces light color-scheme & full --dsw-* override)
   ========================================================================== */
body[data-dsh-momotalk],
body[data-dsh-momotalk][data-mt-theme="daylight"] {
  color-scheme: light;

  --mt-header-solid: #FB90A7;
  --mt-header-bg: linear-gradient(90deg, #FB90A7 0%, #FC97AC 100%);
  --mt-titlebar-bg: #F37E98;
  --mt-header-border: #EA7E96;
  --mt-header-text: #FFFFFF;
  --mt-header-text-muted: rgba(255, 255, 255, 0.90);
  --mt-header-hover: rgba(255, 255, 255, 0.22);
  --mt-header-active: rgba(255, 255, 255, 0.34);

  --mt-rail-bg: #4C5B70;
  --mt-rail-border: #3D4B5E;
  --mt-rail-icon: #C2CDDB;
  --mt-rail-icon-hover: #FFFFFF;
  --mt-rail-hover-bg: rgba(255, 255, 255, 0.14);
  --mt-rail-active-bg: rgba(255, 255, 255, 0.22);
  --mt-rail-accent: #FB90A7;

  --mt-list-bg: #F4F7F9;
  --mt-list-footer-bg: #EBF1F4;
  --mt-sidebar-bg: #F4F7F9;
  --mt-canvas-bg: #FFFFFF;
  --mt-card-bg: #FFFFFF;
  --mt-card-elevated: #FFFFFF;
  --mt-surface: #FFFFFF;
  --mt-surface-elevated: #F4F7F9;
  --mt-subtle-bg: #F0F4F8;
  --mt-overlay-bg: rgba(15, 23, 42, 0.44);
  --mt-header-fg: #FFFFFF;
  --mt-coral-border: #FB90A7;
  --mt-row-hover: #EBF1F6;
  --mt-selected-bg: #FFEDF1;
  --mt-selected-border: #FB90A7;
  --mt-border: #DCE5EC;
  --mt-border-strong: #C5D2DD;
  --mt-thread-guide: #F4B8C6;

  --mt-text-primary: #2D3748;
  --mt-text-secondary: #5A6B80;
  --mt-text-tertiary: #8A99AD;
  --mt-text-muted: #9BA9BC;

  --mt-coral: #FB90A7;
  --mt-coral-strong: #E06380;
  --mt-coral-soft: #FFEDF1;
  --mt-sky: #4A8ACA;
  --mt-sky-hover: #3B79B8;

  --mt-user-bubble-bg: #4A8ACA;
  --mt-user-bubble-bg-hover: #3B79B8;
  --mt-user-bubble-text: #FFFFFF;

  --mt-clean-card-bg: #FFFFFF;
  --mt-clean-card-border: #CFE0EE;
  --mt-assistant-card-bg: #FFFFFF;
  --mt-assistant-card-border: #CFE0EE;
  --mt-assistant-card-text: #2D3748;
  --mt-slate-bubble-bg: #4C5B70;
  --mt-slate-bubble-text: #FFFFFF;
  --mt-cel-bubble-shadow: 0 2px 0 rgba(74, 138, 202, 0.13);
  --mt-slate-bubble-shadow: 0 2px 0 rgba(45, 55, 72, 0.20);

  --mt-reply-bg: #F0F4F8;
  --mt-reply-border: #DCE5EC;

  --mt-badge-bg: #FFEDF1;
  --mt-badge-text: #D64D6E;
  --mt-badge-border: #F5B8C6;

  --mt-event-bg: #FFEDF1;
  --mt-event-border: #FB90A7;
  --mt-event-accent: #FB90A7;

  --mt-scrollbar-thumb: rgba(76, 91, 112, 0.24);
  --mt-scrollbar-thumb-hover: rgba(76, 91, 112, 0.42);
  --mt-shadow-card: 0 1px 3px rgba(76, 91, 112, 0.08);
  --mt-shadow-choice: 0 2px 6px rgba(76, 91, 112, 0.12);
  --mt-shadow-popover: 0 8px 24px rgba(45, 55, 72, 0.14);

  /* Full DSH Semantic Token Override (blocks any host dark-mode bleed in Daylight) */
  --dsw-alias-bg-base: #FFFFFF;
  --dsw-alias-bg-document-preview: #F4F7F9;
  --dsw-alias-bg-presentation-stage: #1E2736;
  --dsw-alias-label-document-preview: #5A6B80;
  --dsw-alias-bg-layer-1: #FFFFFF;
  --dsw-alias-bg-layer-2: #FFFFFF;
  --dsw-alias-bg-layer-3: #F4F7F9;
  --dsw-alias-bg-mask-1: rgba(15, 23, 42, 0.24);
  --dsw-alias-bg-mask-2: rgba(15, 23, 42, 0.12);
  --dsw-alias-bg-mask-3: rgba(15, 23, 42, 0.45);
  --dsw-alias-bg-mask-drop: rgba(255, 255, 255, 0.78);
  --dsw-alias-bg-module-platform: #F0F4F8;
  --dsw-alias-bg-multi-select: #F0F4F8;
  --dsw-alias-bg-overlay: #EBF1F4;
  --dsw-alias-bg-skeleton: rgba(76, 91, 112, 0.08);
  --dsw-alias-appearance-selected-fill: #FFEDF1;
  --dsw-alias-appearance-selected-border: #FB90A7;
  --dsw-specific-sidebar-fill: #F4F7F9;
  --dsw-specific-input-major: #FFFFFF;
  --dsw-specific-login-input: #F4F7F9;
  --dsw-specific-bubble: #FFEDF1;
  --dsw-specific-bubble-highlight: #FFD6DF;
  --dsw-specific-selector: #F0F4F8;
  --dsw-specific-tip: #F4F7F9;
  --dsw-specific-menu: rgba(255, 255, 255, 0.96);
  --dsw-menu-surface-fill: rgba(255, 255, 255, 0.96);
  --dsw-alias-menu-group-header-fill: rgba(244, 247, 249, 0.96);
  --dsw-specific-sidebar-nav-item-active: #FFEDF1;
  --dsw-specific-sidebar-nav-item-active-accent: #FFE0E7;
  --dsw-alias-border-inverted: rgba(0, 0, 0, 0);
  --dsw-alias-border-inverted2: rgba(0, 0, 0, 0);
  --dsw-alias-border-l1: #E9EFF4;
  --dsw-alias-border-l2: #DCE5EC;
  --dsw-alias-border-l2-darkmode-thin: #DCE5EC;
  --dsw-alias-border-l3: #CDD8E2;
  --dsw-alias-border-l4: #BCC9D6;
  --dsw-alias-border-selected: #FB90A7;
  --dsw-alias-label-primary: #2D3748;
  --dsw-alias-label-primary-bluish: #2D3748;
  --dsw-alias-label-primary-dimmed: #3B4659;
  --dsw-alias-label-primary-foreground: #FFFFFF;
  --dsw-alias-label-primary-inverted: #FFFFFF;
  --dsw-alias-label-secondary: #5A6B80;
  --dsw-alias-label-tertiary: #8A99AD;
  --dsw-alias-label-caption: #9BA9BC;
  --dsw-alias-label-dimmed: #C0CCD8;
  --dsw-alias-label-on-color: #FFFFFF;
  --dsw-alias-menu-icon: #4C5B70;
  --dsw-alias-brand-primary: #FB90A7;
  --dsw-alias-brand-primary-invert: #2D3748;
  --dsw-alias-brand-text: #2D3748;
  --dsw-alias-state-business-primary: #4A8ACA;
  --dsw-alias-state-business-tertiary: #E7F1FC;
  --dsw-alias-link: #4A8ACA;
  --dsw-alias-button-contrast-fill: #4C5B70;
  --dsw-alias-button-elevated-fill: #FFFFFF;
  --dsw-alias-button-floating-fill: #FFFFFF;
  --dsw-alias-button-floating-hover: #F0F4F8;
  --dsw-alias-button-ghost-active-border: #FB90A7;
  --dsw-alias-button-ghost-active-fill: #FFEDF1;
  --dsw-alias-button-ghost-active-hover: #FFDCE5;
  --dsw-alias-button-info-fill: #FB90A7;
  --dsw-alias-button-info-hover: #E06380;
  --dsw-alias-button-primary-dimmed: #DCE5EC;
  --dsw-alias-button-primary-fill: #4A8ACA;
  --dsw-alias-button-primary-hover: #3B79B8;
  --dsw-alias-card-fill: #FFFFFF;
  --dsw-alias-card-fill-hover: #F4F7F9;
  --dsw-alias-card-tile-fill: #F0F4F8;
  --dsw-alias-interactive-bg-hover: rgba(76, 91, 112, 0.08);
  --dsw-alias-interactive-bg-hover-solid: #EBF1F5;
  --dsw-alias-interactive-bg-hover-accent: rgba(251, 144, 167, 0.16);
  --dsw-alias-interactive-bg-active: rgba(251, 144, 167, 0.18);
  --dsw-alias-hovercard-bg: #2D3748;
  --dsw-alias-hovercard-label-primary: #FFFFFF;
  --dsw-alias-hovercard-label-secondary: #CBD5E1;
  --dsw-alias-hovercard-label-tertiary: #94A3B8;
  --dsw-alias-tooltip-bg: #2D3748;
  --dsw-alias-tooltip-label: #FFFFFF;
  --dsw-alias-toast-bg: #2D3748;
  --dsw-alias-toast-label: #FFFFFF;
  --dsw-alias-markdown-code-block: #F7FAFC;
  --dsw-alias-markdown-code-block-banner: #EDF3F7;
  --dsw-alias-markdown-code-segment-selected: #FFFFFF;
  --dsw-alias-markdown-code-segment-unselected: #EDF3F7;
  --dsw-alias-markdown-inline-code: #EDF3F7;
  --dsw-alias-markdown-placeholder: #F0F4F8;
  --dsw-alias-markdown-tag: #F0F4F8;
  --dsw-alias-markdown-citation: #EBF1F6;
  --dsw-alias-turn-trigger-bg: #F0F4F8;
  --dsw-alias-turn-trigger-bg-hover: #E6EDF4;
  --dsw-alias-settings-card-fill: #FFFFFF;
  --dsw-alias-settings-card-stroke: #DCE5EC;
  --dsw-alias-scrollbar-bg-l1: var(--mt-scrollbar-thumb);
  --dsw-alias-scrollbar-bg-l2: var(--mt-scrollbar-thumb);
  --dsw-alias-scrollbar-hover-l1: var(--mt-scrollbar-thumb-hover);
  --dsw-alias-scrollbar-hover-l2: var(--mt-scrollbar-thumb-hover);

  background-color: var(--mt-canvas-bg);
  color: var(--mt-text-primary);
  font-family: var(--mt-font-sans);
}

/* ==========================================================================
   SCHALE NIGHT (Slate-Navy Dark Ergonomic Mode + Complete --dsw-* Parity)
   ========================================================================== */
body[data-dsh-momotalk][data-mt-theme="schale-night"] {
  color-scheme: dark;

  --mt-header-solid: #E87892;
  --mt-header-bg: linear-gradient(90deg, #E2708B 0%, #F2859E 100%);
  --mt-titlebar-bg: #D4647F;
  --mt-header-border: #C45B74;
  --mt-header-text: #FFFFFF;
  --mt-header-text-muted: rgba(255, 255, 255, 0.90);
  --mt-header-hover: rgba(255, 255, 255, 0.18);
  --mt-header-active: rgba(255, 255, 255, 0.28);

  --mt-rail-bg: #253042;
  --mt-rail-border: #1A2230;
  --mt-rail-icon: #9FB0C7;
  --mt-rail-icon-hover: #FFFFFF;
  --mt-rail-hover-bg: rgba(255, 255, 255, 0.10);
  --mt-rail-active-bg: rgba(251, 144, 167, 0.24);
  --mt-rail-accent: #FB90A7;

  --mt-list-bg: #1E2736;
  --mt-list-footer-bg: #18202D;
  --mt-sidebar-bg: #1E2736;
  --mt-canvas-bg: #161D28;
  --mt-card-bg: #1E2736;
  --mt-card-elevated: #263245;
  --mt-surface: #1E2736;
  --mt-surface-elevated: #263245;
  --mt-subtle-bg: #263245;
  --mt-overlay-bg: rgba(6, 10, 18, 0.68);
  --mt-header-fg: #FFFFFF;
  --mt-coral-border: #FB90A7;
  --mt-row-hover: #243042;
  --mt-selected-bg: #322430;
  --mt-selected-border: #FB90A7;
  --mt-border: #2E3D52;
  --mt-border-strong: #3E506A;
  --mt-thread-guide: #6E4554;

  --mt-text-primary: #EAF0F8;
  --mt-text-secondary: #B7C5D8;
  --mt-text-tertiary: #8798B0;
  --mt-text-muted: #677790;

  --mt-coral: #FB90A7;
  --mt-coral-strong: #FF9FB4;
  --mt-coral-soft: #322430;
  --mt-sky: #4A8ACA;
  --mt-sky-hover: #5E9CDA;

  --mt-user-bubble-bg: #4A8ACA;
  --mt-user-bubble-bg-hover: #5E9CDA;
  --mt-user-bubble-text: #FFFFFF;

  --mt-clean-card-bg: #1E2736;
  --mt-clean-card-border: #33455E;
  --mt-assistant-card-bg: #1E2736;
  --mt-assistant-card-border: #33455E;
  --mt-assistant-card-text: #EAF0F8;
  --mt-slate-bubble-bg: #3A495E;
  --mt-slate-bubble-text: #FFFFFF;
  --mt-cel-bubble-shadow: 0 2px 0 rgba(0, 0, 0, 0.34);
  --mt-slate-bubble-shadow: 0 2px 0 rgba(0, 0, 0, 0.42);

  --mt-reply-bg: #1E2736;
  --mt-reply-border: #33445C;

  --mt-badge-bg: #322430;
  --mt-badge-text: #FFB0C1;
  --mt-badge-border: #7A4858;

  --mt-event-bg: #2E212B;
  --mt-event-border: #FB90A7;
  --mt-event-accent: #FB90A7;

  --mt-scrollbar-thumb: rgba(148, 176, 218, 0.24);
  --mt-scrollbar-thumb-hover: rgba(148, 176, 218, 0.42);
  --mt-shadow-card: 0 1px 4px rgba(0, 0, 0, 0.28);
  --mt-shadow-choice: 0 2px 6px rgba(0, 0, 0, 0.28);
  --mt-shadow-popover: 0 10px 28px rgba(0, 0, 0, 0.46);

  /* Complete DSH Semantic Token Override (Schale Night — zero light-mode fallback bleed) */
  --dsw-alias-bg-base: #161D28;
  --dsw-alias-bg-document-preview: #161D28;
  --dsw-alias-bg-presentation-stage: #0F151E;
  --dsw-alias-label-document-preview: #B7C5D8;
  --dsw-alias-bg-layer-1: #1E2736;
  --dsw-alias-bg-layer-2: #263245;
  --dsw-alias-bg-layer-3: #2E3D52;
  --dsw-alias-bg-mask-1: rgba(6, 10, 18, 0.46);
  --dsw-alias-bg-mask-2: rgba(6, 10, 18, 0.28);
  --dsw-alias-bg-mask-3: rgba(6, 10, 18, 0.68);
  --dsw-alias-bg-mask-drop: rgba(22, 29, 40, 0.82);
  --dsw-alias-bg-module-platform: #263245;
  --dsw-alias-bg-multi-select: #263245;
  --dsw-alias-bg-overlay: #263245;
  --dsw-alias-bg-skeleton: rgba(148, 176, 218, 0.12);
  --dsw-alias-appearance-selected-fill: #322430;
  --dsw-alias-appearance-selected-border: #FB90A7;
  --dsw-specific-sidebar-fill: #1E2736;
  --dsw-specific-input-major: #1E2736;
  --dsw-specific-login-input: #1E2736;
  --dsw-specific-bubble: #322430;
  --dsw-specific-bubble-highlight: #442C3D;
  --dsw-specific-selector: #263245;
  --dsw-specific-tip: #263245;
  --dsw-specific-menu: rgba(30, 39, 54, 0.96);
  --dsw-menu-surface-fill: rgba(30, 39, 54, 0.96);
  --dsw-alias-menu-group-header-fill: rgba(38, 50, 69, 0.96);
  --dsw-specific-sidebar-nav-item-active: #322430;
  --dsw-specific-sidebar-nav-item-active-accent: #42293B;
  --dsw-alias-border-inverted: rgba(255, 255, 255, 0.08);
  --dsw-alias-border-inverted2: rgba(255, 255, 255, 0.04);
  --dsw-alias-border-l1: #263347;
  --dsw-alias-border-l2: #2E3D52;
  --dsw-alias-border-l2-darkmode-thin: #2E3D52;
  --dsw-alias-border-l3: #394B64;
  --dsw-alias-border-l4: #475C7A;
  --dsw-alias-border-selected: #FB90A7;
  --dsw-alias-label-primary: #EAF0F8;
  --dsw-alias-label-primary-bluish: #EAF0F8;
  --dsw-alias-label-primary-dimmed: #CFD9E8;
  --dsw-alias-label-primary-foreground: #FFFFFF;
  --dsw-alias-label-primary-inverted: #161D28;
  --dsw-alias-label-secondary: #B7C5D8;
  --dsw-alias-label-tertiary: #8798B0;
  --dsw-alias-label-caption: #677790;
  --dsw-alias-label-dimmed: #52627A;
  --dsw-alias-label-on-color: #FFFFFF;
  --dsw-alias-menu-icon: #B7C5D8;
  --dsw-alias-brand-primary: #FB90A7;
  --dsw-alias-brand-primary-invert: #EAF0F8;
  --dsw-alias-brand-text: #EAF0F8;
  --dsw-alias-state-business-primary: #5E9CDA;
  --dsw-alias-state-business-tertiary: #233650;
  --dsw-alias-link: #74B1EE;
  --dsw-alias-button-contrast-fill: #3A495E;
  --dsw-alias-button-elevated-fill: #263245;
  --dsw-alias-button-floating-fill: #263245;
  --dsw-alias-button-floating-hover: #2E3D52;
  --dsw-alias-button-ghost-active-border: #FB90A7;
  --dsw-alias-button-ghost-active-fill: #322430;
  --dsw-alias-button-ghost-active-hover: #42293B;
  --dsw-alias-button-info-fill: #FB90A7;
  --dsw-alias-button-info-hover: #FF9FB4;
  --dsw-alias-button-primary-dimmed: #2E3D52;
  --dsw-alias-button-primary-fill: #4A8ACA;
  --dsw-alias-button-primary-hover: #5E9CDA;
  --dsw-alias-card-fill: #1E2736;
  --dsw-alias-card-fill-hover: #263245;
  --dsw-alias-card-tile-fill: #263245;
  --dsw-alias-interactive-bg-hover: rgba(148, 176, 218, 0.12);
  --dsw-alias-interactive-bg-hover-solid: #263245;
  --dsw-alias-interactive-bg-hover-accent: rgba(251, 144, 167, 0.20);
  --dsw-alias-interactive-bg-active: rgba(251, 144, 167, 0.24);
  --dsw-alias-hovercard-bg: #0F151E;
  --dsw-alias-hovercard-label-primary: #EAF0F8;
  --dsw-alias-hovercard-label-secondary: #B7C5D8;
  --dsw-alias-hovercard-label-tertiary: #8798B0;
  --dsw-alias-tooltip-bg: #0F151E;
  --dsw-alias-tooltip-label: #EAF0F8;
  --dsw-alias-toast-bg: #0F151E;
  --dsw-alias-toast-label: #EAF0F8;
  --dsw-alias-markdown-code-block: #121822;
  --dsw-alias-markdown-code-block-banner: #1B2331;
  --dsw-alias-markdown-code-segment-selected: #263245;
  --dsw-alias-markdown-code-segment-unselected: #1B2331;
  --dsw-alias-markdown-inline-code: #263245;
  --dsw-alias-markdown-placeholder: #263245;
  --dsw-alias-markdown-tag: #263245;
  --dsw-alias-markdown-citation: #263245;
  --dsw-alias-turn-trigger-bg: #263245;
  --dsw-alias-turn-trigger-bg-hover: #2E3D52;
  --dsw-alias-settings-card-fill: #1E2736;
  --dsw-alias-settings-card-stroke: #2E3D52;
  --dsw-alias-scrollbar-bg-l1: var(--mt-scrollbar-thumb);
  --dsw-alias-scrollbar-bg-l2: var(--mt-scrollbar-thumb);
  --dsw-alias-scrollbar-hover-l1: var(--mt-scrollbar-thumb-hover);
  --dsw-alias-scrollbar-hover-l2: var(--mt-scrollbar-thumb-hover);

  background-color: var(--mt-canvas-bg);
  color: var(--mt-text-primary);
  font-family: var(--mt-font-sans);
}

/* Optional Sensei Coral Bubble Variant */
body[data-dsh-momotalk][data-mt-user-bubble="coral"] {
  --mt-user-bubble-bg: #FB90A7;
  --mt-user-bubble-bg-hover: #F27C96;
  --mt-user-bubble-text: #FFFFFF;
}

/* Thin 6px scrollbars scoped to MomoTalk */
body[data-dsh-momotalk]::-webkit-scrollbar,
body[data-dsh-momotalk] ::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

body[data-dsh-momotalk]::-webkit-scrollbar-track,
body[data-dsh-momotalk] ::-webkit-scrollbar-track {
  background: transparent;
}

body[data-dsh-momotalk]::-webkit-scrollbar-thumb,
body[data-dsh-momotalk] ::-webkit-scrollbar-thumb {
  background: var(--dsh-scrollbar-thumb, var(--mt-scrollbar-thumb));
  border-radius: 999px;
}

body[data-dsh-momotalk]::-webkit-scrollbar-thumb:hover,
body[data-dsh-momotalk] ::-webkit-scrollbar-thumb:hover {
  background: var(--dsh-scrollbar-thumb-hover, var(--mt-scrollbar-thumb-hover));
}
`;
