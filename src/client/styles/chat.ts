export const chatCss = `
/* ==========================================================================
   CHAT CANVAS (Clean solid MomoTalk / Shittim Chest backdrop + watermark anchor)
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] {
  position: relative;
  isolation: isolate;
  background-color: var(--mt-canvas-bg);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] {
  background-color: var(--mt-canvas-bg);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase]:not([data-content-phase="hero"]) {
  background: transparent;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-conversation-scroll] {
  background: transparent;
  overscroll-behavior: contain;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow] {
  padding-top: 16px;
  padding-bottom: 20px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow] > * {
  contain: layout style;
}

/* Bottom-Right Static Companion Watermark Layer (anchored on main.conversation, zero scroll repaint) */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-companion-watermark {
  position: absolute;
  right: 20px;
  bottom: 92px;
  width: min(300px, 32vw);
  height: min(360px, 44vh);
  max-height: 44vh;
  display: flex;
  align-items: flex-end;
  justify-content: flex-end;
  pointer-events: none;
  user-select: none;
  z-index: -1;
  contain: strict;
  transform: translateZ(0);
}

body[data-dsh-momotalk][data-mt-watermark="false"] [data-slot="main.conversation"] .mt-companion-watermark {
  display: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-companion-watermark-img {
  display: block;
  width: 100%;
  height: auto;
  max-height: 44vh;
  object-fit: contain;
  object-position: right bottom;
  opacity: 0.085;
  -webkit-mask-image: linear-gradient(to top, transparent 0%, #000 22%);
  mask-image: linear-gradient(to top, transparent 0%, #000 22%);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] .mt-companion-watermark-img {
  opacity: 0.065;
}

/* Soften idle floating TurnNavigator markers */
body[data-dsh-momotalk] [data-slot="main.conversation"] nav[aria-label]:has(button[data-index]) {
  opacity: 0.24;
  transition: opacity var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] nav[aria-label]:has(button[data-index]):hover,
body[data-dsh-momotalk] [data-slot="main.conversation"] nav[aria-label]:has(button[data-index]):focus-within {
  opacity: 1;
}

/* ==========================================================================
   SENSEI (USER / STEERING) RIGHT-ALIGNED BUBBLES + RIGHT CSS TAIL TRIANGLE
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] {
  position: relative;
  background: var(--mt-user-bubble-bg);
  color: var(--mt-user-bubble-text);
  border-radius: 12px;
  padding: 10px 15px;
  border: 1px solid transparent;
  box-shadow: var(--mt-slate-bubble-shadow);
  --dsw-alias-label-primary: #FFFFFF;
  --dsw-alias-label-secondary: rgba(255, 255, 255, 0.90);
  --dsw-alias-label-tertiary: rgba(255, 255, 255, 0.78);
  --dsw-alias-state-business-primary: #FFFFFF;
  --dsw-alias-state-business-tertiary: rgba(255, 255, 255, 0.22);
  --dsw-alias-link: #FFFFFF;
  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.18);
  --dsw-alias-markdown-inline-code: rgba(255, 255, 255, 0.18);
  --dsw-alias-border-l2: rgba(255, 255, 255, 0.34);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"]::after {
  content: "";
  position: absolute;
  right: -11px;
  top: 12px;
  width: 0;
  height: 0;
  border: 6px solid transparent;
  border-left-color: var(--mt-user-bubble-bg);
  pointer-events: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"]:is([data-mt-user-group="middle"], [data-mt-user-group="last"])::after {
  display: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="user"][data-mt-user-group="middle"],
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="user"][data-mt-user-group="last"],
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="steering"][data-mt-user-group="middle"],
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="steering"][data-mt-user-group="last"] {
  margin-top: 5px;
}

/* Preserve NearToken redacted spans & privacy chips inside Sensei bubble */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] a:not([data-plugin="dsh-neartoken"]):not([data-plugin="dsh-neartoken"] *):not([data-slot="conversation.user.text.node"]):not([data-slot="conversation.user.text.node"] *):not([data-kind][data-revealed]) {
  color: #FFFFFF;
  text-decoration: underline;
}

/* Translucent frosted reference chips inside Sensei bubble (harmonized with blue/coral bubble) */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-ref-chip] {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.32);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.14);
  border-radius: 5px;
  padding: 1px 7px;
  margin: 0 2px;
  font-weight: 600;
  text-decoration: none;
  box-decoration-break: clone;
  -webkit-box-decoration-break: clone;
  transition:
    background-color var(--mt-dur-fast) var(--mt-ease-standard),
    border-color var(--mt-dur-fast) var(--mt-ease-standard),
    transform var(--mt-dur-press) var(--mt-ease-out);
}

/* Standalone row layout for file/folder/session references inside Sensei bubble */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-ref-chip]:not([data-ref-chip="skill"]):not([data-ref-chip="command"]) {
  display: flex;
  align-items: center;
  gap: 7px;
  width: fit-content;
  max-width: 100%;
  min-width: 0;
  box-sizing: border-box;
  border-radius: 8px;
  padding: 5px 11px;
  margin: 6px 0;
  line-height: 20px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-slot="conversation.user.text.node"]:first-child > [data-ref-chip]:not([data-ref-chip="skill"]):not([data-ref-chip="command"]),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] > [data-ref-chip]:not([data-ref-chip="skill"]):not([data-ref-chip="command"]):first-child {
  margin-top: 0;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-slot="conversation.user.text.node"]:last-child > [data-ref-chip]:not([data-ref-chip="skill"]):not([data-ref-chip="command"]),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] > [data-ref-chip]:not([data-ref-chip="skill"]):not([data-ref-chip="command"]):last-child {
  margin-bottom: 0;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-ref-chip]:not([data-ref-chip="skill"]):not([data-ref-chip="command"]) > svg,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-ref-chip]:not([data-ref-chip="skill"]):not([data-ref-chip="command"]) > span:has(> svg) {
  flex: none;
  width: 15px;
  height: 15px;
  margin-right: 0;
  vertical-align: middle;
  opacity: 0.94;
}

/* Collapse leading/inter-chip space run after a standalone file/folder/session row */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-slot="conversation.user.text.node"]:has(> [data-ref-chip]:not([data-ref-chip="skill"]):not([data-ref-chip="command"])) + [data-slot="conversation.user.text.node"] > span:not([data-ref-chip]),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-ref-chip]:not([data-ref-chip="skill"]):not([data-ref-chip="command"]) + span:not([data-ref-chip]) {
  white-space: pre-line;
}

@media (hover: hover) and (pointer: fine) {
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] button[data-ref-chip]:hover {
    color: #FFFFFF;
    background: rgba(255, 255, 255, 0.25);
    border-color: rgba(255, 255, 255, 0.52);
    text-decoration: none;
  }
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] button[data-ref-chip]:focus {
  text-decoration: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] button[data-ref-chip]:active {
  transform: scale(0.985);
}

@media (prefers-reduced-motion: reduce) {
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-ref-chip] {
    transition: none;
  }

  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] button[data-ref-chip]:active {
    transform: none;
  }
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-bubble-host="user"] [data-ref-chip]:focus-visible {
  outline: none;
  box-shadow: 0 0 0 2px rgba(255, 255, 255, 0.88);
}

/* ==========================================================================
   STUDENT (ASSISTANT-STEP) LEFT-ALIGNED BURSTS + FOLDING + TAIL TRIANGLES
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="assistant-step"][data-mt-turn-group="first"],
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="assistant-step"][data-mt-turn-group="solo"] {
  margin-top: 16px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="assistant-step"][data-mt-turn-group="middle"],
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="assistant-step"][data-mt-turn-group="last"] {
  margin-top: 6px;
}

/* Student Header (42px avatar pinned left beside bubble + bold name + optional club pill) */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="assistant-step"][data-mt-turn-group] {
  position: relative;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-header {
  display: flex;
  align-items: center;
  gap: 8px;
  padding-left: 56px;
  margin-bottom: 5px;
  min-height: 20px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-turn-group="middle"] .mt-student-header,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-turn-group="last"] .mt-student-header {
  display: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-avatar {
  position: absolute;
  left: 0;
  top: 2px;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  object-fit: cover;
  flex: none;
  border: 2px solid var(--mt-card-bg);
  box-shadow: 0 0 0 1.5px rgba(251, 144, 167, 0.50);
  background: var(--mt-card-bg);
  box-sizing: border-box;
  --mt-avatar-pad: 6px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-meta,
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-identity {
  display: flex;
  align-items: center;
  gap: 7px;
  min-width: 0;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-name {
  font-size: 14px;
  font-weight: 700;
  line-height: 18px;
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-club {
  font-size: 10.5px;
  font-weight: 600;
  line-height: 16px;
  padding: 0 7px;
  border-radius: 999px;
  background: var(--mt-badge-bg);
  border: 1px solid var(--mt-badge-border);
  color: var(--mt-badge-text);
  white-space: nowrap;
}

body[data-dsh-momotalk][data-mt-show-club="false"] [data-slot="main.conversation"] .mt-student-club {
  display: none;
}

/* Inner Rendered Bubble Host (accounts for 56px left gutter to prevent horizontal overflow) */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] {
  margin-left: 56px;
  position: relative;
  width: fit-content;
  max-width: min(calc(100% - 56px), 760px);
  box-sizing: border-box;
  border-radius: 12px;
  padding: 12px 16px;
  box-shadow: var(--mt-cel-bubble-shadow);
  overflow-wrap: anywhere;
  word-break: break-word;
}

/* Rich-text & overflow safety shared across Classic Slate and Clean Card */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] blockquote {
  margin: 8px 0;
  padding: 6px 12px;
  border-radius: 0 var(--mt-radius-sm) var(--mt-radius-sm) 0;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] img {
  border-radius: 8px;
  max-width: 100%;
  height: auto;
  border: 1px solid var(--mt-border);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> table):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) {
  max-width: 100%;
  margin: 14px auto;
  padding-inline: 10px;
  box-sizing: border-box;
  overflow-x: auto;
  overflow-y: hidden;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] .md-table-wide > table {
  display: table;
  width: 100%;
  max-width: 100%;
  margin: 0 auto;
  border-collapse: separate;
  border-spacing: 0;
  border-radius: 10px;
  overflow: hidden;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table td {
  padding: 12px 16px;
  line-height: 1.65;
  vertical-align: middle;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th:first-child,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table td:first-child {
  padding-left: 22px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th:last-child,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table td:last-child {
  padding-right: 22px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th {
  font-weight: 700;
  font-size: 13px;
  letter-spacing: 0.015em;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table thead tr:first-child th:first-child {
  border-top-left-radius: 9px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table thead tr:first-child th:last-child {
  border-top-right-radius: 9px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:last-child td:first-child {
  border-bottom-left-radius: 9px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:last-child td:last-child {
  border-bottom-right-radius: 9px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table :not(pre) > code {
  margin: 1.5px 0;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre code {
  overflow-wrap: normal;
  word-break: normal;
}

@media (max-width: 640px) {
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-header {
    padding-left: 0;
  }

  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-avatar {
    position: static;
    width: 32px;
    height: 32px;
    --mt-avatar-pad: 4px;
  }

  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] {
    margin-left: 12px;
    max-width: min(calc(100% - 12px), 760px);
  }

  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-tail"] {
    padding-left: 12px;
  }

  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running] {
    margin-left: auto;
    margin-right: auto;
    max-width: calc(100% - 24px);
  }

  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-process"]:not([data-step-process] *) {
    padding-left: 12px;
  }

  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-step-process][data-mt-process-active="true"] {
    margin-left: 12px;
    max-width: calc(100% - 12px);
  }

  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-companion-watermark {
    right: 10px;
    bottom: 84px;
    width: min(190px, 38vw);
    height: min(220px, 32vh);
    max-height: 32vh;
  }
}

/* Classic Slate Student Bubble (#4C5B70, Default) */
body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] {
  background: var(--mt-slate-bubble-bg);
  color: var(--mt-slate-bubble-text);
  box-shadow: var(--mt-slate-bubble-shadow);
  --dsw-alias-label-primary: #FFFFFF;
  --dsw-alias-label-secondary: #DCE6F2;
  --dsw-alias-label-tertiary: #C2D2E4;
  --dsw-alias-label-caption: #B0C3D8;
  --dsw-alias-border-l1: rgba(255, 255, 255, 0.24);
  --dsw-alias-border-l2: rgba(255, 255, 255, 0.18);
  --dsw-alias-border-l3: rgba(255, 255, 255, 0.12);
  --dsw-alias-bg-layer-1: rgba(255, 255, 255, 0.14);
  --dsw-alias-bg-layer-2: rgba(255, 255, 255, 0.20);
  --dsw-alias-card-fill: rgba(255, 255, 255, 0.12);
  --dsw-alias-button-floating-fill: rgba(255, 255, 255, 0.16);
  --dsw-alias-button-floating-hover: rgba(255, 255, 255, 0.24);
  --dsw-alias-interactive-bg-hover: rgba(255, 255, 255, 0.14);
  --dsw-alias-link: #A3D8FF;
  --dsw-alias-markdown-inline-code: rgba(255, 255, 255, 0.16);
  --dsw-alias-markdown-citation: rgba(255, 255, 255, 0.18);
  --dsw-alias-markdown-tag: rgba(255, 255, 255, 0.16);
  --dsw-alias-markdown-code-block: #1E2634;
  --dsw-alias-markdown-code-block-banner: #283344;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"]:is([data-mt-turn-group="first"], [data-mt-turn-group="solo"])::before {
  content: "";
  position: absolute;
  left: -10px;
  top: 10px;
  width: 0;
  height: 0;
  border: 6px solid transparent;
  border-right-color: var(--mt-slate-bubble-bg);
  pointer-events: none;
}

/* Readability Guards inside #4C5B70 Student Bubble */
body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] :not(pre) > code {
  background: rgba(255, 255, 255, 0.16);
  border: 1px solid rgba(255, 255, 255, 0.28);
  color: #FFFFFF;
  padding: 1px 6px;
  border-radius: 5px;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] a {
  color: #A3D8FF;
}

/* Tactical Code Blocks (ARCHIVE // CODE) inside #4C5B70 Classic Slate Bubble */
body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre {
  background: #1A2230;
  color: #E6EEF8;
  border-radius: 9px;
  border: 1.5px solid rgba(148, 176, 218, 0.24);
  border-left: 3px solid var(--mt-accent-primary, var(--mt-coral));
  box-shadow: 0 3px 0 rgba(15, 23, 42, 0.32);
  overflow-x: auto;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] blockquote {
  border-left: 3px solid var(--mt-accent-primary, var(--mt-coral));
  background: rgba(255, 255, 255, 0.10);
  color: #EFF5FB;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] hr {
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  margin: 10px 0;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) {
  background: #1A2230;
  border: 1.5px solid rgba(148, 176, 218, 0.28);
  border-radius: 10px;
  box-shadow: 0 3px 0 rgba(15, 23, 42, 0.36);
  overflow: hidden;
  margin: 10px 0;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > pre {
  border: 0;
  border-radius: 0;
  box-shadow: none;
  margin: 0;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) {
  background: #253143;
  border-bottom: 1.5px solid rgba(148, 176, 218, 0.20);
  border-left: 3px solid var(--mt-accent-primary, var(--mt-coral));
  color: #D7E3F1;
  font-family: var(--mt-font-mono);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button,
body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button {
  color: #D7E3F1;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.16);
  border-radius: var(--mt-radius-sm);
  box-shadow: 0 1.5px 0 rgba(15, 23, 42, 0.36);
  font-family: var(--mt-font-mono);
  font-size: 11px;
  font-weight: 600;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:hover:not(:disabled),
body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:hover:not(:disabled) {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.18);
  border-color: var(--mt-accent-primary, var(--mt-coral));
  transform: translateY(-1px);
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:active:not(:disabled),
body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:active:not(:disabled) {
  transform: translateY(1.5px);
  box-shadow: none;
}

/* Daylight tables/toolviews inside slate bubble */
body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table,
body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] [data-slot="tool.call.toolview"] {
  --dsw-alias-label-primary: #2D3748;
  --dsw-alias-label-secondary: #5A6B80;
  --dsw-alias-label-tertiary: #7B8CA3;
  --dsw-alias-border-l2: #DCE5EC;
  --dsw-alias-bg-layer-1: #F3F7F8;
  color: #2D3748;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table {
  background: #FFFFFF;
  border: 1px solid #D5E2EE;
  box-shadow: 0 3px 10px rgba(15, 23, 42, 0.14);
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th {
  background: #EDF3F9;
  color: #2D3748;
  border-bottom: 1.5px solid #D5E2EE;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table td {
  color: #2D3748;
  border-top: 1px solid #E6EEF5;
  border-bottom: none;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:first-child td {
  border-top: none;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:nth-child(even) td {
  background: #F8FBFD;
}

@media (hover: hover) and (pointer: fine) {
  body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:hover td {
    background: #EFF6FC;
  }
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table :not(pre) > code,
body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] [data-slot="tool.call.toolview"] :not(pre) > code {
  background: #EEF3F7;
  border-color: #DCE5EC;
  color: #2D3748;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table a,
body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] [data-slot="tool.call.toolview"] a {
  color: #3170B8;
}

/* Schale Night tables/toolviews inside slate bubble (ergonomic dark surface, never blinding white) */
body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table,
body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] [data-slot="tool.call.toolview"] {
  --dsw-alias-label-primary: #EAF0F8;
  --dsw-alias-label-secondary: #B7C5D8;
  --dsw-alias-label-tertiary: #8798B0;
  --dsw-alias-border-l2: #2E3D52;
  --dsw-alias-bg-layer-1: #1E2736;
  color: #EAF0F8;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table {
  background: #1A2332;
  border: 1px solid #2E3D52;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.34);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th {
  background: #233044;
  color: #EAF0F8;
  border-bottom: 1.5px solid #33455E;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table td {
  color: #EAF0F8;
  border-top: 1px solid #27354A;
  border-bottom: none;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:first-child td {
  border-top: none;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:nth-child(even) td {
  background: rgba(255, 255, 255, 0.025);
}

@media (hover: hover) and (pointer: fine) {
  body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:hover td {
    background: rgba(90, 200, 216, 0.08);
  }
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] [data-variant="think"] {
  color: var(--mt-text-primary);
}

/* Clean Card Student Bubble ([data-mt-assistant-bubble="clean-card"]) */
body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] {
  background: var(--mt-clean-card-bg);
  color: var(--mt-text-primary);
  border: 1.5px solid var(--mt-clean-card-border);
  box-shadow: var(--mt-cel-bubble-shadow);
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"])[data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] :not(pre) > code {
  background: #EDF5FC;
  border: 1px solid #D3E4F5;
  color: #2B5B8A;
  padding: 1px 6px;
  border-radius: 6px;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] :not(pre) > code {
  background: #253348;
  border: 1px solid #384D6B;
  color: #C7E1FA;
  padding: 1px 6px;
  border-radius: 6px;
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] blockquote {
  border-left: 3px solid var(--mt-accent-primary, var(--mt-sky));
  background: var(--mt-subtle-bg);
  color: var(--mt-text-secondary);
}

/* Clean Card tables (Daylight & Schale Night) */
body[data-dsh-momotalk]:not([data-mt-theme="schale-night"])[data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table {
  background: #FFFFFF;
  border: 1px solid #D5E2EE;
  box-shadow: 0 2px 6px rgba(76, 91, 112, 0.08);
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"])[data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th {
  background: #F1F6FB;
  color: #2D3748;
  border-bottom: 1.5px solid #D5E2EE;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"])[data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table td {
  color: #2D3748;
  border-top: 1px solid #E6EEF5;
  border-bottom: none;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"])[data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:first-child td {
  border-top: none;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"])[data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:nth-child(even) td {
  background: #F9FCFE;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table {
  background: #151E2C;
  border: 1px solid #2E3D52;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.28);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th {
  background: #1F2B3E;
  color: #EAF0F8;
  border-bottom: 1.5px solid #33455E;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table td {
  color: #EAF0F8;
  border-top: 1px solid #27354A;
  border-bottom: none;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:first-child td {
  border-top: none;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table tbody tr:nth-child(even) td {
  background: rgba(255, 255, 255, 0.025);
}

/* Tactical Code Blocks (ARCHIVE // CODE) inside Clean Card Bubble */
body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre {
  background: #F6FAFD;
  color: #243042;
  border-radius: 9px;
  border: 1.5px solid var(--mt-border-strong);
  border-left: 3px solid var(--mt-accent-primary, var(--mt-sky));
  box-shadow: 0 3px 0 rgba(76, 91, 112, 0.10);
  overflow-x: auto;
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) {
  background: #F6FAFD;
  border: 1.5px solid var(--mt-border-strong);
  border-radius: 10px;
  box-shadow: 0 3px 0 rgba(76, 91, 112, 0.11);
  overflow: hidden;
  margin: 10px 0;
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > pre {
  border: 0;
  border-radius: 0;
  box-shadow: none;
  margin: 0;
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) {
  background: #EAF1F7;
  border-bottom: 1.5px solid var(--mt-border);
  border-left: 3px solid var(--mt-accent-primary, var(--mt-sky));
  color: var(--mt-text-secondary);
  font-family: var(--mt-font-mono);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.04em;
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button,
body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button {
  color: var(--mt-text-secondary);
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border-strong);
  border-radius: var(--mt-radius-sm);
  box-shadow: 0 1.5px 0 rgba(76, 91, 112, 0.12);
  font-family: var(--mt-font-mono);
  font-size: 11px;
  font-weight: 600;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:hover:not(:disabled),
body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:hover:not(:disabled) {
  color: var(--mt-accent-strong, var(--mt-sky));
  background: var(--mt-accent-soft, var(--mt-subtle-bg));
  border-color: var(--mt-accent-primary, var(--mt-sky));
  transform: translateY(-1px);
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:active:not(:disabled),
body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:active:not(:disabled) {
  transform: translateY(1.5px);
  box-shadow: none;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre {
  background: #121822;
  color: #E2ECF8;
  border-color: #33455E;
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.42);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) {
  background: #121822;
  border-color: #33455E;
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.44);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) {
  background: #1C2636;
  border-bottom-color: #2E3D52;
  color: #C2D2E4;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button,
body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button {
  color: #C2D2E4;
  background: rgba(255, 255, 255, 0.08);
  border-color: rgba(148, 176, 218, 0.24);
  box-shadow: 0 1.5px 0 rgba(0, 0, 0, 0.44);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:hover:not(:disabled),
body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:hover:not(:disabled) {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.16);
  border-color: var(--mt-accent-primary, var(--mt-sky));
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] hr {
  border: 0;
  border-top: 1px solid var(--mt-clean-card-border);
  margin: 10px 0;
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"]:is([data-mt-turn-group="first"], [data-mt-turn-group="solo"])::after {
  content: "";
  position: absolute;
  left: -13.5px;
  top: 10.5px;
  width: 0;
  height: 0;
  border: 6.5px solid transparent;
  border-right-color: var(--mt-clean-card-border);
  pointer-events: none;
}

body[data-dsh-momotalk][data-mt-assistant-bubble="clean-card"] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"]:is([data-mt-turn-group="first"], [data-mt-turn-group="solo"])::before {
  content: "";
  position: absolute;
  left: -11px;
  top: 11px;
  width: 0;
  height: 0;
  border: 6px solid transparent;
  border-right-color: var(--mt-clean-card-bg);
  z-index: 1;
  pointer-events: none;
}

/* Consecutive middle/last turns omit tail triangles */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"]:is([data-mt-turn-group="middle"], [data-mt-turn-group="last"])::before,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"]:is([data-mt-turn-group="middle"], [data-mt-turn-group="last"])::after {
  display: none;
}

/* ==========================================================================
   ASSISTANT MESSAGE ACTION ROW (turn-tail), TELEMETRY & RUNNING TYPING PILL
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-tail"] {
  padding-left: 56px;
  box-sizing: border-box;
  margin-top: 6px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-tail"] button {
  color: var(--mt-text-tertiary);
  border-radius: var(--mt-radius-sm);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-tail"] button:hover:not(:disabled) {
  background: var(--mt-selected-bg);
  color: var(--mt-coral-strong);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-turn-usage-details] {
  font-variant-numeric: tabular-nums;
  font-size: 11.5px;
  color: var(--mt-text-tertiary);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running] {
  display: flex;
  flex-direction: row;
  align-items: center;
  justify-content: center;
  align-self: center;
  gap: 8px;
  margin: 10px auto 4px;
  padding: 6px 15px;
  border-radius: 999px;
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-accent-border, var(--mt-border-strong));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
  font-size: 12px;
  font-weight: 700;
  line-height: 18px;
  font-variant-numeric: tabular-nums;
  width: fit-content;
  max-width: calc(100% - 32px);
  box-sizing: border-box;
  box-shadow: 0 2px 0 var(--mt-accent-cel, rgba(74, 138, 202, 0.16)), var(--mt-shadow-card);
  opacity: 1;
  transform: translateY(0) scale(1);
  transition: opacity 180ms var(--mt-ease-out), transform 180ms var(--mt-ease-out), visibility 180ms step-start;
}

@starting-style {
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running]:not([data-holding]) {
    opacity: 0;
    transform: translateY(6px) scale(0.96);
  }
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-tail"] + [data-chat-running] {
  display: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running][data-holding] {
  visibility: hidden;
  opacity: 0;
  transform: translateY(6px) scale(0.96);
  pointer-events: none;
  transition: opacity 160ms var(--mt-ease-out), transform 160ms var(--mt-ease-out), visibility 160ms step-end;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running]::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--mt-accent-primary, var(--mt-coral));
  flex: none;
  box-shadow: 0 0 0 2.5px var(--mt-accent-soft, var(--mt-coral-soft));
  animation: mt-status-pulse 1.8s var(--mt-ease-standard) infinite;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running] > span[aria-hidden="true"]:empty {
  display: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running] > span:last-child {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-top: 0;
  height: auto;
  min-height: 18px;
}

/* ==========================================================================
   CENTERED PILL DATE / TURN DIVIDERS
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="inherited-history"] [role="separator"] {
  gap: 10px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="inherited-history"] [role="separator"] > span:nth-child(2) {
  padding: 2px 12px;
  border-radius: 999px;
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border);
  color: var(--mt-text-tertiary);
  font-size: 11px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-trigger"] {
  display: flex;
  justify-content: center;
  margin: 8px 0;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-trigger"] > [data-slot="conversation.chat.node"] {
  display: inline-flex;
  align-items: center;
  padding: 2px 12px;
  border-radius: 999px;
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border);
  color: var(--mt-text-tertiary);
  font-size: 11px;
}

/* ==========================================================================
   SCHALE TECHNICAL CARDS (ReasoningRow, ToolCallTree & Step Process)
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-variant="think"] {
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border);
  border-left: 3px solid var(--mt-accent-primary, var(--mt-sky));
  border-radius: 8px;
  padding: 5px 12px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 2px 0 var(--mt-accent-cel, rgba(74, 138, 202, 0.14));
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-variant="think"] {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 2px 0 var(--mt-accent-cel, rgba(6, 10, 18, 0.50));
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-variant="think"] button {
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="tool-call"] > [data-slot="conversation.chat.node"]:not(:empty) {
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border);
  border-left: 3px solid var(--mt-accent-strong, var(--mt-rail-bg));
  border-radius: 8px;
  padding: 7px 12px;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.72), 0 2px 0 rgba(76, 91, 112, 0.12);
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-chat-flow-kind="tool-call"] > [data-slot="conversation.chat.node"]:not(:empty) {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.06), 0 2px 0 rgba(0, 0, 0, 0.40);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-process"]:not([data-step-process] *) {
  padding-left: 56px;
  margin-top: 8px;
  margin-bottom: 4px;
  box-sizing: border-box;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-process"] button[data-process-activity] {
  border-radius: 999px;
  padding: 2px 11px;
  font-family: var(--mt-font-mono);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.02em;
  font-variant-numeric: tabular-nums;
  color: var(--mt-text-secondary);
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-clean-card-border);
  box-shadow: 0 1.5px 0 rgba(76, 91, 112, 0.10);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-process"] button[data-process-activity]:hover:not(:disabled) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-selected-border));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-step-process]:not([data-mt-process-active="true"]) {
  background: transparent;
  border: none;
  padding: 0;
  margin: 0;
  box-shadow: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-step-process][data-mt-process-active="true"] {
  margin-left: 56px;
  margin-top: 6px;
  margin-bottom: 6px;
  max-width: min(calc(100% - 56px), 760px);
  box-sizing: border-box;
  background: var(--mt-subtle-bg);
  border: 1.5px solid var(--mt-accent-border, var(--mt-border));
  border-left: 3px solid var(--mt-accent-primary, var(--mt-sky));
  border-radius: 10px;
  padding: 7px 12px;
  box-shadow: 0 2px 0 var(--mt-accent-cel, rgba(74, 138, 202, 0.14));
  font-variant-numeric: tabular-nums;
}

/* ==========================================================================
   MOMOTALK REPLY BOX (Question & Approval Composer Takeovers)
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] [data-question-key] > section {
  background: var(--mt-reply-bg);
  border: 1.5px solid var(--mt-reply-border);
  border-radius: var(--mt-radius-lg);
  box-shadow: 0 3px 0 rgba(76, 91, 112, 0.12), var(--mt-shadow-popover);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] [data-question-key] > section > header {
  background: var(--mt-reply-bg);
  border-bottom: 1px solid var(--mt-reply-border);
  border-left: 3px solid var(--mt-accent-primary, var(--mt-rail-bg));
  padding: 12px 16px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] [data-question-key] > section > header::before {
  content: "Reply";
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  background: var(--mt-rail-bg);
  color: #FFFFFF;
  font-size: 10.5px;
  font-weight: 700;
  line-height: 16px;
  margin-right: 8px;
  flex: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] [data-question-key] [data-option-row] {
  border: 1.5px solid var(--mt-border);
  background: var(--mt-card-bg);
  border-radius: var(--mt-radius-md);
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.08), var(--mt-shadow-choice);
  margin-bottom: 6px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] [data-question-key] [data-option-row]:has([aria-checked="true"]) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-coral));
}

/* Scope approval takeover styling only to containers with action buttons (exclude hero, composer, question, plan, stat & dock) */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > div:not([data-composer-card]):not(:has([data-composer-card])):not([data-mt-part="hero-shell"]):not(:has([data-mt-part="hero-shell"])):not([data-question-key]):not(:has([data-question-key])):not([data-plan-review-key]):not(:has([data-plan-review-key])):not([data-composer-stat]):not(:has([data-composer-stat])):not([data-slot="conversation.input.dock"]):not(:has([data-slot="conversation.input.dock"])):has(button) > div:first-child {
  background: var(--mt-reply-bg);
  border: 1.5px solid var(--mt-reply-border);
  border-left: 3px solid var(--mt-accent-primary, var(--mt-rail-bg));
  border-radius: var(--mt-radius-lg);
  box-shadow: 0 3px 0 rgba(76, 91, 112, 0.12), var(--mt-shadow-popover);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > div:not([data-composer-card]):not(:has([data-composer-card])):not([data-mt-part="hero-shell"]):not(:has([data-mt-part="hero-shell"])):not([data-question-key]):not(:has([data-question-key])):not([data-plan-review-key]):not(:has([data-plan-review-key])):not([data-composer-stat]):not(:has([data-composer-stat])):not([data-slot="conversation.input.dock"]):not(:has([data-slot="conversation.input.dock"])):has(button) > div:first-child button {
  border-radius: var(--mt-radius-md);
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.12), var(--mt-shadow-choice);
}

/* ==========================================================================
   PINK "羁绊剧情 / RELATIONSHIP EVENT" CARDS (Plan & Workflow Cards)
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section {
  background: var(--mt-event-bg);
  border: 1.5px solid var(--mt-event-border);
  border-left: 4px solid var(--mt-event-accent);
  border-radius: var(--mt-radius-lg);
  box-shadow: 0 3px 0 rgba(251, 144, 167, 0.28), var(--mt-shadow-popover);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-plan-review-key] > section {
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.44), var(--mt-shadow-popover);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section > div:first-child {
  background: var(--mt-header-bg);
  color: #FFFFFF;
  font-weight: 700;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section > div:first-child::before {
  content: "RELATIONSHIP // PLAN";
  display: inline-flex;
  align-items: center;
  padding: 2px 9px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.22);
  border: 1px solid rgba(255, 255, 255, 0.54);
  color: #FFFFFF;
  font-family: var(--mt-font-mono);
  font-size: 9.5px;
  font-weight: 800;
  letter-spacing: 0.07em;
  line-height: 15px;
  box-shadow: 0 2px 0 rgba(45, 55, 72, 0.16);
  margin-right: 8px;
  flex: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section > div:last-child button {
  border-radius: var(--mt-radius-md);
  border: 1.5px solid var(--mt-event-border);
  font-weight: 700;
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.14);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section > div:last-child button:last-child {
  background: var(--mt-coral);
  border-color: var(--mt-coral-strong);
  color: #FFFFFF;
  font-weight: 700;
  border-radius: var(--mt-radius-md);
  box-shadow: 0 2px 0 #D96480;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section > div:last-child button:last-child:hover:not(:disabled) {
  background: var(--mt-coral-strong);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-artifacts] [data-plan-card] {
  background: var(--mt-event-bg);
  border: 1.5px solid var(--mt-event-border);
  border-left: 4px solid var(--mt-event-accent);
  border-radius: var(--mt-radius-md);
  color: var(--mt-text-primary);
  box-shadow: 0 3px 0 rgba(251, 144, 167, 0.24);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-plan-artifacts] [data-plan-card] {
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.38);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-artifacts] [data-plan-card] > span:last-child {
  background: var(--mt-coral);
  border: 1px solid var(--mt-coral-strong);
  color: #FFFFFF;
  font-weight: 700;
  border-radius: 5px;
  box-shadow: 0 2px 0 #D96480;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-artifacts] [data-plan-card]:hover {
  background: var(--dsw-specific-bubble-highlight);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-workflow-run] {
  background: var(--mt-event-bg);
  border: 1.5px solid var(--mt-event-border);
  border-left: 4px solid var(--mt-event-accent);
  border-radius: var(--mt-radius-md);
  padding: 9px 13px;
  box-shadow: 0 3px 0 rgba(251, 144, 167, 0.22);
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-workflow-run] {
  box-shadow: 0 3px 0 rgba(0, 0, 0, 0.38);
}

/* ==========================================================================
   SCROLL-TO-BOTTOM FLOATING BUTTON
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-conversation-scroll] + button,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > button[aria-label] {
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  border: 1.5px solid var(--mt-border-strong);
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.14), var(--mt-shadow-choice);
  opacity: 1;
  transition: opacity 180ms var(--mt-ease-out), background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform 180ms var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}

@starting-style {
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-conversation-scroll] + button,
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > button[aria-label] {
    opacity: 0;
    transform: translateY(6px) scale(0.95);
  }
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-conversation-scroll] + button:hover:not(:disabled),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > button[aria-label]:hover:not(:disabled) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}
`;
