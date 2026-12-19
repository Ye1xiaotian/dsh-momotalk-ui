window.__ModuleLoader__.load({
	id: "dsh-momotalk-ui",
	factory: (require) => {
		var module = { exports: {} };
		var exports = module.exports;
		Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
		let react = require("react");
		let react_dom_client = require("react-dom/client");
		let react_jsx_runtime = require("react/jsx-runtime");
		//#region src/shared/types.ts
		const PACKAGE_NAME = "dsh-momotalk-ui";
		const SKIN_ID = "momotalk";
		const BODY_ATTR = "data-dsh-momotalk";
		const QUIET_ATTR = "data-dsh-momotalk-quiet";
		const API_BASE = "dsh-momotalk-ui/api";
		const DEFAULT_CONFIG = {
			enabled: true,
			themeMode: "daylight",
			railMode: "rail",
			assistantBubble: "classic-slate",
			userBubble: "sky",
			showBio: true,
			showClubTag: true
		};
		//#endregion
		//#region src/shared/brand-svg.ts
		/**
		* MomoTalk x DeepSeek Harness custom mark:
		* Rounded MomoTalk speech-bubble / peach-heart silhouette containing
		* a friendly minimalist DeepSeek whale motif in crisp vector geometry.
		*/
		const MOMOTALK_DSH_MARK_SVG = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" fill="none" aria-hidden="true">
  <path d="M16 3.5C8.54 3.5 3 8.48 3 15.1c0 3.36 1.54 6.32 4.1 8.38-.2 1.78-.86 3.44-1.94 4.72-.22.26.02.66.35.58 2.28-.56 4.35-1.56 5.98-2.86 1.42.44 2.94.68 4.51.68 7.46 0 13-4.98 13-11.5S23.46 3.5 16 3.5Z" fill="currentColor" fill-opacity="0.22" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round"/>
  <path d="M9.6 16.4c0-3.45 2.75-6.1 6.45-6.1 3.1 0 5.55 1.8 6.18 4.45.28 1.15 1.38 1.32 2.24.75.46-.3.98-.12 1.04.42.16 1.45-.58 2.96-1.88 3.68-.62.34-1.18.88-1.88 1.48-1.45 1.24-3.45 1.82-5.7 1.82-3.78 0-6.45-2.62-6.45-6.5Z" fill="currentColor"/>
  <path d="M12.5 14.35c.85-.82 2.08-.82 2.93 0 .85-.82 2.08-.82 2.93 0 .74.71.74 1.87 0 2.58l-2.93 2.8-2.93-2.8a1.83 1.83 0 0 1 0-2.58Z" fill="#FB90A7"/>
  <circle cx="19.35" cy="14.55" r="0.95" fill="#FB90A7"/>
</svg>`;
		//#endregion
		//#region src/client/runtime/chat-grouper.ts
		const STUDENT_HEADER_CLASS = "mt-student-header";
		const TURN_GROUP_ATTR = "data-mt-turn-group";
		const USER_GROUP_ATTR = "data-mt-user-group";
		const BUBBLE_HOST_ATTR = "data-mt-bubble-host";
		const PROCESS_ACTIVE_ATTR = "data-mt-process-active";
		const FALLBACK_PERSONA_KEY = "workspace:__schale__";
		const ENTER_ATTR = "data-mt-enter";
		const ENTER_FALLBACK_MS = 600;
		/**
		* Decide which flow nodes are genuinely new messages appended at the tail.
		* Anything else (initial load, session switch, history prepend, bulk replace) returns [].
		*/
		function pickEnteringNodes(nodes, seen, prevCount, maxBatch = 3) {
			let lastSeenIdx = -1;
			for (let i = nodes.length - 1; i >= 0; i -= 1) if (seen.has(nodes[i])) {
				lastSeenIdx = i;
				break;
			}
			const tail = nodes.slice(lastSeenIdx + 1).filter((n) => !seen.has(n));
			if (lastSeenIdx < 0 && prevCount !== 0) return [];
			if (tail.length < 1 || tail.length > maxBatch) return [];
			return tail;
		}
		const enterState = {
			flow: null,
			seen: /* @__PURE__ */ new WeakSet(),
			prevCount: 0
		};
		const enterCleanups = /* @__PURE__ */ new Set();
		let prevTurnGroup = /* @__PURE__ */ new Set();
		let prevUserGroup = /* @__PURE__ */ new Set();
		let prevBubbleHost = /* @__PURE__ */ new Set();
		function stampEnter(node) {
			node.setAttribute(ENTER_ATTR, "");
			let done = false;
			let timerId = null;
			const finish = () => {
				if (done) return;
				done = true;
				if (timerId !== null) {
					clearTimeout(timerId);
					timerId = null;
				}
				enterCleanups.delete(finish);
				node.removeEventListener("animationend", onEnd);
				node.removeAttribute(ENTER_ATTR);
			};
			const onEnd = (event) => {
				if (event.target === node) finish();
			};
			enterCleanups.add(finish);
			node.addEventListener("animationend", onEnd);
			timerId = setTimeout(finish, ENTER_FALLBACK_MS);
		}
		function isStudentResponseNode(el) {
			return el.getAttribute("data-chat-flow-kind") === "assistant-step" && el.getAttribute("data-chat-group-part") !== "reasoning" && el.getAttribute("data-turn-process-hidden") !== "true";
		}
		function isSenseiNode(el) {
			if (el.getAttribute("data-turn-process-hidden") === "true") return false;
			const kind = el.getAttribute("data-chat-flow-kind");
			return kind === "user" || kind === "steering";
		}
		function isTransparentTurnScaffold(el) {
			if (el.getAttribute("data-turn-process-hidden") === "true") return true;
			return el.getAttribute("data-chat-flow-kind") === "turn-process";
		}
		function removeStudentHeader(el) {
			const existing = el.querySelector(`:scope > .${STUDENT_HEADER_CLASS}[${QUIET_ATTR}]`);
			if (existing) existing.remove();
		}
		function resolveAssistantBubbleHost(node) {
			return node.querySelector("[data-slot=\"conversation.chat.node\"] > div") ?? node.querySelector(`:scope > div:not([data-dsh-momotalk-quiet])`);
		}
		function ensureStudentHeader(el, avatarUri, displayName, clubTag) {
			let header = el.querySelector(`:scope > .${STUDENT_HEADER_CLASS}[${QUIET_ATTR}]`);
			let avatarEl;
			let nameEl;
			let clubEl;
			if (!header) {
				header = document.createElement("div");
				header.className = STUDENT_HEADER_CLASS;
				header.setAttribute(QUIET_ATTR, "true");
				avatarEl = document.createElement("img");
				avatarEl.className = "mt-student-avatar";
				avatarEl.alt = "";
				avatarEl.decoding = "async";
				avatarEl.setAttribute("aria-hidden", "true");
				avatarEl.width = 42;
				avatarEl.height = 42;
				const labelRow = document.createElement("div");
				labelRow.className = "mt-student-identity";
				nameEl = document.createElement("span");
				nameEl.className = "mt-student-name";
				clubEl = document.createElement("span");
				clubEl.className = "mt-student-club";
				labelRow.append(nameEl, clubEl);
				header.append(avatarEl, labelRow);
				el.prepend(header);
			} else {
				avatarEl = header.querySelector(".mt-student-avatar");
				nameEl = header.querySelector(".mt-student-name");
				clubEl = header.querySelector(".mt-student-club");
			}
			if (avatarEl && avatarEl.getAttribute("src") !== avatarUri) avatarEl.setAttribute("src", avatarUri);
			if (nameEl && nameEl.textContent !== displayName) nameEl.textContent = displayName;
			if (clubEl) {
				if (clubEl.textContent !== clubTag) clubEl.textContent = clubTag;
				const hidden = clubTag.length === 0;
				if (clubEl.hidden !== hidden) clubEl.hidden = hidden;
			}
		}
		function setAttrIfChanged(el, attr, value) {
			if (el.getAttribute(attr) !== value) el.setAttribute(attr, value);
		}
		function isHiddenWithin(el, boundary) {
			let cursor = el;
			while (cursor) {
				if (cursor.hasAttribute("hidden") || cursor.getAttribute("data-turn-process-hidden") === "true" || cursor.getAttribute("aria-hidden") === "true") return true;
				if (cursor === boundary) break;
				cursor = cursor.parentElement;
			}
			return false;
		}
		function hasVisibleProcessContent(processEl, boundary) {
			if (processEl.hasAttribute("hidden") || processEl.getAttribute("data-turn-process-hidden") === "true" || isHiddenWithin(processEl, boundary)) return false;
			for (const btn of processEl.querySelectorAll("button[data-process-activity]")) {
				if (isHiddenWithin(btn, processEl)) continue;
				if (btn.childNodes.length > 0) return true;
			}
			for (const member of processEl.querySelectorAll("[data-chat-flow-kind], [data-turn-process-member]")) if (!isHiddenWithin(member, processEl)) return true;
			for (const body of processEl.querySelectorAll("[data-step-process-body]")) {
				if (isHiddenWithin(body, processEl)) continue;
				for (const child of Array.from(body.children)) if (!isHiddenWithin(child, body) && child.childNodes.length > 0) return true;
			}
			return false;
		}
		function groupChatMessages(store) {
			if (typeof document === "undefined") return;
			const chatFlow = document.querySelector("[data-slot=\"main.conversation\"] [data-chat-flow]") ?? document.querySelector("[data-chat-flow]");
			if (!(chatFlow instanceof HTMLElement)) return;
			const claimedTurnGroup = /* @__PURE__ */ new Set();
			const claimedUserGroup = /* @__PURE__ */ new Set();
			let enteringNodes = [];
			const claimedBubbleHost = /* @__PURE__ */ new Set();
			const flowNodes = Array.from(chatFlow.querySelectorAll("[data-chat-flow-kind]")).filter((node) => node.parentElement?.closest("[data-chat-flow-kind]") === null);
			if (enterState.flow !== chatFlow) {
				enterState.flow = chatFlow;
				enterState.seen = /* @__PURE__ */ new WeakSet();
				prevTurnGroup.clear();
				prevUserGroup.clear();
				prevBubbleHost.clear();
			} else enteringNodes = pickEnteringNodes(flowNodes, enterState.seen, enterState.prevCount);
			for (const node of flowNodes) enterState.seen.add(node);
			enterState.prevCount = flowNodes.length;
			for (const node of enteringNodes) if (!node.hasAttribute(ENTER_ATTR)) stampEnter(node);
			const runs = [];
			let currentRun = [];
			const userRuns = [];
			let currentUserRun = [];
			for (const node of flowNodes) {
				if (node.closest("[data-step-process]") !== null) {
					if (node.getAttribute("data-turn-process-hidden") !== "true") {
						if (currentRun.length > 0) {
							runs.push(currentRun);
							currentRun = [];
						}
						if (currentUserRun.length > 0) {
							userRuns.push(currentUserRun);
							currentUserRun = [];
						}
					}
					removeStudentHeader(node);
					continue;
				}
				if (isStudentResponseNode(node)) {
					if (currentUserRun.length > 0) {
						userRuns.push(currentUserRun);
						currentUserRun = [];
					}
					currentRun.push(node);
					continue;
				}
				if (isSenseiNode(node)) {
					if (currentRun.length > 0) {
						runs.push(currentRun);
						currentRun = [];
					}
					removeStudentHeader(node);
					currentUserRun.push(node);
					continue;
				}
				if (isTransparentTurnScaffold(node)) {
					if (currentUserRun.length > 0 && node.getAttribute("data-turn-process-hidden") !== "true") {
						userRuns.push(currentUserRun);
						currentUserRun = [];
					}
					removeStudentHeader(node);
					continue;
				}
				if (currentRun.length > 0) {
					runs.push(currentRun);
					currentRun = [];
				}
				if (currentUserRun.length > 0) {
					userRuns.push(currentUserRun);
					currentUserRun = [];
				}
				removeStudentHeader(node);
			}
			if (currentRun.length > 0) runs.push(currentRun);
			if (currentUserRun.length > 0) userRuns.push(currentUserRun);
			const snapshot = store.getSnapshot();
			const activeKey = snapshot.activeWorkspaceKey;
			const personaKey = activeKey ?? FALLBACK_PERSONA_KEY;
			const profile = activeKey ? snapshot.characters[activeKey] : void 0;
			const known = activeKey ? snapshot.knownWorkspaces.find((item) => item.workspaceKey === activeKey) : void 0;
			const displayName = profile?.displayName?.trim() || known?.label || store.getDefaultDisplayName(personaKey);
			const clubTag = snapshot.config.showClubTag ? profile?.clubTag?.trim() ?? "" : "";
			const avatarUri = profile?.avatarDataUrl || store.getAvatarDataUri(personaKey, displayName, profile?.accentColor, profile?.patternIndex);
			for (const run of runs) {
				const len = run.length;
				for (let i = 0; i < len; i += 1) {
					const node = run[i];
					const pos = len === 1 ? "solo" : i === 0 ? "first" : i === len - 1 ? "last" : "middle";
					setAttrIfChanged(node, TURN_GROUP_ATTR, pos);
					setAttrIfChanged(node, BUBBLE_HOST_ATTR, "assistant");
					claimedTurnGroup.add(node);
					claimedBubbleHost.add(node);
					const bubbleHost = resolveAssistantBubbleHost(node);
					if (bubbleHost) {
						setAttrIfChanged(bubbleHost, TURN_GROUP_ATTR, pos);
						setAttrIfChanged(bubbleHost, BUBBLE_HOST_ATTR, "assistant");
						claimedTurnGroup.add(bubbleHost);
						claimedBubbleHost.add(bubbleHost);
					}
					if (pos === "solo" || pos === "first") ensureStudentHeader(node, avatarUri, displayName, clubTag);
					else removeStudentHeader(node);
				}
			}
			for (const run of userRuns) {
				const len = run.length;
				for (let i = 0; i < len; i += 1) {
					const pos = len === 1 ? "solo" : i === 0 ? "first" : i === len - 1 ? "last" : "middle";
					setAttrIfChanged(run[i], USER_GROUP_ATTR, pos);
					claimedUserGroup.add(run[i]);
					const bubbles = run[i].querySelectorAll("[data-message-bubble]");
					for (const bubble of bubbles) {
						setAttrIfChanged(bubble, USER_GROUP_ATTR, pos);
						claimedUserGroup.add(bubble);
					}
				}
			}
			const userBubbles = chatFlow.querySelectorAll("[data-message-bubble]");
			for (const bubble of userBubbles) {
				setAttrIfChanged(bubble, BUBBLE_HOST_ATTR, "user");
				claimedBubbleHost.add(bubble);
			}
			for (const el of prevTurnGroup) if (!claimedTurnGroup.has(el)) el.removeAttribute(TURN_GROUP_ATTR);
			for (const el of prevUserGroup) if (!claimedUserGroup.has(el)) el.removeAttribute(USER_GROUP_ATTR);
			for (const el of prevBubbleHost) if (!claimedBubbleHost.has(el)) el.removeAttribute(BUBBLE_HOST_ATTR);
			prevTurnGroup = claimedTurnGroup;
			prevUserGroup = claimedUserGroup;
			prevBubbleHost = claimedBubbleHost;
			for (const processEl of chatFlow.querySelectorAll("[data-step-process]")) if (hasVisibleProcessContent(processEl, chatFlow)) setAttrIfChanged(processEl, PROCESS_ACTIVE_ATTR, "true");
			else if (processEl.hasAttribute(PROCESS_ACTIVE_ATTR)) processEl.removeAttribute(PROCESS_ACTIVE_ATTR);
		}
		function cleanupChatGrouping() {
			if (typeof document === "undefined") return;
			for (const finish of Array.from(enterCleanups)) finish();
			enterState.flow = null;
			enterState.seen = /* @__PURE__ */ new WeakSet();
			enterState.prevCount = 0;
			prevTurnGroup.clear();
			prevUserGroup.clear();
			prevBubbleHost.clear();
			for (const el of document.querySelectorAll(`[${ENTER_ATTR}]`)) el.removeAttribute(ENTER_ATTR);
			const headers = document.querySelectorAll(`.${STUDENT_HEADER_CLASS}[${QUIET_ATTR}]`);
			for (const header of headers) header.remove();
			const grouped = document.querySelectorAll(`[${TURN_GROUP_ATTR}]`);
			for (const el of grouped) el.removeAttribute(TURN_GROUP_ATTR);
			const userGrouped = document.querySelectorAll(`[${USER_GROUP_ATTR}]`);
			for (const el of userGrouped) el.removeAttribute(USER_GROUP_ATTR);
			const hosts = document.querySelectorAll(`[${BUBBLE_HOST_ATTR}]`);
			for (const el of hosts) el.removeAttribute(BUBBLE_HOST_ATTR);
			const activeProcesses = document.querySelectorAll(`[${PROCESS_ACTIVE_ATTR}]`);
			for (const el of activeProcesses) el.removeAttribute(PROCESS_ACTIVE_ATTR);
		}
		//#endregion
		//#region src/client/runtime/morse-loader.ts
		const LOADER_CLASS = "mt-morse-loader";
		const MIN_BOOT_VISIBLE_MS = 950;
		const FADE_OUT_MS = 300;
		const MORSE_SEQUENCE = [
			"dash",
			"dash",
			"gap",
			"dash",
			"dash",
			"dash",
			"gap",
			"dash",
			"dash",
			"gap",
			"dash",
			"dash",
			"dash"
		];
		function buildLoaderElement() {
			const root = document.createElement("div");
			root.className = LOADER_CLASS;
			root.setAttribute(QUIET_ATTR, "true");
			root.setAttribute("aria-hidden", "true");
			root.dataset.mtState = "loading";
			const track = document.createElement("div");
			track.className = "mt-morse-track";
			track.setAttribute("role", "progressbar");
			track.setAttribute("aria-label", "MomoTalk 正在连接夏莱终端");
			MORSE_SEQUENCE.forEach((kind, index) => {
				const seg = document.createElement("span");
				seg.className = "mt-morse-seg";
				seg.dataset.kind = kind;
				if (kind !== "gap") seg.style.animationDelay = `${index * 95}ms`;
				track.appendChild(seg);
			});
			const label = document.createElement("span");
			label.className = "mt-morse-label";
			label.textContent = "MOMOTALK";
			track.appendChild(label);
			root.appendChild(track);
			return root;
		}
		function createMorseLoader() {
			let el = null;
			let hideTimer = null;
			let removeTimer = null;
			let mountedAt = 0;
			const clearTimers = () => {
				if (hideTimer !== null) {
					clearTimeout(hideTimer);
					hideTimer = null;
				}
				if (removeTimer !== null) {
					clearTimeout(removeTimer);
					removeTimer = null;
				}
			};
			const removeNow = () => {
				clearTimers();
				if (el) {
					el.remove();
					el = null;
				}
				if (typeof document !== "undefined") for (const stale of document.querySelectorAll(`.${LOADER_CLASS}[${QUIET_ATTR}]`)) stale.remove();
			};
			const show = () => {
				if (typeof document === "undefined" || !document.body) return;
				clearTimers();
				if (!el || !el.isConnected) {
					el = buildLoaderElement();
					document.body.appendChild(el);
					mountedAt = Date.now();
				} else if (el.dataset.mtState !== "loading") el.dataset.mtState = "loading";
			};
			const scheduleHide = () => {
				if (!el || !el.isConnected) return;
				if (hideTimer !== null || el.dataset.mtState === "done") return;
				const elapsed = Date.now() - mountedAt;
				const waitMs = Math.max(0, MIN_BOOT_VISIBLE_MS - elapsed);
				hideTimer = setTimeout(() => {
					hideTimer = null;
					if (!el) return;
					el.dataset.mtState = "done";
					removeTimer = setTimeout(() => {
						removeTimer = null;
						removeNow();
					}, FADE_OUT_MS);
				}, waitMs);
			};
			const sync = (active, isLoading) => {
				if (!active) {
					removeNow();
					return;
				}
				if (isLoading) show();
				else scheduleHide();
			};
			const dispose = () => {
				removeNow();
			};
			return {
				sync,
				dispose
			};
		}
		//#endregion
		//#region src/client/runtime/workspace-decorator.ts
		const DECORATOR_CLASS = "mt-ws-decorator";
		const WORKSPACE_ROW_SELECTOR = "[data-row-key^=\"workspace:\"]";
		const SELECTED_SESSION_SELECTOR = "[data-row-key^=\"session:\"][aria-selected=\"true\"], [data-row-key^=\"session:\"][aria-current=\"page\"], [data-row-key^=\"session:\"][data-selected=\"true\"]";
		function extractWorkspaceLabel(row, fallback) {
			for (const child of Array.from(row.children)) {
				if (!(child instanceof HTMLElement)) continue;
				if (child.hasAttribute("data-dsh-momotalk-quiet")) continue;
				if (child.querySelector("button") !== null) continue;
				const text = child.textContent?.trim();
				if (text) return text;
			}
			return fallback;
		}
		function extractPathHint(row) {
			return (row.getAttribute("data-workspace-path") ?? row.getAttribute("title"))?.trim() || void 0;
		}
		function resolveActiveWorkspaceKeyFromDom(known) {
			const workspacesRoot = document.querySelector("[data-slot=\"sidebar.workspaces\"]") ?? document;
			let currentWorkspaceKey = null;
			const orderedRows = workspacesRoot.querySelectorAll("[data-row-key]");
			for (const row of orderedRows) {
				const key = row.getAttribute("data-row-key") ?? "";
				if (key.startsWith("workspace:")) {
					currentWorkspaceKey = key;
					continue;
				}
				if (key.startsWith("session:")) {
					if ((row.getAttribute("aria-selected") === "true" || row.getAttribute("aria-current") === "page" || row.getAttribute("data-selected") === "true" || row.querySelector("[aria-selected=\"true\"], [aria-current=\"page\"]") !== null) && currentWorkspaceKey) return currentWorkspaceKey;
				}
			}
			const selectedSession = workspacesRoot.querySelector(SELECTED_SESSION_SELECTOR);
			if (selectedSession) {
				let cursor = selectedSession.parentElement;
				while (cursor && cursor !== document.body) {
					const siblingRow = cursor.querySelector(`:scope > ${WORKSPACE_ROW_SELECTOR}`);
					if (siblingRow) {
						const key = siblingRow.getAttribute("data-row-key");
						if (key) return key;
					}
					cursor = cursor.parentElement;
				}
			}
			const chipText = (document.querySelector("[data-slot=\"main.conversation\"] [data-content-phase=\"hero\"], [data-content-phase=\"hero\"]")?.querySelector("button[aria-haspopup=\"menu\"]"))?.textContent?.trim();
			if (chipText) {
				const matched = known.find((item) => item.label === chipText);
				if (matched) return matched.workspaceKey;
			}
			return selectedSession ? void 0 : null;
		}
		function isWorkspaceSearchActive() {
			const input = document.querySelector("[data-slot=\"sidebar.workspaces\"] [data-sidebar-workspace-header] input");
			return input instanceof HTMLInputElement && input.value.trim().length > 0;
		}
		function ensureDecoratorElement(row, workspaceKey, displayName, clubTag, bio, avatarUri, onEdit) {
			let decorator = row.querySelector(`:scope > .${DECORATOR_CLASS}[${QUIET_ATTR}]`);
			let avatarEl;
			let nameEl;
			let clubEl;
			let bioEl;
			let editBtn;
			if (!decorator) {
				decorator = document.createElement("div");
				decorator.className = DECORATOR_CLASS;
				decorator.setAttribute(QUIET_ATTR, "true");
				const avatarWrap = document.createElement("span");
				avatarWrap.className = "mt-ws-avatar-wrap";
				avatarEl = document.createElement("img");
				avatarEl.className = "mt-ws-avatar";
				avatarEl.alt = "";
				avatarEl.decoding = "async";
				avatarEl.setAttribute("aria-hidden", "true");
				avatarEl.width = 32;
				avatarEl.height = 32;
				const statusDot = document.createElement("span");
				statusDot.className = "mt-ws-status-dot";
				statusDot.setAttribute("aria-hidden", "true");
				avatarWrap.append(avatarEl, statusDot);
				const metaEl = document.createElement("div");
				metaEl.className = "mt-ws-info";
				const topEl = document.createElement("div");
				topEl.className = "mt-ws-top";
				nameEl = document.createElement("span");
				nameEl.className = "mt-ws-name";
				clubEl = document.createElement("span");
				clubEl.className = "mt-ws-club";
				bioEl = document.createElement("div");
				bioEl.className = "mt-ws-bio";
				topEl.append(nameEl, clubEl);
				metaEl.append(topEl, bioEl);
				editBtn = document.createElement("button");
				editBtn.type = "button";
				editBtn.className = "mt-ws-edit-btn";
				editBtn.textContent = "✎";
				editBtn.title = "编辑角色设定";
				editBtn.setAttribute("aria-label", "编辑角色设定");
				const stopOnly = (event) => {
					event.stopPropagation();
				};
				editBtn.addEventListener("pointerdown", stopOnly);
				editBtn.addEventListener("mousedown", stopOnly);
				editBtn.addEventListener("click", (event) => {
					event.preventDefault();
					event.stopPropagation();
					const currentKey = decorator?.dataset.mtWorkspaceKey;
					if (currentKey) onEdit(currentKey);
				});
				decorator.append(avatarWrap, metaEl, editBtn);
				const actionsSpan = Array.from(row.children).find((child) => child instanceof HTMLElement && child.querySelector("button") !== null);
				if (actionsSpan) row.insertBefore(decorator, actionsSpan);
				else row.appendChild(decorator);
			} else {
				avatarEl = decorator.querySelector(".mt-ws-avatar");
				nameEl = decorator.querySelector(".mt-ws-name");
				clubEl = decorator.querySelector(".mt-ws-club");
				bioEl = decorator.querySelector(".mt-ws-bio");
				editBtn = decorator.querySelector(".mt-ws-edit-btn");
			}
			if (decorator.dataset.mtWorkspaceKey !== workspaceKey) decorator.dataset.mtWorkspaceKey = workspaceKey;
			if (avatarEl && avatarEl.getAttribute("src") !== avatarUri) avatarEl.setAttribute("src", avatarUri);
			if (nameEl && nameEl.textContent !== displayName) nameEl.textContent = displayName;
			if (clubEl) {
				if (clubEl.textContent !== clubTag) clubEl.textContent = clubTag;
				const hidden = clubTag.length === 0;
				if (clubEl.hidden !== hidden) clubEl.hidden = hidden;
			}
			if (bioEl) {
				if (bioEl.textContent !== bio) bioEl.textContent = bio;
				const hidden = bio.length === 0;
				if (bioEl.hidden !== hidden) bioEl.hidden = hidden;
			}
			if (editBtn) {
				const label = `编辑角色设定：${displayName}`;
				if (editBtn.getAttribute("aria-label") !== label) {
					editBtn.setAttribute("aria-label", label);
					editBtn.title = label;
				}
			}
		}
		let lastAnimatedWorkspaceKey = null;
		let prevOngoingKeys = /* @__PURE__ */ new Set();
		const unreadCompletedKeys = /* @__PURE__ */ new Set();
		const transientTimers = /* @__PURE__ */ new Set();
		const elementTimers = /* @__PURE__ */ new WeakMap();
		const transientRafs = /* @__PURE__ */ new Set();
		function triggerTransientAttr(el, attr, durationMs) {
			if (!(el instanceof HTMLElement)) return;
			const existingTimer = elementTimers.get(el);
			if (existingTimer !== void 0) {
				clearTimeout(existingTimer);
				transientTimers.delete(existingTimer);
				elementTimers.delete(el);
			}
			const apply = () => {
				if (!el.isConnected) return;
				el.setAttribute(attr, "true");
				const timer = setTimeout(() => {
					transientTimers.delete(timer);
					if (elementTimers.get(el) === timer) elementTimers.delete(el);
					if (el.getAttribute(attr) === "true") el.removeAttribute(attr);
				}, durationMs);
				transientTimers.add(timer);
				elementTimers.set(el, timer);
			};
			if (el.hasAttribute(attr)) {
				el.removeAttribute(attr);
				if (typeof requestAnimationFrame === "function") {
					const rafId = requestAnimationFrame(() => {
						transientRafs.delete(rafId);
						apply();
					});
					transientRafs.add(rafId);
					return;
				}
			}
			apply();
		}
		function collectOngoingWorkspaceKeys(container) {
			const ongoing = /* @__PURE__ */ new Set();
			let currentWorkspaceKey = null;
			const orderedRows = container.querySelectorAll("[data-row-key]");
			for (const row of orderedRows) {
				const key = row.getAttribute("data-row-key") ?? "";
				if (key.startsWith("workspace:")) {
					currentWorkspaceKey = key;
					if (row.getAttribute("data-state") === "ongoing") ongoing.add(key);
					continue;
				}
				if (key.startsWith("session:") && currentWorkspaceKey) {
					if (row.getAttribute("data-state") === "ongoing" || row.querySelector("[data-state=\"ongoing\"]") !== null) ongoing.add(currentWorkspaceKey);
				}
			}
			return ongoing;
		}
		function decorateWorkspaces(store) {
			if (typeof document === "undefined") return;
			const snapshot = store.getSnapshot();
			const container = document.querySelector("[data-slot=\"sidebar.workspaces\"]") ?? document;
			const rows = container.querySelectorAll(WORKSPACE_ROW_SELECTOR);
			const seenMap = /* @__PURE__ */ new Map();
			const claimedContainers = /* @__PURE__ */ new Set();
			for (const row of rows) {
				const workspaceKey = row.getAttribute("data-row-key");
				if (!workspaceKey) continue;
				const parent = row.parentElement;
				if (parent instanceof HTMLElement && parent !== document.body) {
					claimedContainers.add(parent);
					if (parent.getAttribute("data-mt-ws-container") !== "true") parent.setAttribute("data-mt-ws-container", "true");
				}
				const label = extractWorkspaceLabel(row, store.getDefaultDisplayName(workspaceKey));
				const pathHint = extractPathHint(row);
				if (!seenMap.has(workspaceKey)) seenMap.set(workspaceKey, {
					workspaceKey,
					label,
					...pathHint !== void 0 ? { pathHint } : {}
				});
				const profile = snapshot.characters[workspaceKey];
				const displayName = profile?.displayName?.trim() || label || store.getDefaultDisplayName(workspaceKey);
				ensureDecoratorElement(row, workspaceKey, displayName, snapshot.config.showClubTag ? profile?.clubTag?.trim() ?? "" : "", snapshot.config.showBio ? profile?.bio?.trim() || pathHint || "" : "", profile?.avatarDataUrl || store.getAvatarDataUri(workspaceKey, displayName, profile?.accentColor, profile?.patternIndex), store.openCharacterEditor);
			}
			let nextKnown = Array.from(seenMap.values());
			if (isWorkspaceSearchActive() || nextKnown.length === 0 && snapshot.knownWorkspaces.length > 0) {
				const merged = /* @__PURE__ */ new Map();
				for (const item of snapshot.knownWorkspaces) merged.set(item.workspaceKey, item);
				for (const item of nextKnown) merged.set(item.workspaceKey, item);
				nextKnown = Array.from(merged.values());
			}
			if (nextKnown.length > 0) store.setKnownWorkspaces(nextKnown);
			const activeKey = resolveActiveWorkspaceKeyFromDom(nextKnown.length > 0 ? nextKnown : snapshot.knownWorkspaces);
			const effectiveActiveKey = activeKey !== void 0 ? activeKey : snapshot.activeWorkspaceKey;
			const workspaceChanged = Boolean(effectiveActiveKey) && lastAnimatedWorkspaceKey !== null && effectiveActiveKey !== lastAnimatedWorkspaceKey;
			const ongoingKeys = collectOngoingWorkspaceKeys(container);
			if (effectiveActiveKey && document.querySelector("[data-slot=\"main.conversation\"] [data-chat-running]") !== null) ongoingKeys.add(effectiveActiveKey);
			for (const prevKey of prevOngoingKeys) if (!ongoingKeys.has(prevKey) && prevKey !== effectiveActiveKey) unreadCompletedKeys.add(prevKey);
			if (effectiveActiveKey) unreadCompletedKeys.delete(effectiveActiveKey);
			prevOngoingKeys = ongoingKeys;
			for (const row of rows) {
				const key = row.getAttribute("data-row-key");
				if (Boolean(effectiveActiveKey && key === effectiveActiveKey)) {
					if (row.getAttribute("data-mt-active") !== "true") row.setAttribute("data-mt-active", "true");
					if (workspaceChanged) triggerTransientAttr(row, "data-mt-ws-pop", 420);
				} else if (row.hasAttribute("data-mt-active")) row.removeAttribute("data-mt-active");
				if (key && ongoingKeys.has(key)) {
					if (row.getAttribute("data-mt-status") !== "ongoing") row.setAttribute("data-mt-status", "ongoing");
				} else if (key && unreadCompletedKeys.has(key)) {
					if (row.getAttribute("data-mt-status") !== "unread") row.setAttribute("data-mt-status", "unread");
				} else if (row.hasAttribute("data-mt-status")) row.removeAttribute("data-mt-status");
			}
			if (effectiveActiveKey) lastAnimatedWorkspaceKey = effectiveActiveKey;
			for (const el of container.querySelectorAll("[data-mt-ws-container]")) if (!(el instanceof HTMLElement) || !claimedContainers.has(el)) el.removeAttribute("data-mt-ws-container");
			if (activeKey !== void 0) store.setActiveWorkspaceKey(activeKey);
		}
		function cleanupWorkspaceDecorations() {
			lastAnimatedWorkspaceKey = null;
			prevOngoingKeys.clear();
			unreadCompletedKeys.clear();
			for (const timer of transientTimers) clearTimeout(timer);
			transientTimers.clear();
			if (typeof cancelAnimationFrame === "function") for (const rafId of transientRafs) cancelAnimationFrame(rafId);
			transientRafs.clear();
			if (typeof document === "undefined") return;
			const nodes = document.querySelectorAll(`.${DECORATOR_CLASS}[${QUIET_ATTR}]`);
			for (const node of nodes) node.remove();
			const activeRows = document.querySelectorAll("[data-mt-active], [data-mt-ws-pop], [data-mt-ws-container], [data-mt-status]");
			for (const row of activeRows) {
				row.removeAttribute("data-mt-active");
				row.removeAttribute("data-mt-ws-pop");
				row.removeAttribute("data-mt-ws-container");
				row.removeAttribute("data-mt-status");
			}
		}
		//#endregion
		//#region src/client/runtime/dom-bridge.ts
		const PART_ATTR = "data-mt-part";
		const SUBPAGE_ATTR = "data-mt-subpage";
		const NO_HEADER_ATTR = "data-mt-no-header";
		const HAS_TABS_ATTR = "data-mt-has-tabs";
		const BRAND_LOCKUP_CLASS = "mt-brand-lockup";
		const SCROLL_ACTIVE_MS = 100;
		const SCROLL_SETTLE_MS = 120;
		const CHAT_SCROLL_THROTTLE_MS = 48;
		const OBSERVED_ATTRIBUTES = [
			"data-phase",
			"data-content-phase",
			"data-sidebar-collapsed",
			"data-sidebar-drawer",
			"aria-selected",
			"aria-expanded",
			"data-state",
			"data-chat-flow-kind",
			"data-chat-group-part",
			"data-turn-process-hidden",
			"data-conversation-session",
			"data-rightbar-collapsed",
			"hidden"
		];
		function nowMs() {
			return typeof performance !== "undefined" && typeof performance.now === "function" ? performance.now() : Date.now();
		}
		function setPart(el, part, claimed) {
			if (!el) return;
			claimed.set(el, part);
			if (el.getAttribute(PART_ATTR) !== part) el.setAttribute(PART_ATTR, part);
		}
		function setBoolAttr(el, attr, enabled) {
			if (!el) return;
			if (enabled) {
				if (el.getAttribute(attr) !== "true") el.setAttribute(attr, "true");
			} else if (el.hasAttribute(attr)) el.removeAttribute(attr);
		}
		function resolveSidebarHeader(sidebarRoot) {
			const dragRows = Array.from(sidebarRoot.children).filter((child) => child.tagName === "DIV" && child.hasAttribute("data-window-drag"));
			if (dragRows.length === 0) return null;
			if (typeof document !== "undefined" && document.documentElement?.dataset.platform === "darwin" && dragRows.length > 1) return dragRows[1];
			return dragRows[0];
		}
		function resolveHeroShell() {
			const brandMark = document.querySelector("[data-slot=\"main.conversation\"] [data-content-phase=\"hero\"] [data-composer-seat] [data-slot=\"conversation.hero.brand.mark\"]") ?? document.querySelector("[data-content-phase=\"hero\"] [data-composer-seat] [data-slot=\"conversation.hero.brand.mark\"]");
			if (!brandMark) return null;
			const seat = brandMark.closest("[data-composer-seat]");
			const root = brandMark.parentElement?.parentElement?.parentElement?.parentElement ?? null;
			if (root && seat && seat.contains(root) && root !== seat) return root;
			return null;
		}
		function syncBrandLockup(sidebarHeader, sidebarRoot) {
			const existing = document.querySelectorAll(`.${BRAND_LOCKUP_CLASS}[${QUIET_ATTR}]`);
			const sidebarExpanded = sidebarRoot !== null && sidebarHeader !== null && sidebarRoot.closest("[data-sidebar-collapsed]") === null && sidebarHeader.querySelector(":scope > span:not([data-dsh-momotalk-quiet]), :scope > button:not([data-sidebar-toggle])") !== null;
			if (!sidebarHeader || !sidebarExpanded) {
				for (const node of existing) node.remove();
				return;
			}
			let lockup = sidebarHeader.querySelector(`:scope > .${BRAND_LOCKUP_CLASS}[${QUIET_ATTR}]`);
			for (const node of existing) if (node !== lockup) node.remove();
			if (!lockup) {
				lockup = document.createElement("div");
				lockup.className = BRAND_LOCKUP_CLASS;
				lockup.setAttribute(QUIET_ATTR, "true");
				const mark = document.createElement("span");
				mark.className = "mt-brand-mark";
				mark.setAttribute("aria-hidden", "true");
				mark.innerHTML = MOMOTALK_DSH_MARK_SVG;
				const title = document.createElement("span");
				title.className = "mt-brand-title";
				title.textContent = "MomoTalk";
				const badge = document.createElement("span");
				badge.className = "mt-brand-badge";
				badge.textContent = "HARNESS";
				lockup.append(mark, title, badge);
				sidebarHeader.prepend(lockup);
			} else if (sidebarHeader.firstElementChild !== lockup) sidebarHeader.prepend(lockup);
		}
		function resolveDirectChildContaining(parent, selector) {
			if (!parent) return null;
			const target = parent.querySelector(selector);
			if (!target) return null;
			for (const child of Array.from(parent.children)) if (child === target || child.contains(target)) return child;
			return null;
		}
		function resolveSidebarFooter(sidebarRoot, scrollRegion) {
			const bySettings = resolveDirectChildContaining(sidebarRoot, "[data-slot=\"sidebar.settings\"]");
			if (bySettings) return bySettings;
			if (scrollRegion) {
				let next = scrollRegion.nextElementSibling;
				while (next) {
					if (next.tagName === "DIV" && !next.hasAttribute("data-dsh-momotalk-quiet")) return next;
					next = next.nextElementSibling;
				}
			}
			return null;
		}
		function resolveHeaderTitleRow(conversationHeader) {
			if (!conversationHeader) return null;
			const corner = conversationHeader.querySelector("[data-conversation-header-corner]");
			if (corner?.parentElement) return corner.parentElement;
			for (const child of Array.from(conversationHeader.children)) {
				if (child.tagName !== "DIV") continue;
				if (child.hasAttribute("data-conversation-header-leading")) continue;
				if (child.querySelector("[data-conversation-tabs]") !== null) continue;
				return child;
			}
			return null;
		}
		function resolveHeaderTabsRow(conversationHeader) {
			if (!conversationHeader) return null;
			return conversationHeader.querySelector("[data-conversation-tabs]")?.parentElement ?? null;
		}
		function resolveSendButton(composerCard) {
			if (!composerCard) return null;
			const buttons = composerCard.querySelectorAll("button[aria-busy]");
			for (const btn of buttons) if (btn.closest("[data-slot=\"conversation.input.model\"]") === null) return btn;
			return null;
		}
		function stampLandmarks() {
			if (typeof document === "undefined") return;
			const claimed = /* @__PURE__ */ new Map();
			const sidebarCol = document.querySelector("[data-slot=\"sidebar\"]")?.parentElement ?? null;
			const centerCol = sidebarCol?.nextElementSibling ?? null;
			const appFrame = sidebarCol?.parentElement ?? null;
			const sidebarRoot = document.querySelector("[data-slot=\"sidebar\"] > div");
			const sidebarHeader = sidebarRoot ? resolveSidebarHeader(sidebarRoot) : null;
			const newSessionRow = resolveDirectChildContaining(sidebarRoot, "[data-slot=\"sidebar.session.action\"]");
			const panelList = sidebarRoot?.querySelector("nav") ?? document.querySelector("[data-slot=\"sidebar\"] nav");
			const scrollArea = sidebarRoot?.querySelector("[data-sidebar-scrollport]") ?? panelList?.parentElement ?? null;
			const scrollRegion = resolveDirectChildContaining(sidebarRoot, "[data-sidebar-scrollport]") ?? resolveDirectChildContaining(sidebarRoot, "nav");
			const workspacesSection = document.querySelector("[data-slot=\"sidebar.workspaces\"]");
			const workspacesRegion = resolveDirectChildContaining(scrollArea, "[data-slot=\"sidebar.workspaces\"]") ?? workspacesSection;
			const sidebarFooter = sidebarRoot ? resolveSidebarFooter(sidebarRoot, scrollRegion) : null;
			const mainConversation = document.querySelector("[data-slot=\"main.conversation\"]");
			const conversationHeader = document.querySelector("[data-slot=\"conversation.header\"] > header");
			const headerTitleRow = resolveHeaderTitleRow(conversationHeader);
			const headerTabsRow = resolveHeaderTabsRow(conversationHeader);
			const chatFlow = mainConversation?.querySelector("[data-chat-flow]") ?? document.querySelector("[data-chat-flow]");
			const composerCard = mainConversation?.querySelector("[data-composer-card]") ?? document.querySelector("[data-composer-card]");
			const sendButton = resolveSendButton(composerCard);
			const heroShell = resolveHeroShell();
			const rightSidebar = document.querySelector("[data-rightbar-col]");
			setPart(appFrame, "app-frame", claimed);
			setPart(sidebarCol, "sidebar-col", claimed);
			setPart(centerCol, "center-col", claimed);
			setPart(sidebarRoot, "sidebar-root", claimed);
			setPart(sidebarHeader, "sidebar-header", claimed);
			setPart(newSessionRow, "new-session-row", claimed);
			setPart(scrollRegion, "scroll-region", claimed);
			setPart(scrollArea, "scroll-area", claimed);
			setPart(panelList, "panel-list", claimed);
			setPart(workspacesSection, "workspaces-section", claimed);
			setPart(workspacesRegion, "workspaces-region", claimed);
			setPart(sidebarFooter, "sidebar-footer", claimed);
			setPart(mainConversation?.parentElement ?? null, "conversation-shell", claimed);
			setPart(conversationHeader?.parentElement ?? null, "header-shell", claimed);
			setPart(conversationHeader, "conversation-header", claimed);
			setPart(headerTitleRow, "header-title-row", claimed);
			setPart(headerTabsRow, "header-tabs-row", claimed);
			setPart(chatFlow, "chat-flow", claimed);
			setPart(composerCard, "composer-card", claimed);
			setPart(sendButton, "send-button", claimed);
			setPart(heroShell, "hero-shell", claimed);
			setPart(rightSidebar, "right-sidebar", claimed);
			for (const el of document.querySelectorAll(`[${SUBPAGE_ATTR}], [${NO_HEADER_ATTR}]`)) if (el !== centerCol) {
				el.removeAttribute(SUBPAGE_ATTR);
				el.removeAttribute(NO_HEADER_ATTR);
			}
			setBoolAttr(centerCol, SUBPAGE_ATTR, mainConversation === null);
			setBoolAttr(centerCol, NO_HEADER_ATTR, conversationHeader === null);
			for (const el of document.querySelectorAll(`[${HAS_TABS_ATTR}]`)) if (el !== conversationHeader) el.removeAttribute(HAS_TABS_ATTR);
			setBoolAttr(conversationHeader, HAS_TABS_ATTR, conversationHeader !== null && (headerTabsRow !== null || conversationHeader.querySelector("[data-conversation-tabs]") !== null));
			const stale = document.querySelectorAll(`[${PART_ATTR}]`);
			for (const el of stale) if (!claimed.has(el)) el.removeAttribute(PART_ATTR);
			syncBrandLockup(sidebarHeader, sidebarRoot);
			if (panelList) {
				const railButtons = panelList.querySelectorAll("button, a");
				for (const btn of railButtons) {
					const label = btn.getAttribute("aria-label")?.trim() || btn.textContent?.trim();
					if (label && (!btn.hasAttribute("title") || btn.hasAttribute("data-mt-rail-title"))) {
						if (btn.getAttribute("title") !== label) btn.setAttribute("title", label);
						if (btn.getAttribute("data-mt-rail-title") !== "true") btn.setAttribute("data-mt-rail-title", "true");
					}
				}
			}
		}
		function cleanupLandmarks() {
			if (typeof document === "undefined") return;
			const titled = document.querySelectorAll("[data-mt-rail-title]");
			for (const el of titled) {
				el.removeAttribute("title");
				el.removeAttribute("data-mt-rail-title");
			}
			const lockups = document.querySelectorAll(`.${BRAND_LOCKUP_CLASS}[${QUIET_ATTR}]`);
			for (const lockup of lockups) lockup.remove();
			for (const el of document.querySelectorAll(`[${SUBPAGE_ATTR}], [${NO_HEADER_ATTR}], [${HAS_TABS_ATTR}]`)) {
				el.removeAttribute(SUBPAGE_ATTR);
				el.removeAttribute(NO_HEADER_ATTR);
				el.removeAttribute(HAS_TABS_ATTR);
			}
			const stamped = document.querySelectorAll(`[${PART_ATTR}]`);
			for (const el of stamped) el.removeAttribute(PART_ATTR);
		}
		function isQuietNode(node) {
			if (!(node instanceof Element)) return false;
			return node.hasAttribute("data-dsh-momotalk-quiet") || node.closest(`[data-dsh-momotalk-quiet]`) !== null;
		}
		function touchesStructuralSlot(nodes) {
			for (const node of nodes) {
				if (!(node instanceof Element)) continue;
				if (node.hasAttribute("data-slot") || node.hasAttribute("data-conversation-tabs") || node.hasAttribute("data-composer-card") || node.hasAttribute("data-composer-seat") || node.hasAttribute("data-chat-flow") || node.querySelector("[data-slot], [data-conversation-tabs], [data-composer-card], [data-chat-flow]") !== null) return true;
			}
			return false;
		}
		function touchesChatNodes(nodes) {
			for (const node of nodes) {
				if (!(node instanceof Element)) continue;
				if (node.hasAttribute("data-chat-flow") || node.hasAttribute("data-chat-flow-kind") || node.hasAttribute("data-step-process") || node.hasAttribute("data-message-bubble") || node.querySelector("[data-chat-flow], [data-chat-flow-kind], [data-step-process]") !== null) return true;
			}
			return false;
		}
		function classifyMutation(record, flags) {
			const target = record.target;
			const targetEl = target instanceof Element ? target : target.parentElement;
			if (!targetEl) return;
			if (record.type === "attributes") {
				const attr = record.attributeName ?? "";
				if (attr.startsWith("data-mt-")) return;
				if (attr === "title" && targetEl.hasAttribute("data-mt-rail-title")) return;
				if (isQuietNode(targetEl)) return;
			} else if (record.type === "childList") {
				if (isQuietNode(targetEl)) return;
				const touchedNodes = [...Array.from(record.addedNodes), ...Array.from(record.removedNodes)];
				if (touchedNodes.length === 0) return;
				if (!touchedNodes.some((node) => !(node instanceof Element) || !isQuietNode(node))) return;
				if (targetEl.closest("nav[aria-label], [role=\"tooltip\"], [data-radix-popper-content-wrapper]") !== null && !touchesStructuralSlot(touchedNodes)) return;
				if (targetEl.closest("[data-chat-flow]") !== null) {
					flags.chat = true;
					return;
				}
				if (targetEl.closest("[data-slot=\"sidebar\"]") !== null) {
					flags.sidebar = true;
					if (targetEl.closest("[data-mt-part=\"sidebar-header\"], nav") !== null || touchesStructuralSlot(touchedNodes)) flags.landmarks = true;
					return;
				}
				if (targetEl.closest("[data-slot=\"main.conversation\"]") !== null) {
					if (touchesChatNodes(touchedNodes)) flags.chat = true;
					if (targetEl.closest("[data-slot=\"conversation.header\"], [data-composer-seat], [data-composer-card]") !== null || touchesStructuralSlot(touchedNodes)) flags.landmarks = true;
					return;
				}
				flags.landmarks = true;
				flags.sidebar = true;
				flags.chat = true;
				flags.morse = true;
				return;
			} else return;
			const attr = record.attributeName ?? "";
			if (targetEl.closest("nav[aria-label], [role=\"tooltip\"], [data-radix-popper-content-wrapper]") !== null && attr !== "data-phase" && attr !== "data-content-phase") return;
			if (attr === "data-phase" || attr === "data-content-phase") {
				flags.morse = true;
				flags.landmarks = true;
				flags.chat = true;
				return;
			}
			if (targetEl.closest("[data-chat-flow]") !== null) {
				flags.chat = true;
				return;
			}
			if (targetEl.closest("[data-slot=\"sidebar\"]") !== null) {
				flags.sidebar = true;
				if (attr.startsWith("data-sidebar-") || targetEl.closest("[data-mt-part=\"sidebar-header\"], nav") !== null) flags.landmarks = true;
				return;
			}
			if (targetEl.closest("[data-slot=\"main.conversation\"]") !== null) {
				if (attr === "hidden" || attr === "aria-expanded") flags.chat = true;
				if (targetEl.closest("[data-slot=\"conversation.header\"], [data-composer-seat], [data-composer-card]") !== null) flags.landmarks = true;
				return;
			}
			flags.landmarks = true;
			flags.sidebar = true;
			flags.chat = true;
			flags.morse = true;
		}
		function createDomBridge(store, logger) {
			let disposed = false;
			let rafId = null;
			let settleTimer = null;
			let lastScrollAt = 0;
			let lastChatPassAt = 0;
			let observer = null;
			let unsubscribeStore = null;
			const reportedErrors = /* @__PURE__ */ new Set();
			const morseLoader = createMorseLoader();
			const dirty = {
				landmarks: true,
				sidebar: true,
				chat: true,
				morse: true
			};
			const markAllDirty = () => {
				dirty.landmarks = true;
				dirty.sidebar = true;
				dirty.chat = true;
				dirty.morse = true;
			};
			const clearSettleTimer = () => {
				if (settleTimer !== null) {
					clearTimeout(settleTimer);
					settleTimer = null;
				}
			};
			const runBoundary = (name, task) => {
				try {
					task();
				} catch (err) {
					const key = `${name}:${err instanceof Error ? err.message : String(err)}`;
					if (!reportedErrors.has(key)) {
						reportedErrors.add(key);
						logger?.warn?.(`[dsh-momotalk-ui] ${name} enhancer failed:`, err);
					}
				}
			};
			const teardownDom = () => {
				if (rafId !== null && typeof cancelAnimationFrame === "function") {
					cancelAnimationFrame(rafId);
					rafId = null;
				}
				clearSettleTimer();
				lastChatPassAt = 0;
				runBoundary("morse-loader-off", () => morseLoader.sync(false, false));
				runBoundary("cleanup-landmarks", cleanupLandmarks);
				runBoundary("cleanup-workspaces", cleanupWorkspaceDecorations);
				runBoundary("cleanup-chat-grouper", cleanupChatGrouping);
			};
			const armSettleTimer = (delayMs = SCROLL_SETTLE_MS) => {
				clearSettleTimer();
				settleTimer = setTimeout(() => {
					settleTimer = null;
					if (disposed) return;
					if (dirty.landmarks || dirty.sidebar || dirty.chat || dirty.morse) schedulePass();
				}, delayMs);
			};
			const runPass = () => {
				rafId = null;
				if (disposed) return;
				const snapshot = store.getSnapshot();
				if (!snapshot.config.enabled || snapshot.peerSkinStatus.status !== "active") {
					teardownDom();
					return;
				}
				const now = nowMs();
				const isScrolling = lastScrollAt > 0 && now - lastScrollAt < SCROLL_ACTIVE_MS;
				if (dirty.morse) {
					dirty.morse = false;
					const domLoading = document.querySelector("[data-phase=\"loading\"], [data-content-phase=\"loading\"]") !== null;
					runBoundary("morse-loader", () => morseLoader.sync(true, snapshot.loading || domLoading));
				}
				if (dirty.landmarks && !isScrolling) {
					dirty.landmarks = false;
					runBoundary("dom-bridge", stampLandmarks);
				}
				if (dirty.sidebar && !isScrolling) {
					dirty.sidebar = false;
					runBoundary("workspace-decorator", () => decorateWorkspaces(store));
				}
				if (dirty.chat) {
					if (!(isScrolling && lastChatPassAt > 0 && now - lastChatPassAt < CHAT_SCROLL_THROTTLE_MS)) {
						dirty.chat = false;
						lastChatPassAt = now;
						runBoundary("chat-grouper", () => groupChatMessages(store));
					}
				}
				if (isScrolling && (dirty.landmarks || dirty.sidebar || dirty.chat)) armSettleTimer(dirty.chat ? 64 : SCROLL_SETTLE_MS);
			};
			const schedulePass = () => {
				if (disposed) return;
				if (rafId !== null) return;
				if (typeof requestAnimationFrame === "function") rafId = requestAnimationFrame(runPass);
				else runPass();
			};
			const onDocumentScroll = (event) => {
				if (disposed) return;
				const target = event.target;
				if (!(target instanceof Element) || !target.hasAttribute("data-conversation-scroll")) return;
				lastScrollAt = nowMs();
				if (dirty.landmarks || dirty.sidebar) armSettleTimer();
			};
			const start = () => {
				if (disposed || typeof document === "undefined") return;
				unsubscribeStore = store.subscribe(() => {
					if (disposed) return;
					const snapshot = store.getSnapshot();
					if (!snapshot.config.enabled || snapshot.peerSkinStatus.status !== "active") teardownDom();
					else {
						lastScrollAt = 0;
						lastChatPassAt = 0;
						clearSettleTimer();
						markAllDirty();
						schedulePass();
					}
				});
				document.addEventListener("scroll", onDocumentScroll, {
					capture: true,
					passive: true
				});
				if (typeof MutationObserver !== "undefined" && document.body) {
					observer = new MutationObserver((records) => {
						if (disposed) return;
						const prevLandmarks = dirty.landmarks;
						const prevSidebar = dirty.sidebar;
						const prevChat = dirty.chat;
						const prevMorse = dirty.morse;
						for (const record of records) classifyMutation(record, dirty);
						if (dirty.landmarks !== prevLandmarks || dirty.sidebar !== prevSidebar || dirty.chat !== prevChat || dirty.morse !== prevMorse) schedulePass();
					});
					observer.observe(document.body, {
						childList: true,
						subtree: true,
						attributes: true,
						attributeFilter: OBSERVED_ATTRIBUTES
					});
				}
				markAllDirty();
				runPass();
			};
			const dispose = () => {
				if (disposed) return;
				disposed = true;
				document.removeEventListener("scroll", onDocumentScroll, true);
				observer?.disconnect();
				observer = null;
				unsubscribeStore?.();
				unsubscribeStore = null;
				morseLoader.dispose();
				teardownDom();
			};
			return {
				start,
				dispose
			};
		}
		//#endregion
		//#region src/client/runtime/api.ts
		const CACHE_STORAGE_KEY = "dsh-momotalk-ui:cache:v2";
		const THEME_MODES = [
			"auto",
			"daylight",
			"schale-night"
		];
		const RAIL_MODES = ["rail", "compact"];
		const ASSISTANT_BUBBLES = ["classic-slate", "clean-card"];
		const USER_BUBBLES = ["sky", "coral"];
		const AVATAR_DATA_URL_MAX = 32e3;
		const AVATAR_DATA_URL_RE$1 = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
		function isRecord(value) {
			return value !== null && typeof value === "object" && !Array.isArray(value);
		}
		function normalizeConfig(raw, base = DEFAULT_CONFIG) {
			const next = { ...base };
			if (!isRecord(raw)) return next;
			if (typeof raw.enabled === "boolean") next.enabled = raw.enabled;
			if (typeof raw.themeMode === "string" && THEME_MODES.includes(raw.themeMode)) next.themeMode = raw.themeMode;
			if (typeof raw.railMode === "string" && RAIL_MODES.includes(raw.railMode)) next.railMode = raw.railMode;
			if (raw.assistantBubble === "classic-slate-prose") next.assistantBubble = "classic-slate";
			else if (typeof raw.assistantBubble === "string" && ASSISTANT_BUBBLES.includes(raw.assistantBubble)) next.assistantBubble = raw.assistantBubble;
			if (typeof raw.userBubble === "string" && USER_BUBBLES.includes(raw.userBubble)) next.userBubble = raw.userBubble;
			if (typeof raw.showBio === "boolean") next.showBio = raw.showBio;
			if (typeof raw.showClubTag === "boolean") next.showClubTag = raw.showClubTag;
			return next;
		}
		function normalizeCharacters(raw) {
			if (!isRecord(raw)) return {};
			const result = {};
			for (const [key, entry] of Object.entries(raw)) {
				if (!key || !isRecord(entry)) continue;
				const profile = { workspaceKey: typeof entry.workspaceKey === "string" && entry.workspaceKey ? entry.workspaceKey : key };
				if (typeof entry.displayName === "string") profile.displayName = entry.displayName;
				if (typeof entry.clubTag === "string") profile.clubTag = entry.clubTag;
				if (typeof entry.bio === "string") profile.bio = entry.bio;
				if (typeof entry.accentColor === "string") profile.accentColor = entry.accentColor;
				if (typeof entry.patternIndex === "number" && Number.isInteger(entry.patternIndex)) profile.patternIndex = entry.patternIndex;
				if (typeof entry.avatarDataUrl === "string" && entry.avatarDataUrl.length > 0 && entry.avatarDataUrl.length <= AVATAR_DATA_URL_MAX && AVATAR_DATA_URL_RE$1.test(entry.avatarDataUrl)) profile.avatarDataUrl = entry.avatarDataUrl;
				result[key] = profile;
			}
			return result;
		}
		function resolveApiUrl(endpoint) {
			const clean = endpoint.replace(/^\/+/, "");
			const baseUri = typeof document !== "undefined" && typeof document.baseURI === "string" && document.baseURI ? document.baseURI : typeof window !== "undefined" && window.location?.href ? window.location.href : "http://localhost/";
			return new URL(`${API_BASE}/${clean}`, baseUri).pathname;
		}
		function readCachedState() {
			try {
				if (typeof localStorage === "undefined") return null;
				const raw = localStorage.getItem(CACHE_STORAGE_KEY);
				if (!raw) return null;
				const parsed = JSON.parse(raw);
				if (!isRecord(parsed)) return null;
				return {
					config: normalizeConfig(parsed.config),
					characters: normalizeCharacters(parsed.characters)
				};
			} catch {
				return null;
			}
		}
		function writeCachedState(snapshot) {
			try {
				if (typeof localStorage === "undefined") return;
				localStorage.setItem(CACHE_STORAGE_KEY, JSON.stringify({
					config: snapshot.config,
					characters: snapshot.characters
				}));
			} catch {}
		}
		async function requestJson(endpoint, init) {
			const url = resolveApiUrl(endpoint);
			const response = await fetch(url, {
				credentials: "same-origin",
				cache: "no-store",
				...init,
				headers: {
					accept: "application/json",
					...init.body !== void 0 ? { "content-type": "application/json" } : {},
					...init.headers
				}
			});
			let data = null;
			try {
				data = await response.json();
			} catch {
				data = null;
			}
			if (!response.ok) {
				const message = isRecord(data) && typeof data.error === "string" ? data.error : `Request failed with status ${response.status}`;
				throw new Error(message);
			}
			if (isRecord(data) && data.ok === false) {
				const message = typeof data.error === "string" ? data.error : "API returned ok: false";
				throw new Error(message);
			}
			return data;
		}
		async function fetchState() {
			const data = await requestJson("state", { method: "GET" });
			const snapshot = {
				config: normalizeConfig(data.config),
				characters: normalizeCharacters(data.characters)
			};
			writeCachedState(snapshot);
			return snapshot;
		}
		async function putConfig(patch) {
			return normalizeConfig((await requestJson("config", {
				method: "PUT",
				body: JSON.stringify(patch)
			})).config);
		}
		async function putCharacter(workspaceKey, profile) {
			return normalizeCharacters((await requestJson("characters", {
				method: "PUT",
				body: JSON.stringify({
					workspaceKey,
					profile
				})
			})).characters);
		}
		async function deleteCharacter(workspaceKey) {
			return normalizeCharacters((await requestJson(`characters?workspaceKey=${encodeURIComponent(workspaceKey)}`, { method: "DELETE" })).characters);
		}
		async function fetchLocalAvatars() {
			const data = await requestJson("avatars", { method: "GET" });
			const dir = typeof data.dir === "string" ? data.dir : "";
			const items = [];
			if (Array.isArray(data.items)) for (const raw of data.items) {
				if (!isRecord(raw) || typeof raw.fileName !== "string" || !raw.fileName.trim()) continue;
				const fileName = raw.fileName.trim();
				const label = typeof raw.label === "string" && raw.label.trim() ? raw.label.trim() : fileName;
				const bytes = typeof raw.bytes === "number" && Number.isFinite(raw.bytes) ? raw.bytes : 0;
				items.push({
					fileName,
					label,
					bytes,
					url: resolveApiUrl(`avatars/file?name=${encodeURIComponent(fileName)}`)
				});
			}
			return {
				dir,
				items
			};
		}
		//#endregion
		//#region src/client/runtime/avatar-gen.ts
		const KIVOTOS_ACCENTS$1 = [
			"#FB90A7",
			"#4A8ACA",
			"#5AC8D8",
			"#7B68EE",
			"#F5A623",
			"#E05263",
			"#48B884",
			"#64748B"
		];
		const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
		const CJK_RE = /[\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/;
		function fnv1aHash(input) {
			let hash = 2166136261;
			for (let i = 0; i < input.length; i += 1) {
				hash ^= input.charCodeAt(i);
				hash = Math.imul(hash, 16777619);
			}
			return hash >>> 0;
		}
		function getDefaultDisplayName(workspaceKey) {
			const trimmed = (workspaceKey.startsWith("workspace:") ? workspaceKey.slice(10) : workspaceKey).trim();
			const lower = trimmed.toLowerCase();
			if (!trimmed || lower === "ungrouped" || lower === "__ungrouped__" || lower === "__schale__" || lower === "schale") return "Schale";
			const normalized = trimmed.replace(/[\\/]+$/g, "");
			const segments = normalized.split(/[\\/]/).filter(Boolean);
			return (segments.length > 0 ? segments[segments.length - 1] : normalized).trim() || "Schale";
		}
		function getDefaultAccent(workspaceKey) {
			const hash = fnv1aHash(workspaceKey || "schale");
			return KIVOTOS_ACCENTS$1[hash % KIVOTOS_ACCENTS$1.length];
		}
		function getDefaultPatternIndex(workspaceKey) {
			return (fnv1aHash(workspaceKey || "schale") >>> 4) % 6;
		}
		function extractInitials(name) {
			const cleaned = name.trim();
			if (!cleaned) return "S";
			const chars = Array.from(cleaned);
			if (CJK_RE.test(chars[0] ?? "")) return chars.filter((ch) => !/[\s._\-/\\]/.test(ch)).slice(0, 2).join("") || "S";
			const tokens = cleaned.split(/[\s._\-/\\]+/).map((part) => part.replace(/[^a-zA-Z0-9\u3040-\u30ff\u3400-\u4dbf\u4e00-\u9fff\uac00-\ud7af]/g, "")).filter(Boolean);
			if (tokens.length >= 2) return ((Array.from(tokens[0])[0] ?? "") + (Array.from(tokens[1])[0] ?? "")).toUpperCase() || "S";
			const single = tokens[0] ?? cleaned;
			return Array.from(single).slice(0, 2).join("").toUpperCase() || "S";
		}
		function escapeXml(value) {
			return value.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll("\"", "&quot;").replaceAll("'", "&#39;");
		}
		function clampByte(value) {
			return Math.max(0, Math.min(255, Math.round(value)));
		}
		function shiftHexColor(hex, delta) {
			const clean = hex.slice(1);
			const r = clampByte(Number.parseInt(clean.slice(0, 2), 16) + delta);
			const g = clampByte(Number.parseInt(clean.slice(2, 4), 16) + delta);
			const b = clampByte(Number.parseInt(clean.slice(4, 6), 16) + delta);
			const toHex = (n) => n.toString(16).padStart(2, "0");
			return `#${toHex(r)}${toHex(g)}${toHex(b)}`;
		}
		function renderPatternOverlay(patternIndex) {
			switch (patternIndex) {
				case 0: return ["<circle cx=\"32\" cy=\"32\" r=\"24\" stroke=\"#FFFFFF\" stroke-opacity=\"0.34\" stroke-width=\"1.6\" stroke-dasharray=\"18 6 4 6\"/>", "<circle cx=\"32\" cy=\"32\" r=\"28\" stroke=\"#FFFFFF\" stroke-opacity=\"0.16\" stroke-width=\"1\"/>"].join("");
				case 1: return ["<rect x=\"13\" y=\"13\" width=\"38\" height=\"38\" rx=\"6\" transform=\"rotate(45 32 32)\" stroke=\"#FFFFFF\" stroke-opacity=\"0.3\" stroke-width=\"1.5\"/>", "<circle cx=\"32\" cy=\"10\" r=\"2.2\" fill=\"#FFFFFF\" fill-opacity=\"0.55\"/>"].join("");
				case 2: return [
					"<ellipse cx=\"32\" cy=\"32\" rx=\"26\" ry=\"15\" transform=\"rotate(-24 32 32)\" stroke=\"#FFFFFF\" stroke-opacity=\"0.34\" stroke-width=\"1.5\"/>",
					"<ellipse cx=\"32\" cy=\"32\" rx=\"26\" ry=\"15\" transform=\"rotate(24 32 32)\" stroke=\"#FFFFFF\" stroke-opacity=\"0.2\" stroke-width=\"1.2\"/>",
					"<circle cx=\"49\" cy=\"18\" r=\"2.4\" fill=\"#FFFFFF\" fill-opacity=\"0.7\"/>"
				].join("");
				case 3: return ["<polygon points=\"32,7 53,19 53,45 32,57 11,45 11,19\" stroke=\"#FFFFFF\" stroke-opacity=\"0.3\" stroke-width=\"1.6\" stroke-linejoin=\"round\"/>", "<circle cx=\"32\" cy=\"32\" r=\"20\" stroke=\"#FFFFFF\" stroke-opacity=\"0.18\" stroke-width=\"1\"/>"].join("");
				case 4: return ["<circle cx=\"32\" cy=\"32\" r=\"22\" stroke=\"#FFFFFF\" stroke-opacity=\"0.32\" stroke-width=\"1.5\"/>", "<path d=\"M32 6V13M32 51V58M6 32H13M51 32H58\" stroke=\"#FFFFFF\" stroke-opacity=\"0.48\" stroke-width=\"1.8\" stroke-linecap=\"round\"/>"].join("");
				default: return ["<path d=\"M-4 46L46 -4M18 68L68 18\" stroke=\"#FFFFFF\" stroke-opacity=\"0.18\" stroke-width=\"7\"/>", "<path d=\"M49 12L50.8 15.6L54.5 17.4L50.8 19.2L49 22.8L47.2 19.2L43.5 17.4L47.2 15.6Z\" fill=\"#FFFFFF\" fill-opacity=\"0.68\"/>"].join("");
			}
		}
		function generateAvatarDataUri(workspaceKey, displayName, accentOverride, patternIndex) {
			const resolvedName = typeof displayName === "string" && displayName.trim().length > 0 ? displayName.trim() : getDefaultDisplayName(workspaceKey);
			const accent = typeof accentOverride === "string" && HEX_COLOR_RE.test(accentOverride) ? accentOverride : getDefaultAccent(workspaceKey);
			const resolvedPattern = typeof patternIndex === "number" && Number.isInteger(patternIndex) ? (patternIndex % 6 + 6) % 6 : getDefaultPatternIndex(workspaceKey);
			const initials = escapeXml(extractInitials(resolvedName));
			const lightStop = shiftHexColor(accent, 22);
			const darkStop = shiftHexColor(accent, -24);
			const fontSize = Array.from(initials).length >= 2 ? 22 : 26;
			const patternSvg = renderPatternOverlay(resolvedPattern);
			const svg = [
				"<svg xmlns=\"http://www.w3.org/2000/svg\" viewBox=\"0 0 64 64\" width=\"64\" height=\"64\" fill=\"none\">",
				`<title>${initials}</title>`,
				"<defs>",
				"<linearGradient id=\"bg\" x1=\"8\" y1=\"6\" x2=\"56\" y2=\"58\" gradientUnits=\"userSpaceOnUse\">",
				`<stop offset="0%" stop-color="${lightStop}"/>`,
				`<stop offset="100%" stop-color="${darkStop}"/>`,
				"</linearGradient>",
				"</defs>",
				"<rect width=\"64\" height=\"64\" rx=\"32\" fill=\"url(#bg)\"/>",
				"<circle cx=\"24\" cy=\"20\" r=\"26\" fill=\"#FFFFFF\" fill-opacity=\"0.1\"/>",
				patternSvg,
				`<text x="32" y="33.5" text-anchor="middle" dominant-baseline="central" fill="#FFFFFF" font-family="system-ui,-apple-system,Segoe UI,PingFang SC,Microsoft YaHei,sans-serif" font-size="${fontSize}" font-weight="700" letter-spacing="-0.02em">${initials}</text>`,
				"</svg>"
			].join("");
			return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
		}
		//#endregion
		//#region src/client/runtime/skin-guard.ts
		const SKIN_ATTR = "data-dsh-skin";
		const DARK_THEME_ATTR = "data-ds-dark-theme";
		const CLAUDE_STYLE_BODY_ATTR = "data-dsh-claude-style";
		const CLAUDE_STYLE_ENTRY_ID = "ui-skin-claude-style";
		const CLAUDE_STYLE_PACKAGE = "dsh-claude-style";
		const MT_BODY_ATTRS = [
			BODY_ATTR,
			"data-mt-no-transition",
			"data-mt-theme",
			"data-mt-rail",
			"data-mt-assistant-bubble",
			"data-mt-user-bubble",
			"data-mt-show-bio",
			"data-mt-show-club"
		];
		function getBootEntries() {
			if (typeof window === "undefined") return [];
			const boot = window.__DSH_BOOT__;
			return Array.isArray(boot?.entries) ? boot.entries : [];
		}
		function detectClaudeStylePresent() {
			if (typeof document !== "undefined" && document.body?.hasAttribute(CLAUDE_STYLE_BODY_ATTR)) return true;
			if (typeof window !== "undefined") {
				if (window.__DSH_CLAUDE_STYLE_CONTROLS__ !== void 0) return true;
			}
			return getBootEntries().some((entry) => {
				const id = typeof entry?.id === "string" ? entry.id : "";
				const name = typeof entry?.name === "string" ? entry.name : "";
				return id === CLAUDE_STYLE_ENTRY_ID || id.includes(CLAUDE_STYLE_PACKAGE) || name === CLAUDE_STYLE_PACKAGE;
			});
		}
		function resolveEffectiveTheme(config) {
			if (config.themeMode === "daylight") return "daylight";
			if (config.themeMode === "schale-night") return "schale-night";
			if (typeof document !== "undefined" && document.body?.hasAttribute(DARK_THEME_ATTR)) return "schale-night";
			return "daylight";
		}
		function clearBodySkinAttributes(body) {
			for (const attr of MT_BODY_ATTRS) if (body.hasAttribute(attr)) body.removeAttribute(attr);
		}
		function normalizeAssistantBubble(mode) {
			if (mode === "clean-card") return "clean-card";
			if (mode === "classic-slate" || mode === "classic-slate-prose") return "classic-slate";
			return "classic-slate";
		}
		function stampBodySkinAttributes(body, config) {
			const theme = resolveEffectiveTheme(config);
			const assistantBubble = normalizeAssistantBubble(config.assistantBubble);
			const prevTheme = body.getAttribute("data-mt-theme");
			if (prevTheme !== null && prevTheme !== theme && typeof requestAnimationFrame === "function") {
				body.setAttribute("data-mt-no-transition", "");
				requestAnimationFrame(() => {
					requestAnimationFrame(() => {
						body.removeAttribute("data-mt-no-transition");
					});
				});
			}
			const updates = [
				[BODY_ATTR, ""],
				["data-mt-theme", theme],
				["data-mt-rail", config.railMode],
				["data-mt-assistant-bubble", assistantBubble],
				["data-mt-user-bubble", config.userBubble],
				["data-mt-show-bio", config.showBio ? "true" : "false"],
				["data-mt-show-club", config.showClubTag ? "true" : "false"]
			];
			for (const [attr, value] of updates) if (body.getAttribute(attr) !== value) body.setAttribute(attr, value);
		}
		function createSkinGuard() {
			let internalMutation = false;
			let savedColorScheme = null;
			const withInternalGuard = (fn) => {
				internalMutation = true;
				try {
					return fn();
				} finally {
					internalMutation = false;
				}
			};
			const restoreColorScheme = (html) => {
				if (savedColorScheme === null || !html?.style) return;
				if (html.style.colorScheme !== savedColorScheme) html.style.colorScheme = savedColorScheme;
				savedColorScheme = null;
			};
			const applyColorScheme = (html, theme) => {
				if (!html?.style) return;
				if (savedColorScheme === null) savedColorScheme = html.style.colorScheme ?? "";
				const desired = theme === "schale-night" ? "dark" : "light";
				if (html.style.colorScheme !== desired) html.style.colorScheme = desired;
			};
			const apply = (config) => withInternalGuard(() => {
				const claudeStylePresent = detectClaudeStylePresent();
				if (typeof document === "undefined") return {
					status: config.enabled ? "active" : "disabled",
					owner: config.enabled ? SKIN_ID : null,
					claudeStylePresent
				};
				const html = document.documentElement;
				const body = document.body;
				const currentSkin = html.getAttribute(SKIN_ATTR);
				if (!config.enabled) {
					if (currentSkin === "momotalk") html.removeAttribute(SKIN_ATTR);
					restoreColorScheme(html);
					if (body) clearBodySkinAttributes(body);
					return {
						status: "disabled",
						owner: html.getAttribute(SKIN_ATTR) || (claudeStylePresent ? CLAUDE_STYLE_PACKAGE : null),
						claudeStylePresent
					};
				}
				if (currentSkin !== null && currentSkin !== "" && currentSkin !== "momotalk") {
					restoreColorScheme(html);
					if (body) clearBodySkinAttributes(body);
					return {
						status: "yielded",
						owner: currentSkin,
						claudeStylePresent
					};
				}
				if (currentSkin !== "momotalk") html.setAttribute(SKIN_ATTR, SKIN_ID);
				applyColorScheme(html, resolveEffectiveTheme(config));
				if (body) stampBodySkinAttributes(body, config);
				return {
					status: "active",
					owner: SKIN_ID,
					claudeStylePresent
				};
			});
			const claim = (config) => withInternalGuard(() => {
				if (typeof document !== "undefined") {
					const html = document.documentElement;
					if (html.getAttribute(SKIN_ATTR) !== "momotalk") html.setAttribute(SKIN_ATTR, SKIN_ID);
				}
				return apply({
					...config,
					enabled: true
				});
			});
			const observe = (onExternalChange) => {
				if (typeof document === "undefined" || typeof MutationObserver === "undefined") return () => {};
				const htmlObserver = new MutationObserver(() => {
					if (internalMutation) return;
					onExternalChange();
				});
				htmlObserver.observe(document.documentElement, {
					attributes: true,
					attributeFilter: [SKIN_ATTR]
				});
				let bodyObserver = null;
				if (document.body) {
					bodyObserver = new MutationObserver(() => {
						if (internalMutation) return;
						onExternalChange();
					});
					bodyObserver.observe(document.body, {
						attributes: true,
						attributeFilter: [DARK_THEME_ATTR, CLAUDE_STYLE_BODY_ATTR]
					});
				}
				return () => {
					htmlObserver.disconnect();
					bodyObserver?.disconnect();
				};
			};
			const dispose = () => {
				withInternalGuard(() => {
					if (typeof document === "undefined") return;
					const html = document.documentElement;
					if (html.getAttribute(SKIN_ATTR) === "momotalk") html.removeAttribute(SKIN_ATTR);
					restoreColorScheme(html);
					if (document.body) clearBodySkinAttributes(document.body);
				});
			};
			return {
				apply,
				claim,
				observe,
				dispose
			};
		}
		//#endregion
		//#region src/client/styles/chat.ts
		const chatCss = `
/* ==========================================================================
   CHAT CANVAS (with top breathing room below unified pink header)
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] {
  background: var(--mt-canvas-bg);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-conversation-scroll] {
  background: var(--mt-canvas-bg);
  overscroll-behavior: contain;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow] {
  padding-top: 16px;
  padding-bottom: 20px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow] > * {
  contain: layout style;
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

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table {
  display: block;
  width: max-content;
  max-width: 100%;
  overflow-x: auto;
  overflow-y: hidden;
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

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre {
  background: #1E2634;
  color: #E2E8F0;
  border-radius: 8px;
  border: 1px solid rgba(255, 255, 255, 0.12);
  overflow-x: auto;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] blockquote {
  border-left: 3px solid var(--mt-coral);
  background: rgba(255, 255, 255, 0.10);
  color: #EFF5FB;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] hr {
  border: 0;
  border-top: 1px solid rgba(255, 255, 255, 0.2);
  margin: 10px 0;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) {
  color: #CBD5E1;
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button,
body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button {
  color: #CBD5E1;
  border-radius: var(--mt-radius-sm);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:hover:not(:disabled),
body[data-dsh-momotalk]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:hover:not(:disabled) {
  color: #FFFFFF;
  background: rgba(255, 255, 255, 0.14);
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
  border: 1px solid #DCE5EC;
  border-radius: 8px;
  border-collapse: separate;
  border-spacing: 0;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th {
  background: #EEF3F7;
  color: #2D3748;
}

body[data-dsh-momotalk]:not([data-mt-theme="schale-night"]):not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table td {
  color: #2D3748;
  border-top: 1px solid #DCE5EC;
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
  border-radius: 8px;
  border-collapse: separate;
  border-spacing: 0;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table th {
  background: #243042;
  color: #EAF0F8;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"]:not([data-mt-assistant-bubble="clean-card"]) [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] table td {
  color: #EAF0F8;
  border-top: 1px solid #2E3D52;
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
  border-left: 3px solid var(--mt-sky);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-secondary);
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
  padding: 6px 14px;
  border-radius: 999px;
  background: var(--mt-subtle-bg);
  border: 1px solid var(--mt-border);
  color: var(--mt-coral-strong);
  font-size: 12px;
  font-weight: 600;
  line-height: 18px;
  width: fit-content;
  max-width: calc(100% - 32px);
  box-sizing: border-box;
  box-shadow: var(--mt-shadow-card);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-tail"] + [data-chat-running] {
  display: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running][data-holding] {
  visibility: hidden;
  opacity: 0;
  pointer-events: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running]::before {
  content: "";
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--mt-coral);
  flex: none;
  box-shadow: 0 0 0 2px var(--mt-coral-soft);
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
   SCHALE TECHNICAL CARDS (ReasoningRow & ToolCallTree)
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-variant="think"] {
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border);
  border-left: 3px solid var(--mt-sky);
  border-radius: var(--mt-radius-sm);
  padding: 3px 10px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="tool-call"] > [data-slot="conversation.chat.node"]:not(:empty) {
  background: var(--mt-card-bg);
  border: 1px solid var(--mt-border);
  border-left: 3px solid var(--mt-rail-bg);
  border-radius: var(--mt-radius-sm);
  padding: 6px 10px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-process"]:not([data-step-process] *) {
  padding-left: 56px;
  margin-top: 8px;
  margin-bottom: 4px;
  box-sizing: border-box;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-process"] button[data-process-activity] {
  border-radius: 999px;
  padding: 2px 10px;
  font-size: 11.5px;
  font-weight: 600;
  color: var(--mt-text-secondary);
  background: var(--mt-subtle-bg);
  border: 1px solid var(--mt-clean-card-border);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-flow-kind="turn-process"] button[data-process-activity]:hover:not(:disabled) {
  background: var(--mt-selected-bg);
  border-color: var(--mt-selected-border);
  color: var(--mt-coral-strong);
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
  border: 1px solid var(--mt-border);
  border-left: 3px solid var(--mt-sky);
  border-radius: 10px;
  padding: 6px 12px;
}

/* ==========================================================================
   MOMOTALK REPLY BOX (Question & Approval Composer Takeovers)
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] [data-question-key] > section {
  background: var(--mt-reply-bg);
  border: 1px solid var(--mt-reply-border);
  border-radius: var(--mt-radius-lg);
  box-shadow: var(--mt-shadow-popover);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] [data-question-key] > section > header {
  background: var(--mt-reply-bg);
  border-bottom: 1px solid var(--mt-reply-border);
  border-left: 3px solid var(--mt-rail-bg);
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
  border: 1px solid var(--mt-border);
  background: var(--mt-card-bg);
  border-radius: var(--mt-radius-md);
  box-shadow: var(--mt-shadow-choice);
  margin-bottom: 6px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] [data-question-key] [data-option-row]:has([aria-checked="true"]) {
  background: var(--mt-selected-bg);
  border-color: var(--mt-coral);
}

/* Scope approval takeover styling only to containers with action buttons */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > div:not(:has([data-composer-card])):not(:has([data-question-key])):not(:has([data-plan-review-key])):has(button) > div:first-child {
  background: var(--mt-reply-bg);
  border: 1px solid var(--mt-reply-border);
  border-left: 3px solid var(--mt-rail-bg);
  border-radius: var(--mt-radius-lg);
  box-shadow: var(--mt-shadow-popover);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > div:not(:has([data-composer-card])):not(:has([data-question-key])):not(:has([data-plan-review-key])):has(button) > div:first-child button {
  border-radius: var(--mt-radius-md);
  box-shadow: var(--mt-shadow-choice);
}

/* ==========================================================================
   PINK "羁绊剧情 / RELATIONSHIP EVENT" CARDS (Plan & Workflow Cards)
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section {
  background: var(--mt-event-bg);
  border: 1px solid var(--mt-event-border);
  border-left: 4px solid var(--mt-event-accent);
  border-radius: var(--mt-radius-lg);
  box-shadow: var(--mt-shadow-popover);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section > div:first-child {
  background: var(--mt-header-bg);
  color: #FFFFFF;
  font-weight: 700;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section > div:first-child::before {
  content: "羁绊剧情 · Relationship Event";
  display: inline-flex;
  align-items: center;
  padding: 1px 8px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.24);
  border: 1px solid rgba(255, 255, 255, 0.48);
  color: #FFFFFF;
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  flex: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-review-key] > section > div:last-child button:last-child {
  background: var(--mt-coral);
  border-color: var(--mt-coral);
  color: #FFFFFF;
  font-weight: 700;
  border-radius: var(--mt-radius-md);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-artifacts] [data-plan-card] {
  background: var(--mt-event-bg);
  border: 1px solid var(--mt-event-border);
  border-left: 4px solid var(--mt-event-accent);
  border-radius: var(--mt-radius-md);
  color: var(--mt-text-primary);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-artifacts] [data-plan-card] > span:last-child {
  background: var(--mt-coral);
  border-color: var(--mt-coral);
  color: #FFFFFF;
  font-weight: 700;
  border-radius: var(--mt-radius-sm);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-plan-artifacts] [data-plan-card]:hover {
  background: var(--dsw-specific-bubble-highlight);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-workflow-run] {
  background: var(--mt-event-bg);
  border: 1px solid var(--mt-event-border);
  border-left: 4px solid var(--mt-event-accent);
  border-radius: var(--mt-radius-md);
  padding: 8px 12px;
}

/* ==========================================================================
   SCROLL-TO-BOTTOM FLOATING BUTTON
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-conversation-scroll] + button,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > button[aria-label] {
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  border: 1px solid var(--mt-border-strong);
  box-shadow: var(--mt-shadow-choice);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-conversation-scroll] + button:hover:not(:disabled),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > button[aria-label]:hover:not(:disabled) {
  background: var(--mt-selected-bg);
  border-color: var(--mt-coral);
  color: var(--mt-coral-strong);
}
`;
		//#endregion
		//#region src/client/styles/chrome.ts
		const chromeCss = `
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
		//#endregion
		//#region src/client/styles/composer-hero.ts
		const composerHeroCss = `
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
		//#endregion
		//#region src/client/styles/motion.ts
		const RAIL_BTN = "body[data-dsh-momotalk][data-mt-rail=\"rail\"] [data-mt-part=\"app-frame\"]:not([data-sidebar-collapsed=\"true\"]):not([data-sidebar-drawer=\"true\"]) [data-mt-part=\"panel-list\"] button";
		const COMPACT_BTN = "body[data-dsh-momotalk][data-mt-rail=\"compact\"] [data-mt-part=\"app-frame\"]:not([data-sidebar-collapsed=\"true\"]) [data-mt-part=\"panel-list\"] button";
		const SEND_BTN = "body[data-dsh-momotalk] [data-slot=\"main.conversation\"] [data-composer-card] [data-mt-part=\"send-button\"]";
		const COMPOSER_PILL_BTN = "body[data-dsh-momotalk] [data-slot=\"main.conversation\"] [data-composer-card] button:not([data-mt-part=\"send-button\"])";
		const HERO_MENU_BTN = "body[data-dsh-momotalk] [data-slot=\"main.conversation\"] [data-content-phase=\"hero\"] button[aria-haspopup=\"menu\"]";
		const NEW_SESSION_BTN = "body[data-dsh-momotalk] [data-mt-part=\"app-frame\"]:not([data-sidebar-collapsed=\"true\"]) [data-mt-part=\"sidebar-root\"] [data-slot=\"sidebar.session.action\"] > button";
		const HEADER_PILL = "body[data-dsh-momotalk] .mt-header-pill";
		const TAB = "body[data-dsh-momotalk] [data-conversation-tabs] [role=\"tab\"]";
		const SETTINGS_BTNS = [
			"body[data-dsh-momotalk] .mt-settings-option",
			"body[data-dsh-momotalk] .mt-settings-option-btn",
			"body[data-dsh-momotalk] .mt-settings-btn"
		];
		const resetActive = (sels) => `${sels.map((s) => `${s}:active:not(:disabled)`).join(",\n")} {\n    transform: none;\n  }`;
		const motionCss = `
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

/* Header Character Pill */
${HEADER_PILL} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${HEADER_PILL}:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 10px rgba(154, 46, 74, 0.20);
}
body[data-dsh-momotalk] .mt-header-pill-avatar {
  transition: transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${HEADER_PILL}:hover .mt-header-pill-avatar {
  transform: scale(1.04);
  box-shadow: 0 0 0 2px var(--mt-coral);
}
${HEADER_PILL}:active:not(:disabled) {
  transform: scale(0.96);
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
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${COMPACT_BTN}:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(76, 91, 112, 0.10);
}
${COMPACT_BTN}:active:not(:disabled) {
  transform: scale(0.96);
}

/* New Session button */
${NEW_SESSION_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${NEW_SESSION_BTN}:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(251, 144, 167, 0.24);
}
${NEW_SESSION_BTN}:active:not(:disabled) {
  transform: scale(0.96);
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

/* Composer Send Button & Toolbar Pills */
${SEND_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${SEND_BTN}:hover:not(:disabled) {
  transform: scale(1.05);
  box-shadow: 0 4px 12px rgba(251, 144, 167, 0.40);
}
${SEND_BTN}:active:not(:disabled) {
  transform: scale(0.96);
}

${COMPOSER_PILL_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out);
}
${COMPOSER_PILL_BTN}:hover:not(:disabled) {
  transform: translateY(-1px);
}
${COMPOSER_PILL_BTN}:active:not(:disabled) {
  transform: scale(0.96);
}

${HERO_MENU_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${HERO_MENU_BTN}:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 10px rgba(251, 144, 167, 0.20);
}
${HERO_MENU_BTN}:active:not(:disabled) {
  transform: scale(0.96);
}

/* Hero Brand Mark subtle hop on hover */
body[data-dsh-momotalk] [data-mt-part="hero-shell"] [data-slot="conversation.hero.brand.mark"] {
  display: inline-flex;
  transition: transform var(--mt-dur-fast) var(--mt-ease-out);
}
body[data-dsh-momotalk] [data-mt-part="hero-shell"] > div:hover [data-slot="conversation.hero.brand.mark"] {
  animation: mt-logo-hop 340ms var(--mt-ease-out);
}

/* Settings & Modal buttons */
${SETTINGS_BTNS.map((s) => `${s}:active:not(:disabled)`).join(",\n")} {
  transform: scale(0.96);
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

/* Theme switch: suppress transitions for the swap frame */
body[data-dsh-momotalk][data-mt-no-transition],
body[data-dsh-momotalk][data-mt-no-transition] * {
  transition: none !important;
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
  body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-ws-pop="true"] .mt-ws-avatar,
  ${TAB}[aria-selected="true"] {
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
  ${resetActive([
			SEND_BTN,
			RAIL_BTN,
			COMPACT_BTN,
			COMPOSER_PILL_BTN,
			HERO_MENU_BTN,
			HEADER_PILL,
			TAB,
			NEW_SESSION_BTN,
			...SETTINGS_BTNS
		])}
  ${HEADER_PILL}:hover,
  ${HEADER_PILL}:hover .mt-header-pill-avatar,
  ${TAB}:hover,
  ${RAIL_BTN}:hover,
  ${COMPACT_BTN}:hover,
  ${NEW_SESSION_BTN}:hover,
  body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover .mt-ws-avatar,
  body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover .mt-ws-name,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-avatar:hover,
  ${SEND_BTN}:hover:not(:disabled),
  ${COMPOSER_PILL_BTN}:hover:not(:disabled),
  ${HERO_MENU_BTN}:hover {
    transform: none;
  }
}
`;
		//#endregion
		//#region src/client/styles/settings.ts
		const settingsCss = `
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
  border: 1px solid var(--mt-border);
  border-radius: var(--mt-radius-lg);
  padding: 14px 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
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
  border: 1px solid var(--mt-border);
  background: var(--mt-subtle-bg);
}

body[data-dsh-momotalk] .mt-toggle-btn {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 3px 4px;
  border: none;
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
  color: var(--mt-coral-strong);
}

body[data-dsh-momotalk] .mt-toggle-track {
  position: relative;
  width: 44px;
  height: 24px;
  border-radius: 999px;
  background: var(--mt-border-strong);
  border: 1px solid var(--mt-border-strong);
  box-sizing: border-box;
  flex: none;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] .mt-toggle-btn[aria-checked="true"] .mt-toggle-track {
  background: var(--mt-coral);
  border-color: var(--mt-header-border);
}

body[data-dsh-momotalk] .mt-toggle-thumb {
  position: absolute;
  top: 2px;
  left: 2px;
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
  border-color: var(--mt-coral);
}

body[data-dsh-momotalk] .mt-toggle-btn:focus-visible {
  outline: none;
}

body[data-dsh-momotalk] .mt-toggle-btn:focus-visible .mt-toggle-track {
  outline: 2px solid var(--mt-coral);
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
  border: 1px solid var(--mt-border);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-secondary);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-settings-option:hover:not(:disabled),
body[data-dsh-momotalk] .mt-settings-option-btn:hover:not(:disabled),
body[data-dsh-momotalk] .mt-settings-btn:hover:not(:disabled) {
  background: var(--mt-row-hover);
  border-color: var(--mt-border-strong);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] .mt-settings-option:active:not(:disabled),
body[data-dsh-momotalk] .mt-settings-option-btn:active:not(:disabled),
body[data-dsh-momotalk] .mt-settings-btn:active:not(:disabled) {
  transform: scale(0.98);
}

body[data-dsh-momotalk] .mt-settings-option:focus-visible,
body[data-dsh-momotalk] .mt-settings-option-btn:focus-visible,
body[data-dsh-momotalk] .mt-settings-btn:focus-visible {
  outline: 2px solid var(--mt-coral);
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-settings-option:disabled,
body[data-dsh-momotalk] .mt-settings-option-btn:disabled,
body[data-dsh-momotalk] .mt-settings-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-active="true"] {
  background: var(--mt-selected-bg);
  border-color: var(--mt-coral);
  color: var(--mt-text-primary);
  box-shadow: 0 0 0 1px var(--mt-coral);
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-active="true"]:hover:not(:disabled) {
  background: var(--mt-selected-bg);
  border-color: var(--mt-coral-strong);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="sky"][data-active="true"] {
  background: rgba(74, 138, 202, 0.14);
  border-color: var(--mt-sky);
  box-shadow: 0 0 0 1px var(--mt-sky);
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="sky"][data-active="true"]:hover:not(:disabled) {
  background: rgba(74, 138, 202, 0.18);
  border-color: var(--mt-sky-hover);
}

body[data-dsh-momotalk] .mt-settings-option-btn[data-user-bubble="sky"]:focus-visible {
  outline: 2px solid var(--mt-sky);
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-settings-btn-ghost {
  background: transparent;
  border-color: transparent;
  color: var(--mt-text-secondary);
}

body[data-dsh-momotalk] .mt-settings-btn-ghost:hover:not(:disabled) {
  background: var(--mt-row-hover);
  border-color: var(--mt-border);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] .mt-settings-option-active,
body[data-dsh-momotalk] .mt-settings-btn-primary {
  background: var(--mt-coral);
  border-color: var(--mt-header-border);
  color: #FFFFFF;
  font-weight: 600;
}

body[data-dsh-momotalk] .mt-settings-option-active:hover:not(:disabled),
body[data-dsh-momotalk] .mt-settings-btn-primary:hover:not(:disabled) {
  background: var(--mt-coral-strong);
  border-color: var(--mt-coral-strong);
  color: #FFFFFF;
}

body[data-dsh-momotalk] .mt-settings-btn-danger {
  border-color: var(--mt-selected-border);
  color: var(--mt-coral-strong);
  background: transparent;
}

body[data-dsh-momotalk] .mt-settings-btn-danger:hover:not(:disabled) {
  background: var(--mt-coral-soft);
  border-color: var(--mt-coral-strong);
}

body[data-dsh-momotalk] .mt-settings-select {
  height: 32px;
  padding: 0 10px;
  border-radius: var(--mt-radius-sm);
  border: 1px solid var(--mt-border-strong);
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
  border-color: var(--mt-coral);
  box-shadow: 0 0 0 2px rgba(251, 144, 167, 0.24);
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
  accent-color: var(--mt-coral);
  cursor: pointer;
}

body[data-dsh-momotalk] .mt-settings-switch-input:focus-visible,
body[data-dsh-momotalk] .mt-settings-checkbox input:focus-visible {
  outline: 2px solid var(--mt-coral);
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
  padding: 8px 10px;
  border-radius: var(--mt-radius-md);
  border: 1px solid var(--mt-border);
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
  width: min(460px, 100%);
  max-height: calc(100vh - 32px);
  overflow-y: auto;
  display: flex;
  flex-direction: column;
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  border: 1px solid var(--mt-border-strong);
  border-radius: var(--mt-radius-lg);
  box-shadow: var(--mt-shadow-popover);
  font-family: var(--mt-font-sans);
}

body[data-dsh-momotalk] .mt-modal-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 12px 16px;
  background: var(--mt-header-bg);
  color: var(--mt-header-text);
  border-bottom: 1px solid var(--mt-header-border);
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
  border: 1px solid var(--mt-border);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-secondary);
  font-family: inherit;
  font-size: 10.5px;
  cursor: pointer;
  min-width: 0;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] .mt-modal-library-item:hover:not(:disabled),
body[data-dsh-momotalk] .mt-modal-library-item:focus-visible {
  background: var(--mt-selected-bg);
  border-color: var(--mt-coral);
  color: var(--mt-coral-strong);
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
  border: 1px solid var(--mt-border-strong);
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
  border-color: var(--mt-coral);
  background: var(--mt-card-bg);
  box-shadow: 0 0 0 2px rgba(251, 144, 167, 0.24);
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
  align-items: center;
  justify-content: center;
  min-height: 46px;
  padding: 6px;
  border-radius: var(--mt-radius-md);
  border: 1px solid var(--mt-border);
  background: var(--mt-subtle-bg);
  color: var(--mt-text-secondary);
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-modal-pattern:hover,
body[data-dsh-momotalk] .mt-modal-pattern-btn:hover {
  background: var(--mt-row-hover);
  border-color: var(--mt-border-strong);
}

body[data-dsh-momotalk] .mt-modal-pattern:focus-visible,
body[data-dsh-momotalk] .mt-modal-pattern-btn:focus-visible {
  outline: 2px solid var(--mt-coral);
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-modal-pattern-active,
body[data-dsh-momotalk] .mt-modal-pattern-btn[data-selected="true"] {
  background: var(--mt-selected-bg);
  border-color: var(--mt-coral);
  color: var(--mt-coral-strong);
  box-shadow: 0 0 0 1px var(--mt-coral);
}

body[data-dsh-momotalk] .mt-modal-pattern-active:hover,
body[data-dsh-momotalk] .mt-modal-pattern-btn[data-selected="true"]:hover {
  background: var(--mt-selected-bg);
  border-color: var(--mt-coral-strong);
}

body[data-dsh-momotalk] .mt-modal-footer {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  padding: 12px 16px;
  border-top: 1px solid var(--mt-border);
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
  border: 1px solid var(--mt-border-strong);
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  font-family: inherit;
  font-size: 12.5px;
  font-weight: 500;
  line-height: 1.4;
  cursor: pointer;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] .mt-modal-btn:hover:not(:disabled) {
  background: var(--mt-row-hover);
  border-color: var(--mt-text-tertiary);
}

body[data-dsh-momotalk] .mt-modal-btn:active:not(:disabled) {
  transform: scale(0.98);
}

body[data-dsh-momotalk] .mt-modal-btn:focus-visible {
  outline: 2px solid var(--mt-coral);
  outline-offset: 2px;
}

body[data-dsh-momotalk] .mt-modal-btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}

body[data-dsh-momotalk] .mt-modal-btn-primary,
body[data-dsh-momotalk] .mt-modal-btn-save {
  background: var(--mt-coral);
  border-color: var(--mt-header-border);
  color: #FFFFFF;
  font-weight: 600;
}

body[data-dsh-momotalk] .mt-modal-btn-primary:hover:not(:disabled),
body[data-dsh-momotalk] .mt-modal-btn-save:hover:not(:disabled) {
  background: var(--mt-coral-strong);
  border-color: var(--mt-coral-strong);
  color: #FFFFFF;
}

body[data-dsh-momotalk] .mt-modal-btn-danger,
body[data-dsh-momotalk] .mt-modal-btn-reset {
  border-color: var(--mt-selected-border);
  color: var(--mt-coral-strong);
  background: transparent;
}

body[data-dsh-momotalk] .mt-modal-btn-danger:hover:not(:disabled),
body[data-dsh-momotalk] .mt-modal-btn-reset:hover:not(:disabled) {
  background: var(--mt-coral-soft);
  border-color: var(--mt-coral-strong);
}
`;
		//#endregion
		//#region src/client/styles/sidebar.ts
		const sidebarCss = `
/* ==========================================================================
   SHARED SIDEBAR SHELL (BOTH RAIL & COMPACT MODES — ZERO FLOATING STICKER GAP)
   ========================================================================== */
body[data-dsh-momotalk] [data-mt-part="sidebar-root"] {
  background: var(--mt-list-bg);
  color: var(--mt-text-primary);
  border-right: none !important;
  font-family: var(--mt-font-sans);
}

/* Remove DSH outer sidebar padding in BOTH rail & compact expanded states so the pink header is edge-to-edge */
body[data-dsh-momotalk] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="sidebar-root"] {
  position: relative;
  padding: 0 !important;
  background: var(--mt-list-bg);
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
/* Full-height #4C5B70 vertical rail backdrop from --mt-header-h pink header to bottom */
body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="sidebar-root"]::before {
  content: "";
  position: absolute;
  left: 0;
  top: var(--mt-header-h);
  bottom: 0;
  width: 56px;
  background: var(--mt-rail-bg);
  border-right: 1px solid var(--mt-rail-border);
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

body[data-dsh-momotalk][data-mt-rail="rail"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]):not([data-sidebar-drawer="true"]) [data-mt-part="workspaces-region"] {
  grid-column: 2 !important;
  grid-row: 1 !important;
  min-width: 0;
  padding: 0 0 10px 0 !important;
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
  background: var(--mt-selected-bg);
  border-color: var(--mt-selected-border);
  color: var(--mt-coral-strong);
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
  background: var(--mt-selected-bg);
  color: var(--mt-coral-strong);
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

body[data-dsh-momotalk][data-mt-rail="compact"] [data-mt-part="app-frame"]:not([data-sidebar-collapsed="true"]) [data-mt-part="workspaces-region"] {
  padding: 0 0 10px 0 !important;
}

/* ==========================================================================
   AUTHENTIC MOMOTALK FLAT CONTACT ROWS ([data-row-key^="workspace:"])
   Flat rows with crisp hairlines — no clunky floating white cards!
   ========================================================================== */
body[data-dsh-momotalk] [data-row-key^="workspace:"] {
  min-height: 52px !important;
  height: auto !important;
  padding: 8px 10px 8px 12px !important;
  margin: 0 !important;
  border-radius: 0 !important;
  background: var(--mt-card-bg);
  border: none !important;
  border-bottom: 1px solid var(--mt-border) !important;
  border-left: 3px solid transparent !important;
  gap: 8px !important;
  box-shadow: none !important;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-left-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover {
  background: var(--mt-row-hover);
}

body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-active="true"],
body[data-dsh-momotalk] [data-row-key^="workspace:"][aria-expanded="true"] {
  background: var(--mt-selected-bg);
  border-left: 3px solid var(--mt-coral) !important;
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

body[data-dsh-momotalk] .mt-ws-club {
  flex: none;
  max-width: 96px;
  padding: 0 6px;
  border-radius: 999px;
  background: var(--mt-badge-bg);
  border: 1px solid var(--mt-badge-border);
  color: var(--mt-badge-text);
  font-size: 10px;
  font-weight: 600;
  line-height: 15px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
  border-color: var(--mt-selected-border);
  color: var(--mt-coral-strong);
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
  background: var(--mt-list-bg);
  color: var(--mt-text-secondary);
  border-bottom: 1px solid var(--dsw-alias-border-l1, var(--mt-border));
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="sidebar.workspaces"] [data-mt-ws-container="true"] > [data-row-key^="session:"] {
  margin-left: 0;
  padding-left: 22px;
  border-left: 3px solid var(--mt-thread-guide);
}

body[data-dsh-momotalk] [data-row-key^="session:"]:hover {
  background-color: var(--mt-row-hover);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [data-row-key^="session:"][aria-selected="true"] {
  background-color: var(--mt-selected-bg);
  color: var(--mt-text-primary);
  font-weight: 600;
}

body[data-dsh-momotalk] [data-slot="sidebar.workspaces"] [data-mt-ws-container="true"] > [data-row-key^="session:"][aria-selected="true"] {
  border-left-color: var(--mt-coral);
}

/* Relative date pills (#DCE5EC border / #FB90A7 active highlight) */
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
  background: var(--mt-coral);
  border-color: var(--mt-coral);
  color: #FFFFFF;
}

/* Compact overflow button ("展开其余 N 个会话") */
body[data-dsh-momotalk] [data-row-key^="overflow:"] {
  margin-left: 0;
  width: 100%;
  height: 28px;
  padding: 0 12px 0 22px;
  border-radius: 0;
  border-left: 3px solid var(--mt-thread-guide);
  border-bottom: 1px solid var(--mt-border);
  background: var(--mt-list-bg);
  font-size: 11.5px;
  font-weight: 600;
  color: var(--mt-text-tertiary);
  transition: color var(--mt-dur-fast) var(--mt-ease-standard), background-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-row-key^="overflow:"]:hover {
  background: var(--mt-selected-bg);
  color: var(--mt-coral-strong);
}
`;
		//#endregion
		//#region src/client/styles/surfaces.ts
		const surfacesCss = `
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
  box-shadow: var(--mt-shadow-popover);
  padding: 5px;
  font-family: var(--mt-font-sans);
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
  background: var(--mt-selected-bg);
  color: var(--mt-coral-strong);
  font-weight: 600;
}

body[data-dsh-momotalk] [role="menuitemradio"][aria-checked="true"] svg,
body[data-dsh-momotalk] [role="menuitemcheckbox"][aria-checked="true"] svg,
body[data-dsh-momotalk] [role="option"][aria-selected="true"] svg {
  color: var(--mt-coral);
}

/* Native DSH Dialogs & Modals (智能体弹窗、权限设置、快捷命令、预览弹窗) */
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) {
  background: var(--mt-card-bg);
  color: var(--mt-text-primary);
  border: 1.5px solid var(--mt-border-strong);
  border-top: 4px solid var(--mt-coral);
  border-radius: var(--mt-radius-lg);
  box-shadow: var(--mt-shadow-popover);
  font-family: var(--mt-font-sans);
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
  border: 1px solid var(--mt-border-strong);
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
  border-color: var(--mt-coral);
  box-shadow: 0 0 0 2.5px rgba(251, 144, 167, 0.24);
  outline: none;
}

/* Dialog & Sub-page Tablists (智能体/插件/设置内页标签栏) */
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tablist"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tablist"] {
  gap: 6px;
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tab"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tab"] {
  border-radius: 999px;
  padding: 5px 14px;
  border: 1px solid transparent;
  font-weight: 600;
  color: var(--mt-text-secondary);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tab"]:hover,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tab"]:hover {
  background: var(--mt-row-hover);
  color: var(--mt-text-primary);
}

body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tab"][aria-selected="true"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tab"][aria-selected="true"] {
  background: var(--mt-selected-bg);
  color: var(--mt-coral-strong);
  border-color: var(--mt-selected-border);
  box-shadow: 0 1px 3px rgba(251, 144, 167, 0.14);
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
  border: 1px solid var(--mt-border);
  border-radius: var(--mt-radius-lg);
  padding: 14px 16px;
  box-shadow: var(--mt-shadow-card);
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
  border: 1px solid var(--mt-border);
  border-radius: var(--mt-radius-lg);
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
  border: 1px solid var(--mt-border-strong);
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
  border-color: var(--mt-coral);
  box-shadow: 0 0 0 2.5px rgba(251, 144, 167, 0.24);
  outline: none;
}

/* Switches, Checkboxes, Radios & Focus Rings across DSH inner surfaces */
body[data-dsh-momotalk] [role="switch"] {
  background-color: var(--mt-border-strong);
  border-color: var(--mt-border-strong);
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [role="switch"][aria-checked="true"] {
  background-color: var(--mt-coral);
  border-color: var(--mt-coral);
}

body[data-dsh-momotalk] [role="switch"]:focus-visible {
  box-shadow: 0 0 0 2.5px rgba(251, 144, 167, 0.28);
  outline: none;
}

body[data-dsh-momotalk] [role="checkbox"][aria-checked="true"],
body[data-dsh-momotalk] [role="radio"][aria-checked="true"] {
  background-color: var(--mt-coral);
  border-color: var(--mt-coral);
  color: #FFFFFF;
}

body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="checkbox"],
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] input[type="radio"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="checkbox"],
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) input[type="radio"] {
  accent-color: var(--mt-coral);
}

body[data-dsh-momotalk] [role="menuitem"]:focus-visible,
body[data-dsh-momotalk] [role="option"]:focus-visible,
body[data-dsh-momotalk] [role="dialog"]:not(.mt-modal-card) [role="tab"]:focus-visible,
body[data-dsh-momotalk] [data-mt-part="center-col"][data-mt-subpage="true"] [role="tab"]:focus-visible {
  outline: 2px solid rgba(251, 144, 167, 0.55);
  outline-offset: 1px;
}
`;
		//#endregion
		//#region src/client/styles/tokens.ts
		const tokensCss = `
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
		//#endregion
		//#region src/client/styles/index.ts
		function buildMomoTalkCss() {
			return [
				tokensCss,
				chromeCss,
				sidebarCss,
				chatCss,
				composerHeroCss,
				surfacesCss,
				settingsCss,
				motionCss
			].join("\n\n");
		}
		//#endregion
		//#region src/client/runtime/style-mount.ts
		const STYLE_ELEMENT_ID = "dsh-momotalk-style";
		const STYLE_PLUGIN_CSS = `${PACKAGE_NAME}/client.css`;
		function createStyleMount() {
			let cachedCss = null;
			let mountedEl = null;
			const getCss = () => {
				if (cachedCss !== null) return cachedCss;
				const built = buildMomoTalkCss();
				cachedCss = built;
				return built;
			};
			const removeExisting = () => {
				if (mountedEl) {
					mountedEl.remove();
					mountedEl = null;
				}
				if (typeof document !== "undefined") {
					const stale = document.getElementById(STYLE_ELEMENT_ID);
					if (stale) stale.remove();
				}
			};
			const sync = (active) => {
				if (typeof document === "undefined" || !document.head) return;
				if (!active) {
					removeExisting();
					return;
				}
				const css = getCss();
				let styleEl = mountedEl;
				if (!styleEl || !styleEl.isConnected) {
					const existing = document.getElementById(STYLE_ELEMENT_ID);
					if (existing instanceof HTMLStyleElement) styleEl = existing;
					else {
						if (existing) existing.remove();
						styleEl = document.createElement("style");
						styleEl.id = STYLE_ELEMENT_ID;
					}
					mountedEl = styleEl;
				}
				if (styleEl.getAttribute("data-plugin") !== "dsh-momotalk-ui") styleEl.setAttribute("data-plugin", PACKAGE_NAME);
				if (styleEl.getAttribute("data-plugin-css") !== STYLE_PLUGIN_CSS) styleEl.setAttribute("data-plugin-css", STYLE_PLUGIN_CSS);
				if (styleEl.textContent !== css) styleEl.textContent = css;
				if (styleEl.parentElement !== document.head) document.head.appendChild(styleEl);
			};
			const dispose = () => {
				removeExisting();
			};
			return {
				sync,
				dispose
			};
		}
		//#endregion
		//#region src/client/runtime/store.ts
		function samePeerSkinStatus(a, b) {
			return a.status === b.status && a.owner === b.owner && a.claudeStylePresent === b.claudeStylePresent;
		}
		function sameKnownWorkspaces(a, b) {
			if (a.length !== b.length) return false;
			for (let i = 0; i < a.length; i += 1) if (a[i].workspaceKey !== b[i].workspaceKey || a[i].label !== b[i].label || a[i].pathHint !== b[i].pathHint) return false;
			return true;
		}
		function createMomoTalkStore(options = {}) {
			const skinGuard = createSkinGuard();
			const styleMount = createStyleMount();
			const listeners = /* @__PURE__ */ new Set();
			const cached = readCachedState();
			const initialConfig = cached ? { ...cached.config } : { ...DEFAULT_CONFIG };
			const initialCharacters = cached ? { ...cached.characters } : {};
			const initialPeerStatus = skinGuard.apply(initialConfig);
			styleMount.sync(initialPeerStatus.status === "active");
			let snapshot = {
				config: initialConfig,
				characters: initialCharacters,
				peerSkinStatus: initialPeerStatus,
				activeWorkspaceKey: null,
				knownWorkspaces: [],
				editingWorkspaceKey: null,
				loading: true,
				error: null
			};
			let disposed = false;
			let configMutationSeq = 0;
			let characterMutationSeq = 0;
			const emit = () => {
				for (const listener of Array.from(listeners)) try {
					listener();
				} catch (err) {
					options.logger?.warn?.("[dsh-momotalk-ui] store subscriber threw:", err);
				}
			};
			const commit = (next) => {
				snapshot = next;
				emit();
			};
			const syncSkinAndStyles = (config) => {
				const nextPeer = skinGuard.apply(config);
				styleMount.sync(nextPeer.status === "active");
				return nextPeer;
			};
			const stopSkinObserver = skinGuard.observe(() => {
				if (disposed) return;
				const nextPeer = syncSkinAndStyles(snapshot.config);
				if (!samePeerSkinStatus(snapshot.peerSkinStatus, nextPeer)) commit({
					...snapshot,
					peerSkinStatus: nextPeer
				});
			});
			const getSnapshot = () => snapshot;
			const subscribe = (listener) => {
				listeners.add(listener);
				return () => {
					listeners.delete(listener);
				};
			};
			const updateConfig = async (patch) => {
				if (disposed) return;
				const seq = ++configMutationSeq;
				const nextConfig = normalizeConfig(patch, snapshot.config);
				const nextPeer = syncSkinAndStyles(nextConfig);
				writeCachedState({
					config: nextConfig,
					characters: snapshot.characters
				});
				commit({
					...snapshot,
					config: nextConfig,
					peerSkinStatus: nextPeer,
					error: null
				});
				try {
					const persisted = await putConfig(patch);
					if (disposed || seq !== configMutationSeq) return;
					const persistedPeer = syncSkinAndStyles(persisted);
					writeCachedState({
						config: persisted,
						characters: snapshot.characters
					});
					commit({
						...snapshot,
						config: persisted,
						peerSkinStatus: persistedPeer,
						error: null
					});
				} catch (err) {
					if (disposed || seq !== configMutationSeq) return;
					const message = err instanceof Error ? err.message : String(err);
					options.logger?.warn?.("[dsh-momotalk-ui] failed to persist config:", message);
					commit({
						...snapshot,
						error: message
					});
				}
			};
			const claimSkin = async () => {
				if (disposed) return;
				const seq = ++configMutationSeq;
				const nextConfig = {
					...snapshot.config,
					enabled: true
				};
				const nextPeer = skinGuard.claim(nextConfig);
				styleMount.sync(nextPeer.status === "active");
				writeCachedState({
					config: nextConfig,
					characters: snapshot.characters
				});
				commit({
					...snapshot,
					config: nextConfig,
					peerSkinStatus: nextPeer,
					error: null
				});
				try {
					const persisted = await putConfig({ enabled: true });
					if (disposed || seq !== configMutationSeq) return;
					const persistedPeer = syncSkinAndStyles(persisted);
					writeCachedState({
						config: persisted,
						characters: snapshot.characters
					});
					commit({
						...snapshot,
						config: persisted,
						peerSkinStatus: persistedPeer,
						error: null
					});
				} catch (err) {
					if (disposed || seq !== configMutationSeq) return;
					const message = err instanceof Error ? err.message : String(err);
					options.logger?.warn?.("[dsh-momotalk-ui] failed to persist claimSkin:", message);
					commit({
						...snapshot,
						error: message
					});
				}
			};
			const upsertCharacter = async (workspaceKey, profile) => {
				if (disposed) return;
				const key = workspaceKey.trim();
				if (!key) return;
				const seq = ++characterMutationSeq;
				const nextEntry = {
					workspaceKey: key,
					...profile.displayName !== void 0 ? { displayName: profile.displayName } : {},
					...profile.clubTag !== void 0 ? { clubTag: profile.clubTag } : {},
					...profile.bio !== void 0 ? { bio: profile.bio } : {},
					...profile.accentColor !== void 0 ? { accentColor: profile.accentColor } : {},
					...profile.patternIndex !== void 0 ? { patternIndex: profile.patternIndex } : {},
					...typeof profile.avatarDataUrl === "string" && profile.avatarDataUrl.trim().length > 0 ? { avatarDataUrl: profile.avatarDataUrl.trim() } : {}
				};
				const nextCharacters = {
					...snapshot.characters,
					[key]: nextEntry
				};
				writeCachedState({
					config: snapshot.config,
					characters: nextCharacters
				});
				commit({
					...snapshot,
					characters: nextCharacters,
					error: null
				});
				try {
					const persistedCharacters = await putCharacter(key, profile);
					if (disposed || seq !== characterMutationSeq) return;
					writeCachedState({
						config: snapshot.config,
						characters: persistedCharacters
					});
					commit({
						...snapshot,
						characters: persistedCharacters,
						error: null
					});
				} catch (err) {
					if (disposed || seq !== characterMutationSeq) return;
					const message = err instanceof Error ? err.message : String(err);
					options.logger?.warn?.("[dsh-momotalk-ui] failed to persist character:", message);
					commit({
						...snapshot,
						error: message
					});
				}
			};
			const resetCharacter = async (workspaceKey) => {
				if (disposed) return;
				const key = workspaceKey.trim();
				if (!key) return;
				const seq = ++characterMutationSeq;
				const nextCharacters = { ...snapshot.characters };
				delete nextCharacters[key];
				writeCachedState({
					config: snapshot.config,
					characters: nextCharacters
				});
				commit({
					...snapshot,
					characters: nextCharacters,
					error: null
				});
				try {
					const persistedCharacters = await deleteCharacter(key);
					if (disposed || seq !== characterMutationSeq) return;
					writeCachedState({
						config: snapshot.config,
						characters: persistedCharacters
					});
					commit({
						...snapshot,
						characters: persistedCharacters,
						error: null
					});
				} catch (err) {
					if (disposed || seq !== characterMutationSeq) return;
					const message = err instanceof Error ? err.message : String(err);
					options.logger?.warn?.("[dsh-momotalk-ui] failed to reset character:", message);
					commit({
						...snapshot,
						error: message
					});
				}
			};
			const openCharacterEditor = (workspaceKey) => {
				if (disposed) return;
				const nextKey = workspaceKey === null ? null : workspaceKey.trim() || null;
				if (snapshot.editingWorkspaceKey === nextKey) return;
				commit({
					...snapshot,
					editingWorkspaceKey: nextKey
				});
			};
			const setKnownWorkspaces = (workspaces) => {
				if (disposed) return;
				if (sameKnownWorkspaces(snapshot.knownWorkspaces, workspaces)) return;
				commit({
					...snapshot,
					knownWorkspaces: workspaces.map((w) => ({ ...w }))
				});
			};
			const setActiveWorkspaceKey = (workspaceKey) => {
				if (disposed) return;
				if (snapshot.activeWorkspaceKey === workspaceKey) return;
				commit({
					...snapshot,
					activeWorkspaceKey: workspaceKey
				});
			};
			const hydrate = async () => {
				if (disposed) return;
				const startConfigSeq = configMutationSeq;
				const startCharacterSeq = characterMutationSeq;
				try {
					const remote = await fetchState();
					if (disposed) return;
					const nextConfig = configMutationSeq > startConfigSeq ? snapshot.config : remote.config;
					const nextCharacters = characterMutationSeq > startCharacterSeq ? snapshot.characters : remote.characters;
					const nextPeer = syncSkinAndStyles(nextConfig);
					writeCachedState({
						config: nextConfig,
						characters: nextCharacters
					});
					commit({
						...snapshot,
						config: nextConfig,
						characters: nextCharacters,
						peerSkinStatus: nextPeer,
						loading: false,
						error: null
					});
				} catch (err) {
					if (disposed) return;
					const nextPeer = syncSkinAndStyles(snapshot.config);
					const message = err instanceof Error ? err.message : String(err);
					options.logger?.warn?.("[dsh-momotalk-ui] state hydration fell back to cache:", message);
					commit({
						...snapshot,
						peerSkinStatus: nextPeer,
						loading: false
					});
				}
			};
			const dispose = () => {
				if (disposed) return;
				disposed = true;
				stopSkinObserver();
				styleMount.dispose();
				skinGuard.dispose();
				listeners.clear();
			};
			return {
				getSnapshot,
				subscribe,
				updateConfig,
				claimSkin,
				upsertCharacter,
				resetCharacter,
				openCharacterEditor,
				getAvatarDataUri: generateAvatarDataUri,
				getDefaultDisplayName,
				getDefaultAccent,
				getDefaultPatternIndex,
				hydrate,
				setKnownWorkspaces,
				setActiveWorkspaceKey,
				dispose
			};
		}
		//#endregion
		//#region src/client/ui/CharacterEditModal.tsx
		const KIVOTOS_ACCENTS = [
			{
				color: "#FB90A7",
				name: "MomoTalk 珊瑚粉"
			},
			{
				color: "#4A8ACA",
				name: "夏莱天蓝"
			},
			{
				color: "#5AC8D8",
				name: "阿拜多斯青"
			},
			{
				color: "#7B68EE",
				name: "千年科学紫"
			},
			{
				color: "#F5A623",
				name: "圣三一琥珀"
			},
			{
				color: "#E05263",
				name: "格黑娜绯红"
			},
			{
				color: "#48B884",
				name: "百鬼夜行翠"
			},
			{
				color: "#64748B",
				name: "SRT 深灰蓝"
			}
		];
		const PATTERN_INDICES = [
			0,
			1,
			2,
			3,
			4,
			5
		];
		const AVATAR_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
		const AVATAR_TARGET_CHARS = 31e3;
		const AVATAR_MAX_CHARS = 32e3;
		const SUPPORTED_IMAGE_MIME = /* @__PURE__ */ new Set([
			"image/png",
			"image/jpeg",
			"image/webp"
		]);
		const SUPPORTED_IMAGE_EXT_RE = /\.(png|jpe?g|webp)$/i;
		function isSupportedImageBlob(blob, nameHint) {
			const mime = blob.type.trim().toLowerCase();
			if (mime) return SUPPORTED_IMAGE_MIME.has(mime);
			return Boolean(nameHint && SUPPORTED_IMAGE_EXT_RE.test(nameHint));
		}
		async function loadImageFromBlob(blob) {
			const objectUrl = URL.createObjectURL(blob);
			try {
				const img = await new Promise((resolve, reject) => {
					const image = new Image();
					image.onload = () => resolve(image);
					image.onerror = () => reject(/* @__PURE__ */ new Error("无法解码所选图片，请确认文件为有效的 PNG / JPEG / WebP 图像"));
					image.src = objectUrl;
				});
				if (img.naturalWidth <= 0 || img.naturalHeight <= 0) throw new Error("图片尺寸无效，无法读取图像内容");
				return img;
			} finally {
				URL.revokeObjectURL(objectUrl);
			}
		}
		function renderSquareAvatarDataUrl(img, size, mimeType, quality) {
			const canvas = document.createElement("canvas");
			canvas.width = size;
			canvas.height = size;
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error("当前环境不支持 Canvas 图像处理");
			const srcW = img.naturalWidth;
			const srcH = img.naturalHeight;
			const side = Math.min(srcW, srcH);
			const sx = Math.floor((srcW - side) / 2);
			const sy = Math.floor((srcH - side) / 2);
			if (mimeType === "image/jpeg") {
				ctx.fillStyle = "#FFFFFF";
				ctx.fillRect(0, 0, size, size);
			}
			ctx.imageSmoothingEnabled = true;
			ctx.imageSmoothingQuality = "high";
			ctx.drawImage(img, sx, sy, side, side, 0, 0, size, size);
			return canvas.toDataURL(mimeType, quality);
		}
		async function processCustomAvatarBlob(blob, nameHint) {
			if (!isSupportedImageBlob(blob, nameHint)) throw new Error("仅支持 PNG、JPEG 或 WebP 格式的图片文件");
			const img = await loadImageFromBlob(blob);
			const webp128 = renderSquareAvatarDataUrl(img, 128, "image/webp", .9);
			if (webp128.startsWith("data:image/webp;base64,") && AVATAR_DATA_URL_RE.test(webp128) && webp128.length <= AVATAR_TARGET_CHARS) return webp128;
			const jpeg128 = renderSquareAvatarDataUrl(img, 128, "image/jpeg", .86);
			if (AVATAR_DATA_URL_RE.test(jpeg128) && jpeg128.length <= AVATAR_TARGET_CHARS) return jpeg128;
			const jpeg96 = renderSquareAvatarDataUrl(img, 96, "image/jpeg", .8);
			if (!AVATAR_DATA_URL_RE.test(jpeg96)) throw new Error("生成的头像数据格式无效，请更换图片后重试");
			if (jpeg96.length > AVATAR_MAX_CHARS) throw new Error("图片压缩后仍超过 32 KB 上限，请换用更简洁或尺寸更小的图片");
			return jpeg96;
		}
		const fallbackInputStyle = {
			width: "100%",
			boxSizing: "border-box",
			padding: "8px 10px",
			borderRadius: 8,
			border: "1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.32))",
			background: "var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.06))",
			color: "var(--dsw-alias-label-primary, currentColor)",
			fontSize: 13,
			fontFamily: "inherit",
			outline: "none"
		};
		const fallbackBtnStyle$1 = {
			appearance: "none",
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			padding: "7px 14px",
			borderRadius: 8,
			border: "1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.32))",
			background: "var(--dsw-alias-bg-layer-2, transparent)",
			color: "var(--dsw-alias-label-primary, currentColor)",
			fontSize: 12,
			fontWeight: 500,
			cursor: "pointer",
			fontFamily: "inherit"
		};
		function CharacterEditModal({ store }) {
			const snapshot = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
			const workspaceKey = snapshot.editingWorkspaceKey;
			const [displayName, setDisplayName] = (0, react.useState)("");
			const [clubTag, setClubTag] = (0, react.useState)("");
			const [bio, setBio] = (0, react.useState)("");
			const [accentColor, setAccentColor] = (0, react.useState)("#FB90A7");
			const [patternIndex, setPatternIndex] = (0, react.useState)(0);
			const [avatarDataUrl, setAvatarDataUrl] = (0, react.useState)(void 0);
			const [processingAvatar, setProcessingAvatar] = (0, react.useState)(false);
			const [dragActive, setDragActive] = (0, react.useState)(false);
			const [uploadNotice, setUploadNotice] = (0, react.useState)(null);
			const [libraryDir, setLibraryDir] = (0, react.useState)("");
			const [libraryItems, setLibraryItems] = (0, react.useState)([]);
			const [libraryLoading, setLibraryLoading] = (0, react.useState)(false);
			const [libraryError, setLibraryError] = (0, react.useState)(null);
			const [submitting, setSubmitting] = (0, react.useState)(false);
			const [localError, setLocalError] = (0, react.useState)(null);
			const [closing, setClosing] = (0, react.useState)(false);
			const closingRef = (0, react.useRef)(false);
			const closeTimerRef = (0, react.useRef)(null);
			const fileInputRef = (0, react.useRef)(null);
			const requestClose = (0, react.useCallback)(() => {
				if (closingRef.current) return;
				closingRef.current = true;
				setClosing(true);
				closeTimerRef.current = setTimeout(() => {
					closeTimerRef.current = null;
					store.openCharacterEditor(null);
				}, 160);
			}, [store]);
			(0, react.useEffect)(() => () => {
				if (closeTimerRef.current !== null) clearTimeout(closeTimerRef.current);
			}, []);
			(0, react.useEffect)(() => {
				if (!workspaceKey) return;
				const current = store.getSnapshot();
				const profile = current.characters[workspaceKey];
				const known = current.knownWorkspaces.find((w) => w.workspaceKey === workspaceKey);
				setDisplayName(profile?.displayName ?? known?.label ?? store.getDefaultDisplayName(workspaceKey));
				setClubTag(profile?.clubTag ?? "");
				setBio(profile?.bio ?? "");
				setAccentColor(profile?.accentColor ?? store.getDefaultAccent(workspaceKey));
				setPatternIndex(typeof profile?.patternIndex === "number" && profile.patternIndex >= 0 && profile.patternIndex <= 5 ? profile.patternIndex : store.getDefaultPatternIndex(workspaceKey));
				setAvatarDataUrl(profile?.avatarDataUrl || void 0);
				setProcessingAvatar(false);
				setDragActive(false);
				setUploadNotice(null);
				if (fileInputRef.current) fileInputRef.current.value = "";
				setLocalError(null);
				setSubmitting(false);
				closingRef.current = false;
				setClosing(false);
			}, [workspaceKey, store]);
			const loadLibrary = (0, react.useCallback)(async () => {
				setLibraryLoading(true);
				setLibraryError(null);
				try {
					const res = await fetchLocalAvatars();
					setLibraryDir(res.dir);
					setLibraryItems(res.items);
				} catch (err) {
					setLibraryError(err instanceof Error ? err.message : String(err));
				} finally {
					setLibraryLoading(false);
				}
			}, []);
			(0, react.useEffect)(() => {
				if (!workspaceKey) return;
				loadLibrary();
			}, [workspaceKey, loadLibrary]);
			const applyAvatarBlob = (0, react.useCallback)(async (blob, nameHint, successNotice) => {
				if (submitting || processingAvatar) return;
				setProcessingAvatar(true);
				setLocalError(null);
				setUploadNotice(null);
				try {
					const processed = await processCustomAvatarBlob(blob, nameHint);
					setAvatarDataUrl(processed);
					if (successNotice) setUploadNotice(successNotice);
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setProcessingAvatar(false);
				}
			}, [submitting, processingAvatar]);
			(0, react.useEffect)(() => {
				if (!workspaceKey) return;
				const onPaste = (event) => {
					if (submitting || processingAvatar) return;
					const items = event.clipboardData?.items;
					if (!items) return;
					for (const item of Array.from(items)) if (item.type.startsWith("image/")) {
						const file = item.getAsFile();
						if (file) {
							event.preventDefault();
							applyAvatarBlob(file, file.name, "已从剪贴板粘贴头像（点击保存生效）");
							return;
						}
					}
				};
				window.addEventListener("paste", onPaste);
				return () => window.removeEventListener("paste", onPaste);
			}, [
				workspaceKey,
				submitting,
				processingAvatar,
				applyAvatarBlob
			]);
			(0, react.useEffect)(() => {
				if (!workspaceKey) return;
				const onKeyDown = (event) => {
					if (event.key === "Escape" && !submitting && !processingAvatar) {
						event.preventDefault();
						requestClose();
					}
				};
				window.addEventListener("keydown", onKeyDown);
				return () => window.removeEventListener("keydown", onKeyDown);
			}, [
				workspaceKey,
				submitting,
				processingAvatar,
				requestClose
			]);
			if (!workspaceKey) return null;
			const isSkinActive = snapshot.peerSkinStatus.status === "active";
			const defaultName = store.getDefaultDisplayName(workspaceKey);
			const previewName = displayName.trim() || defaultName;
			const previewUri = avatarDataUrl || store.getAvatarDataUri(workspaceKey, previewName, accentColor, patternIndex);
			const hasSavedProfile = Boolean(snapshot.characters[workspaceKey]);
			const handleClose = () => {
				if (submitting || processingAvatar) return;
				requestClose();
			};
			const handleAvatarFileChange = async (event) => {
				const file = event.target.files?.[0];
				event.target.value = "";
				if (!file || submitting || processingAvatar) return;
				await applyAvatarBlob(file, file.name, "已加载本地图片（点击保存生效）");
			};
			const handlePreviewDragOver = (event) => {
				if (submitting || processingAvatar) return;
				event.preventDefault();
				if (!dragActive) setDragActive(true);
			};
			const handlePreviewDragLeave = (event) => {
				if (event.currentTarget.contains(event.relatedTarget)) return;
				setDragActive(false);
			};
			const handlePreviewDrop = (event) => {
				event.preventDefault();
				setDragActive(false);
				if (submitting || processingAvatar) return;
				const file = event.dataTransfer?.files?.[0];
				if (!file) return;
				applyAvatarBlob(file, file.name, "已拖入图片（点击保存生效）");
			};
			const handlePickLibraryAvatar = async (item) => {
				if (submitting || processingAvatar) return;
				setProcessingAvatar(true);
				setLocalError(null);
				setUploadNotice(null);
				try {
					const response = await fetch(item.url, {
						credentials: "same-origin",
						cache: "no-store"
					});
					if (!response.ok) throw new Error(`读取图库头像失败（${response.status}）`);
					const processed = await processCustomAvatarBlob(await response.blob(), item.fileName);
					setAvatarDataUrl(processed);
					setUploadNotice(`已选取图库头像：${item.label}（点击保存生效）`);
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setProcessingAvatar(false);
				}
			};
			const handleRestoreGeometricAvatar = () => {
				if (submitting || processingAvatar) return;
				setAvatarDataUrl(void 0);
				setUploadNotice(null);
				setLocalError(null);
				if (fileInputRef.current) fileInputRef.current.value = "";
			};
			const handleSave = async (event) => {
				event.preventDefault();
				if (submitting || processingAvatar) return;
				setSubmitting(true);
				setLocalError(null);
				try {
					const trimmedName = displayName.trim();
					const trimmedClub = clubTag.trim();
					const trimmedBio = bio.trim();
					await store.upsertCharacter(workspaceKey, {
						displayName: trimmedName || void 0,
						clubTag: trimmedClub || void 0,
						bio: trimmedBio || void 0,
						accentColor,
						patternIndex,
						avatarDataUrl: avatarDataUrl || void 0
					});
					requestClose();
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setSubmitting(false);
				}
			};
			const handleReset = async () => {
				if (submitting || processingAvatar) return;
				setSubmitting(true);
				setLocalError(null);
				try {
					await store.resetCharacter(workspaceKey);
					requestClose();
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setSubmitting(false);
				}
			};
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
				className: "mt-modal-backdrop",
				"data-mt-state": closing ? "closing" : "open",
				[QUIET_ATTR]: "true",
				role: "presentation",
				onClick: (e) => {
					if (e.target === e.currentTarget) handleClose();
				},
				style: {
					position: "fixed",
					inset: 0,
					zIndex: 40,
					display: "flex",
					alignItems: "center",
					justifyContent: "center",
					padding: 16,
					...isSkinActive ? {} : { background: "rgba(15, 20, 30, 0.56)" }
				},
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
					className: "mt-modal-card",
					role: "dialog",
					"aria-modal": "true",
					"aria-labelledby": "mt-character-modal-title",
					style: {
						position: "relative",
						zIndex: 40,
						width: "100%",
						maxWidth: 480,
						maxHeight: "calc(100vh - 32px)",
						overflowY: "auto",
						boxSizing: "border-box",
						...isSkinActive ? {} : {
							borderRadius: 14,
							border: "1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.3))",
							background: "var(--dsw-alias-bg-overlay, var(--dsw-alias-bg-base, #FFFFFF))",
							color: "var(--dsw-alias-label-primary, #1F2937)",
							boxShadow: "0 18px 48px rgba(0, 0, 0, 0.28)"
						}
					},
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "mt-modal-header",
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "space-between",
							gap: 12,
							...isSkinActive ? {} : {
								padding: "12px 16px",
								background: "#FB90A7",
								color: "#FFFFFF",
								borderBottom: "1px solid #EA7E96"
							}
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							style: { minWidth: 0 },
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								id: "mt-character-modal-title",
								className: "mt-modal-title",
								style: {
									margin: 0,
									fontSize: 16,
									fontWeight: 700
								},
								children: "编辑工作区角色资料"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "mt-modal-workspace-key",
								title: workspaceKey,
								style: {
									fontSize: 11,
									fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
									overflow: "hidden",
									textOverflow: "ellipsis",
									whiteSpace: "nowrap",
									marginTop: 2,
									...isSkinActive ? {} : { opacity: .9 }
								},
								children: workspaceKey
							})]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
							type: "button",
							className: "mt-modal-close",
							onClick: handleClose,
							"aria-label": "关闭角色编辑弹窗",
							style: isSkinActive ? {
								fontSize: 16,
								lineHeight: 1
							} : {
								...fallbackBtnStyle$1,
								background: "transparent",
								borderColor: "transparent",
								color: "#FFFFFF",
								padding: "4px 10px",
								fontSize: 16,
								lineHeight: 1
							},
							children: "×"
						})]
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("form", {
						onSubmit: (e) => void handleSave(e),
						style: {
							display: "flex",
							flexDirection: "column"
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "mt-modal-body",
							style: isSkinActive ? void 0 : {
								padding: 16,
								display: "flex",
								flexDirection: "column",
								gap: 14
							},
							children: [
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "mt-modal-preview-row",
									"data-mt-drop-active": dragActive ? "true" : "false",
									onDragOver: handlePreviewDragOver,
									onDragLeave: handlePreviewDragLeave,
									onDrop: handlePreviewDrop,
									style: isSkinActive ? void 0 : {
										display: "flex",
										alignItems: "center",
										gap: 14,
										padding: 12,
										borderRadius: 10,
										border: dragActive ? "1.5px dashed #FB90A7" : "1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22))",
										background: dragActive ? "rgba(251, 144, 167, 0.12)" : "var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.05))"
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
										className: "mt-modal-avatar-preview",
										src: previewUri,
										alt: previewName,
										width: 64,
										height: 64,
										style: {
											width: 64,
											height: 64,
											borderRadius: 999,
											flexShrink: 0,
											objectFit: "cover",
											border: `2px solid ${accentColor}`
										}
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											minWidth: 0,
											flex: 1
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												style: {
													fontWeight: 700,
													fontSize: 15
												},
												children: previewName
											}),
											clubTag.trim() ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "mt-modal-club-badge",
												style: isSkinActive ? void 0 : {
													display: "inline-block",
													marginTop: 4,
													fontSize: 11,
													padding: "1px 7px",
													borderRadius: 999,
													background: "rgba(251, 144, 167, 0.16)",
													color: "#FB90A7",
													fontWeight: 500
												},
												children: clubTag.trim()
											}) : null,
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												style: {
													fontSize: 11,
													opacity: .78,
													marginTop: 4
												},
												children: avatarDataUrl ? "已选择自定义头像（保存后立即同步）" : "默认几何占位 · 推荐上传你喜欢的角色图片"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
												ref: fileInputRef,
												type: "file",
												accept: "image/png,image/jpeg,image/webp",
												onChange: (e) => void handleAvatarFileChange(e),
												style: { display: "none" }
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "mt-modal-avatar-controls",
												style: isSkinActive ? void 0 : {
													display: "flex",
													flexWrap: "wrap",
													gap: 6,
													marginTop: 6
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "mt-modal-btn",
													disabled: submitting || processingAvatar,
													onClick: () => fileInputRef.current?.click(),
													style: isSkinActive ? void 0 : fallbackBtnStyle$1,
													children: processingAvatar ? "处理中…" : "上传自定义头像"
												}), avatarDataUrl ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "mt-modal-btn mt-modal-btn-danger",
													disabled: submitting || processingAvatar,
													onClick: handleRestoreGeometricAvatar,
													style: isSkinActive ? void 0 : {
														...fallbackBtnStyle$1,
														borderColor: "#FB90A7",
														color: "#E06380",
														background: "transparent"
													},
													children: "恢复几何头像"
												}) : null]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "mt-modal-upload-hint",
												style: isSkinActive ? void 0 : {
													fontSize: 11,
													opacity: .72,
													marginTop: 4
												},
												children: "支持点击上传、拖入此处或按 Ctrl+V 直接粘贴图片（PNG/JPEG/WebP，自动压至 ≤32 KB）"
											}),
											uploadNotice ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "mt-modal-upload-ok",
												role: "status",
												style: isSkinActive ? void 0 : {
													fontSize: 11.5,
													fontWeight: 600,
													color: "#E06380",
													marginTop: 4
												},
												children: uploadNotice
											}) : null
										]
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "mt-modal-field",
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 6
									},
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "mt-modal-library-header",
											style: {
												display: "flex",
												alignItems: "center",
												justifyContent: "space-between",
												gap: 8
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
												className: "mt-modal-label",
												style: {
													fontSize: 12,
													fontWeight: 600
												},
												children: [
													"本地头像图库（",
													libraryItems.length,
													"）"
												]
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "mt-modal-btn",
												disabled: libraryLoading || processingAvatar || submitting,
												onClick: () => void loadLibrary(),
												style: isSkinActive ? {
													minHeight: 24,
													padding: "2px 9px",
													fontSize: 11.5
												} : {
													...fallbackBtnStyle$1,
													minHeight: 24,
													padding: "2px 9px",
													fontSize: 11.5
												},
												children: libraryLoading ? "读取中…" : "刷新图库"
											})]
										}),
										libraryDir ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "mt-modal-library-path",
											title: libraryDir,
											style: isSkinActive ? void 0 : {
												fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
												fontSize: 10.5,
												opacity: .72,
												overflow: "hidden",
												textOverflow: "ellipsis",
												whiteSpace: "nowrap"
											},
											children: ["目录：", libraryDir]
										}) : null,
										libraryError ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "mt-modal-library-empty",
											style: isSkinActive ? void 0 : {
												fontSize: 11.5,
												color: "#E05263"
											},
											children: ["读取图库失败：", libraryError]
										}) : libraryItems.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "mt-modal-library-grid",
											style: {
												display: "grid",
												gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
												gap: 8,
												maxHeight: 148,
												overflowY: "auto"
											},
											children: libraryItems.map((item) => /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "mt-modal-library-item",
												disabled: processingAvatar || submitting,
												title: item.fileName,
												"aria-label": `选取头像 ${item.label}`,
												onClick: () => void handlePickLibraryAvatar(item),
												style: isSkinActive ? void 0 : {
													...fallbackBtnStyle$1,
													flexDirection: "column",
													gap: 4,
													padding: "6px 4px",
													fontSize: 10.5
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
													className: "mt-modal-library-thumb",
													src: item.url,
													alt: item.label,
													loading: "lazy",
													decoding: "async",
													width: 42,
													height: 42,
													style: isSkinActive ? void 0 : {
														width: 42,
														height: 42,
														borderRadius: "50%",
														objectFit: "cover"
													}
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "mt-modal-library-name",
													style: isSkinActive ? void 0 : {
														width: "100%",
														overflow: "hidden",
														textOverflow: "ellipsis",
														whiteSpace: "nowrap",
														textAlign: "center"
													},
													children: item.label
												})]
											}, item.fileName))
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "mt-modal-library-empty",
											style: isSkinActive ? void 0 : {
												padding: "10px 12px",
												borderRadius: 8,
												border: "1px dashed var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.32))",
												fontSize: 11.5,
												opacity: .78
											},
											children: "图库暂无图片。你可以把喜欢的 PNG / JPEG / WebP 头像放进上面的目录后点「刷新图库」，也可直接拖入上方预览区或按 Ctrl+V 粘贴截图。"
										})
									]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "mt-modal-field",
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 5
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "mt-modal-label",
										style: {
											fontSize: 12,
											fontWeight: 600
										},
										children: "角色名称（Display Name）"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "text",
										className: "mt-modal-input",
										style: isSkinActive ? void 0 : fallbackInputStyle,
										maxLength: 60,
										value: displayName,
										placeholder: defaultName,
										onChange: (e) => setDisplayName(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "mt-modal-field",
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 5
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "mt-modal-label",
										style: {
											fontSize: 12,
											fontWeight: 600
										},
										children: "社团 / 部门标签（Club Tag）"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "text",
										className: "mt-modal-input",
										style: isSkinActive ? void 0 : fallbackInputStyle,
										maxLength: 40,
										value: clubTag,
										placeholder: "例如：夏莱工程部 / Veritas / 对策委员会",
										onChange: (e) => setClubTag(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
									className: "mt-modal-field",
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 5
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "mt-modal-label",
										style: {
											fontSize: 12,
											fontWeight: 600
										},
										children: "个人签名 / 简介（Bio）"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "text",
										className: "mt-modal-input",
										style: isSkinActive ? void 0 : fallbackInputStyle,
										maxLength: 120,
										value: bio,
										placeholder: "例如：随时准备帮老师处理这个仓库的任务！",
										onChange: (e) => setBio(e.target.value)
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "mt-modal-field",
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 6
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "mt-modal-label",
										style: {
											fontSize: 12,
											fontWeight: 600
										},
										children: "基沃托斯主题色（Accent Color）"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "mt-modal-swatches",
										style: {
											display: "flex",
											flexWrap: "wrap",
											gap: 8
										},
										children: KIVOTOS_ACCENTS.map((item) => {
											const selected = accentColor.toLowerCase() === item.color.toLowerCase();
											return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "mt-modal-swatch",
												"data-selected": selected ? "true" : "false",
												"aria-label": item.name,
												title: `${item.name} (${item.color})`,
												"aria-pressed": selected,
												onClick: () => setAccentColor(item.color),
												style: isSkinActive ? { background: item.color } : {
													width: 28,
													height: 28,
													borderRadius: 999,
													border: selected ? "2px solid currentColor" : "2px solid transparent",
													outline: selected ? `2px solid ${item.color}` : "none",
													outlineOffset: 1,
													background: item.color,
													cursor: "pointer",
													padding: 0
												}
											}, item.color);
										})
									})]
								}),
								/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "mt-modal-field",
									style: {
										display: "flex",
										flexDirection: "column",
										gap: 6
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
										className: "mt-modal-label",
										style: {
											fontSize: 12,
											fontWeight: 600
										},
										children: "几何纹样（Geometric Pattern）"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "mt-modal-patterns",
										style: {
											display: "grid",
											gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
											gap: 8
										},
										children: PATTERN_INDICES.map((idx) => {
											const selected = patternIndex === idx;
											const styleLabel = `纹样 ${idx + 1}`;
											const patternPreview = store.getAvatarDataUri(workspaceKey, previewName, accentColor, idx);
											return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "mt-modal-pattern-btn",
												"data-selected": selected ? "true" : "false",
												"aria-label": styleLabel,
												title: styleLabel,
												"aria-pressed": selected,
												onClick: () => setPatternIndex(idx),
												style: isSkinActive ? void 0 : {
													...fallbackBtnStyle$1,
													padding: 6,
													borderRadius: 10,
													borderColor: selected ? accentColor : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
													background: selected ? "rgba(251, 144, 167, 0.14)" : "transparent"
												},
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
													src: patternPreview,
													alt: styleLabel,
													width: 34,
													height: 34,
													style: {
														width: 34,
														height: 34,
														borderRadius: 999,
														display: "block"
													}
												})
											}, idx);
										})
									})]
								}),
								localError ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "mt-modal-error",
									role: "alert",
									style: isSkinActive ? void 0 : {
										padding: "8px 10px",
										borderRadius: 8,
										background: "rgba(224, 82, 99, 0.12)",
										color: "#E05263",
										fontSize: 12
									},
									children: ["操作提示：", localError]
								}) : null
							]
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "mt-modal-footer",
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 10,
								...isSkinActive ? {} : {
									padding: "12px 16px",
									borderTop: "1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.24))"
								}
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mt-modal-btn mt-modal-btn-reset",
								disabled: submitting || processingAvatar || !hasSavedProfile,
								onClick: () => void handleReset(),
								style: isSkinActive ? void 0 : {
									...fallbackBtnStyle$1,
									opacity: submitting || processingAvatar || !hasSavedProfile ? .5 : 1,
									cursor: submitting || processingAvatar || !hasSavedProfile ? "not-allowed" : "pointer"
								},
								children: "重置默认"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									alignItems: "center",
									gap: 8
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "button",
									className: "mt-modal-btn mt-modal-btn-cancel",
									disabled: submitting || processingAvatar,
									onClick: handleClose,
									style: isSkinActive ? void 0 : fallbackBtnStyle$1,
									children: "取消"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "mt-modal-btn mt-modal-btn-save",
									disabled: submitting || processingAvatar,
									style: isSkinActive ? void 0 : {
										...fallbackBtnStyle$1,
										background: "#FB90A7",
										borderColor: "#EA7E96",
										color: "#FFFFFF",
										fontWeight: 600
									},
									children: submitting ? "保存中…" : "保存"
								})]
							})]
						})]
					})]
				})
			});
		}
		//#endregion
		//#region src/client/ui/HeaderCharacterPill.tsx
		function HeaderCharacterPill({ store }) {
			const { config, peerSkinStatus, activeWorkspaceKey, characters, knownWorkspaces } = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
			if (!config.enabled || peerSkinStatus.status !== "active" || !activeWorkspaceKey) return null;
			const profile = characters[activeWorkspaceKey];
			const known = knownWorkspaces.find((w) => w.workspaceKey === activeWorkspaceKey);
			const displayName = profile?.displayName?.trim() || known?.label || store.getDefaultDisplayName(activeWorkspaceKey);
			const clubTag = config.showClubTag ? profile?.clubTag?.trim() : "";
			const avatarUri = profile?.avatarDataUrl || store.getAvatarDataUri(activeWorkspaceKey, displayName, profile?.accentColor, profile?.patternIndex);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				className: "mt-header-pill",
				onClick: () => store.openCharacterEditor(activeWorkspaceKey),
				title: `编辑当前工作区角色：${displayName}`,
				"aria-label": `编辑当前工作区角色：${displayName}`,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
						className: "mt-header-pill-avatar",
						src: avatarUri,
						alt: "",
						"aria-hidden": "true",
						width: 20,
						height: 20
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mt-header-pill-name",
						children: displayName
					}),
					clubTag ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mt-header-pill-club",
						children: clubTag
					}) : null
				]
			});
		}
		//#endregion
		//#region src/client/ui/SettingsPanel.tsx
		const THEME_OPTIONS = [
			{
				value: "daylight",
				label: "MomoTalk Daylight 经典浅色（推荐）",
				desc: "经典 MomoTalk 桃粉 + 明亮白底"
			},
			{
				value: "schale-night",
				label: "Schale Night 深色护眼",
				desc: "夏莱夜间模式，低眩光深海军蓝"
			},
			{
				value: "auto",
				label: "跟随 DeepSeek Harness 系统明暗",
				desc: "自动同步 DeepSeek Harness 浅色 / 深色模式"
			}
		];
		const RAIL_OPTIONS = [{
			value: "rail",
			label: "经典 56px 竖排图标轨",
			desc: "左侧深灰蓝竖排图标导航条（滚动常驻）"
		}, {
			value: "compact",
			label: "顶部双列紧凑条",
			desc: "规整双列快捷导航，适合窄屏或小窗"
		}];
		const ASSISTANT_BUBBLE_OPTIONS = [{
			value: "classic-slate",
			label: "经典深灰蓝气泡 #4C5B70（MomoTalk 原味 · 推荐）",
			desc: "原味 MomoTalk 学生气泡，代码块与表格自动保持高对比可读性"
		}, {
			value: "clean-card",
			label: "纯白高对比卡片 #FFFFFF",
			desc: "纯白卡片风格，适合长时间阅读密集文档与 Diff"
		}];
		const USER_BUBBLE_OPTIONS = [{
			value: "sky",
			label: "学院天蓝 #4A8ACA（推荐）",
			swatch: "#4A8ACA"
		}, {
			value: "coral",
			label: "桃粉 #FB90A7",
			swatch: "#FB90A7"
		}];
		function MomoToggleSwitch({ checked, disabled, stateOn, stateOff, ariaLabel, isSkinActive, onChange }) {
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
				type: "button",
				role: "switch",
				className: "mt-toggle-btn",
				"aria-checked": checked,
				"aria-label": ariaLabel,
				disabled,
				onClick: () => onChange(!checked),
				style: isSkinActive ? void 0 : {
					appearance: "none",
					display: "inline-flex",
					alignItems: "center",
					gap: 8,
					padding: "3px 4px",
					border: "none",
					borderRadius: 999,
					background: "transparent",
					cursor: disabled ? "not-allowed" : "pointer",
					flexShrink: 0,
					fontFamily: "inherit",
					opacity: disabled ? .5 : 1
				},
				children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "mt-toggle-state",
					style: isSkinActive ? void 0 : {
						fontSize: 12,
						fontWeight: 600,
						minWidth: 38,
						textAlign: "right",
						color: checked ? "#E06380" : "var(--dsw-alias-label-tertiary, #8A99AD)"
					},
					children: checked ? stateOn : stateOff
				}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
					className: "mt-toggle-track",
					"aria-hidden": "true",
					style: isSkinActive ? void 0 : {
						position: "relative",
						width: 44,
						height: 24,
						borderRadius: 999,
						background: checked ? "#FB90A7" : "rgba(138, 153, 173, 0.45)",
						border: `1px solid ${checked ? "#EA7E96" : "rgba(138, 153, 173, 0.6)"}`,
						boxSizing: "border-box",
						flexShrink: 0,
						display: "inline-block"
					},
					children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mt-toggle-thumb",
						style: isSkinActive ? void 0 : {
							position: "absolute",
							top: 2,
							left: 2,
							width: 18,
							height: 18,
							borderRadius: "50%",
							background: "#FFFFFF",
							boxShadow: "0 1px 2px rgba(45, 55, 72, 0.24)",
							transform: checked ? "translateX(20px)" : "translateX(0)",
							transition: "transform 160ms cubic-bezier(0.23, 1, 0.32, 1)"
						}
					})
				})]
			});
		}
		const rootStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 16,
			color: "var(--mt-text-primary, var(--dsw-alias-label-primary, currentColor))",
			fontSize: 13,
			lineHeight: 1.5,
			maxWidth: 780
		};
		const cardStyle = {
			display: "flex",
			flexDirection: "column",
			gap: 12,
			padding: 16,
			borderRadius: 12,
			border: "1px solid var(--mt-border, var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28)))",
			background: "var(--mt-surface, var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.05)))"
		};
		const sectionTitleStyle = {
			margin: 0,
			fontSize: 14,
			fontWeight: 600,
			color: "var(--mt-text-primary, var(--dsw-alias-label-primary, currentColor))"
		};
		const mutedStyle = {
			margin: 0,
			fontSize: 12,
			color: "var(--mt-text-secondary, var(--dsw-alias-label-secondary, currentColor))",
			opacity: .82
		};
		const fallbackBtnStyle = {
			appearance: "none",
			display: "inline-flex",
			alignItems: "center",
			justifyContent: "center",
			gap: 6,
			padding: "6px 12px",
			borderRadius: 8,
			border: "1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.32))",
			background: "var(--dsw-alias-bg-layer-2, transparent)",
			color: "var(--dsw-alias-label-primary, currentColor)",
			fontSize: 12,
			fontWeight: 500,
			cursor: "pointer",
			fontFamily: "inherit",
			lineHeight: 1.4
		};
		const fallbackPrimaryBtnStyle = {
			...fallbackBtnStyle,
			background: "#FB90A7",
			borderColor: "#EA7E96",
			color: "#FFFFFF",
			fontWeight: 600
		};
		const optionBtnLayoutStyle = {
			flexDirection: "column",
			alignItems: "flex-start",
			padding: "10px 12px",
			textAlign: "left"
		};
		function buildDirectoryEntries(knownWorkspaces, savedKeys, store) {
			const seen = /* @__PURE__ */ new Set();
			const entries = [];
			for (const ws of knownWorkspaces) {
				if (!ws.workspaceKey || seen.has(ws.workspaceKey)) continue;
				seen.add(ws.workspaceKey);
				entries.push({
					workspaceKey: ws.workspaceKey,
					label: ws.label || store.getDefaultDisplayName(ws.workspaceKey),
					pathHint: ws.pathHint
				});
			}
			for (const key of savedKeys) {
				if (!key || seen.has(key)) continue;
				seen.add(key);
				entries.push({
					workspaceKey: key,
					label: store.getDefaultDisplayName(key),
					pathHint: key
				});
			}
			return entries;
		}
		function SettingsPanel({ store }) {
			const snapshot = (0, react.useSyncExternalStore)(store.subscribe, store.getSnapshot, store.getSnapshot);
			const [pendingAction, setPendingAction] = (0, react.useState)(null);
			const [localError, setLocalError] = (0, react.useState)(null);
			const { config, characters, peerSkinStatus, knownWorkspaces, loading, error } = snapshot;
			const normalizedAssistantBubble = config.assistantBubble === "classic-slate-prose" ? "classic-slate" : config.assistantBubble;
			const directoryEntries = buildDirectoryEntries(knownWorkspaces, Object.keys(characters), store);
			const runAction = async (key, task) => {
				setPendingAction(key);
				setLocalError(null);
				try {
					await task();
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setPendingAction(null);
				}
			};
			const showSkinBanner = peerSkinStatus.claudeStylePresent || peerSkinStatus.status === "yielded";
			const isSkinActive = peerSkinStatus.status === "active";
			const effectiveError = localError ?? error;
			return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
				className: "mt-settings-root",
				style: rootStyle,
				children: [
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("header", {
						className: "mt-settings-header",
						style: {
							display: "flex",
							alignItems: "center",
							justifyContent: "flex-start",
							gap: 12,
							paddingBottom: 4
						},
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "mt-settings-brand-icon",
							"aria-hidden": "true",
							style: {
								display: "inline-flex",
								alignItems: "center",
								justifyContent: "center",
								width: 36,
								height: 36,
								borderRadius: 10,
								background: "rgba(251, 144, 167, 0.16)",
								color: "var(--mt-coral, #FB90A7)",
								flexShrink: 0,
								padding: 4,
								boxSizing: "border-box"
							},
							dangerouslySetInnerHTML: { __html: MOMOTALK_DSH_MARK_SVG }
						}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "mt-settings-header-text",
							style: { minWidth: 0 },
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h2", {
								className: "mt-settings-title",
								style: {
									margin: 0,
									fontSize: 16,
									fontWeight: 700,
									color: "var(--mt-text-primary, var(--dsw-alias-label-primary, currentColor))"
								},
								children: "MomoTalk UI 主题与角色设置"
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
								className: "mt-settings-subtitle",
								style: mutedStyle,
								children: "蔚蓝档案 MomoTalk 风格界面皮肤 · 独立存储于 ~/.dsh/dsh-momotalk-ui/，不修改会话数据"
							})]
						})]
					}),
					effectiveError ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
						className: "mt-settings-error",
						role: "alert",
						style: {
							padding: "10px 12px",
							borderRadius: 8,
							border: "1px solid var(--dsw-alias-state-error-primary, #E05263)",
							background: "rgba(224, 82, 99, 0.1)",
							color: "var(--dsw-alias-state-error-primary, #E05263)",
							fontSize: 12
						},
						children: ["操作失败：", effectiveError]
					}) : null,
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "mt-settings-card",
						style: cardStyle,
						children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "mt-settings-toggle-row",
							style: {
								display: "flex",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 16,
								flexWrap: "nowrap"
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									minWidth: 0,
									flex: 1
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-label",
									style: sectionTitleStyle,
									children: "启用 MomoTalk UI 主题"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("p", {
									className: "mt-settings-desc",
									style: {
										...mutedStyle,
										marginTop: 4
									},
									children: "支持 <1 帧瞬时切换；启用后自动休眠 dsh-claude-style，关闭时自动恢复原皮肤且零残留。"
								})]
							}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MomoToggleSwitch, {
								checked: config.enabled,
								disabled: loading || pendingAction === "enabled",
								stateOn: "已启用",
								stateOff: "已关闭",
								ariaLabel: "启用 MomoTalk UI 主题",
								isSkinActive,
								onChange: (next) => {
									runAction("enabled", () => store.updateConfig({ enabled: next }));
								}
							})]
						}), showSkinBanner ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
							className: "mt-settings-banner",
							"data-skin-status": peerSkinStatus.status,
							style: {
								display: "flex",
								flexWrap: "wrap",
								alignItems: "center",
								justifyContent: "space-between",
								gap: 12,
								padding: "10px 12px",
								borderRadius: 8,
								border: peerSkinStatus.status === "yielded" ? "1px solid rgba(251, 144, 167, 0.65)" : "1px solid var(--mt-border, var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28)))",
								background: peerSkinStatus.status === "yielded" ? "rgba(251, 144, 167, 0.12)" : "var(--mt-surface-elevated, var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.08)))"
							},
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "mt-settings-banner-text",
								style: {
									flex: "1 1 240px",
									fontSize: 12
								},
								children: peerSkinStatus.status === "yielded" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: "皮肤控制权已让位：" }),
									"当前由 ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: peerSkinStatus.owner ?? "其他皮肤插件" }),
									" 接管界面",
									peerSkinStatus.claudeStylePresent ? "（检测到 dsh-claude-style 正在运行）" : "",
									"。"
								] }) : peerSkinStatus.status === "active" ? /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: "多皮肤协同中：" }),
									"已检测到 ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "dsh-claude-style" }),
									"，当前已为其自动休眠；关闭 MomoTalk 后将自动恢复。"
								] }) : /* @__PURE__ */ (0, react_jsx_runtime.jsxs)(react_jsx_runtime.Fragment, { children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("strong", { children: "检测到共存皮肤：" }),
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "dsh-claude-style" }),
									peerSkinStatus.owner ? `（当前持有者：${peerSkinStatus.owner}）` : "",
									"，可随时一键切换为 MomoTalk。"
								] })
							}), peerSkinStatus.status !== "active" ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
								type: "button",
								className: "mt-settings-btn mt-settings-btn-primary",
								style: isSkinActive ? void 0 : fallbackPrimaryBtnStyle,
								disabled: pendingAction === "claim",
								onClick: () => void runAction("claim", () => store.claimSkin()),
								children: pendingAction === "claim" ? "切换中…" : "切换为 MomoTalk 皮肤"
							}) : null]
						}) : null]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "mt-settings-card",
						style: cardStyle,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: "mt-settings-section-title",
								style: sectionTitleStyle,
								children: "视觉与布局控制"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "mt-settings-field",
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 6
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-field-label",
									style: { fontWeight: 500 },
									children: "主题模式（Theme Mode）"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-option-grid",
									style: {
										display: "grid",
										gridTemplateColumns: "repeat(auto-fit, minmax(170px, 1fr))",
										gap: 8
									},
									children: THEME_OPTIONS.map((opt) => {
										const active = config.themeMode === opt.value;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "mt-settings-option-btn",
											"data-active": active ? "true" : "false",
											"aria-pressed": active,
											disabled: pendingAction === "themeMode",
											onClick: () => void runAction("themeMode", () => store.updateConfig({ themeMode: opt.value })),
											style: isSkinActive ? optionBtnLayoutStyle : {
												...fallbackBtnStyle,
												...optionBtnLayoutStyle,
												borderColor: active ? "#FB90A7" : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
												background: active ? "rgba(251, 144, 167, 0.14)" : "var(--dsw-alias-bg-layer-2, transparent)"
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: { fontWeight: 600 },
												children: opt.label
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: {
													...mutedStyle,
													fontSize: 11
												},
												children: opt.desc
											})]
										}, opt.value);
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "mt-settings-field",
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 6
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-field-label",
									style: { fontWeight: 500 },
									children: "左侧导航轨（Left Rail Mode）"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-option-grid",
									style: {
										display: "grid",
										gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
										gap: 8
									},
									children: RAIL_OPTIONS.map((opt) => {
										const active = config.railMode === opt.value;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "mt-settings-option-btn",
											"data-active": active ? "true" : "false",
											"aria-pressed": active,
											disabled: pendingAction === "railMode",
											onClick: () => void runAction("railMode", () => store.updateConfig({ railMode: opt.value })),
											style: isSkinActive ? optionBtnLayoutStyle : {
												...fallbackBtnStyle,
												...optionBtnLayoutStyle,
												borderColor: active ? "#FB90A7" : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
												background: active ? "rgba(251, 144, 167, 0.14)" : "var(--dsw-alias-bg-layer-2, transparent)"
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: { fontWeight: 600 },
												children: opt.label
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: {
													...mutedStyle,
													fontSize: 11
												},
												children: opt.desc
											})]
										}, opt.value);
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "mt-settings-field",
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 6
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-field-label",
									style: { fontWeight: 500 },
									children: "助手 / 学生消息气泡（Assistant Bubble）"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-option-grid",
									style: {
										display: "grid",
										gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
										gap: 8
									},
									children: ASSISTANT_BUBBLE_OPTIONS.map((opt) => {
										const active = normalizedAssistantBubble === opt.value;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "mt-settings-option-btn",
											"data-active": active ? "true" : "false",
											"aria-pressed": active,
											disabled: pendingAction === "assistantBubble",
											onClick: () => void runAction("assistantBubble", () => store.updateConfig({ assistantBubble: opt.value })),
											style: isSkinActive ? optionBtnLayoutStyle : {
												...fallbackBtnStyle,
												...optionBtnLayoutStyle,
												borderColor: active ? "#FB90A7" : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
												background: active ? "rgba(251, 144, 167, 0.14)" : "var(--dsw-alias-bg-layer-2, transparent)"
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: { fontWeight: 600 },
												children: opt.label
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: {
													...mutedStyle,
													fontSize: 11
												},
												children: opt.desc
											})]
										}, opt.value);
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "mt-settings-field",
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 6
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-field-label",
									style: { fontWeight: 500 },
									children: "用户 / 老师气泡配色（User Bubble）"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-option-grid",
									style: {
										display: "flex",
										flexWrap: "wrap",
										gap: 8
									},
									children: USER_BUBBLE_OPTIONS.map((opt) => {
										const active = config.userBubble === opt.value;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "mt-settings-option-btn",
											"data-active": active ? "true" : "false",
											"data-user-bubble": opt.value,
											"aria-pressed": active,
											disabled: pendingAction === "userBubble",
											onClick: () => void runAction("userBubble", () => store.updateConfig({ userBubble: opt.value })),
											style: isSkinActive ? void 0 : {
												...fallbackBtnStyle,
												padding: "8px 14px",
												borderColor: active ? opt.swatch : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
												background: active ? opt.value === "sky" ? "rgba(74, 138, 202, 0.14)" : "rgba(251, 144, 167, 0.14)" : "var(--dsw-alias-bg-layer-2, transparent)"
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												"aria-hidden": "true",
												style: {
													width: 12,
													height: 12,
													borderRadius: 999,
													background: opt.swatch,
													display: "inline-block"
												}
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: { fontWeight: 600 },
												children: opt.label
											})]
										}, opt.value);
									})
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "mt-settings-toggle-list",
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 8,
									paddingTop: 4
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "mt-settings-toggle-item",
									style: isSkinActive ? void 0 : {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: 16,
										padding: "10px 12px",
										borderRadius: 10,
										border: "1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
										background: "var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04))"
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											minWidth: 0,
											flex: 1
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											style: {
												fontWeight: 600,
												fontSize: 13
											},
											children: "显示社团标签（Show Club Tag）"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											style: {
												...mutedStyle,
												fontSize: 11.5,
												marginTop: 2
											},
											children: "在联系人列表、顶栏胶囊和聊天气泡旁展示学生社团徽章"
										})]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MomoToggleSwitch, {
										checked: config.showClubTag,
										disabled: pendingAction === "showClubTag",
										stateOn: "开启",
										stateOff: "关闭",
										ariaLabel: "显示社团标签",
										isSkinActive,
										onChange: (next) => {
											runAction("showClubTag", () => store.updateConfig({ showClubTag: next }));
										}
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									className: "mt-settings-toggle-item",
									style: isSkinActive ? void 0 : {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: 16,
										padding: "10px 12px",
										borderRadius: 10,
										border: "1px solid var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
										background: "var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04))"
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											minWidth: 0,
											flex: 1
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											style: {
												fontWeight: 600,
												fontSize: 13
											},
											children: "显示角色签名 / 简介（Show Bio）"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											style: {
												...mutedStyle,
												fontSize: 11.5,
												marginTop: 2
											},
											children: "在左侧工作区联系人下方展示个性签名或路径副信息"
										})]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MomoToggleSwitch, {
										checked: config.showBio,
										disabled: pendingAction === "showBio",
										stateOn: "开启",
										stateOff: "关闭",
										ariaLabel: "显示角色签名 / 简介",
										isSkinActive,
										onChange: (next) => {
											runAction("showBio", () => store.updateConfig({ showBio: next }));
										}
									})]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "mt-settings-card",
						style: cardStyle,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								style: {
									display: "flex",
									alignItems: "center",
									justifyContent: "space-between",
									gap: 12
								},
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
									className: "mt-settings-section-title",
									style: sectionTitleStyle,
									children: "工作区角色名录（Workspace Character Directory）"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
									className: "mt-settings-count",
									style: mutedStyle,
									children: [
										"共 ",
										directoryEntries.length,
										" 个工作区"
									]
								})]
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("p", {
								className: "mt-settings-note",
								style: mutedStyle,
								children: [
									"说明：默认使用确定性基沃托斯几何头像；推荐在「编辑」弹窗中上传你喜欢的图片、直接 ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "Ctrl+V" }),
									" 粘贴截图、拖入预览区，或将高清 PNG/JPEG/WebP 放入 ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "~/.dsh/dsh-momotalk-ui/avatars/" }),
									" 从本地图库一键选取。"
								]
							}),
							directoryEntries.length === 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "mt-settings-empty",
								style: {
									padding: 16,
									borderRadius: 8,
									border: "1px dashed var(--mt-border, var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28)))",
									textAlign: "center",
									...mutedStyle
								},
								children: "暂无已发现的工作区。打开或切换到任意工作区后，它会自动出现在此列表中供你自定义学生资料。"
							}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
								className: "mt-settings-char-list",
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 8
								},
								children: directoryEntries.map((entry) => {
									const saved = characters[entry.workspaceKey];
									const displayName = saved?.displayName?.trim() || entry.label;
									const clubTag = saved?.clubTag?.trim();
									const bio = saved?.bio?.trim();
									const avatarUri = saved?.avatarDataUrl || store.getAvatarDataUri(entry.workspaceKey, displayName, saved?.accentColor, saved?.patternIndex);
									const isResetting = pendingAction === `reset:${entry.workspaceKey}`;
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "mt-settings-char-row",
										style: {
											display: "flex",
											alignItems: "center",
											gap: 12,
											padding: "10px 12px",
											borderRadius: 10,
											border: "1px solid var(--mt-border, var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.22)))",
											background: "var(--mt-surface-elevated, var(--dsw-alias-bg-layer-2, rgba(128, 128, 128, 0.04)))"
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
												className: "mt-settings-char-avatar",
												src: avatarUri,
												alt: displayName,
												width: 40,
												height: 40,
												style: {
													width: 40,
													height: 40,
													borderRadius: 999,
													flexShrink: 0,
													objectFit: "cover",
													border: "1px solid rgba(128, 128, 128, 0.2)"
												}
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "mt-settings-char-info",
												style: {
													flex: 1,
													minWidth: 0
												},
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														style: {
															display: "flex",
															alignItems: "center",
															flexWrap: "wrap",
															gap: 6
														},
														children: [
															/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "mt-settings-char-name",
																style: {
																	fontWeight: 600,
																	overflow: "hidden",
																	textOverflow: "ellipsis",
																	whiteSpace: "nowrap"
																},
																children: displayName
															}),
															clubTag ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "mt-settings-char-club",
																style: isSkinActive ? void 0 : {
																	fontSize: 11,
																	padding: "1px 6px",
																	borderRadius: 999,
																	background: "rgba(251, 144, 167, 0.16)",
																	color: "#FB90A7",
																	fontWeight: 500
																},
																children: clubTag
															}) : null,
															saved ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
																className: "mt-settings-char-badge",
																style: {
																	fontSize: 10,
																	padding: "1px 5px",
																	borderRadius: 4,
																	border: "1px solid var(--mt-border, var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.3)))",
																	opacity: .78
																},
																children: "已自定义"
															}) : null
														]
													}),
													bio ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "mt-settings-char-bio",
														style: {
															...mutedStyle,
															marginTop: 2,
															overflow: "hidden",
															textOverflow: "ellipsis",
															whiteSpace: "nowrap"
														},
														children: bio
													}) : null,
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "mt-settings-char-key",
														title: entry.workspaceKey,
														style: {
															...mutedStyle,
															fontSize: 11,
															marginTop: 2,
															fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
															overflow: "hidden",
															textOverflow: "ellipsis",
															whiteSpace: "nowrap"
														},
														children: entry.pathHint || entry.workspaceKey
													})
												]
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												className: "mt-settings-char-actions",
												style: {
													display: "flex",
													alignItems: "center",
													gap: 6,
													flexShrink: 0
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "mt-settings-btn",
													style: isSkinActive ? void 0 : fallbackBtnStyle,
													onClick: () => store.openCharacterEditor(entry.workspaceKey),
													children: "编辑"
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "mt-settings-btn mt-settings-btn-ghost",
													style: isSkinActive ? void 0 : {
														...fallbackBtnStyle,
														opacity: !saved || isResetting ? .5 : 1,
														cursor: !saved || isResetting ? "not-allowed" : "pointer"
													},
													disabled: !saved || isResetting,
													onClick: () => void runAction(`reset:${entry.workspaceKey}`, () => store.resetCharacter(entry.workspaceKey)),
													children: isResetting ? "重置中…" : "重置"
												})]
											})
										]
									}, entry.workspaceKey);
								})
							})
						]
					})
				]
			});
		}
		//#endregion
		//#region src/client/ui/slots.ts
		function toDisposer(candidate) {
			if (typeof candidate === "function") return candidate;
			if (candidate !== null && typeof candidate === "object" && "dispose" in candidate && typeof candidate.dispose === "function") {
				const disposable = candidate;
				return () => disposable.dispose();
			}
			return null;
		}
		function registerSlots(ctx, store) {
			const disposers = /* @__PURE__ */ new Set();
			let disposed = false;
			const addDisposer = (fn) => {
				const disposer = toDisposer(fn);
				if (!disposer) return;
				if (disposed) {
					try {
						disposer();
					} catch {}
					return;
				}
				disposers.add(disposer);
			};
			const mountOnSlots = (slots) => {
				if (disposed || typeof slots.inject !== "function" || typeof slots.register !== "function") return;
				const safeInject = (slotName, options, render) => {
					try {
						let regOff = null;
						let injectOff = null;
						injectOff = toDisposer(slots.inject(slotName, () => {
							if (disposed) return () => {};
							regOff = toDisposer(slots.register(options, render));
							return regOff ?? (() => {});
						}));
						addDisposer(() => {
							if (injectOff) injectOff();
							else regOff?.();
						});
					} catch (err) {
						ctx.logger?.warn?.(`[${PACKAGE_NAME}] failed to register slot "${slotName}":`, err);
					}
				};
				safeInject("settings.section", {
					name: "settings.section",
					id: "momotalk",
					order: 23,
					label: () => "MomoTalk UI"
				}, () => (0, react.createElement)(SettingsPanel, { store }));
				safeInject("plugins.bundle.config", {
					name: "plugins.bundle.config",
					key: PACKAGE_NAME
				}, () => (0, react.createElement)(SettingsPanel, { store }));
				safeInject("conversation.session.header.utilities", {
					name: "conversation.session.header.utilities",
					id: "momotalk-character-pill",
					order: 5
				}, () => (0, react.createElement)(HeaderCharacterPill, { store }));
			};
			try {
				if (typeof ctx.inject === "function") addDisposer(ctx.inject(["slots"], (scope) => {
					if (disposed) return;
					const resolved = scope?.slots ?? ctx.slots;
					if (resolved) mountOnSlots(resolved);
				}));
				else if (ctx.slots) mountOnSlots(ctx.slots);
			} catch (err) {
				ctx.logger?.warn?.(`[${PACKAGE_NAME}] failed to inject slots service:`, err);
			}
			return () => {
				if (disposed) return;
				disposed = true;
				const list = Array.from(disposers);
				disposers.clear();
				for (const dispose of list) try {
					dispose();
				} catch {}
			};
		}
		function mountGlobalOverlay(store) {
			if (typeof document === "undefined" || !document.body) return () => {};
			const host = document.createElement("div");
			host.setAttribute(QUIET_ATTR, "true");
			host.className = "mt-overlay-host";
			document.body.appendChild(host);
			const root = (0, react_dom_client.createRoot)(host);
			root.render((0, react.createElement)(CharacterEditModal, { store }));
			let unmounted = false;
			return () => {
				if (unmounted) return;
				unmounted = true;
				try {
					root.unmount();
				} catch {}
				host.remove();
			};
		}
		//#endregion
		//#region src/client/index.ts
		const name = PACKAGE_NAME;
		const inject = [];
		function apply(ctx) {
			const store = createMomoTalkStore({ logger: ctx.logger });
			const domBridge = createDomBridge(store, ctx.logger);
			const disposeSlots = registerSlots(ctx, store);
			const disposeOverlay = mountGlobalOverlay(store);
			domBridge.start();
			store.hydrate();
			const disposeAll = () => {
				domBridge.dispose();
				disposeOverlay();
				disposeSlots();
				store.dispose();
			};
			if (typeof ctx.effect === "function") ctx.effect(() => disposeAll, `${PACKAGE_NAME}:client`);
		}
		//#endregion
		exports.apply = apply;
		exports.inject = inject;
		exports.name = name;
		return module.exports;
	}
});
