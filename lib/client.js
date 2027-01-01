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
			showClubTag: true,
			autoRandomAvatar: true,
			soundEnabled: true,
			uiSoundEnabled: true,
			soundMode: "all",
			soundVolume: 60,
			academyAccent: "schale",
			watermarkEnabled: false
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
		function ensureStudentHeader(el, avatarUri, avatarFallback, isAcademyEmblem, badgeColor, displayName, clubTag) {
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
				avatarEl.addEventListener("error", () => {
					if (avatarEl.dataset.mtFallbackApplied === "true") return;
					const fb = avatarEl.dataset.mtFallbackSrc;
					if (fb) {
						avatarEl.dataset.mtFallbackApplied = "true";
						avatarEl.removeAttribute("data-mt-avatar-kind");
						avatarEl.style.removeProperty("--mt-avatar-badge-bg");
						avatarEl.setAttribute("src", fb);
					}
				});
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
			if (avatarEl) {
				avatarEl.dataset.mtFallbackSrc = avatarFallback;
				if (avatarEl.dataset.mtExpectedSrc !== avatarUri) {
					avatarEl.dataset.mtExpectedSrc = avatarUri;
					avatarEl.dataset.mtFallbackApplied = "false";
					if (avatarEl.getAttribute("src") !== avatarUri) avatarEl.setAttribute("src", avatarUri);
				}
				if (isAcademyEmblem && avatarEl.dataset.mtFallbackApplied !== "true") {
					if (avatarEl.getAttribute("data-mt-avatar-kind") !== "academy") avatarEl.setAttribute("data-mt-avatar-kind", "academy");
					if (badgeColor) avatarEl.style.setProperty("--mt-avatar-badge-bg", badgeColor);
					else avatarEl.style.removeProperty("--mt-avatar-badge-bg");
				} else if (avatarEl.hasAttribute("data-mt-avatar-kind") || avatarEl.style.getPropertyValue("--mt-avatar-badge-bg")) {
					avatarEl.removeAttribute("data-mt-avatar-kind");
					avatarEl.style.removeProperty("--mt-avatar-badge-bg");
				}
			}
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
			const resolvedAvatar = store.resolveAvatarUrl(personaKey, profile, displayName);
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
					if (pos === "solo" || pos === "first") ensureStudentHeader(node, resolvedAvatar.primary, resolvedAvatar.fallback, resolvedAvatar.isAcademyEmblem, resolvedAvatar.badgeColor, displayName, clubTag);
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
		//#region src/client/runtime/hero-greeting.ts
		const HERO_ROOT_CLASS = "mt-hero-arona";
		const HERO_ENHANCED_ATTR = "data-mt-hero-enhanced";
		const HERO_PERIOD_ATTR = "data-mt-hero-period";
		const HERO_NATIVE_ATTR = "data-mt-hero-native";
		const CUSTOM_GREETING_ATTR = "data-mt-custom-greeting";
		const MORNING_ICON_SVG = `<svg viewBox="0 0 18 18" width="12" height="12" fill="none" aria-hidden="true"><circle cx="9" cy="9" r="3.4" fill="currentColor"/><path d="M9 2.2v1.9M9 13.9v1.9M2.2 9h1.9M13.9 9h1.9M4.2 4.2l1.3 1.3M12.5 12.5l1.3 1.3M13.8 4.2l-1.3 1.3M5.5 12.5l-1.3 1.3" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>`;
		const AFTERNOON_ICON_SVG = `<svg viewBox="0 0 18 18" width="12" height="12" fill="none" aria-hidden="true"><circle cx="11.2" cy="6.6" r="2.7" fill="currentColor" opacity="0.9"/><path d="M5.1 13.8h7a2.7 2.7 0 0 0 .36-5.37 3.8 3.8 0 0 0-7.28-.86A2.48 2.48 0 0 0 5.1 13.8Z" fill="currentColor"/></svg>`;
		const EVENING_ICON_SVG = `<svg viewBox="0 0 18 18" width="12" height="12" fill="none" aria-hidden="true"><path d="M2.6 12.2h12.8" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/><path d="M5 12.2a4 4 0 0 1 8 0" fill="currentColor"/><path d="M9 4v1.8M4.8 6l1.2 1.2M13.2 6L12 7.2M4.6 14.6h8.8" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/></svg>`;
		const LATE_NIGHT_ICON_SVG = `<svg viewBox="0 0 18 18" width="12" height="12" fill="none" aria-hidden="true"><path d="M14.1 11A5.3 5.3 0 0 1 7 3.9a5.6 5.6 0 1 0 7.1 7.1Z" fill="currentColor"/><path d="M13.2 3.8l.4 1.1 1.1.4-1.1.4-.4 1.1-.4-1.1-1.1-.4 1.1-.4.4-1.1Z" fill="currentColor"/></svg>`;
		const CYCLE_ICON_SVG = `<svg viewBox="0 0 16 16" width="12" height="12" fill="none" aria-hidden="true"><path d="M13.2 8a5.2 5.2 0 1 1-1.4-3.55" stroke="currentColor" stroke-width="1.7" stroke-linecap="round"/><path d="M12.2 2.4v2.5H9.7" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
		const PERIOD_SPECS = {
			morning: {
				period: "morning",
				badge: "早班",
				label: "早安值班",
				iconSvg: MORNING_ICON_SVG,
				lines: [
					{
						headline: "早安，老师",
						subtitle: "今天的沙勒值班已经开始了，先处理哪一项？",
						tag: "早班在线"
					},
					{
						headline: "早安，老师！",
						subtitle: "新的一天，工作区和任务都已经就绪",
						tag: "终端就绪"
					},
					{
						headline: "老师，早上好",
						subtitle: "今天看起来也会很顺利呢，随时可以开始",
						tag: "晨间频道"
					},
					{
						headline: "早安，欢迎回到沙勒",
						subtitle: "需要我先帮你理一下今天的待办吗？",
						tag: "待命支援"
					}
				]
			},
			afternoon: {
				period: "afternoon",
				badge: "午后",
				label: "午间频道",
				iconSvg: AFTERNOON_ICON_SVG,
				lines: [
					{
						headline: "午安，老师",
						subtitle: "午饭吃过了吗？下午的事务随时可以继续",
						tag: "午后频道"
					},
					{
						headline: "下午好，老师",
						subtitle: "沙勒终端在线中，接下来要推进哪个项目？",
						tag: "值班在线"
					},
					{
						headline: "老师，下午辛苦了",
						subtitle: "有新的需求或问题，直接发给我就好",
						tag: "随时响应"
					},
					{
						headline: "午后频道连接正常",
						subtitle: "稍微休息一下眼睛，再继续也没关系哦",
						tag: "状态良好"
					}
				]
			},
			evening: {
				period: "evening",
				badge: "黄昏",
				label: "晚间频道",
				iconSvg: EVENING_ICON_SVG,
				lines: [
					{
						headline: "晚上好，老师",
						subtitle: "今天辛苦了，剩下的工作我们一起收个尾吧",
						tag: "黄昏收尾"
					},
					{
						headline: "傍晚的沙勒很安静呢",
						subtitle: "还有什么想在今晚搞定的事吗，老师？",
						tag: "晚间频道"
					},
					{
						headline: "老师，欢迎回来",
						subtitle: "晚间值班已切换，随时待命",
						tag: "晚班在线"
					},
					{
						headline: "辛苦一天了，老师",
						subtitle: "把思路丢进来，剩下的交给我们整理就好",
						tag: "支援就绪"
					}
				]
			},
			"late-night": {
				period: "late-night",
				badge: "深夜",
				label: "深夜值守",
				iconSvg: LATE_NIGHT_ICON_SVG,
				lines: [
					{
						headline: "这么晚了，老师还在忙吗？",
						subtitle: "注意护眼，忙完这一轮记得早点休息哦",
						tag: "深夜值守"
					},
					{
						headline: "深夜值守模式已开启",
						subtitle: "夜深了，需要帮忙的话随时叫我",
						tag: "静音在线"
					},
					{
						headline: "老师，辛苦到这么晚了",
						subtitle: "我们把这个问题尽快解决，然后去休息吧",
						tag: "凌晨支援"
					},
					{
						headline: "凌晨的沙勒终端依然在线",
						subtitle: "不管多晚，都会陪着老师把这件事做完的",
						tag: "常亮值守"
					}
				]
			}
		};
		const periodCursor = /* @__PURE__ */ new Map();
		let lastHeroWorkspaceKey = null;
		let lastHeroCustomGreeting = "";
		let activeSwapAnimation = null;
		function resolveHeroTimePeriod(date = /* @__PURE__ */ new Date()) {
			const hour = date.getHours();
			const minute = date.getMinutes();
			if (hour >= 5 && (hour < 11 || hour === 11 && minute < 30)) return "morning";
			if (hour === 11 && minute >= 30 || hour >= 12 && hour < 18) return "afternoon";
			if (hour >= 18 && hour < 23) return "evening";
			return "late-night";
		}
		function formatHeroClock(date = /* @__PURE__ */ new Date()) {
			return `${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
		}
		function getHeroPeriodSpec(period) {
			return PERIOD_SPECS[period];
		}
		function pickHeroGreeting(period, index, date = /* @__PURE__ */ new Date()) {
			const spec = PERIOD_SPECS[period];
			const total = spec.lines.length;
			const normalized = ((typeof index === "number" && Number.isFinite(index) ? Math.trunc(index) : date.getDate() + date.getHours()) % total + total) % total;
			return {
				line: spec.lines[normalized],
				index: normalized,
				total
			};
		}
		function resolveHeroDisplayLine(period, index, customGreeting, date = /* @__PURE__ */ new Date()) {
			const trimmedCustom = typeof customGreeting === "string" ? customGreeting.trim() : "";
			if (!trimmedCustom) return {
				...pickHeroGreeting(period, index, date),
				isCustom: false
			};
			const spec = PERIOD_SPECS[period];
			const total = spec.lines.length + 1;
			const normalized = ((typeof index === "number" && Number.isFinite(index) ? Math.trunc(index) : 0) % total + total) % total;
			if (normalized === 0) return {
				line: {
					headline: spec.lines[0].headline,
					subtitle: trimmedCustom,
					tag: "专属问候"
				},
				index: 0,
				total,
				isCustom: true
			};
			return {
				line: spec.lines[normalized - 1],
				index: normalized,
				total,
				isCustom: false
			};
		}
		function getOrInitPeriodIndex(period, customGreeting, date) {
			const existing = periodCursor.get(period);
			if (existing !== void 0) return existing;
			const picked = resolveHeroDisplayLine(period, void 0, customGreeting, date);
			periodCursor.set(period, picked.index);
			return picked.index;
		}
		function isInteractiveElement(el) {
			if (el.matches("button, a, input, textarea, select, [role=\"button\"], [aria-haspopup], [data-composer-card]")) return true;
			return el.querySelector("button, a, input, textarea, select, [role=\"button\"], [aria-haspopup], [data-composer-card]") !== null;
		}
		function resolveHeroStack(heroShell) {
			const brandMark = heroShell.querySelector("[data-slot=\"conversation.hero.brand.mark\"]");
			for (const child of Array.from(heroShell.children)) {
				if (!(child instanceof HTMLElement)) continue;
				if (child.hasAttribute("data-dsh-momotalk-quiet")) continue;
				if (!brandMark || child === brandMark || child.contains(brandMark)) return child;
			}
			const fallback = heroShell.firstElementChild;
			return fallback instanceof HTMLElement ? fallback : null;
		}
		function hideNativePreviewChildren(stack) {
			const brandMark = stack.querySelector("[data-slot=\"conversation.hero.brand.mark\"]");
			for (const child of Array.from(stack.children)) {
				if (!(child instanceof HTMLElement)) continue;
				if (child.hasAttribute("data-dsh-momotalk-quiet")) continue;
				if (brandMark !== null && (child === brandMark || child.contains(brandMark)) || !isInteractiveElement(child)) {
					if (child.getAttribute(HERO_NATIVE_ATTR) !== "hidden") child.setAttribute(HERO_NATIVE_ATTR, "hidden");
				} else if (child.hasAttribute(HERO_NATIVE_ATTR)) child.removeAttribute(HERO_NATIVE_ATTR);
			}
		}
		function resolveActiveStudent(store) {
			const snapshot = store.getSnapshot();
			const key = snapshot.activeWorkspaceKey;
			if (!key) return null;
			const profile = snapshot.characters[key];
			const known = snapshot.knownWorkspaces.find((w) => w.workspaceKey === key);
			const displayName = profile?.displayName?.trim() || known?.label || store.getDefaultDisplayName(key);
			const clubTag = snapshot.config.showClubTag ? profile?.clubTag?.trim() ?? "" : "";
			const customGreeting = profile?.greeting?.trim() ?? "";
			const hasCustomAvatar = Boolean(profile?.avatarDataUrl?.trim() || profile?.avatarFile?.trim());
			const resolved = store.resolveAvatarUrl(key, profile, displayName);
			const showImage = hasCustomAvatar || resolved.isAcademyEmblem;
			return {
				workspaceKey: key,
				displayName,
				clubTag,
				customGreeting,
				customAvatarUri: showImage ? resolved.primary : null,
				isAcademyEmblem: showImage && resolved.isAcademyEmblem,
				badgeColor: resolved.badgeColor
			};
		}
		function triggerSwapPulse(targetEl) {
			if (activeSwapAnimation) {
				activeSwapAnimation.cancel();
				activeSwapAnimation = null;
			}
			if (typeof targetEl.animate !== "function") return;
			const reducedMotion = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
			const keyframes = reducedMotion ? [{ opacity: .45 }, { opacity: 1 }] : [{
				opacity: .35,
				transform: "translateY(4px) scale(0.985)"
			}, {
				opacity: 1,
				transform: "none"
			}];
			const anim = targetEl.animate(keyframes, {
				duration: reducedMotion ? 140 : 180,
				easing: reducedMotion ? "ease" : "cubic-bezier(0.23, 1, 0.32, 1)"
			});
			activeSwapAnimation = anim;
			const clear = () => {
				if (activeSwapAnimation === anim) activeSwapAnimation = null;
			};
			anim.onfinish = clear;
			anim.oncancel = clear;
		}
		function decorateHeroGreeting(store, now = /* @__PURE__ */ new Date()) {
			if (typeof document === "undefined") return;
			const heroShell = document.querySelector("[data-slot=\"main.conversation\"] [data-mt-part=\"hero-shell\"]") ?? document.querySelector("[data-mt-part=\"hero-shell\"]");
			if (!heroShell) return;
			const stack = resolveHeroStack(heroShell);
			if (!stack) return;
			const period = resolveHeroTimePeriod(now);
			const spec = getHeroPeriodSpec(period);
			const clockText = formatHeroClock(now);
			const student = resolveActiveStudent(store);
			const currentWorkspaceKey = student?.workspaceKey ?? null;
			const currentCustomGreeting = student?.customGreeting ?? "";
			if (currentWorkspaceKey !== lastHeroWorkspaceKey || currentCustomGreeting !== lastHeroCustomGreeting) {
				periodCursor.clear();
				lastHeroWorkspaceKey = currentWorkspaceKey;
				lastHeroCustomGreeting = currentCustomGreeting;
			}
			const { line, isCustom } = resolveHeroDisplayLine(period, getOrInitPeriodIndex(period, currentCustomGreeting, now), currentCustomGreeting, now);
			hideNativePreviewChildren(stack);
			if (stack.getAttribute(HERO_ENHANCED_ATTR) !== "true") stack.setAttribute(HERO_ENHANCED_ATTR, "true");
			if (stack.getAttribute(HERO_PERIOD_ATTR) !== period) stack.setAttribute(HERO_PERIOD_ATTR, period);
			let root = stack.querySelector(`:scope > .${HERO_ROOT_CLASS}[${QUIET_ATTR}]`);
			for (const stale of document.querySelectorAll(`.${HERO_ROOT_CLASS}[${QUIET_ATTR}]`)) if (stale !== root) stale.remove();
			let periodIconEl;
			let periodTextEl;
			let clockEl;
			let emblemEl;
			let emblemAvatarEl;
			let emblemMarkEl;
			let copyEl;
			let headlineEl;
			let subtitleEl;
			let studentNameEl;
			let studentChipEl;
			if (!root) {
				root = document.createElement("div");
				root.className = HERO_ROOT_CLASS;
				root.setAttribute(QUIET_ATTR, "true");
				const emblemWrap = document.createElement("div");
				emblemWrap.className = "mt-hero-emblem-wrap";
				emblemEl = document.createElement("button");
				emblemEl.type = "button";
				emblemEl.className = "mt-hero-arona-emblem";
				emblemAvatarEl = document.createElement("img");
				emblemAvatarEl.className = "mt-hero-arona-avatar";
				emblemAvatarEl.alt = "";
				emblemAvatarEl.width = 52;
				emblemAvatarEl.height = 52;
				emblemAvatarEl.decoding = "async";
				emblemAvatarEl.setAttribute("aria-hidden", "true");
				emblemMarkEl = document.createElement("span");
				emblemMarkEl.className = "mt-hero-arona-mark";
				emblemMarkEl.innerHTML = MOMOTALK_DSH_MARK_SVG;
				emblemMarkEl.setAttribute("aria-hidden", "true");
				emblemEl.append(emblemAvatarEl, emblemMarkEl);
				const onlineDot = document.createElement("span");
				onlineDot.className = "mt-hero-emblem-dot";
				onlineDot.setAttribute("aria-hidden", "true");
				emblemWrap.append(emblemEl, onlineDot);
				const statusBar = document.createElement("div");
				statusBar.className = "mt-hero-status-bar";
				const splitBadge = document.createElement("div");
				splitBadge.className = "mt-hero-split-badge";
				const splitBrand = document.createElement("span");
				splitBrand.className = "mt-hero-split-brand";
				const splitBrandText = document.createElement("span");
				splitBrandText.className = "mt-hero-unskew";
				splitBrandText.textContent = "SCHALE";
				splitBrand.append(splitBrandText);
				const splitPeriod = document.createElement("span");
				splitPeriod.className = "mt-hero-split-period";
				const splitPeriodInner = document.createElement("span");
				splitPeriodInner.className = "mt-hero-unskew mt-hero-skew-inner";
				periodIconEl = document.createElement("span");
				periodIconEl.className = "mt-hero-period-icon";
				periodIconEl.setAttribute("aria-hidden", "true");
				periodTextEl = document.createElement("span");
				periodTextEl.className = "mt-hero-period-text";
				const sep = document.createElement("span");
				sep.className = "mt-hero-clock-sep";
				sep.textContent = "·";
				sep.setAttribute("aria-hidden", "true");
				clockEl = document.createElement("span");
				clockEl.className = "mt-hero-clock";
				splitPeriodInner.append(periodIconEl, periodTextEl, sep, clockEl);
				splitPeriod.append(splitPeriodInner);
				splitBadge.append(splitBrand, splitPeriod);
				studentChipEl = document.createElement("button");
				studentChipEl.type = "button";
				studentChipEl.className = "mt-hero-student-tag";
				studentNameEl = document.createElement("span");
				studentNameEl.className = "mt-hero-student-name";
				studentChipEl.append(studentNameEl);
				const cycleBtn = document.createElement("button");
				cycleBtn.type = "button";
				cycleBtn.className = "mt-hero-cycle-btn";
				cycleBtn.title = "切换问候语";
				cycleBtn.setAttribute("aria-label", "切换问候语");
				cycleBtn.innerHTML = CYCLE_ICON_SVG;
				statusBar.append(splitBadge, studentChipEl, cycleBtn);
				copyEl = document.createElement("div");
				copyEl.className = "mt-hero-arona-copy";
				headlineEl = document.createElement("div");
				headlineEl.className = "mt-hero-arona-headline";
				subtitleEl = document.createElement("div");
				subtitleEl.className = "mt-hero-arona-bubble";
				copyEl.append(headlineEl, subtitleEl);
				const divider = document.createElement("div");
				divider.className = "mt-hero-tech-divider";
				divider.setAttribute("aria-hidden", "true");
				const diamond = document.createElement("span");
				diamond.className = "mt-hero-tech-diamond";
				divider.append(diamond);
				root.append(emblemWrap, statusBar, copyEl, divider);
				cycleBtn.addEventListener("click", (event) => {
					event.preventDefault();
					event.stopPropagation();
					const clickNow = /* @__PURE__ */ new Date();
					const activePeriod = resolveHeroTimePeriod(clickNow);
					const activeCustomGreeting = resolveActiveStudent(store)?.customGreeting ?? "";
					const next = resolveHeroDisplayLine(activePeriod, getOrInitPeriodIndex(activePeriod, activeCustomGreeting, clickNow) + 1, activeCustomGreeting, clickNow);
					periodCursor.set(activePeriod, next.index);
					headlineEl.textContent = next.line.headline;
					subtitleEl.textContent = next.line.subtitle;
					if (next.isCustom) subtitleEl.setAttribute(CUSTOM_GREETING_ATTR, "true");
					else subtitleEl.removeAttribute(CUSTOM_GREETING_ATTR);
					triggerSwapPulse(copyEl);
				});
				const openActiveStudentEditor = (event) => {
					event.preventDefault();
					event.stopPropagation();
					const key = root?.dataset.mtStudentKey;
					if (key) store.openCharacterEditor(key);
				};
				emblemEl.addEventListener("click", openActiveStudentEditor);
				studentChipEl.addEventListener("click", openActiveStudentEditor);
				stack.prepend(root);
			} else {
				periodIconEl = root.querySelector(".mt-hero-period-icon");
				periodTextEl = root.querySelector(".mt-hero-period-text");
				clockEl = root.querySelector(".mt-hero-clock");
				emblemEl = root.querySelector(".mt-hero-arona-emblem");
				emblemAvatarEl = root.querySelector(".mt-hero-arona-avatar");
				emblemMarkEl = root.querySelector(".mt-hero-arona-mark");
				copyEl = root.querySelector(".mt-hero-arona-copy");
				headlineEl = root.querySelector(".mt-hero-arona-headline");
				subtitleEl = root.querySelector(".mt-hero-arona-bubble");
				studentChipEl = root.querySelector(".mt-hero-student-tag");
				studentNameEl = root.querySelector(".mt-hero-student-name");
				if (stack.firstElementChild !== root) stack.prepend(root);
			}
			if (root.dataset.mtHeroPeriod !== period) {
				root.dataset.mtHeroPeriod = period;
				periodIconEl.innerHTML = spec.iconSvg;
			}
			if (periodTextEl.textContent !== spec.badge) periodTextEl.textContent = spec.badge;
			if (clockEl.textContent !== clockText) clockEl.textContent = clockText;
			if (headlineEl.textContent !== line.headline) headlineEl.textContent = line.headline;
			if (subtitleEl.textContent !== line.subtitle) subtitleEl.textContent = line.subtitle;
			if (isCustom) {
				if (subtitleEl.getAttribute(CUSTOM_GREETING_ATTR) !== "true") subtitleEl.setAttribute(CUSTOM_GREETING_ATTR, "true");
			} else if (subtitleEl.hasAttribute(CUSTOM_GREETING_ATTR)) subtitleEl.removeAttribute(CUSTOM_GREETING_ATTR);
			if (student) {
				root.dataset.mtStudentKey = student.workspaceKey;
				emblemEl.disabled = false;
				if (student.customAvatarUri) {
					emblemEl.title = `点击编辑当前值班学生：${student.displayName}`;
					emblemEl.setAttribute("aria-label", `编辑当前值班学生：${student.displayName}`);
					emblemEl.dataset.mtMode = "student";
					emblemAvatarEl.onerror = () => {
						emblemAvatarEl.hidden = true;
						emblemAvatarEl.removeAttribute("data-mt-avatar-kind");
						emblemAvatarEl.style.removeProperty("--mt-avatar-badge-bg");
						emblemMarkEl.hidden = false;
						emblemEl.dataset.mtMode = "brand-import";
					};
					if (emblemAvatarEl.getAttribute("src") !== student.customAvatarUri) emblemAvatarEl.setAttribute("src", student.customAvatarUri);
					if (student.isAcademyEmblem) {
						emblemAvatarEl.setAttribute("data-mt-avatar-kind", "academy");
						if (student.badgeColor) emblemAvatarEl.style.setProperty("--mt-avatar-badge-bg", student.badgeColor);
						else emblemAvatarEl.style.removeProperty("--mt-avatar-badge-bg");
					} else {
						emblemAvatarEl.removeAttribute("data-mt-avatar-kind");
						emblemAvatarEl.style.removeProperty("--mt-avatar-badge-bg");
					}
					emblemAvatarEl.hidden = false;
					emblemMarkEl.hidden = true;
				} else {
					emblemEl.title = `点击为「${student.displayName}」导入自定义头像`;
					emblemEl.setAttribute("aria-label", `为 ${student.displayName} 导入自定义头像`);
					emblemEl.dataset.mtMode = "brand-import";
					emblemAvatarEl.hidden = true;
					emblemAvatarEl.removeAttribute("src");
					emblemAvatarEl.removeAttribute("data-mt-avatar-kind");
					emblemAvatarEl.style.removeProperty("--mt-avatar-badge-bg");
					emblemMarkEl.hidden = false;
				}
				studentChipEl.hidden = false;
				studentChipEl.title = `点击编辑角色：${student.displayName}`;
				const studentLabel = student.clubTag ? `${student.displayName} · ${student.clubTag}` : student.displayName;
				if (studentNameEl.textContent !== studentLabel) studentNameEl.textContent = studentLabel;
			} else {
				delete root.dataset.mtStudentKey;
				emblemEl.disabled = true;
				emblemEl.title = "MomoTalk 沙勒终端";
				emblemEl.setAttribute("aria-label", "MomoTalk 沙勒终端");
				emblemEl.dataset.mtMode = "brand";
				emblemAvatarEl.hidden = true;
				emblemAvatarEl.removeAttribute("src");
				emblemMarkEl.hidden = false;
				studentChipEl.hidden = true;
			}
		}
		function cleanupHeroGreeting() {
			periodCursor.clear();
			lastHeroWorkspaceKey = null;
			lastHeroCustomGreeting = "";
			if (activeSwapAnimation) {
				activeSwapAnimation.cancel();
				activeSwapAnimation = null;
			}
			if (typeof document === "undefined") return;
			for (const node of document.querySelectorAll(`.${HERO_ROOT_CLASS}[${QUIET_ATTR}]`)) node.remove();
			for (const el of document.querySelectorAll(`[${HERO_NATIVE_ATTR}]`)) el.removeAttribute(HERO_NATIVE_ATTR);
			for (const el of document.querySelectorAll(`[${HERO_ENHANCED_ATTR}], [${HERO_PERIOD_ATTR}]`)) {
				el.removeAttribute(HERO_ENHANCED_ATTR);
				el.removeAttribute(HERO_PERIOD_ATTR);
			}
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
			track.setAttribute("aria-label", "MomoTalk 正在连接沙勒终端");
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
		//#region src/client/runtime/sound-assets.ts
		const SOUND_ASSETS = {
			momotalk: {
				mimeType: "audio/mpeg",
				source: "SE_MomoTalk_01 (bluearchive.wiki / Millennium-Robotics-Lab/blueyt assets/sfx/momotalk.mp3)",
				base64: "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"
			},
			touch: {
				mimeType: "audio/wav",
				source: "UI_Button_Touch.wav (MIT Tommhy0/ba-frontend-style assets/audio/UI_Button_Touch.wav)",
				base64: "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+QDsANwAxwCwAJUAeABZADgAFwD1/9T/s/+U/3f/XP9E/y//Hf8Q/wb/Af///gL/CP8S/x//L/9C/1f/bv+H/6D/uv/U/+3/BgAdADMASABaAGsAeQCGAJAAmACeAKEAowCkAKMAoACcAJcAkQCLAIQAfAB0AGsAYgBYAE4ARAA5AC0AIQAVAAcA+v/s/93/zv++/6//n/+Q/4H/c/9l/1n/T/9G/z//O/85/zn/Pf9D/03/Wf9o/3r/jv+l/77/2P/0/xAALQBKAGYAgACaALEAxQDXAOUA8AD3APsA+gD1AO0A4QDRAL4AqACQAHUAWQA8AB8AAQDk/8j/rf+U/37/af9Y/0r/Pv82/zH/MP8x/zX/PP9F/1H/Xv9t/33/jv+g/7L/xP/W/+f/+P8IABcAJQAyAD4ASABSAFsAYgBpAG8AdAB5AH0AgACCAIQAhQCGAIUAhACCAH8AegB1AG4AZQBcAFEARAA2ACYAFgAEAPH/3v/K/7b/ov+P/33/a/9c/07/Qv85/zL/L/8u/zH/N/9A/0z/W/9u/4L/mf+y/8z/6P8EACAAPABXAHAAiACeALEAwQDOANgA3gDhAOAA3ADUAMkAuwCrAJgAhABtAFYAPgAmAA4A9//g/8v/t/+l/5X/h/97/3H/av9l/2P/Yv9j/2b/a/9x/3j/gf+K/5P/nv+o/7P/vv/I/9P/3v/o//P//f8IABIAHAAmADAAOgBEAE4AWABhAGsAcwB7AIMAiQCOAJIAlACVAJQAkQCMAIUAfABxAGQAVQBEADIAHgAJAPP/3f/G/7D/m/+G/3P/Yv9T/0b/Pf81/zL/Mf8z/zn/Qv9O/13/bv+C/5j/r//I/+H/+/8VAC4ARgBcAHEAhACVAKIArgC2ALsAvQC9ALkAswCrAKAAkwCFAHUAZABTAEEALwAdAAwA+//r/9z/zv/C/7f/rf+l/57/mP+U/5D/jv+N/43/jf+O/5D/kv+V/5n/nf+h/6b/rP+y/7n/wP/J/9H/2//m//H//f8JABYAJAAyAEAATgBbAGgAdQCAAIoAkwCaAKAAowCjAKIAngCYAI8AgwB2AGYAVQBBACwAFwAAAOn/0v+8/6b/kv9//2//YP9U/0r/RP9A/0D/Qv9I/1D/W/9p/3j/iv+d/7L/x//d//P/CQAeADIARABWAGUAcwB+AIcAjgCTAJUAlgCUAJAAiwCEAHwAcgBoAF0AUQBGADoALgAiABcADAABAPf/7f/k/9z/1P/M/8X/v/+4/7P/rf+o/6P/n/+b/5j/lf+T/5L/kv+T/5T/l/+c/6H/qP+w/7r/xf/S/9//7v/9/w0AHgAvAD8AUABgAG8AfACJAJMAnACiAKYAqACnAKMAnQCUAIkAewBsAFoARwAzAB4ACADy/93/yP+0/6H/kP+B/3T/af9h/1v/WP9Y/1r/X/9m/2//e/+I/5b/pv+2/8f/2P/q//v/CwAbACkANwBDAE4AVwBeAGUAaQBsAG4AbwBuAGwAagBmAGIAXQBYAFIATABGAD8AOAAxACoAIwAcABQADAAEAPz/8//r/+L/2P/P/8b/vf+0/6v/o/+b/5X/j/+K/4f/hP+E/4X/iP+M/5P/m/+l/7H/vv/N/9z/7f///xEAIwA1AEYAVwBnAHUAggCNAJUAnACgAKEAoACdAJcAjgCEAHcAaABYAEcANAAhAA4A+//o/9X/xP+0/6X/mf+O/4X/fv95/3b/dv93/3v/gP+H/4//mP+j/67/uv/G/9P/3//r//f/AgANABcAIAAoADAANwA9AEIARgBKAE0AUABSAFMAVABVAFUAVQBUAFMAUQBPAEwASQBFAEAAOgAzACwAJAAbABEABwD8//D/5P/Y/8z/wP+0/6n/n/+V/43/hv+B/33/fP98/37/gv+J/5H/m/+n/7X/w//U/+X/9v8IABoALAA9AE0AXABqAHYAgACIAI4AkQCSAJEAjgCIAIEAdwBsAF8AUgBDADMAIwATAAMA9P/l/9f/yv++/7T/q/+k/57/mv+X/5b/lv+Y/5r/nv+j/6j/r/+1/7z/xP/L/9P/2//i/+r/8f/4////BgANABMAGQAgACYALAAyADcAPQBCAEcATABQAFQAVwBaAFsAXABcAFsAWABVAFAASgBDADoAMAAmABoADQAAAPL/5P/W/8n/u/+v/6P/mP+P/4j/gv9+/3z/fP9+/4L/iP+Q/5r/pv+z/8H/0f/h//H/AgASACMAMgBBAE4AWgBkAG0AdAB5AHwAfQB8AHkAdQBvAGcAXgBUAEkAPgAyACYAGgAOAAIA9//s/+L/2f/R/8r/xP+//7v/t/+1/7P/s/+z/7P/tP+2/7j/uv+9/8D/w//H/8v/z//U/9j/3v/j/+n/7//2//3/BAAMABQAHAAlAC0ANQA9AEUATQBTAFkAXgBiAGUAZgBmAGUAYgBdAFcAUABHAD0AMQAlABgACgD7/+3/3v/Q/8P/tv+q/6D/lv+P/4n/hv+E/4T/hv+K/5D/l/+h/6v/t//E/9H/3//u//z/CgAYACUAMQA8AEYATwBWAFwAYABjAGQAZABiAF8AWwBWAFAASQBCADoAMgApACEAGQARAAkAAgD6//T/7f/o/+L/3f/Z/9X/0f/N/8r/x//F/8L/wP+//73/vP+8/7z/vP+9/7//wf/E/8j/zf/S/9n/4P/o//D/+f8DAA0AGAAiACwANgBAAEkAUQBZAF8AZABoAGoAagBpAGYAYgBcAFUATABBADYAKgAdAA8AAQDz/+X/2P/L/7//tP+r/6L/nP+X/5T/kv+S/5T/mP+d/6P/q/+0/77/yP/T/9//6v/2/wEADAAWACAAKQA="
			},
			back: {
				mimeType: "audio/mpeg",
				source: "UI back/cancel tap (Millennium-Robotics-Lab/blueyt assets/sfx/back.mp3)",
				base64: "SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjYyLjEyLjEwNAAAAAAAAAAAAAAA//OEwAAAAAAAAAAAAEluZm8AAAAPAAAABQAAA5AAXl5eXl5eXl5eXl5eXl5eXl5eXoaGhoaGhoaGhoaGhoaGhoaGhoaGr6+vr6+vr6+vr6+vr6+vr6+vr6/X19fX19fX19fX19fX19fX19fX1///////////////////////////AAAAAExhdmM2Mi4yOAAAAAAAAAAAAAAAACQCYAAAAAAAAAOQU0dE8AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA//NkxAAYcHX6FVgQAIwABstgH/vPP9cryyhf+jWgCAGISNAVGeNHZhfhmaEtMOB5RYCCOXB8Hz4nBAMZQ58Hwf/6QfP4Pn8Bg+/DH4nD/l3///Lg+D7//gg4oCGsEAQBAEDOCDigIAgcwfD6gfB9AHZ1lR132H3/G43F4HAH//5xz+9NV1sGHBgQgIgYGtG0//NkxCElgybK/5qgImsUIhYChgquAI9BQHAoYD1h2VuxLEeO9EexShuM18TwHSABMCBASCCPAbrgMARKK0PkFJtIiaaRJlQlzpBz/8+0g5u6CIucvEMPF8ZP/stPagxgRAqDnnEC4dL//6frf5ofRZRBC42b/////83Ugta1JrVN0xugDdUNdt/x/862W2Oz//NkxA4g+p7WX89oA0NFBipwnSFPrYzr/L1dO1aJcPYvkmHIEtErCcBIxTBCQ+AOpMumqP/+o2RSTLyZiXTVJJ1pJatG6LtrU9KkldFHrt3Z2q2oo1LSZNfrb06DJrUkibmBdL5w0WpCk6aKDIIGZ8wIZFhLPl0k5Ae8zZ8PTn+7//pvf3rdSPvIrEYQIAZA//NkxA0fOqJMEMmLLYQNPBYY71DGTVkAiIcTEaWzrLfO41qa2ylrCVytrdHbguMT+CUpQfZSwCRiqJZ+cSfO9a7VeM9acvuidpUVjKXQ3MpUzOWZy2/5laVFVv6GUrGdS5WEhodQPMYyGUrGIHnDoFaXpv+d3cw0maFNguP//8q1uKu8yoYGDAHkRiezgEFC//NkxBMe8830AMMEzPYAjRPUsXtDMH2ZQqfac2CMkviSXiGPgDhxLhfTqIwxxJlRn5nmR1mVv9KX9Ot1m///5W9HR/TqXzGLoYxn0fR/oZWlUrZnQ3zOXNZH9JdHqxpSsZ1qyG6tUqAT+qGM4U14lh2VATxEeUxBTUUzLjEwMFVVVVVVVVVVVVVVVVVVVVVV"
			},
			confirm: {
				mimeType: "audio/mpeg",
				source: "UI confirm/send chime (Millennium-Robotics-Lab/blueyt assets/sfx/confirm.mp3)",
				base64: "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"
			}
		};
		//#endregion
		//#region src/client/runtime/sound.ts
		const CHIME_COOLDOWN_MS = 1800;
		const UI_TAP_COOLDOWN_MS = 45;
		const UI_CONFIRM_COOLDOWN_MS = 120;
		const UI_DECODE_STALE_MS = 120;
		const MASTER_MAX_GAIN = .42;
		const CUE_GAIN = {
			momotalk: 1,
			confirm: .72,
			touch: .62,
			back: .64
		};
		const CUE_COOLDOWN_MS = {
			momotalk: CHIME_COOLDOWN_MS,
			confirm: UI_CONFIRM_COOLDOWN_MS,
			touch: UI_TAP_COOLDOWN_MS,
			back: UI_TAP_COOLDOWN_MS
		};
		const INTERACTIVE_SELECTOR = [
			"button",
			"[role=\"button\"]",
			"[role=\"tab\"]",
			"[role=\"switch\"]",
			"[role=\"menuitem\"]",
			"[role=\"option\"]",
			"a[href]",
			"summary",
			"[data-row-key]",
			"input[type=\"checkbox\"]",
			"input[type=\"radio\"]",
			"input[type=\"button\"]",
			"input[type=\"submit\"]",
			"input[type=\"reset\"]"
		].join(", ");
		const EDITABLE_SELECTOR = [
			"textarea",
			"select",
			"[contenteditable=\"true\"]",
			"[contenteditable=\"\"]",
			"input:not([type=\"checkbox\"]):not([type=\"radio\"]):not([type=\"button\"]):not([type=\"submit\"]):not([type=\"reset\"])"
		].join(", ");
		const BACK_LABEL_RE = /(关闭|close|取消|cancel|返回|back|收起|collapse|清空|clear|重置|reset|移除|删除|remove|delete|停止|stop|dismiss)/i;
		const CONFIRM_LABEL_RE = /(发送|send|提交|submit|保存|save|确定|确认|confirm|应用|apply|安装|install|导入|同步|sync)/i;
		let sharedCtx = null;
		let unlockCleanup = null;
		const decodedBuffers = /* @__PURE__ */ new Map();
		const decodeInflight = /* @__PURE__ */ new Map();
		const lastPlayedByCue = /* @__PURE__ */ new Map();
		function getAudioContextCtor() {
			if (typeof globalThis === "undefined") return null;
			const candidate = globalThis.AudioContext ?? globalThis.webkitAudioContext;
			return typeof candidate === "function" ? candidate : null;
		}
		function clearDecodeCache() {
			decodedBuffers.clear();
			decodeInflight.clear();
		}
		function ensureAudioContext() {
			const Ctor = getAudioContextCtor();
			if (!Ctor) return null;
			if (!sharedCtx || sharedCtx.state === "closed") {
				clearDecodeCache();
				try {
					sharedCtx = new Ctor();
				} catch {
					sharedCtx = null;
					return null;
				}
			}
			if (sharedCtx.state === "suspended") sharedCtx.resume().catch(() => {});
			return sharedCtx;
		}
		function decodeBase64ToArrayBuffer(b64) {
			if (typeof globalThis.atob === "function") {
				const bin = globalThis.atob(b64);
				const bytes = new Uint8Array(bin.length);
				for (let i = 0; i < bin.length; i += 1) bytes[i] = bin.charCodeAt(i);
				return bytes.buffer;
			}
			const buf = Buffer.from(b64, "base64");
			const copy = new Uint8Array(buf.byteLength);
			copy.set(buf);
			return copy.buffer;
		}
		function decodeAudioBytes(ctx, raw) {
			if (typeof ctx.decodeAudioData !== "function") return Promise.resolve(null);
			try {
				return new Promise((resolve) => {
					let settled = false;
					const finish = (value) => {
						if (settled) return;
						settled = true;
						resolve(value);
					};
					const maybePromise = ctx.decodeAudioData(raw, (decoded) => finish(decoded), () => finish(null));
					if (maybePromise && typeof maybePromise.then === "function") maybePromise.then((decoded) => finish(decoded), () => finish(null));
				});
			} catch {
				return Promise.resolve(null);
			}
		}
		function loadCueBuffer(ctx, cue) {
			const cached = decodedBuffers.get(cue);
			if (cached) return Promise.resolve(cached);
			const pending = decodeInflight.get(cue);
			if (pending) return pending;
			const entry = SOUND_ASSETS[cue];
			if (!entry) return Promise.resolve(null);
			const task = (async () => {
				try {
					const decoded = await decodeAudioBytes(ctx, decodeBase64ToArrayBuffer(entry.base64));
					if (decoded && sharedCtx === ctx) decodedBuffers.set(cue, decoded);
					return decoded;
				} catch {
					return null;
				}
			})();
			decodeInflight.set(cue, task);
			task.finally(() => {
				if (decodeInflight.get(cue) === task) decodeInflight.delete(cue);
			});
			return task;
		}
		function preloadMomoTalkAudio() {
			const ctx = ensureAudioContext();
			if (!ctx || typeof ctx.decodeAudioData !== "function") return;
			for (const cue of Object.keys(SOUND_ASSETS)) loadCueBuffer(ctx, cue);
		}
		function installAudioUnlock() {
			if (typeof window === "undefined" || typeof window.addEventListener !== "function") return () => {};
			if (unlockCleanup) return unlockCleanup;
			const unlock = () => {
				const ctx = ensureAudioContext();
				if (ctx) {
					preloadMomoTalkAudio();
					if (ctx.state === "running") cleanup();
				}
			};
			const cleanup = () => {
				window.removeEventListener("pointerdown", unlock, true);
				window.removeEventListener("keydown", unlock, true);
				if (unlockCleanup === cleanup) unlockCleanup = null;
			};
			window.addEventListener("pointerdown", unlock, {
				capture: true,
				passive: true
			});
			window.addEventListener("keydown", unlock, {
				capture: true,
				passive: true
			});
			unlockCleanup = cleanup;
			return cleanup;
		}
		function triggerAudioBuffer(ctx, buffer, gainLevel) {
			if (typeof ctx.createBufferSource !== "function" || typeof ctx.createGain !== "function") return false;
			try {
				const source = ctx.createBufferSource();
				source.buffer = buffer;
				const gainNode = ctx.createGain();
				if (typeof gainNode.gain?.setValueAtTime === "function") gainNode.gain.setValueAtTime(gainLevel, ctx.currentTime);
				else if (gainNode.gain) gainNode.gain.value = gainLevel;
				source.connect(gainNode);
				gainNode.connect(ctx.destination);
				source.start(0);
				return true;
			} catch {
				return false;
			}
		}
		function playCue(cue, options = {}) {
			const rawVolume = typeof options.volume === "number" && Number.isFinite(options.volume) ? options.volume : 60;
			const clampedVolume = Math.max(0, Math.min(100, rawVolume));
			if (clampedVolume <= 0) return false;
			const now = typeof options.nowMs === "number" ? options.nowMs : Date.now();
			const cooldown = CUE_COOLDOWN_MS[cue];
			const lastAt = lastPlayedByCue.get(cue) ?? -Infinity;
			if (!options.force && now - lastAt < cooldown) return false;
			const ctx = ensureAudioContext();
			if (!ctx || typeof ctx.createBufferSource !== "function" || typeof ctx.decodeAudioData !== "function") return false;
			const level = Math.pow(clampedVolume / 100, 1.4) * MASTER_MAX_GAIN * CUE_GAIN[cue];
			const cached = decodedBuffers.get(cue);
			if (cached) {
				if (!triggerAudioBuffer(ctx, cached, level)) return false;
				lastPlayedByCue.set(cue, now);
				return true;
			}
			lastPlayedByCue.set(cue, now);
			const startedAt = Date.now();
			loadCueBuffer(ctx, cue).then((decoded) => {
				if (!decoded || sharedCtx !== ctx) return;
				if (cue !== "momotalk" && !options.force && Date.now() - startedAt > UI_DECODE_STALE_MS) return;
				triggerAudioBuffer(ctx, decoded, level);
			});
			return true;
		}
		function playMomoTalkChime(options = {}) {
			return playCue("momotalk", options);
		}
		function playUiSound(cue, options = {}) {
			return playCue(cue, options);
		}
		function isDisabledElement(el) {
			if (el.getAttribute("aria-disabled") === "true") return true;
			if (el.hasAttribute("disabled")) return true;
			if ("disabled" in el && Boolean(el.disabled)) return true;
			return false;
		}
		function extractShortControlLabel(el) {
			const parts = [];
			const aria = el.getAttribute("aria-label");
			if (aria) parts.push(aria.trim());
			const title = el.getAttribute("title");
			if (title) parts.push(title.trim());
			if (parts.length === 0) {
				const text = (el.textContent ?? "").replace(/\s+/g, " ").trim();
				if (text.length > 0 && text.length <= 28) parts.push(text);
			}
			return parts.join(" ");
		}
		function classifyUiSoundTarget(target) {
			if (!target || typeof target.closest !== "function") return null;
			const element = target;
			const explicitHost = element.closest("[data-mt-sfx]");
			if (explicitHost) {
				const explicit = explicitHost.getAttribute("data-mt-sfx");
				if (explicit === "none") return null;
				if (explicit === "touch" || explicit === "back" || explicit === "confirm") return isDisabledElement(explicitHost) ? null : explicit;
			}
			if (element.closest(EDITABLE_SELECTOR)) return null;
			const control = element.closest(INTERACTIVE_SELECTOR);
			if (!control || isDisabledElement(control)) return null;
			if (control.hasAttribute("data-row-key")) return "touch";
			const label = extractShortControlLabel(control);
			if (label && BACK_LABEL_RE.test(label)) return "back";
			const tag = control.tagName?.toUpperCase();
			const inputType = (control.getAttribute("type") ?? "").toLowerCase();
			if ((tag === "BUTTON" || tag === "INPUT") && inputType === "submit") return "confirm";
			if (label && CONFIRM_LABEL_RE.test(label)) return "confirm";
			return "touch";
		}
		function installUiSoundEffects(getState) {
			if (typeof document === "undefined" || typeof document.addEventListener !== "function") return () => {};
			const onPointerDown = (event) => {
				const pointerEvent = event;
				if (typeof pointerEvent.button === "number" && pointerEvent.button !== 0) return;
				const state = getState();
				if (!state.active || !state.uiSoundEnabled || state.volume <= 0) return;
				const cue = classifyUiSoundTarget(event.target);
				if (!cue) return;
				playUiSound(cue, { volume: state.volume });
			};
			document.addEventListener("pointerdown", onPointerDown, {
				capture: true,
				passive: true
			});
			return () => {
				document.removeEventListener("pointerdown", onPointerDown, true);
			};
		}
		function disposeMomoTalkAudio() {
			unlockCleanup?.();
			unlockCleanup = null;
			clearDecodeCache();
			if (sharedCtx) {
				const ctx = sharedCtx;
				sharedCtx = null;
				try {
					ctx.close?.();
				} catch {}
			}
			lastPlayedByCue.clear();
		}
		//#endregion
		//#region src/client/runtime/watermark.ts
		const WATERMARK_CLASS = "mt-companion-watermark";
		const WATERMARK_IMG_CLASS = "mt-companion-watermark-img";
		const SVG_DATA_URL_RE = /^data:image\/svg\+xml\b/i;
		function resolveWatermarkSource(config, profile, resolvedAvatar) {
			if (!config.enabled || !config.watermarkEnabled || !profile) return null;
			const customWatermark = profile.watermarkDataUrl?.trim() ?? "";
			if (customWatermark.length > 0 && !SVG_DATA_URL_RE.test(customWatermark)) return {
				primary: customWatermark,
				fallback: null,
				mode: "custom-watermark"
			};
			if (!Boolean(profile.avatarDataUrl?.trim() || profile.avatarFile?.trim())) return null;
			const avatarPrimary = resolvedAvatar?.primary?.trim() || profile.avatarDataUrl?.trim() || "";
			if (!avatarPrimary || SVG_DATA_URL_RE.test(avatarPrimary)) return null;
			return {
				primary: avatarPrimary,
				fallback: null,
				mode: "avatar-fallback"
			};
		}
		function hideWatermarkContainer(container) {
			container.hidden = true;
			container.style.display = "none";
		}
		function showWatermarkContainer(container) {
			container.hidden = false;
			if (container.style.display === "none") container.style.removeProperty("display");
		}
		function decorateWatermark(store) {
			if (typeof document === "undefined") return;
			const snapshot = store.getSnapshot();
			if (!snapshot.config.enabled || snapshot.peerSkinStatus.status !== "active") {
				cleanupWatermark();
				return;
			}
			const mainConversation = document.querySelector("[data-slot=\"main.conversation\"]");
			if (!mainConversation) {
				cleanupWatermark();
				return;
			}
			const workspaceKey = snapshot.activeWorkspaceKey;
			const profile = workspaceKey ? snapshot.characters[workspaceKey] : void 0;
			const known = workspaceKey ? snapshot.knownWorkspaces.find((item) => item.workspaceKey === workspaceKey) : void 0;
			const displayName = workspaceKey ? profile?.displayName?.trim() || known?.label || store.getDefaultDisplayName(workspaceKey) : void 0;
			const resolvedAvatar = workspaceKey && profile && (profile.avatarDataUrl?.trim() || profile.avatarFile?.trim()) ? store.resolveAvatarUrl(workspaceKey, profile, displayName) : null;
			const source = resolveWatermarkSource(snapshot.config, profile, resolvedAvatar);
			if (!source) {
				cleanupWatermark();
				return;
			}
			let container = mainConversation.querySelector(`:scope > .${WATERMARK_CLASS}[${QUIET_ATTR}]`);
			for (const stale of document.querySelectorAll(`.${WATERMARK_CLASS}[${QUIET_ATTR}]`)) if (stale !== container) stale.remove();
			let img = container ? container.querySelector(`:scope > .${WATERMARK_IMG_CLASS}`) : null;
			if (!container) {
				container = document.createElement("div");
				container.className = WATERMARK_CLASS;
				container.setAttribute(QUIET_ATTR, "true");
				container.setAttribute("aria-hidden", "true");
				mainConversation.appendChild(container);
			}
			if (!img) {
				img = document.createElement("img");
				img.className = WATERMARK_IMG_CLASS;
				img.alt = "";
				img.decoding = "async";
				img.setAttribute("aria-hidden", "true");
				const boundContainer = container;
				const boundImg = img;
				boundImg.addEventListener("error", () => {
					if (boundImg.dataset.mtWatermarkFailed === "true") return;
					boundImg.dataset.mtWatermarkFailed = "true";
					hideWatermarkContainer(boundContainer);
				});
				boundImg.addEventListener("load", () => {
					if (boundImg.dataset.mtWatermarkFailed !== "true") showWatermarkContainer(boundContainer);
				});
				container.appendChild(img);
			}
			if (container.dataset.mtWatermarkMode !== source.mode) container.dataset.mtWatermarkMode = source.mode;
			if (img.dataset.mtWatermarkSrc !== source.primary) {
				img.dataset.mtWatermarkSrc = source.primary;
				img.dataset.mtWatermarkFailed = "false";
				showWatermarkContainer(container);
				if (img.getAttribute("src") !== source.primary) img.setAttribute("src", source.primary);
			}
		}
		function cleanupWatermark() {
			if (typeof document === "undefined") return;
			for (const node of document.querySelectorAll(`.${WATERMARK_CLASS}[${QUIET_ATTR}]`)) node.remove();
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
		function ensureDecoratorElement(row, workspaceKey, displayName, clubTag, bio, avatarUri, avatarFallback, isAcademyEmblem, badgeColor, onEdit) {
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
				avatarWrap.title = "点击更换头像 / 编辑角色";
				avatarWrap.setAttribute("role", "button");
				avatarWrap.tabIndex = 0;
				const stopOnlyWrap = (event) => {
					event.stopPropagation();
				};
				const openFromAvatar = (event) => {
					event.preventDefault();
					event.stopPropagation();
					const currentKey = decorator?.dataset.mtWorkspaceKey;
					if (currentKey) onEdit(currentKey);
				};
				avatarWrap.addEventListener("pointerdown", stopOnlyWrap);
				avatarWrap.addEventListener("mousedown", stopOnlyWrap);
				avatarWrap.addEventListener("click", openFromAvatar);
				avatarWrap.addEventListener("keydown", (event) => {
					if (event.key === "Enter" || event.key === " ") openFromAvatar(event);
				});
				avatarEl = document.createElement("img");
				avatarEl.className = "mt-ws-avatar";
				avatarEl.alt = "";
				avatarEl.decoding = "async";
				avatarEl.setAttribute("aria-hidden", "true");
				avatarEl.width = 32;
				avatarEl.height = 32;
				avatarEl.addEventListener("error", () => {
					if (avatarEl.dataset.mtFallbackApplied === "true") return;
					const fb = avatarEl.dataset.mtFallbackSrc;
					if (fb) {
						avatarEl.dataset.mtFallbackApplied = "true";
						avatarEl.removeAttribute("data-mt-avatar-kind");
						avatarEl.style.removeProperty("--mt-avatar-badge-bg");
						avatarEl.setAttribute("src", fb);
					}
				});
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
			if (avatarEl) {
				avatarEl.dataset.mtFallbackSrc = avatarFallback;
				if (avatarEl.dataset.mtExpectedSrc !== avatarUri) {
					avatarEl.dataset.mtExpectedSrc = avatarUri;
					avatarEl.dataset.mtFallbackApplied = "false";
					if (avatarEl.getAttribute("src") !== avatarUri) avatarEl.setAttribute("src", avatarUri);
				}
				if (isAcademyEmblem && avatarEl.dataset.mtFallbackApplied !== "true") {
					if (avatarEl.getAttribute("data-mt-avatar-kind") !== "academy") avatarEl.setAttribute("data-mt-avatar-kind", "academy");
					if (badgeColor) avatarEl.style.setProperty("--mt-avatar-badge-bg", badgeColor);
					else avatarEl.style.removeProperty("--mt-avatar-badge-bg");
				} else if (avatarEl.hasAttribute("data-mt-avatar-kind") || avatarEl.style.getPropertyValue("--mt-avatar-badge-bg")) {
					avatarEl.removeAttribute("data-mt-avatar-kind");
					avatarEl.style.removeProperty("--mt-avatar-badge-bg");
				}
			}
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
		let hasInitializedOngoing = false;
		let prevOngoingKeys = /* @__PURE__ */ new Set();
		const unreadCompletedKeys = /* @__PURE__ */ new Set();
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
				const clubTag = snapshot.config.showClubTag ? profile?.clubTag?.trim() ?? "" : "";
				const bio = snapshot.config.showBio ? profile?.bio?.trim() || pathHint || "" : "";
				const resolvedAvatar = store.resolveAvatarUrl(workspaceKey, profile, displayName);
				ensureDecoratorElement(row, workspaceKey, displayName, clubTag, bio, resolvedAvatar.primary, resolvedAvatar.fallback, resolvedAvatar.isAcademyEmblem, resolvedAvatar.badgeColor, store.openCharacterEditor);
			}
			if (seenMap.size > 0) store.ensureAutoRandomAvatars(Array.from(seenMap.keys()));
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
			const ongoingKeys = collectOngoingWorkspaceKeys(container);
			if (effectiveActiveKey && document.querySelector("[data-slot=\"main.conversation\"] [data-chat-running]") !== null) ongoingKeys.add(effectiveActiveKey);
			let shouldPlayChime = false;
			if (hasInitializedOngoing) {
				for (const prevKey of prevOngoingKeys) if (!ongoingKeys.has(prevKey)) {
					if (prevKey !== effectiveActiveKey) unreadCompletedKeys.add(prevKey);
					if (snapshot.config.soundMode === "all" || prevKey !== effectiveActiveKey) shouldPlayChime = true;
				}
			} else hasInitializedOngoing = true;
			if (shouldPlayChime && snapshot.config.enabled && snapshot.peerSkinStatus.status === "active" && snapshot.config.soundEnabled && snapshot.config.soundVolume > 0) playMomoTalkChime({ volume: snapshot.config.soundVolume });
			if (effectiveActiveKey) unreadCompletedKeys.delete(effectiveActiveKey);
			prevOngoingKeys = ongoingKeys;
			for (const row of rows) {
				const key = row.getAttribute("data-row-key");
				if (Boolean(effectiveActiveKey && key === effectiveActiveKey)) {
					if (row.getAttribute("data-mt-active") !== "true") row.setAttribute("data-mt-active", "true");
				} else if (row.hasAttribute("data-mt-active")) row.removeAttribute("data-mt-active");
				if (key && ongoingKeys.has(key)) {
					if (row.getAttribute("data-mt-status") !== "ongoing") row.setAttribute("data-mt-status", "ongoing");
				} else if (key && unreadCompletedKeys.has(key)) {
					if (row.getAttribute("data-mt-status") !== "unread") row.setAttribute("data-mt-status", "unread");
				} else if (row.hasAttribute("data-mt-status")) row.removeAttribute("data-mt-status");
			}
			for (const el of container.querySelectorAll("[data-mt-ws-container]")) if (!(el instanceof HTMLElement) || !claimedContainers.has(el)) el.removeAttribute("data-mt-ws-container");
			if (activeKey !== void 0) store.setActiveWorkspaceKey(activeKey);
		}
		function cleanupWorkspaceDecorations() {
			hasInitializedOngoing = false;
			prevOngoingKeys.clear();
			unreadCompletedKeys.clear();
			if (typeof document === "undefined") return;
			const nodes = document.querySelectorAll(`.${DECORATOR_CLASS}[${QUIET_ATTR}]`);
			for (const node of nodes) node.remove();
			const activeRows = document.querySelectorAll("[data-mt-active], [data-mt-ws-container], [data-mt-status]");
			for (const row of activeRows) {
				row.removeAttribute("data-mt-active");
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
		const RUNNING_ATTR = "data-mt-running";
		const BRAND_LOCKUP_CLASS = "mt-brand-lockup";
		const RUNNING_BEAM_TRACK_CLASS = "mt-running-beam-track";
		const RUNNING_BEAM_BAR_CLASS = "mt-running-beam-bar";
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
			"data-chat-running",
			"data-holding",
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
				if (child.hasAttribute("data-dsh-momotalk-quiet")) continue;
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
		function isVisibleRunningIndicator(el) {
			if (el.hasAttribute("data-holding") || el.hasAttribute("hidden")) return false;
			const prev = el.previousElementSibling;
			if (prev && prev.getAttribute("data-chat-flow-kind") === "turn-tail") return false;
			return true;
		}
		function detectActiveConversationRunning() {
			const candidates = document.querySelectorAll("[data-slot=\"main.conversation\"] [data-chat-running]:not([data-holding])");
			for (const el of candidates) if (isVisibleRunningIndicator(el)) return true;
			return false;
		}
		function syncRunningState() {
			if (typeof document === "undefined" || !document.body) return;
			const nextAttr = detectActiveConversationRunning() ? "true" : "false";
			if (document.body.getAttribute(RUNNING_ATTR) !== nextAttr) document.body.setAttribute(RUNNING_ATTR, nextAttr);
			const conversationHeader = document.querySelector(`[${PART_ATTR}="conversation-header"]`);
			const existingTracks = document.querySelectorAll(`.${RUNNING_BEAM_TRACK_CLASS}[${QUIET_ATTR}]`);
			if (!conversationHeader) {
				for (const node of existingTracks) node.remove();
				return;
			}
			let track = conversationHeader.querySelector(`:scope > .${RUNNING_BEAM_TRACK_CLASS}[${QUIET_ATTR}]`);
			for (const node of existingTracks) if (node !== track) node.remove();
			if (!track) {
				track = document.createElement("div");
				track.className = RUNNING_BEAM_TRACK_CLASS;
				track.setAttribute(QUIET_ATTR, "true");
				track.setAttribute("aria-hidden", "true");
				const bar = document.createElement("span");
				bar.className = RUNNING_BEAM_BAR_CLASS;
				track.appendChild(bar);
				conversationHeader.appendChild(track);
			} else if (!track.querySelector(`:scope > .${RUNNING_BEAM_BAR_CLASS}`)) {
				const bar = document.createElement("span");
				bar.className = RUNNING_BEAM_BAR_CLASS;
				track.appendChild(bar);
			}
		}
		function cleanupRunningState() {
			if (typeof document === "undefined") return;
			if (document.body?.hasAttribute(RUNNING_ATTR)) document.body.removeAttribute(RUNNING_ATTR);
			for (const track of document.querySelectorAll(`.${RUNNING_BEAM_TRACK_CLASS}[${QUIET_ATTR}]`)) track.remove();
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
				if (node.hasAttribute("data-chat-flow") || node.hasAttribute("data-chat-flow-kind") || node.hasAttribute("data-chat-running") || node.hasAttribute("data-step-process") || node.hasAttribute("data-message-bubble") || node.querySelector("[data-chat-flow], [data-chat-flow-kind], [data-chat-running], [data-step-process]") !== null) return true;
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
				if (attr === "hidden" || attr === "aria-expanded" || attr === "data-holding" || attr === "data-chat-running" || attr === "data-chat-flow-kind") flags.chat = true;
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
			let heroClockTimer = null;
			let lastScrollAt = 0;
			let lastChatPassAt = 0;
			let observer = null;
			let unsubscribeStore = null;
			let disposeAudioUnlock = null;
			let disposeUiSoundEffects = null;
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
			const clearHeroClockTimer = () => {
				if (heroClockTimer !== null) {
					clearInterval(heroClockTimer);
					heroClockTimer = null;
				}
			};
			const ensureHeroClockTimer = () => {
				if (heroClockTimer !== null || disposed) return;
				heroClockTimer = setInterval(() => {
					if (disposed) return;
					const snapshot = store.getSnapshot();
					if (!snapshot.config.enabled || snapshot.peerSkinStatus.status !== "active") return;
					if (document.querySelector("[data-mt-part=\"hero-shell\"]") !== null) runBoundary("hero-greeting-tick", () => decorateHeroGreeting(store));
				}, 3e4);
			};
			const teardownDom = () => {
				if (rafId !== null && typeof cancelAnimationFrame === "function") {
					cancelAnimationFrame(rafId);
					rafId = null;
				}
				clearSettleTimer();
				clearHeroClockTimer();
				lastChatPassAt = 0;
				runBoundary("morse-loader-off", () => morseLoader.sync(false, false));
				runBoundary("cleanup-running-state", cleanupRunningState);
				runBoundary("cleanup-watermark", cleanupWatermark);
				runBoundary("cleanup-hero-greeting", cleanupHeroGreeting);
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
				let refreshedHeroContext = false;
				let shouldSyncRunning = false;
				if (dirty.landmarks && !isScrolling) {
					dirty.landmarks = false;
					refreshedHeroContext = true;
					shouldSyncRunning = true;
					runBoundary("dom-bridge", stampLandmarks);
				}
				if (dirty.sidebar && !isScrolling) {
					dirty.sidebar = false;
					refreshedHeroContext = true;
					runBoundary("workspace-decorator", () => decorateWorkspaces(store));
				}
				if (refreshedHeroContext) {
					runBoundary("hero-greeting", () => decorateHeroGreeting(store));
					runBoundary("watermark", () => decorateWatermark(store));
				}
				if (dirty.chat) {
					if (!(isScrolling && lastChatPassAt > 0 && now - lastChatPassAt < CHAT_SCROLL_THROTTLE_MS)) {
						dirty.chat = false;
						lastChatPassAt = now;
						shouldSyncRunning = true;
						runBoundary("chat-grouper", () => groupChatMessages(store));
					}
				}
				if (shouldSyncRunning) runBoundary("running-state", syncRunningState);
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
						ensureHeroClockTimer();
						markAllDirty();
						schedulePass();
					}
				});
				disposeAudioUnlock = installAudioUnlock();
				disposeUiSoundEffects = installUiSoundEffects(() => {
					const snapshot = store.getSnapshot();
					return {
						active: snapshot.config.enabled && snapshot.peerSkinStatus.status === "active",
						uiSoundEnabled: snapshot.config.uiSoundEnabled,
						volume: snapshot.config.soundVolume
					};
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
				ensureHeroClockTimer();
				markAllDirty();
				runPass();
			};
			const dispose = () => {
				if (disposed) return;
				disposed = true;
				document.removeEventListener("scroll", onDocumentScroll, true);
				disposeUiSoundEffects?.();
				disposeUiSoundEffects = null;
				disposeAudioUnlock?.();
				disposeAudioUnlock = null;
				disposeMomoTalkAudio();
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
		const SOUND_MODES = ["all", "background"];
		const ACADEMY_ACCENTS = [
			"schale",
			"millennium",
			"trinity",
			"abydos",
			"gehenna"
		];
		const GREETING_MAX = 60;
		const AVATAR_DATA_URL_MAX = 32e3;
		const WATERMARK_DATA_URL_MAX = 12e4;
		const RASTER_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
		const AVATAR_FILE_EXT_RE = /\.(png|jpe?g|webp)$/i;
		const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/;
		function isValidAvatarFileName(name) {
			const trimmed = name.trim();
			return trimmed.length > 0 && trimmed.length <= 180 && !CONTROL_CHARS_RE.test(trimmed) && !trimmed.includes("..") && !trimmed.includes("/") && !trimmed.includes("\\") && AVATAR_FILE_EXT_RE.test(trimmed);
		}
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
			if (typeof raw.autoRandomAvatar === "boolean") next.autoRandomAvatar = raw.autoRandomAvatar;
			if (typeof raw.soundEnabled === "boolean") next.soundEnabled = raw.soundEnabled;
			if (typeof raw.uiSoundEnabled === "boolean") next.uiSoundEnabled = raw.uiSoundEnabled;
			if (typeof raw.soundMode === "string" && SOUND_MODES.includes(raw.soundMode)) next.soundMode = raw.soundMode;
			if (typeof raw.soundVolume === "number" && Number.isFinite(raw.soundVolume)) next.soundVolume = Math.max(0, Math.min(100, Math.round(raw.soundVolume)));
			if (typeof raw.academyAccent === "string" && ACADEMY_ACCENTS.includes(raw.academyAccent)) next.academyAccent = raw.academyAccent;
			if (typeof raw.watermarkEnabled === "boolean") next.watermarkEnabled = raw.watermarkEnabled;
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
				if (typeof entry.greeting === "string") {
					const greeting = entry.greeting.trim().slice(0, GREETING_MAX).trim();
					if (greeting.length > 0) profile.greeting = greeting;
				}
				if (typeof entry.accentColor === "string") profile.accentColor = entry.accentColor;
				if (typeof entry.patternIndex === "number" && Number.isInteger(entry.patternIndex)) profile.patternIndex = entry.patternIndex;
				if (typeof entry.avatarDataUrl === "string" && entry.avatarDataUrl.length > 0 && entry.avatarDataUrl.length <= AVATAR_DATA_URL_MAX && RASTER_DATA_URL_RE.test(entry.avatarDataUrl)) profile.avatarDataUrl = entry.avatarDataUrl;
				if (typeof entry.avatarFile === "string" && isValidAvatarFileName(entry.avatarFile)) profile.avatarFile = entry.avatarFile.trim();
				if (typeof entry.academyIcon === "string" && isValidAvatarFileName(entry.academyIcon)) profile.academyIcon = entry.academyIcon.trim();
				if (typeof entry.watermarkDataUrl === "string") {
					const watermarkDataUrl = entry.watermarkDataUrl.trim();
					if (watermarkDataUrl.length > 0 && watermarkDataUrl.length <= WATERMARK_DATA_URL_MAX && RASTER_DATA_URL_RE.test(watermarkDataUrl)) profile.watermarkDataUrl = watermarkDataUrl;
				}
				result[key] = profile;
			}
			return result;
		}
		function resolveApiUrl(endpoint) {
			const clean = endpoint.replace(/^\/+/, "");
			const baseUri = typeof document !== "undefined" && typeof document.baseURI === "string" && document.baseURI ? document.baseURI : typeof window !== "undefined" && window.location?.href ? window.location.href : "http://localhost/";
			const resolved = new URL(`${API_BASE}/${clean}`, baseUri);
			return `${resolved.pathname}${resolved.search}`;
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
					url: resolveLocalAvatarFileUrl(fileName)
				});
			}
			return {
				dir,
				items
			};
		}
		function resolveLocalAvatarFileUrl(fileName) {
			return resolveApiUrl(`avatars/file?name=${encodeURIComponent(fileName)}`);
		}
		async function openLocalAvatarsDir() {
			const data = await requestJson("avatars/open-dir", { method: "POST" });
			return {
				dir: typeof data.dir === "string" ? data.dir : "",
				opened: Boolean(data.opened)
			};
		}
		function resolveLocalAcademyFileUrl(fileName) {
			return resolveApiUrl(`academies/file?name=${encodeURIComponent(fileName)}`);
		}
		function parseAcademyLibraryItems(rawItems) {
			const items = [];
			if (Array.isArray(rawItems)) for (const raw of rawItems) {
				if (!isRecord(raw) || typeof raw.fileName !== "string" || !raw.fileName.trim()) continue;
				const fileName = raw.fileName.trim();
				const label = typeof raw.label === "string" && raw.label.trim() ? raw.label.trim() : fileName;
				const bytes = typeof raw.bytes === "number" && Number.isFinite(raw.bytes) ? raw.bytes : 0;
				items.push({
					fileName,
					label,
					bytes,
					url: resolveLocalAcademyFileUrl(fileName)
				});
			}
			return items;
		}
		async function fetchLocalAcademies() {
			const data = await requestJson("academies", { method: "GET" });
			return {
				dir: typeof data.dir === "string" ? data.dir : "",
				items: parseAcademyLibraryItems(data.items)
			};
		}
		async function openLocalAcademiesDir() {
			const data = await requestJson("academies/open-dir", { method: "POST" });
			return {
				dir: typeof data.dir === "string" ? data.dir : "",
				opened: Boolean(data.opened)
			};
		}
		async function syncLocalAcademies(force = false) {
			const data = await requestJson("academies/sync", {
				method: "POST",
				body: JSON.stringify({ force: Boolean(force) })
			});
			return {
				dir: typeof data.dir === "string" ? data.dir : "",
				downloaded: Array.isArray(data.downloaded) ? data.downloaded.filter((x) => typeof x === "string") : [],
				skipped: Array.isArray(data.skipped) ? data.skipped.filter((x) => typeof x === "string") : [],
				failed: Array.isArray(data.failed) ? data.failed.filter((x) => isRecord(x)).map((x) => ({
					id: typeof x.id === "string" ? x.id : "",
					fileName: typeof x.fileName === "string" ? x.fileName : "",
					error: typeof x.error === "string" ? x.error : "unknown error"
				})) : [],
				items: parseAcademyLibraryItems(data.items)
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
		const COMMUNITY_ACADEMY_META = [
			{
				id: "schale",
				fileName: "schale.png",
				name: "沙勒",
				en: "SCHALE",
				defaultAccent: "#4A8ACA"
			},
			{
				id: "millennium",
				fileName: "millennium.png",
				name: "千年",
				en: "Millennium",
				defaultAccent: "#2F86EB"
			},
			{
				id: "trinity",
				fileName: "trinity.png",
				name: "圣三一",
				en: "Trinity",
				defaultAccent: "#E69F22"
			},
			{
				id: "abydos",
				fileName: "abydos.png",
				name: "阿拜多斯",
				en: "Abydos",
				defaultAccent: "#28B5B5"
			},
			{
				id: "gehenna",
				fileName: "gehenna.png",
				name: "格黑娜",
				en: "Gehenna",
				defaultAccent: "#DC4C64"
			},
			{
				id: "hyakkiyako",
				fileName: "hyakkiyako.png",
				name: "百鬼夜行",
				en: "Hyakkiyako",
				defaultAccent: "#F07B9C"
			},
			{
				id: "shanhaijing",
				fileName: "shanhaijing.png",
				name: "山海经",
				en: "Shanhaijing",
				defaultAccent: "#38A878"
			},
			{
				id: "redwinter",
				fileName: "redwinter.png",
				name: "红冬",
				en: "Red Winter",
				defaultAccent: "#C0394B"
			},
			{
				id: "valkyrie",
				fileName: "valkyrie.png",
				name: "瓦尔基里",
				en: "Valkyrie",
				defaultAccent: "#6B66DC"
			},
			{
				id: "srt",
				fileName: "srt.png",
				name: "SRT",
				en: "SRT",
				defaultAccent: "#4C5B70"
			},
			{
				id: "arius",
				fileName: "arius.png",
				name: "阿里乌斯",
				en: "Arius",
				defaultAccent: "#3A4556"
			}
		];
		function getAcademyMetaByFileName(fileName) {
			const clean = fileName.trim().toLowerCase();
			if (!clean) return void 0;
			const stem = clean.replace(/\.(png|jpe?g|webp)$/i, "");
			return COMMUNITY_ACADEMY_META.find((entry) => entry.fileName.toLowerCase() === clean || entry.id === stem);
		}
		const HEX_COLOR_RE$1 = /^#[0-9a-fA-F]{6}$/;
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
			const accent = typeof accentOverride === "string" && HEX_COLOR_RE$1.test(accentOverride) ? accentOverride : getDefaultAccent(workspaceKey);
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
		//#region src/client/runtime/avatar-pool.ts
		function pickRandomUnusedAvatar(items, characters, excludeFileName, rng = Math.random) {
			if (items.length === 0) return null;
			const used = /* @__PURE__ */ new Set();
			for (const profile of Object.values(characters)) {
				const file = profile?.avatarFile?.trim();
				if (file) used.add(file);
			}
			const unused = items.filter((item) => !used.has(item.fileName) && item.fileName !== excludeFileName);
			const candidates = unused.length > 0 ? unused : items.filter((item) => item.fileName !== excludeFileName);
			const pool = candidates.length > 0 ? candidates : items;
			const raw = rng();
			return pool[Math.floor((Number.isFinite(raw) ? Math.max(0, Math.min(.999999, raw)) : 0) * pool.length)]?.fileName ?? null;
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
			"data-mt-show-club",
			"data-mt-surface",
			"data-mt-academy",
			"data-mt-watermark",
			"data-mt-running"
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
			if (body.hasAttribute("data-mt-surface")) body.removeAttribute("data-mt-surface");
			const updates = [
				[BODY_ATTR, ""],
				["data-mt-theme", theme],
				["data-mt-rail", config.railMode],
				["data-mt-assistant-bubble", assistantBubble],
				["data-mt-user-bubble", config.userBubble],
				["data-mt-show-bio", config.showBio ? "true" : "false"],
				["data-mt-show-club", config.showClubTag ? "true" : "false"],
				["data-mt-academy", config.academyAccent],
				["data-mt-watermark", config.watermarkEnabled ? "true" : "false"]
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

/* Header Active Character Badge (HeaderCharacterPill.tsx — Clean Rounded 2D MomoTalk Badge) */
body[data-dsh-momotalk] button.mt-header-pill {
  appearance: none;
  display: inline-flex;
  align-items: center;
  height: 28px;
  max-width: 248px;
  padding: 0 2px;
  border: none;
  border-radius: 999px;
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
  height: 28px;
  max-width: 100%;
  box-sizing: border-box;
  border-radius: 999px;
  overflow: hidden;
  border: 1.5px solid var(--mt-pill-border, rgba(255, 255, 255, 0.88));
  background: var(--mt-pill-body-bg, #FFFFFF);
  box-shadow: var(--mt-pill-shadow, 0 2px 0 rgba(154, 46, 74, 0.18));
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] button.mt-header-pill:hover .mt-header-pill-frame {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: var(--mt-pill-shadow-hover, 0 3px 0 rgba(154, 46, 74, 0.24));
}

body[data-dsh-momotalk] button.mt-header-pill:active:not(:disabled) .mt-header-pill-frame {
  box-shadow: 0 0 0 transparent;
}

body[data-dsh-momotalk] .mt-header-pill-lead {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: none;
  padding: 0 2px 0 4px;
  background: var(--mt-pill-lead-bg, transparent);
  border-right: none;
}

body[data-dsh-momotalk] .mt-header-pill-body {
  display: inline-flex;
  align-items: center;
  min-width: 0;
  padding: 0 11px 0 5px;
  background: transparent;
  color: var(--mt-pill-text, #2D3748);
}

body[data-dsh-momotalk] .mt-header-pill-unskew {
  display: inline-flex;
  align-items: center;
  min-width: 0;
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
  border: none;
  box-shadow: 0 0 0 1px rgba(76, 91, 112, 0.14);
  flex: none;
  display: block;
  box-sizing: border-box;
  --mt-avatar-pad: 3px;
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
		//#endregion
		//#region src/client/styles/composer-hero.ts
		const composerHeroCss = `
/* ==========================================================================
   COMPOSER SEAT & CARD — CRISP 2D CEL-SHADED MOMOTALK STYLE
   COMPATIBILITY GUARD: ZERO transform, filter, backdrop-filter, will-change,
   or overflow: hidden on [data-composer-seat] or [data-composer-card].
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] {
  padding-bottom: 12px;
  background: linear-gradient(180deg, transparent 0px, var(--mt-canvas-bg) 32px);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] {
  background: var(--mt-card-bg);
  border: 2px solid var(--mt-border-strong);
  border-radius: var(--mt-radius-xl);
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.78), 0 3px 0 rgba(76, 91, 112, 0.13);
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card]:focus-within {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.84), 0 3px 0 var(--mt-accent-cel, rgba(251, 144, 167, 0.32)), 0 0 0 3px var(--mt-accent-cel, rgba(251, 144, 167, 0.16));
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-composer-card] {
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08), 0 3px 0 rgba(4, 8, 16, 0.54);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-composer-card]:focus-within {
  border-color: var(--mt-accent-primary, var(--mt-coral));
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.10), 0 3px 0 var(--mt-accent-cel, rgba(251, 144, 167, 0.36)), 0 0 0 3px var(--mt-accent-cel, rgba(251, 144, 167, 0.14));
}

/* Composer toolbar controls */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button:not([data-mt-part="send-button"]) {
  border-radius: 999px;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button:not([data-mt-part="send-button"]):hover:not(:disabled) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-border, var(--mt-selected-border));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] button[aria-expanded="true"]:not([data-mt-part="send-button"]) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

/* Primary Coral-Pink 2D Cel Send Button ONLY (stamped [data-mt-part="send-button"] by dom-bridge) */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"] {
  background: var(--mt-coral);
  color: #FFFFFF;
  border-radius: 999px;
  box-shadow: 0 2px 0 #D96480;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"]:hover:not(:disabled) {
  background: var(--mt-coral-strong);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"]:active:not(:disabled) {
  box-shadow: 0 0 0 #D96480;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-card] [data-mt-part="send-button"]:disabled {
  opacity: 0.45;
  box-shadow: none;
  cursor: not-allowed;
}

/* ==========================================================================
   NEW CHAT / EMPTY HERO — CLEAN SOLID MOMOTALK / SHITTIM CHEST CANVAS
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] {
  background: transparent;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-content-phase="hero"] {
  background: transparent;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] {
  padding: 6px 16px 8px;
}

/* Fallback if hero-greeting has not mounted yet */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div:not([data-mt-hero-enhanced="true"]) {
  position: relative;
  background: transparent;
  padding: 12px 16px 8px;
}

/* Open, airy, native DSH alignment — zero heavy wrapper card */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-enhanced="true"] {
  --mt-hero-accent: var(--mt-accent-primary, #4A8ACA);
  --mt-hero-accent-strong: var(--mt-accent-strong, #2E6DA8);
  --mt-hero-brand-bg: #2D3B4E;
  --mt-hero-soft: var(--mt-accent-soft, #EAF5FC);
  --mt-hero-border: var(--mt-accent-border, #B5D7F0);
  --mt-hero-cel: var(--mt-accent-cel, rgba(74, 138, 202, 0.18));
  position: relative;
  background: transparent;
  border: none;
  box-shadow: none;
  padding: 4px 8px 4px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="morning"] {
  --mt-hero-accent: #FB90A7;
  --mt-hero-accent-strong: #D95776;
  --mt-hero-soft: #FFF0F3;
  --mt-hero-border: #F5B8C6;
  --mt-hero-cel: rgba(251, 144, 167, 0.22);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="afternoon"] {
  --mt-hero-accent: #4A8ACA;
  --mt-hero-accent-strong: #2B6BA8;
  --mt-hero-soft: #EAF5FC;
  --mt-hero-border: #B2D6F0;
  --mt-hero-cel: rgba(74, 138, 202, 0.20);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="evening"] {
  --mt-hero-accent: #F08B6E;
  --mt-hero-accent-strong: #C95E42;
  --mt-hero-soft: #FFF3EC;
  --mt-hero-border: #F3C4B0;
  --mt-hero-cel: rgba(240, 139, 110, 0.22);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="late-night"] {
  --mt-hero-accent: #7B68EE;
  --mt-hero-accent-strong: #5845C7;
  --mt-hero-soft: #F2EEFF;
  --mt-hero-border: #CBC0FA;
  --mt-hero-cel: rgba(123, 104, 238, 0.20);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-enhanced="true"] {
  --mt-hero-brand-bg: #121824;
  --mt-hero-soft: rgba(74, 138, 202, 0.16);
  --mt-hero-border: rgba(122, 184, 240, 0.34);
  --mt-hero-accent-strong: #93CAFA;
  --mt-hero-cel: rgba(6, 10, 18, 0.50);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="morning"] {
  --mt-hero-soft: rgba(251, 144, 167, 0.16);
  --mt-hero-border: rgba(251, 144, 167, 0.36);
  --mt-hero-accent-strong: #FFB3C3;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="evening"] {
  --mt-hero-soft: rgba(240, 139, 110, 0.16);
  --mt-hero-border: rgba(245, 166, 128, 0.36);
  --mt-hero-accent-strong: #FFC2AD;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-mt-part="hero-shell"] > div[data-mt-hero-period="late-night"] {
  --mt-hero-soft: rgba(123, 104, 238, 0.20);
  --mt-hero-border: rgba(167, 152, 255, 0.38);
  --mt-hero-accent-strong: #CFC6FF;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] [data-mt-hero-native="hidden"] {
  display: none !important;
}

/* Centered 2D Blue Archive Hero Stage */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona {
  position: relative;
  display: flex;
  flex-direction: column;
  align-items: center;
  text-align: center;
  gap: 11px;
  width: 100%;
  max-width: 600px;
  margin: 0 auto;
  padding: 12px 20px 6px;
  box-sizing: border-box;
}

/* Clean Double-Ring MomoTalk Portrait Emblem + Online Status Dot */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-wrap {
  position: relative;
  display: inline-flex;
  align-items: center;
  justify-content: center;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem {
  position: relative;
  appearance: none;
  padding: 0;
  width: 56px;
  height: 56px;
  border-radius: 50%;
  border: 2.5px solid var(--mt-hero-accent);
  background: var(--mt-card-bg);
  display: grid;
  place-items: center;
  cursor: pointer;
  box-shadow:
    inset 0 0 0 2px var(--mt-card-bg),
    0 3px 0 var(--mt-hero-cel);
  overflow: hidden;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem[data-mt-mode="brand-import"]::after {
  content: "+";
  position: absolute;
  inset: 0;
  display: grid;
  place-items: center;
  background: rgba(45, 59, 78, 0.68);
  color: #FFFFFF;
  font-size: 20px;
  font-weight: 700;
  line-height: 1;
  opacity: 0;
  transition: opacity var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem[data-mt-mode="brand-import"]:hover::after {
  opacity: 1;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:disabled {
  cursor: default;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-dot {
  position: absolute;
  right: 1px;
  bottom: 1px;
  width: 13px;
  height: 13px;
  border-radius: 50%;
  background: #48C78E;
  border: 2.5px solid var(--mt-canvas-bg);
  box-shadow: 0 1px 0 rgba(45, 55, 72, 0.16);
  pointer-events: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
  display: block;
  box-sizing: border-box;
  --mt-avatar-pad: 8px;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-avatar[hidden],
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-mark[hidden],
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag[hidden] {
  display: none !important;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-mark {
  width: 32px;
  height: 32px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  color: var(--mt-coral);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-mark svg {
  width: 100%;
  height: 100%;
  display: block;
}

/* Iconic Blue Archive Two-Tone Split Rounded Pill Status Strip */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-status-bar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-wrap: wrap;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge {
  position: relative;
  display: inline-flex;
  align-items: stretch;
  border-radius: 999px;
  overflow: hidden;
  box-shadow: 0 2px 0 var(--mt-hero-cel);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge::after {
  content: "";
  position: absolute;
  inset: 0;
  width: 48%;
  background: linear-gradient(110deg, transparent 15%, rgba(255, 255, 255, 0.48) 50%, transparent 85%);
  transform: translateX(-160%);
  pointer-events: none;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-brand {
  display: inline-flex;
  align-items: center;
  padding: 2px 10px 2px 11px;
  background: var(--mt-hero-brand-bg);
  color: #FFFFFF;
  font-family: var(--mt-font-mono);
  font-size: 10px;
  font-weight: 800;
  letter-spacing: 0.08em;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-period {
  display: inline-flex;
  align-items: center;
  padding: 2px 11px 2px 10px;
  background: var(--mt-hero-accent);
  color: #FFFFFF;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-unskew {
  display: inline-flex;
  align-items: center;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-skew-inner {
  gap: 5px;
  font-size: 11px;
  line-height: 16px;
  font-weight: 800;
  letter-spacing: 0.03em;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-period-icon {
  display: inline-flex;
  align-items: center;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-clock-sep {
  opacity: 0.65;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-clock {
  font-family: var(--mt-font-mono);
  font-variant-numeric: tabular-nums;
  font-weight: 700;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag {
  appearance: none;
  display: inline-flex;
  align-items: center;
  padding: 2px 11px;
  border-radius: 999px;
  border: 1.5px solid var(--mt-hero-border);
  background: var(--mt-card-bg);
  color: var(--mt-hero-accent-strong);
  font-family: inherit;
  font-size: 11px;
  line-height: 16px;
  font-weight: 700;
  box-shadow: 0 2px 0 var(--mt-hero-cel);
  cursor: pointer;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] .mt-hero-student-tag {
  background: var(--mt-card-bg);
  box-shadow: 0 2px 0 var(--mt-hero-cel);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-name {
  display: inline-block;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn {
  appearance: none;
  width: 24px;
  height: 24px;
  padding: 0;
  border-radius: 50%;
  border: 1.5px solid var(--mt-border-strong);
  background: var(--mt-card-bg);
  color: var(--mt-text-secondary);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.10);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:hover {
  background: var(--mt-accent-soft, var(--mt-coral-soft));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
}

/* Open Native-Scale Headline + Crisp 2D MomoTalk Speech Bubble */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-copy {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: 11px;
  width: 100%;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-headline {
  font-size: 21px;
  line-height: 1.35;
  font-weight: 800;
  color: var(--mt-text-primary);
  letter-spacing: 0.01em;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble {
  position: relative;
  display: inline-block;
  max-width: 500px;
  padding: 9px 18px;
  border-radius: 13px;
  background: var(--mt-card-bg);
  border: 2px solid var(--mt-hero-border);
  color: var(--mt-text-secondary);
  font-size: 13px;
  line-height: 1.55;
  font-weight: 600;
  box-shadow: 0 3px 0 var(--mt-hero-cel);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] .mt-hero-arona-bubble {
  background: var(--mt-card-bg);
  box-shadow: 0 3px 0 var(--mt-hero-cel);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble[data-mt-custom-greeting="true"] {
  border-color: var(--mt-accent-border, var(--mt-hero-border));
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble[data-mt-custom-greeting="true"]::before {
  border-bottom-color: var(--mt-accent-border, var(--mt-hero-border));
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble::before {
  content: "";
  position: absolute;
  top: -8px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 7px solid transparent;
  border-right: 7px solid transparent;
  border-bottom: 7px solid var(--mt-hero-border);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble::after {
  content: "";
  position: absolute;
  top: -5px;
  left: 50%;
  transform: translateX(-50%);
  width: 0;
  height: 0;
  border-left: 5px solid transparent;
  border-right: 5px solid transparent;
  border-bottom: 6px solid var(--mt-card-bg);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] .mt-hero-arona-bubble::after {
  border-bottom-color: var(--mt-card-bg);
}

/* Minimal BA Diamond Tech Divider */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider {
  position: relative;
  width: 120px;
  height: 8px;
  margin-top: 2px;
  display: flex;
  align-items: center;
  justify-content: center;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider::before,
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider::after {
  content: "";
  flex: 1;
  height: 1.5px;
  background: var(--mt-hero-border);
  opacity: 0.7;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-diamond {
  width: 6px;
  height: 6px;
  margin: 0 8px;
  background: var(--mt-hero-accent);
  transform: rotate(45deg);
  flex-shrink: 0;
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-mt-part="hero-shell"] [data-slot="conversation.hero.brand.mark"] {
  color: var(--mt-coral);
}

/* Workspace & Mode dropdown pills directly above the new-chat composer */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"] {
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border-strong);
  border-radius: 999px;
  color: var(--mt-text-primary);
  padding: 4px 12px;
  font-weight: 600;
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.08);
  transition: border-color var(--mt-dur-fast) var(--mt-ease-standard), background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"]:hover,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-content-phase="hero"] button[aria-haspopup="menu"][aria-expanded="true"] {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  border-color: var(--mt-accent-primary, var(--mt-coral));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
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
   BOTTOM TELEMETRY STATUS STRIP — SCHALE LINK MONOSPACE CAPSULE
   ========================================================================== */
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.input.dock"]:not(:empty):not(:has([data-composer-stat], [data-session-stats-usage])),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat]:not(:empty),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-usage]:not(:empty):not([data-composer-stat] *) {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 9px;
  padding: 4px 13px;
  margin-top: 6px;
  max-width: 100%;
  box-sizing: border-box;
  border-radius: 999px;
  background: var(--mt-card-bg);
  border: 1.5px solid var(--mt-border-strong);
  box-shadow: 0 2px 0 rgba(76, 91, 112, 0.11);
  color: var(--mt-text-secondary);
  font-family: var(--mt-font-mono);
  font-size: 11px;
  font-weight: 600;
  letter-spacing: 0.02em;
  line-height: 16px;
  font-variant-numeric: tabular-nums;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-slot="conversation.input.dock"]:not(:empty):not(:has([data-composer-stat], [data-session-stats-usage])),
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-composer-stat]:not(:empty),
body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-slot="main.conversation"] [data-session-stats-usage]:not(:empty):not([data-composer-stat] *) {
  background: var(--mt-subtle-bg);
  border-color: var(--mt-border);
  box-shadow: 0 2px 0 rgba(0, 0, 0, 0.36);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat]:not(:empty)::before,
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-usage]:not(:empty):not([data-composer-stat] *)::before {
  content: "";
  width: 6px;
  height: 6px;
  border-radius: 50%;
  background: var(--mt-accent-primary, var(--mt-sky));
  box-shadow: 0 0 0 2px var(--mt-accent-soft, var(--mt-subtle-bg));
  flex: none;
}

body[data-dsh-momotalk][data-mt-running="true"] [data-slot="main.conversation"] [data-composer-stat]:not(:empty)::before,
body[data-dsh-momotalk][data-mt-running="true"] [data-slot="main.conversation"] [data-session-stats-usage]:not(:empty):not([data-composer-stat] *)::before {
  background: var(--mt-coral);
  box-shadow: 0 0 0 2px var(--mt-coral-soft);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat] [data-session-stats-usage]:not(:empty),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-details]:not(:empty) {
  display: inline-flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  font-family: var(--mt-font-mono);
  font-size: 11px;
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
  font-family: var(--mt-font-mono);
  font-variant-numeric: tabular-nums;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-stat] button:hover:not(:disabled),
body[data-dsh-momotalk] [data-slot="main.conversation"] [data-session-stats-usage] button:hover:not(:disabled) {
  background: var(--mt-accent-soft, var(--mt-selected-bg));
  color: var(--mt-accent-strong, var(--mt-coral-strong));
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
		const PLAN_CTA_BTN = "body[data-dsh-momotalk] [data-slot=\"main.conversation\"] [data-plan-review-key] > section > div:last-child button";
		const PLAN_CARD_BTN = "body[data-dsh-momotalk] [data-slot=\"main.conversation\"] [data-plan-artifacts] [data-plan-card]";
		const SCROLL_BOTTOM_BTNS = ["body[data-dsh-momotalk] [data-slot=\"main.conversation\"] [data-conversation-scroll] + button", "body[data-dsh-momotalk] [data-slot=\"main.conversation\"] [data-composer-seat] > button[aria-label]"];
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
@keyframes mt-morse-pulse {
  0%, 100% { opacity: 0.24; transform: scaleY(0.85); }
  40%, 60% { opacity: 1; transform: scaleY(1); }
}
@keyframes mt-status-pulse {
  0%, 100% { transform: scale(0.92); opacity: 0.78; }
  50% { transform: scale(1.12); opacity: 1; }
}
@keyframes mt-hero-pop-in {
  from { opacity: 0; transform: scale(0.94) translateY(4px); }
  to { opacity: 1; transform: none; }
}
@keyframes mt-hero-skew-in {
  from { opacity: 0; transform: translateX(-6px); }
  to { opacity: 1; transform: none; }
}
@keyframes mt-hero-rise-in {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: none; }
}
@keyframes mt-hero-divider-in {
  from { opacity: 0; transform: scaleX(0.4); }
  to { opacity: 1; transform: scaleX(1); }
}
@keyframes mt-hero-sheen {
  0% { transform: translateX(-160%); opacity: 0; }
  18% { opacity: 1; }
  82% { opacity: 1; }
  100% { transform: translateX(260%); opacity: 0; }
}
@keyframes mt-online-breathe {
  0%, 100% { transform: scale(1); opacity: 0.92; }
  50% { transform: scale(1.12); opacity: 1; }
}
@keyframes mt-running-beam {
  0% { transform: translateX(-110%); }
  100% { transform: translateX(310%); }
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

/* Header Character Pill — clean rounded 2D pill lifts/presses cleanly */
${HEADER_PILL} {
  transition: transform var(--mt-dur-press) var(--mt-ease-out);
}
${HEADER_PILL}:hover {
  transform: translateY(-1px);
}
${HEADER_PILL}:active:not(:disabled) {
  transform: translateY(2px);
}
body[data-dsh-momotalk] .mt-header-pill-frame {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
body[data-dsh-momotalk] .mt-header-pill-avatar {
  transition: transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${HEADER_PILL}:hover .mt-header-pill-avatar {
  transform: scale(1.04);
  box-shadow: 0 0 0 2px var(--mt-accent-primary, var(--mt-coral));
}

/* Header Running Signal Beam (GPU transform-only, activated when data-mt-running="true") */
body[data-dsh-momotalk] .mt-running-beam-bar {
  transition: opacity var(--mt-dur-fast) var(--mt-ease-out);
}
body[data-dsh-momotalk][data-mt-running="true"] .mt-running-beam-bar {
  opacity: 1;
  animation: mt-running-beam 1.65s var(--mt-ease-out) infinite;
}

/* Conversation View Tabs */
${TAB} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
${TAB}:hover {
  transform: translateY(-1px);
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
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${COMPACT_BTN}:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 8px rgba(76, 91, 112, 0.10);
}
${COMPACT_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

/* New Session button */
${NEW_SESSION_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${NEW_SESSION_BTN}:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 0 rgba(217, 100, 128, 0.28), 0 4px 10px rgba(251, 144, 167, 0.22);
}
${NEW_SESSION_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

/* Workspace Contact Rows: crisp avatar scale + coral ring */
body[data-dsh-momotalk] .mt-ws-avatar {
  transition: transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
body[data-dsh-momotalk] .mt-ws-name {
  transition: color var(--mt-dur-fast) var(--mt-ease-standard);
}
body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover .mt-ws-avatar {
  transform: scale(1.04);
  box-shadow: 0 0 0 2px var(--mt-coral), 0 2px 6px rgba(251, 144, 167, 0.24);
}
body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-active="true"] .mt-ws-avatar {
  transform: scale(1.04);
}
body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-status="ongoing"] .mt-ws-status-dot {
  animation: mt-status-pulse 1.4s var(--mt-ease-out) 240ms infinite;
}

/* Chat Student Avatar crisp hover highlight */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-avatar {
  transition: transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-avatar:hover {
  transform: scale(1.04);
  box-shadow: 0 0 0 2px var(--mt-coral), 0 2px 8px rgba(251, 144, 167, 0.26);
}

/* Composer Send Button, Plan CTAs & Toolbar Pills — Unified 2D Physical Tactile Key Press */
${SEND_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${SEND_BTN}:hover:not(:disabled) {
  transform: translateY(-1px);
  box-shadow: 0 3px 0 #D96480, 0 5px 12px rgba(251, 144, 167, 0.34);
}
${SEND_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

${PLAN_CTA_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${PLAN_CTA_BTN}:hover:not(:disabled) {
  transform: translateY(-1px);
}
${PLAN_CTA_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

${PLAN_CARD_BTN}:hover {
  transform: translateY(-1px);
}
${PLAN_CARD_BTN}:active {
  transform: translateY(2px);
  box-shadow: none;
}

${SCROLL_BOTTOM_BTNS.map((s) => `${s}:hover:not(:disabled)`).join(",\n")} {
  transform: translateY(-1px);
}
${SCROLL_BOTTOM_BTNS.map((s) => `${s}:active:not(:disabled)`).join(",\n")} {
  transform: translateY(2px);
  box-shadow: none;
}

${COMPOSER_PILL_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${COMPOSER_PILL_BTN}:hover:not(:disabled) {
  transform: translateY(-1px);
}
${COMPOSER_PILL_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

${HERO_MENU_BTN} {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-press) var(--mt-ease-out), box-shadow var(--mt-dur-press) var(--mt-ease-out);
}
${HERO_MENU_BTN}:hover {
  transform: translateY(-1px);
  box-shadow: 0 3px 0 var(--mt-accent-cel, rgba(251, 144, 167, 0.24));
}
${HERO_MENU_BTN}:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}

/* Hero Brand Mark & Arona 2D Halo micro-interactions */
body[data-dsh-momotalk] [data-mt-part="hero-shell"] [data-slot="conversation.hero.brand.mark"] {
  display: inline-flex;
  transition: transform var(--mt-dur-fast) var(--mt-ease-out);
}
body[data-dsh-momotalk] [data-mt-part="hero-shell"] > div:hover [data-slot="conversation.hero.brand.mark"] {
  animation: mt-logo-hop 340ms var(--mt-ease-out);
}
/* Staggered 2D Blue Archive Hero Entrance Choreography */
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-wrap {
  animation: mt-hero-pop-in 180ms var(--mt-ease-out) 0ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-dot {
  animation: mt-online-breathe 2.8s var(--mt-ease-standard) 300ms infinite;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-status-bar {
  animation: mt-hero-skew-in 180ms var(--mt-ease-out) 30ms both;
}
@media (hover: hover) and (pointer: fine) {
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge:hover::after {
    animation: mt-hero-sheen 480ms var(--mt-ease-out) 1 both;
  }
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-headline {
  animation: mt-hero-rise-in 180ms var(--mt-ease-out) 60ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble {
  animation: mt-hero-rise-in 180ms var(--mt-ease-out) 80ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider {
  animation: mt-hero-divider-in 160ms var(--mt-ease-out) 100ms both;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn,
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag,
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem {
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard), color var(--mt-dur-fast) var(--mt-ease-standard), transform var(--mt-dur-fast) var(--mt-ease-out), box-shadow var(--mt-dur-fast) var(--mt-ease-standard);
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:hover {
  transform: translateY(-1px) rotate(90deg);
  box-shadow: 0 3px 0 var(--mt-accent-cel, rgba(251, 144, 167, 0.24));
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag:hover {
  transform: translateY(-1px);
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:hover:not(:disabled) {
  transform: translateY(-2px) scale(1.04);
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:active:not(:disabled) {
  transform: translateY(2px) rotate(180deg);
  box-shadow: none;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: none;
}
body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:active:not(:disabled) {
  transform: translateY(2px);
  box-shadow: inset 0 0 0 2px var(--mt-card-bg);
}

/* Settings & Modal buttons */
${SETTINGS_BTNS.map((s) => `${s}:hover:not(:disabled)`).join(",\n")} {
  transform: translateY(-1px);
}
${SETTINGS_BTNS.map((s) => `${s}:active:not(:disabled)`).join(",\n")} {
  transform: translateY(2px);
  box-shadow: none;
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

/* Theme / surface switch: suppress transitions & running beam motion for the swap frame */
body[data-dsh-momotalk][data-mt-no-transition],
body[data-dsh-momotalk][data-mt-no-transition] *,
body[data-dsh-momotalk][data-mt-no-transition] .mt-running-beam-bar {
  transition: none !important;
  animation: none !important;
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
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-wrap,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-emblem-dot,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-status-bar,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-split-badge:hover::after,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-headline,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-bubble,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-tech-divider,
  body[data-dsh-momotalk] .mt-running-beam-bar {
    animation: none;
  }
  body[data-dsh-momotalk] .mt-running-beam-bar {
    transition: none;
  }
  body[data-dsh-momotalk][data-mt-running="true"] .mt-running-beam-bar {
    width: 100%;
    transform: none;
    opacity: 0.7;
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
  body[data-dsh-momotalk] .mt-ws-status-dot {
    transform: none;
    transition: opacity 160ms ease;
  }
  body[data-dsh-momotalk] .mt-toggle-thumb,
  body[data-dsh-momotalk] .mt-toggle-track {
    transition: none;
  }
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag:hover,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-student-tag:active:not(:disabled) {
    transform: none;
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
			PLAN_CTA_BTN,
			...SCROLL_BOTTOM_BTNS,
			...SETTINGS_BTNS
		])}
  ${PLAN_CARD_BTN}:hover,
  ${PLAN_CARD_BTN}:active,
  ${HEADER_PILL}:hover,
  ${HEADER_PILL}:hover .mt-header-pill-avatar,
  ${TAB}:hover,
  ${RAIL_BTN}:hover,
  ${COMPACT_BTN}:hover,
  ${NEW_SESSION_BTN}:hover,
  ${PLAN_CTA_BTN}:hover:not(:disabled),
  ${SCROLL_BOTTOM_BTNS.map((s) => `${s}:hover:not(:disabled)`).join(",\n  ")},
  ${SETTINGS_BTNS.map((s) => `${s}:hover:not(:disabled)`).join(",\n  ")},
  body[data-dsh-momotalk] [data-row-key^="workspace:"]:hover .mt-ws-avatar,
  body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-active="true"] .mt-ws-avatar,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-student-avatar:hover,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:hover,
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-cycle-btn:active:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:hover:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] .mt-hero-arona-emblem:active:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:hover:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] pre:not([data-slot="tool.call.toolview"] *) button:active:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:hover:not(:disabled),
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-slot="conversation.chat.node"] > [data-mt-bubble-host="assistant"] div:has(> pre):not([data-slot="tool.call.toolview"]):not([data-slot="tool.call.toolview"] *) > div:not([data-slot]) button:active:not(:disabled),
  ${SEND_BTN}:hover:not(:disabled),
  ${COMPOSER_PILL_BTN}:hover:not(:disabled),
  ${HERO_MENU_BTN}:hover {
    transform: none;
  }
  body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running][data-holding],
  body[data-dsh-momotalk] .mt-modal-preview-row[data-mt-drop-active="true"] .mt-modal-avatar-preview {
    transform: none;
  }
  @starting-style {
    body[data-dsh-momotalk] [data-slot="main.conversation"] [data-chat-running]:not([data-holding]),
    body[data-dsh-momotalk] [data-slot="main.conversation"] [data-conversation-scroll] + button,
    body[data-dsh-momotalk] [data-slot="main.conversation"] [data-composer-seat] > button[aria-label],
    body[data-dsh-momotalk] .mt-modal-avatar-preview,
    body[data-dsh-momotalk] .mt-modal-upload-ok,
    body[data-dsh-momotalk] .mt-settings-error,
    body[data-dsh-momotalk] .mt-modal-error {
      transform: none;
    }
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
		//#endregion
		//#region src/client/styles/sidebar.ts
		const sidebarCss = `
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
   Clean flat 2D MomoTalk cards with 3px left accent strip, zero blur.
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
  box-shadow: 0 1px 0 rgba(76, 91, 112, 0.08) !important;
  transition: background-color var(--mt-dur-fast) var(--mt-ease-standard), border-color var(--mt-dur-fast) var(--mt-ease-standard);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-row-key^="workspace:"] {
  box-shadow: 0 1px 0 rgba(4, 8, 16, 0.36) !important;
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
  box-shadow: var(--mt-ws-active-shadow, 0 2px 0 var(--mt-accent-cel)) !important;
}

body[data-dsh-momotalk][data-mt-theme="schale-night"] [data-row-key^="workspace:"][data-mt-active="true"] {
  box-shadow: var(--mt-ws-active-shadow, 0 2px 0 rgba(4, 8, 16, 0.54)) !important;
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
  box-sizing: border-box;
  --mt-avatar-pad: 5px;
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
  transform: scale(0.65);
  transition: opacity 180ms var(--mt-ease-out), transform 220ms var(--mt-ease-spring);
  pointer-events: none;
}

body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-status="ongoing"] .mt-ws-status-dot {
  opacity: 1;
  transform: scale(1);
  background: var(--mt-coral);
}

body[data-dsh-momotalk] [data-row-key^="workspace:"][data-mt-status="unread"] .mt-ws-status-dot {
  opacity: 1;
  transform: scale(1);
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

/* Clean Rounded MomoTalk Club Badge */
body[data-dsh-momotalk] .mt-ws-club {
  display: inline-block;
  vertical-align: middle;
  flex: none;
  max-width: 96px;
  padding: 0 6px;
  box-sizing: border-box;
  border-radius: 4px;
  background: var(--mt-ws-club-bg, var(--mt-badge-bg));
  border: 1px solid var(--mt-ws-club-border, var(--mt-badge-border));
  color: var(--mt-ws-club-text, var(--mt-badge-text));
  font-size: 10px;
  font-weight: 700;
  line-height: 16px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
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
   MOMOTALK × SCHALE TERMINAL — DAYLIGHT (Unified Flagship Light Theme)
   ========================================================================== */
body[data-dsh-momotalk],
body[data-dsh-momotalk][data-mt-theme="daylight"] {
  color-scheme: light;

  --mt-header-solid: #FB90A7;
  --mt-header-bg: #FB90A7;
  --mt-header-bg-image: none;
  --mt-header-sidebar-bg-image: none;
  --mt-header-bg-size: auto;
  --mt-header-bg-position: 0 0;
  --mt-header-bg-repeat: repeat;
  --mt-titlebar-bg: #F37E98;
  --mt-header-border: #E5758F;
  --mt-header-bottom-highlight: rgba(255, 255, 255, 0.24);
  --mt-header-telemetry-shadow: 0 2px 0 rgba(76, 91, 112, 0.14);
  --mt-header-text: #FFFFFF;
  --mt-header-text-muted: rgba(255, 255, 255, 0.90);
  --mt-header-hover: rgba(255, 255, 255, 0.22);
  --mt-header-active: rgba(255, 255, 255, 0.34);
  --mt-header-chip-bg: rgba(255, 255, 255, 0.18);
  --mt-header-chip-border: rgba(255, 255, 255, 0.34);
  --mt-header-chip-hover: rgba(255, 255, 255, 0.30);
  --mt-brand-mark-color: #FFFFFF;
  --mt-brand-badge-bg: rgba(255, 255, 255, 0.24);
  --mt-brand-badge-border: rgba(255, 255, 255, 0.48);
  --mt-brand-badge-text: #FFFFFF;
  --mt-brand-badge-radius: 4px;
  --mt-tab-bg: rgba(255, 255, 255, 0.20);
  --mt-tab-hover-bg: rgba(255, 255, 255, 0.32);
  --mt-tab-text: #FFFFFF;
  --mt-tab-active-bg: #FFFFFF;
  --mt-tab-active-text: #E06380;
  --mt-tab-active-shadow: 0 2px 0 rgba(154, 46, 74, 0.18);
  --mt-pill-lead-bg: transparent;
  --mt-pill-body-bg: #FFFFFF;
  --mt-pill-text: #2D3748;
  --mt-pill-border: rgba(255, 255, 255, 0.88);
  --mt-pill-divider: transparent;
  --mt-pill-shadow: 0 2px 0 rgba(154, 46, 74, 0.18);
  --mt-pill-shadow-hover: 0 3px 0 rgba(154, 46, 74, 0.24);
  --mt-pill-club-bg: var(--mt-accent-soft);
  --mt-pill-club-border: var(--mt-accent-border);
  --mt-pill-club-text: var(--mt-accent-strong);

  /* Default Academy Accent (Schale — Daylight) */
  --mt-accent-primary: #4A9FD8;
  --mt-accent-strong: #2B7AB3;
  --mt-accent-soft: #E9F5FC;
  --mt-accent-border: #A8D4F0;
  --mt-accent-cel: rgba(74, 159, 216, 0.22);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #5AC8D8 36%, #FB90A7 68%, transparent 100%);
  --mt-accent-on-primary: #FFFFFF;
  --mt-accent-pill-bg: var(--mt-accent-strong);
  --mt-list-dot-bg: none;
  --mt-ws-idle-rail: #C8D7E6;
  --mt-ws-active-bg: var(--mt-accent-soft);
  --mt-ws-active-shadow: 0 2px 0 var(--mt-accent-cel);
  --mt-ws-club-bg: var(--mt-accent-soft);
  --mt-ws-club-border: var(--mt-accent-border);
  --mt-ws-club-text: var(--mt-accent-strong);
  --mt-rail-divider: rgba(255, 255, 255, 0.22);

  --mt-rail-bg: #4C5B70;
  --mt-rail-border: #3E4C60;
  --mt-rail-icon: #C9D4E2;
  --mt-rail-icon-hover: #FFFFFF;
  --mt-rail-hover-bg: rgba(255, 255, 255, 0.14);
  --mt-rail-active-bg: rgba(255, 255, 255, 0.24);
  --mt-rail-accent: var(--mt-accent-primary);

  --mt-list-bg: #F3F7FA;
  --mt-list-footer-bg: #EAF0F6;
  --mt-sidebar-bg: #F3F7FA;
  --mt-canvas-bg: #EBF1F8;
  --mt-card-bg: #FFFFFF;
  --mt-card-elevated: #FFFFFF;
  --mt-surface: #FFFFFF;
  --mt-surface-elevated: #F2F6FB;
  --mt-subtle-bg: #F0F5FA;
  --mt-overlay-bg: rgba(15, 23, 42, 0.44);
  --mt-header-fg: #FFFFFF;
  --mt-coral-border: #FB90A7;
  --mt-row-hover: #DDE8F4;
  --mt-selected-bg: #FFEDF1;
  --mt-selected-border: #FB90A7;
  --mt-border: #CFDCE9;
  --mt-border-strong: #B6C7DA;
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
  --mt-cel-bubble-shadow: 0 2px 0 var(--mt-accent-cel);
  --mt-slate-bubble-shadow: 0 2px 0 rgba(36, 46, 62, 0.24);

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
  --mt-shadow-card: 0 2px 0 rgba(76, 91, 112, 0.10);
  --mt-shadow-choice: 0 2px 0 rgba(76, 91, 112, 0.14);
  --mt-shadow-popover: 0 3px 0 rgba(45, 55, 72, 0.14), 0 10px 24px rgba(45, 55, 72, 0.14);

  /* Full DSH Semantic Token Override (blocks any host dark-mode bleed in Daylight) */
  --dsw-alias-bg-base: #EBF1F8;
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
  --dsw-specific-sidebar-fill: #F3F7FA;
  --dsw-specific-input-major: #FFFFFF;
  --dsw-specific-login-input: #F4F7F9;
  --dsw-specific-bubble: #FFEDF1;
  --dsw-specific-bubble-highlight: #FFD6DF;
  --dsw-specific-selector: #F0F4F8;
  --dsw-specific-tip: #F4F7F9;
  --dsw-specific-menu: #FFFFFF;
  --dsw-menu-surface-fill: #FFFFFF;
  --dsw-alias-menu-group-header-fill: #F4F7F9;
  --dsw-specific-sidebar-nav-item-active: #FFEDF1;
  --dsw-specific-sidebar-nav-item-active-accent: #FFE0E7;
  --dsw-alias-border-inverted: rgba(0, 0, 0, 0);
  --dsw-alias-border-inverted2: rgba(0, 0, 0, 0);
  --dsw-alias-border-l1: #E9EFF4;
  --dsw-alias-border-l2: #CFDCE9;
  --dsw-alias-border-l2-darkmode-thin: #CFDCE9;
  --dsw-alias-border-l3: #B6C7DA;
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

  /* DSH 0.4.0-rc.1 Semantic & Surface Token Parity (Daylight) */
  --dsw-alias-bg-document-selection: rgba(74, 138, 202, 0.30);
  --dsw-alias-bg-mask-photo: rgba(15, 23, 42, 0.86);
  --dsw-alias-brand-primary-new-colorprimary-new-color: #4A8ACA;
  --dsw-alias-button-tool-bar-fill: rgba(76, 91, 112, 0.56);
  --dsw-alias-button-tool-bar-fill-invisible: rgba(45, 55, 72, 0.36);
  --dsw-alias-button-tool-bar-hover: rgba(76, 91, 112, 0.70);
  --dsw-alias-chart-messages: #4A8ACA;
  --dsw-alias-chart-system: #8A99AD;
  --dsw-alias-chart-tools: #8B76F6;
  --dsw-alias-code-diff-added: rgba(34, 197, 94, 0.10);
  --dsw-alias-code-diff-deleted: rgba(220, 38, 38, 0.09);
  --dsw-alias-file-diff-added-bg: #E6F4E7;
  --dsw-alias-file-diff-added-gutter: #EDF7ED;
  --dsw-alias-file-diff-added-marker: #01A241;
  --dsw-alias-file-diff-deleted-bg: #FCE6E2;
  --dsw-alias-file-diff-deleted-gutter: #FDECE9;
  --dsw-alias-file-diff-deleted-marker: #BA2723;
  --dsw-alias-hovercard-state-done: #8B76F6;
  --dsw-alias-hovercard-state-error: #F87171;
  --dsw-alias-illustration-background: #F3F7FA;
  --dsw-alias-illustration-backing: #C8D7E6;
  --dsw-alias-illustration-detail: #B6C7DA;
  --dsw-alias-illustration-surface: #E7EFF7;
  --dsw-alias-illustration-inset: var(--dsw-alias-illustration-surface);
  --dsw-alias-illustration-shadow: var(--dsw-alias-illustration-surface);
  --dsw-alias-interactive-bg-hover-danger: rgba(220, 38, 38, 0.06);
  --dsw-alias-json-tree-hover: rgba(76, 91, 112, 0.05);
  --dsw-alias-json-tree-icon: #5A6B80;
  --dsw-alias-json-tree-keyword: #1D4ED8;
  --dsw-alias-json-tree-number: #1D4ED8;
  --dsw-alias-json-tree-property: #9333EA;
  --dsw-alias-json-tree-punctuation: #2D3748;
  --dsw-alias-json-tree-string: #C41A16;
  --dsw-alias-label-deep-diving: #2B6298;
  --dsw-alias-label-deep-diving-shimmer: #1E426B;
  --dsw-alias-label-shimmer: rgba(45, 55, 72, 0.30);
  --dsw-alias-onboarding-accent: #4A8ACA;
  --dsw-alias-onboarding-card-fill: rgba(255, 255, 255, 0.88);
  --dsw-alias-onboarding-secondary-fill: #FFFFFF;
  --dsw-alias-onboarding-checkbox-border: rgba(45, 55, 72, 0.22);
  --dsw-alias-state-done-primary: #7C3AED;
  --dsw-alias-state-error-primary: #DC2626;
  --dsw-alias-state-error-secondary: #F87171;
  --dsw-alias-state-idle-primary: #B6C7DA;
  --dsw-alias-state-success-primary: #16A34A;
  --dsw-alias-state-success-secondary: #4ADE80;
  --dsw-alias-state-success-tertiary: #E7F6EC;
  --dsw-alias-state-warn-label: #B45309;
  --dsw-alias-state-warn-primary: #D97706;
  --dsw-alias-state-warn-secondary: #FBBF24;
  --dsw-alias-state-warn-tertiary: #FEF3C7;
  --dsw-alias-switch-thumb: #FFFFFF;
  --dsw-alias-toast-action: #7CC4F8;
  --dsw-alias-tooltip-key-bg: rgba(255, 255, 255, 0.16);
  --dsw-alias-trajectory-accent: var(--mt-accent-primary);
  --dsw-specific-file-upload-track: rgba(76, 91, 112, 0.10);
  --dsw-specific-guide-hero: #E4EDF6;
  --dsw-specific-sidebar-glass-fill: rgba(255, 255, 255, 0.64);
  --dsw-specific-sidebar-glass-hover: rgba(255, 255, 255, 0.82);
  --dsw-specific-sidebar-glass-collapsed-fill: transparent;
  --dsw-specific-sidebar-glass-collapsed-hover: var(--dsw-alias-interactive-bg-hover);
  --dsw-specific-sidebar-right-flash: var(--mt-accent-primary);
  --dsw-specific-sidebar-tint: rgba(243, 247, 250, 0.88);
  --dsw-specific-sidebar-wash-top: rgba(74, 159, 216, 0.08);
  --dsw-specific-sidebar-wash-top-clear: rgba(74, 159, 216, 0);
  --dsw-specific-sidebar-wash-bottom: rgba(251, 144, 167, 0.07);
  --dsw-specific-sidebar-wash-bottom-clear: rgba(251, 144, 167, 0);

  /* DSH 0.4.0-rc.2 Component Aliases, Thinking Masks & Focus Ring (Daylight) */
  --dsw-alias-bg-l1: var(--mt-card-bg);
  --dsw-alias-bg-l2: var(--mt-subtle-bg);
  --dsw-alias-bg-layer-4: #E8EEF5;
  --dsw-alias-fill-tsp-secondary: rgba(76, 91, 112, 0.08);
  --dsw-alias-label-error: #DC2626;
  --dsw-alias-label-quaternary: #8A99AE;
  --dsw-alias-separator-primary: #D6DFEB;
  --dsw-linear-gradient-think: linear-gradient(180deg, #FFFFFF 20.19%, rgba(255, 255, 255, 0) 100%);
  --dsw-linear-think-select: linear-gradient(180deg, #F3F6FA 20.19%, rgba(243, 246, 250, 0) 100%);
  --dsw-focus-ring-color: var(--mt-accent-primary);

  background-color: var(--mt-canvas-bg);
  color: var(--mt-text-primary);
  font-family: var(--mt-font-sans);
}

/* ==========================================================================
   MOMO × SCHALE TERMINAL — SCHALE NIGHT (Unified Flagship Dark Command Mode)
   ========================================================================== */
body[data-dsh-momotalk][data-mt-theme="schale-night"] {
  color-scheme: dark;

  --mt-header-solid: #162030;
  --mt-header-bg: linear-gradient(90deg, #162030 0%, #1B273A 100%);
  --mt-header-sidebar-bg-image:
    linear-gradient(90deg, #FB90A7 0%, #FB90A7 62%, var(--mt-accent-primary) 100%),
    linear-gradient(180deg, #1A2638 0%, #162030 100%);
  --mt-header-bg-image:
    linear-gradient(90deg, var(--mt-accent-primary) 0%, var(--mt-accent-primary) 54%, #FB90A7 100%),
    linear-gradient(180deg, #1A2638 0%, #162030 100%);
  --mt-header-bg-size: 100% 2px, 100% 100%;
  --mt-header-bg-position: 0 0, 0 0;
  --mt-header-bg-repeat: no-repeat, no-repeat;
  --mt-titlebar-bg: #111826;
  --mt-header-border: #283850;
  --mt-header-bottom-highlight: rgba(148, 176, 218, 0.08);
  --mt-header-telemetry-shadow: 0 2px 0 rgba(4, 8, 16, 0.56);
  --mt-header-text: #EAF0F8;
  --mt-header-text-muted: rgba(234, 240, 248, 0.80);
  --mt-header-hover: rgba(148, 176, 218, 0.14);
  --mt-header-active: rgba(148, 176, 218, 0.24);
  --mt-header-chip-bg: rgba(148, 176, 218, 0.12);
  --mt-header-chip-border: rgba(148, 176, 218, 0.26);
  --mt-header-chip-hover: rgba(148, 176, 218, 0.22);
  --mt-brand-mark-color: #FB90A7;
  --mt-brand-badge-bg: var(--mt-accent-soft);
  --mt-brand-badge-border: var(--mt-accent-border);
  --mt-brand-badge-text: var(--mt-accent-strong);
  --mt-brand-badge-radius: 4px;
  --mt-tab-bg: rgba(148, 176, 218, 0.10);
  --mt-tab-hover-bg: rgba(148, 176, 218, 0.20);
  --mt-tab-text: #D7E2F0;
  --mt-tab-active-bg: var(--mt-accent-primary);
  --mt-tab-active-text: #0F172A;
  --mt-tab-active-shadow: 0 2px 0 rgba(6, 10, 18, 0.45);
  --mt-pill-lead-bg: transparent;
  --mt-pill-body-bg: #223047;
  --mt-pill-text: #EAF0F8;
  --mt-pill-border: var(--mt-accent-border);
  --mt-pill-divider: transparent;
  --mt-pill-shadow: 0 2px 0 rgba(6, 10, 18, 0.45);
  --mt-pill-shadow-hover: 0 3px 0 rgba(6, 10, 18, 0.56);
  --mt-pill-club-bg: var(--mt-accent-soft);
  --mt-pill-club-border: var(--mt-accent-border);
  --mt-pill-club-text: var(--mt-accent-strong);

  /* Default Academy Accent (Schale — Schale Night) */
  --mt-accent-primary: #5AC8D8;
  --mt-accent-strong: #8CE0EC;
  --mt-accent-soft: rgba(90, 200, 216, 0.16);
  --mt-accent-border: rgba(90, 200, 216, 0.42);
  --mt-accent-cel: rgba(6, 10, 18, 0.54);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #5AC8D8 36%, #FB90A7 68%, transparent 100%);
  --mt-accent-on-primary: #0F172A;
  --mt-accent-pill-bg: var(--mt-accent-primary);
  --mt-list-dot-bg: none;
  --mt-ws-idle-rail: #2A3A52;
  --mt-ws-active-bg: var(--mt-accent-soft);
  --mt-ws-active-shadow: 0 2px 0 rgba(4, 8, 16, 0.54);
  --mt-ws-club-bg: var(--mt-accent-soft);
  --mt-ws-club-border: var(--mt-accent-border);
  --mt-ws-club-text: var(--mt-accent-strong);
  --mt-rail-divider: rgba(148, 176, 218, 0.24);

  --mt-rail-bg: #151E2C;
  --mt-rail-border: #0C131E;
  --mt-rail-icon: #9FB0C7;
  --mt-rail-icon-hover: #FFFFFF;
  --mt-rail-hover-bg: rgba(255, 255, 255, 0.10);
  --mt-rail-active-bg: var(--mt-accent-soft);
  --mt-rail-accent: var(--mt-accent-primary);

  --mt-list-bg: #121A28;
  --mt-list-footer-bg: #0E1522;
  --mt-sidebar-bg: #121A28;
  --mt-canvas-bg: #0D1420;
  --mt-card-bg: #1B2638;
  --mt-card-elevated: #233046;
  --mt-surface: #1B2638;
  --mt-surface-elevated: #233046;
  --mt-subtle-bg: #222F44;
  --mt-overlay-bg: rgba(6, 10, 18, 0.68);
  --mt-header-fg: #FFFFFF;
  --mt-coral-border: #FB90A7;
  --mt-row-hover: #1E2B40;
  --mt-selected-bg: #322430;
  --mt-selected-border: #FB90A7;
  --mt-border: #2A3A52;
  --mt-border-strong: #3C506E;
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

  --mt-clean-card-bg: #1B2638;
  --mt-clean-card-border: #334864;
  --mt-assistant-card-bg: #1B2638;
  --mt-assistant-card-border: #334864;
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
  --mt-shadow-card: 0 2px 0 rgba(6, 10, 18, 0.36);
  --mt-shadow-choice: 0 2px 0 rgba(6, 10, 18, 0.42);
  --mt-shadow-popover: 0 3px 0 rgba(6, 10, 18, 0.48), 0 12px 28px rgba(0, 0, 0, 0.48);

  /* Complete DSH Semantic Token Override (Schale Night — zero light-mode fallback bleed) */
  --dsw-alias-bg-base: #0D1420;
  --dsw-alias-bg-document-preview: #0D1420;
  --dsw-alias-bg-presentation-stage: #080D16;
  --dsw-alias-label-document-preview: #B7C5D8;
  --dsw-alias-bg-layer-1: #1B2638;
  --dsw-alias-bg-layer-2: #233046;
  --dsw-alias-bg-layer-3: #2A3A52;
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
  --dsw-specific-sidebar-fill: #121A28;
  --dsw-specific-input-major: #1E2736;
  --dsw-specific-login-input: #1E2736;
  --dsw-specific-bubble: #322430;
  --dsw-specific-bubble-highlight: #442C3D;
  --dsw-specific-selector: #263245;
  --dsw-specific-tip: #263245;
  --dsw-specific-menu: #1E2736;
  --dsw-menu-surface-fill: #1E2736;
  --dsw-alias-menu-group-header-fill: #263245;
  --dsw-specific-sidebar-nav-item-active: #322430;
  --dsw-specific-sidebar-nav-item-active-accent: #42293B;
  --dsw-alias-border-inverted: rgba(255, 255, 255, 0.08);
  --dsw-alias-border-inverted2: rgba(255, 255, 255, 0.04);
  --dsw-alias-border-l1: #263347;
  --dsw-alias-border-l2: #2A3A52;
  --dsw-alias-border-l2-darkmode-thin: #2A3A52;
  --dsw-alias-border-l3: #3C506E;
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

  /* DSH 0.4.0-rc.1 Semantic & Surface Token Parity (Schale Night) */
  --dsw-alias-bg-document-selection: rgba(90, 200, 216, 0.32);
  --dsw-alias-bg-mask-photo: rgba(6, 10, 18, 0.90);
  --dsw-alias-brand-primary-new-colorprimary-new-color: #5E9CDA;
  --dsw-alias-button-tool-bar-fill: rgba(38, 50, 69, 0.78);
  --dsw-alias-button-tool-bar-fill-invisible: rgba(22, 32, 48, 0.56);
  --dsw-alias-button-tool-bar-hover: rgba(51, 68, 92, 0.88);
  --dsw-alias-chart-messages: #5E9CDA;
  --dsw-alias-chart-system: #8798B0;
  --dsw-alias-chart-tools: #A78BFA;
  --dsw-alias-code-diff-added: rgba(74, 222, 128, 0.14);
  --dsw-alias-code-diff-deleted: rgba(248, 113, 113, 0.14);
  --dsw-alias-file-diff-added-bg: #1F3124;
  --dsw-alias-file-diff-added-gutter: #142218;
  --dsw-alias-file-diff-added-marker: #41C977;
  --dsw-alias-file-diff-deleted-bg: #3C1F1B;
  --dsw-alias-file-diff-deleted-gutter: #28130E;
  --dsw-alias-file-diff-deleted-marker: #FA423E;
  --dsw-alias-hovercard-state-done: #A78BFA;
  --dsw-alias-hovercard-state-error: #F87171;
  --dsw-alias-illustration-background: #141E2E;
  --dsw-alias-illustration-backing: #24334A;
  --dsw-alias-illustration-detail: #3C506E;
  --dsw-alias-illustration-surface: #1E2B40;
  --dsw-alias-illustration-inset: var(--dsw-alias-illustration-backing);
  --dsw-alias-illustration-shadow: var(--dsw-alias-illustration-backing);
  --dsw-alias-interactive-bg-hover-danger: rgba(242, 90, 90, 0.16);
  --dsw-alias-json-tree-hover: rgba(234, 240, 248, 0.06);
  --dsw-alias-json-tree-icon: #9FB0C7;
  --dsw-alias-json-tree-keyword: #99C8FF;
  --dsw-alias-json-tree-number: #99C8FF;
  --dsw-alias-json-tree-property: #67D5E5;
  --dsw-alias-json-tree-punctuation: #EAF0F8;
  --dsw-alias-json-tree-string: #F28B82;
  --dsw-alias-label-deep-diving: #88C0F0;
  --dsw-alias-label-deep-diving-shimmer: #B8DCFA;
  --dsw-alias-label-shimmer: rgba(234, 240, 248, 0.45);
  --dsw-alias-onboarding-accent: #5AC8D8;
  --dsw-alias-onboarding-card-fill: rgba(27, 38, 56, 0.88);
  --dsw-alias-onboarding-secondary-fill: #263245;
  --dsw-alias-onboarding-checkbox-border: var(--dsw-alias-border-l2);
  --dsw-alias-state-done-primary: #A78BFA;
  --dsw-alias-state-error-primary: #F87171;
  --dsw-alias-state-error-secondary: #FCA5A5;
  --dsw-alias-state-idle-primary: #52627A;
  --dsw-alias-state-success-primary: #4ADE80;
  --dsw-alias-state-success-secondary: #86EFAC;
  --dsw-alias-state-success-tertiary: rgba(34, 197, 94, 0.18);
  --dsw-alias-state-warn-label: #FBBF24;
  --dsw-alias-state-warn-primary: #F59E0B;
  --dsw-alias-state-warn-secondary: #FCD34D;
  --dsw-alias-state-warn-tertiary: rgba(245, 158, 11, 0.18);
  --dsw-alias-switch-thumb: #D7E2F0;
  --dsw-alias-toast-action: #8CE0EC;
  --dsw-alias-tooltip-key-bg: rgba(234, 240, 248, 0.14);
  --dsw-alias-trajectory-accent: var(--mt-accent-primary);
  --dsw-specific-file-upload-track: rgba(148, 176, 218, 0.14);
  --dsw-specific-guide-hero: #1E2B40;
  --dsw-specific-sidebar-glass-fill: rgba(148, 176, 218, 0.14);
  --dsw-specific-sidebar-glass-hover: rgba(148, 176, 218, 0.22);
  --dsw-specific-sidebar-glass-collapsed-fill: var(--dsw-specific-sidebar-glass-fill);
  --dsw-specific-sidebar-glass-collapsed-hover: var(--dsw-specific-sidebar-glass-hover);
  --dsw-specific-sidebar-right-flash: #EAF0F8;
  --dsw-specific-sidebar-tint: rgba(18, 26, 40, 0.72);
  --dsw-specific-sidebar-wash-top: rgba(90, 200, 216, 0.08);
  --dsw-specific-sidebar-wash-top-clear: rgba(90, 200, 216, 0);
  --dsw-specific-sidebar-wash-bottom: rgba(251, 144, 167, 0.07);
  --dsw-specific-sidebar-wash-bottom-clear: rgba(251, 144, 167, 0);

  /* DSH 0.4.0-rc.2 Component Aliases, Thinking Masks & Focus Ring (Schale Night) */
  --dsw-alias-bg-l1: var(--mt-card-bg);
  --dsw-alias-bg-l2: var(--mt-subtle-bg);
  --dsw-alias-bg-layer-4: #293750;
  --dsw-alias-fill-tsp-secondary: rgba(148, 176, 218, 0.14);
  --dsw-alias-label-error: #F87171;
  --dsw-alias-label-quaternary: #7084A0;
  --dsw-alias-separator-primary: #2E3E56;
  --dsw-linear-gradient-think: linear-gradient(180deg, #1B2638 20.19%, rgba(27, 38, 56, 0) 100%);
  --dsw-linear-think-select: linear-gradient(180deg, #222F44 20.19%, rgba(34, 47, 68, 0) 100%);
  --dsw-focus-ring-color: var(--mt-accent-primary);

  background-color: var(--mt-canvas-bg);
  color: var(--mt-text-primary);
  font-family: var(--mt-font-sans);
}

/* ==========================================================================
   ACADEMY ACCENT PALETTES (5 Kivotos Academies — Daylight + Schale Night)
   ========================================================================== */
body[data-dsh-momotalk][data-mt-academy="schale"] {
  --mt-accent-primary: #4A9FD8;
  --mt-accent-strong: #2B7AB3;
  --mt-accent-soft: #E9F5FC;
  --mt-accent-border: #A8D4F0;
  --mt-accent-cel: rgba(74, 159, 216, 0.22);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #5AC8D8 36%, #FB90A7 68%, transparent 100%);
}

body[data-dsh-momotalk][data-mt-academy="millennium"] {
  --mt-accent-primary: #2F86EB;
  --mt-accent-strong: #1D64BA;
  --mt-accent-soft: #E8F2FE;
  --mt-accent-border: #A2C9F7;
  --mt-accent-cel: rgba(47, 134, 235, 0.22);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #38BDF8 34%, #2F86EB 68%, transparent 100%);
}

body[data-dsh-momotalk][data-mt-academy="trinity"] {
  --mt-accent-primary: #D9962B;
  --mt-accent-strong: #A86D12;
  --mt-accent-soft: #FDF5E4;
  --mt-accent-border: #ECCB8B;
  --mt-accent-cel: rgba(217, 150, 43, 0.22);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #F2B94B 36%, #D9962B 68%, transparent 100%);
}

body[data-dsh-momotalk][data-mt-academy="abydos"] {
  --mt-accent-primary: #28B5B5;
  --mt-accent-strong: #198585;
  --mt-accent-soft: #E6F8F8;
  --mt-accent-border: #9AE0E0;
  --mt-accent-cel: rgba(40, 181, 181, 0.22);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #4DD6D6 35%, #28B5B5 68%, transparent 100%);
}

body[data-dsh-momotalk][data-mt-academy="gehenna"] {
  --mt-accent-primary: #DC4C64;
  --mt-accent-strong: #B02F46;
  --mt-accent-soft: #FDECEF;
  --mt-accent-border: #F2A8B5;
  --mt-accent-cel: rgba(220, 76, 100, 0.22);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #F26D85 35%, #DC4C64 68%, transparent 100%);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-academy="schale"] {
  --mt-accent-primary: #5AC8D8;
  --mt-accent-strong: #8CE0EC;
  --mt-accent-soft: rgba(90, 200, 216, 0.16);
  --mt-accent-border: rgba(90, 200, 216, 0.42);
  --mt-accent-cel: rgba(6, 10, 18, 0.52);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #5AC8D8 36%, #FB90A7 68%, transparent 100%);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-academy="millennium"] {
  --mt-accent-primary: #38BDF8;
  --mt-accent-strong: #7DD3FC;
  --mt-accent-soft: rgba(56, 189, 248, 0.16);
  --mt-accent-border: rgba(56, 189, 248, 0.44);
  --mt-accent-cel: rgba(6, 10, 18, 0.52);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #38BDF8 34%, #60A5FA 68%, transparent 100%);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-academy="trinity"] {
  --mt-accent-primary: #F2B94B;
  --mt-accent-strong: #FAD37C;
  --mt-accent-soft: rgba(242, 185, 75, 0.16);
  --mt-accent-border: rgba(242, 185, 75, 0.42);
  --mt-accent-cel: rgba(6, 10, 18, 0.52);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #FAD37C 36%, #F2B94B 68%, transparent 100%);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-academy="abydos"] {
  --mt-accent-primary: #4DD6D6;
  --mt-accent-strong: #8AEAEA;
  --mt-accent-soft: rgba(77, 214, 214, 0.16);
  --mt-accent-border: rgba(77, 214, 214, 0.42);
  --mt-accent-cel: rgba(6, 10, 18, 0.52);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #8AEAEA 35%, #4DD6D6 68%, transparent 100%);
}

body[data-dsh-momotalk][data-mt-theme="schale-night"][data-mt-academy="gehenna"] {
  --mt-accent-primary: #F26D85;
  --mt-accent-strong: #FF9DB0;
  --mt-accent-soft: rgba(242, 109, 133, 0.18);
  --mt-accent-border: rgba(242, 109, 133, 0.44);
  --mt-accent-cel: rgba(6, 10, 18, 0.52);
  --mt-accent-beam: linear-gradient(90deg, transparent 0%, #FF9DB0 35%, #F26D85 68%, transparent 100%);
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

/* Circular academy emblem backing (transparent white community PNGs tinted dynamically) */
body[data-dsh-momotalk] img[data-mt-avatar-kind="academy"] {
  background-color: var(--mt-avatar-badge-bg, #4A8ACA) !important;
  object-fit: contain !important;
  object-position: center !important;
  padding: var(--mt-avatar-pad, 6px) !important;
  box-sizing: border-box !important;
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
		const AVATAR_LIB_CACHE_TTL_MS = 15e3;
		const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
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
				academyLibrary: [],
				editingWorkspaceKey: null,
				loading: true,
				error: null
			};
			let disposed = false;
			let hydrated = false;
			let configMutationSeq = 0;
			let characterMutationSeq = 0;
			let avatarLibraryCache = null;
			let avatarLibraryInFlight = null;
			const manuallyResetKeys = /* @__PURE__ */ new Set();
			const autoAssignAttempted = /* @__PURE__ */ new Set();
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
				manuallyResetKeys.delete(key);
				const nextEntry = {
					workspaceKey: key,
					...profile.displayName !== void 0 ? { displayName: profile.displayName } : {},
					...profile.clubTag !== void 0 ? { clubTag: profile.clubTag } : {},
					...profile.bio !== void 0 ? { bio: profile.bio } : {},
					...typeof profile.greeting === "string" && profile.greeting.trim().length > 0 ? { greeting: profile.greeting.trim() } : {},
					...profile.accentColor !== void 0 ? { accentColor: profile.accentColor } : {},
					...profile.patternIndex !== void 0 ? { patternIndex: profile.patternIndex } : {},
					...typeof profile.avatarDataUrl === "string" && profile.avatarDataUrl.trim().length > 0 ? { avatarDataUrl: profile.avatarDataUrl.trim() } : {},
					...typeof profile.avatarFile === "string" && profile.avatarFile.trim().length > 0 ? { avatarFile: profile.avatarFile.trim() } : {},
					...typeof profile.academyIcon === "string" && profile.academyIcon.trim().length > 0 ? { academyIcon: profile.academyIcon.trim() } : {},
					...typeof profile.watermarkDataUrl === "string" && profile.watermarkDataUrl.trim().length > 0 ? { watermarkDataUrl: profile.watermarkDataUrl.trim() } : {}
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
				manuallyResetKeys.add(key);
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
				if (nextKey !== null) avatarLibraryCache = null;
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
			const getCachedLocalAvatarItems = async () => {
				if (avatarLibraryCache && Date.now() - avatarLibraryCache.fetchedAt < AVATAR_LIB_CACHE_TTL_MS) return avatarLibraryCache.items;
				if (avatarLibraryInFlight) return avatarLibraryInFlight;
				avatarLibraryInFlight = fetchLocalAvatars().then((res) => {
					const items = res.items.map((item) => ({ fileName: item.fileName }));
					avatarLibraryCache = {
						fetchedAt: Date.now(),
						items
					};
					return items;
				}).catch(() => []).finally(() => {
					avatarLibraryInFlight = null;
				});
				return avatarLibraryInFlight;
			};
			const ensureAutoRandomAvatars = (workspaceKeys) => {
				if (disposed || !hydrated || !snapshot.config.enabled || !snapshot.config.autoRandomAvatar) return;
				const pendingKeys = workspaceKeys.filter((key) => key && !snapshot.characters[key] && !manuallyResetKeys.has(key) && !autoAssignAttempted.has(key));
				if (pendingKeys.length === 0) return;
				for (const key of pendingKeys) autoAssignAttempted.add(key);
				getCachedLocalAvatarItems().then((items) => {
					if (disposed || !snapshot.config.enabled || !snapshot.config.autoRandomAvatar) return;
					if (items.length === 0) return;
					const workingCharacters = { ...snapshot.characters };
					for (const key of pendingKeys) {
						if (snapshot.characters[key] || manuallyResetKeys.has(key)) continue;
						const picked = pickRandomUnusedAvatar(items, workingCharacters);
						if (!picked) continue;
						workingCharacters[key] = {
							workspaceKey: key,
							avatarFile: picked
						};
						upsertCharacter(key, { avatarFile: picked });
					}
				});
			};
			const sameAcademyItems = (a, b) => {
				if (a.length !== b.length) return false;
				for (let i = 0; i < a.length; i += 1) if (a[i].fileName !== b[i].fileName || a[i].bytes !== b[i].bytes) return false;
				return true;
			};
			const refreshAcademyLibrary = async () => {
				if (disposed) return snapshot.academyLibrary;
				try {
					const res = await fetchLocalAcademies();
					if (disposed) return snapshot.academyLibrary;
					if (!sameAcademyItems(snapshot.academyLibrary, res.items)) commit({
						...snapshot,
						academyLibrary: res.items
					});
					return res.items;
				} catch {
					return snapshot.academyLibrary;
				}
			};
			const syncAcademyLibrary = async (force = false) => {
				const res = await syncLocalAcademies(force);
				if (!disposed) commit({
					...snapshot,
					academyLibrary: res.items
				});
				return res;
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
					hydrated = true;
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
					refreshAcademyLibrary();
				} catch (err) {
					if (disposed) return;
					const nextPeer = syncSkinAndStyles(snapshot.config);
					hydrated = true;
					const message = err instanceof Error ? err.message : String(err);
					options.logger?.warn?.("[dsh-momotalk-ui] state hydration fell back to cache:", message);
					commit({
						...snapshot,
						peerSkinStatus: nextPeer,
						loading: false
					});
					refreshAcademyLibrary();
				}
			};
			const resolveAcademyBadgeColor = (workspaceKey, fileName, profile) => {
				const override = profile?.accentColor?.trim();
				if (override && HEX_COLOR_RE.test(override)) return override;
				const meta = getAcademyMetaByFileName(fileName);
				if (meta) return meta.defaultAccent;
				return getDefaultAccent(workspaceKey);
			};
			const resolveAvatarUrl = (workspaceKey, profile, displayName) => {
				const resolvedProfile = profile ?? snapshot.characters[workspaceKey];
				const fallback = generateAvatarDataUri(workspaceKey, displayName ?? resolvedProfile?.displayName, resolvedProfile?.accentColor, resolvedProfile?.patternIndex);
				if (resolvedProfile?.avatarDataUrl) return {
					primary: resolvedProfile.avatarDataUrl,
					fallback,
					isAcademyEmblem: false
				};
				const avatarFile = resolvedProfile?.avatarFile?.trim();
				if (avatarFile) return {
					primary: resolveApiUrl(`avatars/file?name=${encodeURIComponent(avatarFile)}`),
					fallback,
					isAcademyEmblem: false
				};
				const academyIcon = resolvedProfile?.academyIcon?.trim();
				if (academyIcon) return {
					primary: resolveLocalAcademyFileUrl(academyIcon),
					fallback,
					isAcademyEmblem: true,
					badgeColor: resolveAcademyBadgeColor(workspaceKey, academyIcon, resolvedProfile)
				};
				if (snapshot.academyLibrary.length > 0) {
					const preferredName = COMMUNITY_ACADEMY_META[typeof resolvedProfile?.patternIndex === "number" && Number.isInteger(resolvedProfile.patternIndex) ? (resolvedProfile.patternIndex % COMMUNITY_ACADEMY_META.length + COMMUNITY_ACADEMY_META.length) % COMMUNITY_ACADEMY_META.length : getDefaultPatternIndex(workspaceKey)]?.fileName.toLowerCase();
					const picked = (preferredName ? snapshot.academyLibrary.find((item) => item.fileName.toLowerCase() === preferredName) : void 0) ?? snapshot.academyLibrary[fnv1aHash(workspaceKey || "schale") % snapshot.academyLibrary.length];
					if (picked) return {
						primary: picked.url,
						fallback,
						isAcademyEmblem: true,
						badgeColor: resolveAcademyBadgeColor(workspaceKey, picked.fileName, resolvedProfile)
					};
				}
				return {
					primary: fallback,
					fallback,
					isAcademyEmblem: false
				};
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
				refreshAcademyLibrary,
				syncAcademyLibrary,
				getAvatarDataUri: generateAvatarDataUri,
				resolveAvatarUrl,
				getDefaultDisplayName,
				getDefaultAccent,
				getDefaultPatternIndex,
				hydrate,
				setKnownWorkspaces,
				setActiveWorkspaceKey,
				ensureAutoRandomAvatars,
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
				name: "沙勒天蓝"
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
		const WATERMARK_MAX_DIM = 420;
		const WATERMARK_TARGET_CHARS = 115e3;
		const SUPPORTED_IMAGE_MIME = /* @__PURE__ */ new Set([
			"image/png",
			"image/jpeg",
			"image/webp"
		]);
		const SUPPORTED_IMAGE_EXT_RE = /\.(png|jpe?g|webp)$/i;
		const SVG_MIME_RE = /svg/i;
		const SVG_EXT_RE = /\.svgz?$/i;
		function isSvgBlob(blob, nameHint) {
			const mime = blob.type.trim().toLowerCase();
			if (mime && SVG_MIME_RE.test(mime)) return true;
			return Boolean(nameHint && SVG_EXT_RE.test(nameHint));
		}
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
		function renderWatermarkDataUrl(img, maxDim, mimeType, quality) {
			const srcW = img.naturalWidth;
			const srcH = img.naturalHeight;
			const scale = Math.min(1, maxDim / Math.max(srcW, srcH));
			const targetW = Math.max(1, Math.round(srcW * scale));
			const targetH = Math.max(1, Math.round(srcH * scale));
			const canvas = document.createElement("canvas");
			canvas.width = targetW;
			canvas.height = targetH;
			const ctx = canvas.getContext("2d");
			if (!ctx) throw new Error("当前环境不支持 Canvas 图像处理");
			ctx.clearRect(0, 0, targetW, targetH);
			ctx.imageSmoothingEnabled = true;
			ctx.imageSmoothingQuality = "high";
			ctx.drawImage(img, 0, 0, targetW, targetH);
			return mimeType === "image/webp" ? canvas.toDataURL("image/webp", quality) : canvas.toDataURL("image/png");
		}
		async function processWatermarkBlob(blob, nameHint) {
			if (isSvgBlob(blob, nameHint)) throw new Error("出于安全限制，暂不支持 SVG 矢量图作为水印，请改用透明底 PNG / WebP 或 JPEG 图片");
			if (!isSupportedImageBlob(blob, nameHint)) throw new Error("水印图仅支持 PNG、JPEG 或 WebP 格式的图片文件");
			const img = await loadImageFromBlob(blob);
			const initialWebp = renderWatermarkDataUrl(img, WATERMARK_MAX_DIM, "image/webp", .86);
			const webpSupported = initialWebp.startsWith("data:image/webp;base64,");
			if (AVATAR_DATA_URL_RE.test(initialWebp) && initialWebp.length <= WATERMARK_TARGET_CHARS) return initialWebp;
			if (webpSupported) {
				const webpSteps = [
					{
						dim: WATERMARK_MAX_DIM,
						qualities: [
							.76,
							.66,
							.56
						]
					},
					{
						dim: 360,
						qualities: [
							.82,
							.72,
							.62,
							.52
						]
					},
					{
						dim: 300,
						qualities: [
							.78,
							.68,
							.58
						]
					},
					{
						dim: 240,
						qualities: [
							.74,
							.62,
							.52
						]
					},
					{
						dim: 192,
						qualities: [.7, .58]
					},
					{
						dim: 160,
						qualities: [.66, .54]
					}
				];
				for (const step of webpSteps) for (const quality of step.qualities) {
					const candidate = renderWatermarkDataUrl(img, step.dim, "image/webp", quality);
					if (candidate.startsWith("data:image/webp;base64,") && AVATAR_DATA_URL_RE.test(candidate) && candidate.length <= WATERMARK_TARGET_CHARS) return candidate;
				}
			}
			const pngDims = webpSupported ? [
				WATERMARK_MAX_DIM,
				340,
				280,
				220,
				180,
				144,
				120
			] : [
				340,
				280,
				220,
				180,
				144,
				120
			];
			for (const dim of pngDims) {
				const candidate = renderWatermarkDataUrl(img, dim, "image/png");
				if (AVATAR_DATA_URL_RE.test(candidate) && candidate.length <= WATERMARK_TARGET_CHARS) return candidate;
			}
			throw new Error("水印图片压缩后仍超过大小上限（115 KB），请换用构图更简洁或尺寸更小的图片");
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
			const [greeting, setGreeting] = (0, react.useState)("");
			const [accentColor, setAccentColor] = (0, react.useState)("#FB90A7");
			const [patternIndex, setPatternIndex] = (0, react.useState)(0);
			const [avatarDataUrl, setAvatarDataUrl] = (0, react.useState)(void 0);
			const [avatarFile, setAvatarFile] = (0, react.useState)(void 0);
			const [academyIcon, setAcademyIcon] = (0, react.useState)(void 0);
			const [watermarkDataUrl, setWatermarkDataUrl] = (0, react.useState)(void 0);
			const [openingDir, setOpeningDir] = (0, react.useState)(false);
			const [openingAcademiesDir, setOpeningAcademiesDir] = (0, react.useState)(false);
			const [syncingAcademies, setSyncingAcademies] = (0, react.useState)(false);
			const [academyNotice, setAcademyNotice] = (0, react.useState)(null);
			const [processingAvatar, setProcessingAvatar] = (0, react.useState)(false);
			const [processingWatermark, setProcessingWatermark] = (0, react.useState)(false);
			const [dragActive, setDragActive] = (0, react.useState)(false);
			const [uploadNotice, setUploadNotice] = (0, react.useState)(null);
			const [watermarkNotice, setWatermarkNotice] = (0, react.useState)(null);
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
			const watermarkInputRef = (0, react.useRef)(null);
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
				setGreeting(profile?.greeting ?? "");
				setAccentColor(profile?.accentColor ?? store.getDefaultAccent(workspaceKey));
				setPatternIndex(typeof profile?.patternIndex === "number" && profile.patternIndex >= 0 && profile.patternIndex <= 5 ? profile.patternIndex : store.getDefaultPatternIndex(workspaceKey));
				setAvatarDataUrl(profile?.avatarDataUrl || void 0);
				setAvatarFile(profile?.avatarFile || void 0);
				setAcademyIcon(profile?.academyIcon || void 0);
				setWatermarkDataUrl(profile?.watermarkDataUrl || void 0);
				setOpeningDir(false);
				setOpeningAcademiesDir(false);
				setSyncingAcademies(false);
				setAcademyNotice(null);
				setProcessingAvatar(false);
				setProcessingWatermark(false);
				setDragActive(false);
				setUploadNotice(null);
				setWatermarkNotice(null);
				if (fileInputRef.current) fileInputRef.current.value = "";
				if (watermarkInputRef.current) watermarkInputRef.current.value = "";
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
				store.refreshAcademyLibrary();
			}, [
				workspaceKey,
				loadLibrary,
				store
			]);
			const applyAvatarBlob = (0, react.useCallback)(async (blob, nameHint, successNotice) => {
				if (submitting || processingAvatar || processingWatermark) return;
				setProcessingAvatar(true);
				setLocalError(null);
				setUploadNotice(null);
				try {
					const processed = await processCustomAvatarBlob(blob, nameHint);
					setAvatarDataUrl(processed);
					setAvatarFile(void 0);
					setAcademyIcon(void 0);
					if (successNotice) setUploadNotice(successNotice);
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setProcessingAvatar(false);
				}
			}, [
				submitting,
				processingAvatar,
				processingWatermark
			]);
			(0, react.useEffect)(() => {
				if (!workspaceKey) return;
				const onPaste = (event) => {
					if (submitting || processingAvatar || processingWatermark) return;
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
				processingWatermark,
				applyAvatarBlob
			]);
			(0, react.useEffect)(() => {
				if (!workspaceKey) return;
				const onKeyDown = (event) => {
					if (event.key === "Escape" && !submitting && !processingAvatar && !processingWatermark) {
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
				processingWatermark,
				requestClose
			]);
			if (!workspaceKey) return null;
			const isSkinActive = snapshot.peerSkinStatus.status === "active";
			const academyLibrary = snapshot.academyLibrary;
			const isBusy = submitting || processingAvatar || processingWatermark || syncingAcademies;
			const defaultName = store.getDefaultDisplayName(workspaceKey);
			const previewName = displayName.trim() || defaultName;
			const previewResolved = store.resolveAvatarUrl(workspaceKey, {
				workspaceKey,
				displayName: previewName,
				accentColor,
				patternIndex,
				avatarDataUrl,
				avatarFile,
				academyIcon
			}, previewName);
			const geometricFallbackUri = previewResolved.fallback;
			const previewIsAcademy = previewResolved.isAcademyEmblem;
			const previewAcademyMeta = academyIcon ? getAcademyMetaByFileName(academyIcon) : void 0;
			const previewBadgeColor = previewResolved.badgeColor || accentColor || "#4A8ACA";
			const previewUri = previewResolved.primary;
			const hasCustomAvatar = Boolean(avatarDataUrl || avatarFile);
			const hasSavedProfile = Boolean(snapshot.characters[workspaceKey]);
			const handleClose = () => {
				if (isBusy) return;
				requestClose();
			};
			const handleAvatarFileChange = async (event) => {
				const file = event.target.files?.[0];
				event.target.value = "";
				if (!file || isBusy) return;
				await applyAvatarBlob(file, file.name, "已加载本地图片（点击保存生效）");
			};
			const handleWatermarkFileChange = async (event) => {
				const file = event.target.files?.[0];
				event.target.value = "";
				if (!file || isBusy) return;
				setProcessingWatermark(true);
				setLocalError(null);
				setWatermarkNotice(null);
				try {
					const processed = await processWatermarkBlob(file, file.name);
					setWatermarkDataUrl(processed);
					setWatermarkNotice(`已加载水印图（约 ${Math.max(1, Math.round(processed.length / 1024))} KB，点击保存生效）`);
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setProcessingWatermark(false);
				}
			};
			const handleClearWatermark = () => {
				if (isBusy) return;
				setWatermarkDataUrl(void 0);
				setWatermarkNotice("已清除水印图（点击保存生效）");
				setLocalError(null);
				if (watermarkInputRef.current) watermarkInputRef.current.value = "";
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
			const handlePickLibraryAvatar = (item) => {
				if (submitting || processingAvatar) return;
				setLocalError(null);
				setAvatarDataUrl(void 0);
				setAvatarFile(item.fileName);
				setAcademyIcon(void 0);
				setUploadNotice(`已选取图库头像：${item.label}（点击保存生效）`);
			};
			const handlePickRandomLibraryAvatar = () => {
				if (submitting || processingAvatar || libraryItems.length === 0) return;
				const picked = pickRandomUnusedAvatar(libraryItems, snapshot.characters, avatarFile);
				if (!picked) return;
				const item = libraryItems.find((entry) => entry.fileName === picked);
				setLocalError(null);
				setAvatarDataUrl(void 0);
				setAvatarFile(picked);
				setAcademyIcon(void 0);
				setUploadNotice(`已随机抽取：${item?.label || picked}（点击保存生效）`);
			};
			const handlePickAcademyIcon = (fileName, label) => {
				if (isBusy) return;
				setLocalError(null);
				setAvatarDataUrl(void 0);
				setAvatarFile(void 0);
				setAcademyIcon(fileName);
				setAcademyNotice(`已选择学院校徽：${label}（点击保存生效）`);
				if (fileInputRef.current) fileInputRef.current.value = "";
			};
			const handleSyncAcademies = async () => {
				if (syncingAcademies || submitting) return;
				setSyncingAcademies(true);
				setLocalError(null);
				try {
					const res = await store.syncAcademyLibrary();
					const failNote = res.failed.length > 0 ? `，${res.failed.length} 枚失败（可重试或手动放图）` : "";
					setAcademyNotice(`已就绪 ${res.items.length} 枚校徽（新增 ${res.downloaded.length}，跳过 ${res.skipped.length}）${failNote}`);
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setSyncingAcademies(false);
				}
			};
			const handleOpenAcademiesDir = async () => {
				if (openingAcademiesDir || submitting) return;
				setOpeningAcademiesDir(true);
				setLocalError(null);
				try {
					const res = await openLocalAcademiesDir();
					setAcademyNotice(res.opened ? "已打开学院图标目录，放入 PNG/WebP 后点「刷新」即可选用" : `学院图标目录：${res.dir || "~/.dsh/dsh-momotalk-ui/academies/"}`);
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setOpeningAcademiesDir(false);
				}
			};
			const handleOpenLibraryDir = async () => {
				if (openingDir || submitting) return;
				setOpeningDir(true);
				setLocalError(null);
				try {
					const res = await openLocalAvatarsDir();
					if (res.dir) setLibraryDir(res.dir);
					setUploadNotice(res.opened ? "已打开本地头像图库文件夹，放入图片后点「刷新图库」即可选用" : `本地图库路径：${res.dir || "~/.dsh/dsh-momotalk-ui/avatars/"}`);
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setOpeningDir(false);
				}
			};
			const handleRestoreGeometricAvatar = () => {
				if (submitting || processingAvatar) return;
				setAvatarDataUrl(void 0);
				setAvatarFile(void 0);
				setAcademyIcon(void 0);
				setUploadNotice(null);
				setAcademyNotice(null);
				setLocalError(null);
				if (fileInputRef.current) fileInputRef.current.value = "";
			};
			const handleSave = async (event) => {
				event.preventDefault();
				if (isBusy) return;
				setSubmitting(true);
				setLocalError(null);
				try {
					const trimmedName = displayName.trim();
					const trimmedClub = clubTag.trim();
					const trimmedBio = bio.trim();
					const trimmedGreeting = greeting.trim();
					await store.upsertCharacter(workspaceKey, {
						displayName: trimmedName || void 0,
						clubTag: trimmedClub || void 0,
						bio: trimmedBio || void 0,
						greeting: trimmedGreeting,
						accentColor,
						patternIndex,
						avatarDataUrl: avatarDataUrl || void 0,
						avatarFile: avatarDataUrl ? void 0 : avatarFile || void 0,
						academyIcon: avatarDataUrl || avatarFile ? void 0 : academyIcon || void 0,
						watermarkDataUrl: watermarkDataUrl || ""
					});
					requestClose();
				} catch (err) {
					setLocalError(err instanceof Error ? err.message : String(err));
				} finally {
					setSubmitting(false);
				}
			};
			const handleReset = async () => {
				if (isBusy) return;
				setSubmitting(true);
				setLocalError(null);
				try {
					await store.resetCharacter(workspaceKey);
					setGreeting("");
					setWatermarkDataUrl(void 0);
					setWatermarkNotice(null);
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
										"data-mt-avatar-kind": previewIsAcademy ? "academy" : void 0,
										onError: (event) => {
											const img = event.currentTarget;
											if (img.src === geometricFallbackUri) return;
											img.removeAttribute("data-mt-avatar-kind");
											img.style.removeProperty("--mt-avatar-badge-bg");
											img.src = geometricFallbackUri;
										},
										style: isSkinActive ? {
											border: `2px solid ${accentColor}`,
											...previewIsAcademy ? { "--mt-avatar-badge-bg": previewBadgeColor } : {}
										} : {
											width: 64,
											height: 64,
											borderRadius: 999,
											flexShrink: 0,
											boxSizing: "border-box",
											objectFit: previewIsAcademy ? "contain" : "cover",
											...previewIsAcademy ? {
												backgroundColor: previewBadgeColor,
												padding: 9
											} : {},
											border: `2px solid ${accentColor}`
										}
									}, previewUri), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
												children: avatarDataUrl ? "已选择自定义图片（保存后立即同步）" : avatarFile ? `已选用本地图库：${avatarFile}（保存后立即同步）` : academyIcon ? `已选用学院校徽：${previewAcademyMeta?.name || academyIcon}（保存后立即同步）` : previewIsAcademy ? "当前使用自动匹配的学院校徽（可在下方任选或上传自定义头像）" : "默认字母占位 · 可一键导入原版学院校徽或上传头像"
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
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "mt-modal-btn",
														disabled: submitting || processingAvatar,
														onClick: () => fileInputRef.current?.click(),
														style: isSkinActive ? void 0 : fallbackBtnStyle$1,
														children: processingAvatar ? "处理中…" : "上传自定义头像"
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "mt-modal-btn",
														disabled: submitting || processingAvatar || libraryItems.length === 0,
														onClick: handlePickRandomLibraryAvatar,
														title: libraryItems.length === 0 ? "先往本地头像目录放入图片再随机抽取" : "从本地图库随机挑一张",
														style: isSkinActive ? void 0 : fallbackBtnStyle$1,
														children: "🎲 随机换一张"
													}),
													hasCustomAvatar ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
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
													}) : null
												]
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
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													display: "flex",
													alignItems: "center",
													gap: 6
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
													type: "button",
													className: "mt-modal-btn",
													disabled: openingDir || submitting,
													onClick: () => void handleOpenLibraryDir(),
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
													children: openingDir ? "打开中…" : "📂 打开头像目录"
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
											children: libraryItems.map((item) => {
												const isSelected = !avatarDataUrl && avatarFile === item.fileName;
												return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "mt-modal-library-item",
													"data-active": isSelected ? "true" : "false",
													"aria-pressed": isSelected,
													disabled: processingAvatar || submitting,
													title: item.fileName,
													"aria-label": `选取头像 ${item.label}`,
													onClick: () => handlePickLibraryAvatar(item),
													style: isSkinActive ? void 0 : {
														...fallbackBtnStyle$1,
														flexDirection: "column",
														gap: 4,
														padding: "6px 4px",
														fontSize: 10.5,
														borderColor: isSelected ? "#FB90A7" : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
														background: isSelected ? "rgba(251, 144, 167, 0.14)" : "var(--dsw-alias-bg-layer-2, transparent)"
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
												}, item.fileName);
											})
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
										placeholder: "例如：沙勒工程部 / Veritas / 对策委员会",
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
										children: "专属新会话开场白（Greeting）"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
										type: "text",
										className: "mt-modal-input",
										style: isSkinActive ? void 0 : fallbackInputStyle,
										maxLength: 60,
										value: greeting,
										placeholder: "例：老师，今天先推进哪个 PR？留空则使用阿罗娜时段问候",
										onChange: (e) => setGreeting(e.target.value)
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
											className: "mt-modal-watermark-header",
											style: {
												display: "flex",
												alignItems: "center",
												justifyContent: "space-between",
												gap: 8
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "mt-modal-label",
												style: {
													fontSize: 12,
													fontWeight: 600
												},
												children: "右下角陪伴立绘 / 水印图（可选）"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "mt-modal-watermark-tag",
												style: isSkinActive ? void 0 : {
													fontSize: 10.5,
													opacity: .72
												},
												children: "PNG / WebP 透明底最佳"
											})]
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
											ref: watermarkInputRef,
											type: "file",
											accept: "image/png,image/jpeg,image/webp",
											onChange: (e) => void handleWatermarkFileChange(e),
											style: { display: "none" }
										}),
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											className: "mt-watermark-box",
											style: isSkinActive ? void 0 : {
												display: "flex",
												alignItems: "center",
												gap: 12,
												padding: 10,
												borderRadius: 10,
												border: "1px solid var(--dsw-alias-border-l1, rgba(128, 128, 128, 0.24))",
												background: "var(--dsw-alias-bg-layer-1, rgba(128, 128, 128, 0.05))"
											},
											children: [watermarkDataUrl ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												className: "mt-watermark-preview",
												style: isSkinActive ? void 0 : {
													width: 72,
													height: 72,
													borderRadius: 8,
													border: "1px solid rgba(128, 128, 128, 0.3)",
													backgroundImage: "linear-gradient(45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(-45deg, rgba(128,128,128,0.16) 25%, transparent 25%), linear-gradient(45deg, transparent 75%, rgba(128,128,128,0.16) 75%), linear-gradient(-45deg, transparent 75%, rgba(128,128,128,0.16) 75%)",
													backgroundSize: "12px 12px",
													backgroundPosition: "0 0, 0 6px, 6px -6px, -6px 0",
													display: "flex",
													alignItems: "center",
													justifyContent: "center",
													overflow: "hidden",
													flexShrink: 0,
													padding: 4,
													boxSizing: "border-box"
												},
												children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
													className: "mt-watermark-preview-img",
													src: watermarkDataUrl,
													alt: `${previewName} 陪伴水印预览`,
													style: {
														maxWidth: "100%",
														maxHeight: "100%",
														objectFit: "contain",
														display: "block"
													}
												})
											}) : null, /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													minWidth: 0,
													flex: 1,
													display: "flex",
													flexDirection: "column",
													gap: 6
												},
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
														style: {
															display: "flex",
															flexWrap: "wrap",
															alignItems: "center",
															gap: 6
														},
														children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															type: "button",
															className: "mt-modal-btn",
															disabled: isBusy,
															onClick: () => watermarkInputRef.current?.click(),
															style: isSkinActive ? void 0 : fallbackBtnStyle$1,
															children: processingWatermark ? "压缩处理中…" : watermarkDataUrl ? "更换水印图" : "上传立绘 / 水印图"
														}), watermarkDataUrl ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
															type: "button",
															className: "mt-modal-btn mt-modal-btn-danger",
															disabled: isBusy,
															onClick: handleClearWatermark,
															style: isSkinActive ? void 0 : {
																...fallbackBtnStyle$1,
																borderColor: "#FB90A7",
																color: "#E06380",
																background: "transparent"
															},
															children: "清除水印图"
														}) : null]
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "mt-modal-upload-hint",
														style: isSkinActive ? { marginTop: 0 } : {
															fontSize: 11,
															opacity: .72,
															marginTop: 0
														},
														children: "在设置中开启「右下角陪伴水印层」后生效；支持 PNG / JPEG / WebP（不支持 SVG），自动保留透明通道并缩放压至 ≤420px。"
													}),
													watermarkNotice ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
														className: "mt-modal-upload-ok",
														role: "status",
														style: isSkinActive ? { marginTop: 0 } : {
															fontSize: 11.5,
															fontWeight: 600,
															color: "#E06380",
															marginTop: 0
														},
														children: watermarkNotice
													}) : null
												]
											})]
										})
									]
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
									children: [
										/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
											style: {
												display: "flex",
												alignItems: "center",
												justifyContent: "space-between",
												flexWrap: "wrap",
												gap: 6
											},
											children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												className: "mt-modal-label",
												style: {
													fontSize: 12,
													fontWeight: 600
												},
												children: "工作区学院校徽（本地 academies/）"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
												style: {
													display: "flex",
													flexWrap: "wrap",
													gap: 6
												},
												children: [
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "mt-modal-btn",
														disabled: isBusy,
														onClick: () => void handleSyncAcademies(),
														style: isSkinActive ? void 0 : fallbackBtnStyle$1,
														children: syncingAcademies ? "导入中…" : "⬇ 一键导入原版校徽"
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "mt-modal-btn",
														disabled: isBusy,
														onClick: () => void store.refreshAcademyLibrary(),
														style: isSkinActive ? void 0 : fallbackBtnStyle$1,
														children: "刷新"
													}),
													/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
														type: "button",
														className: "mt-modal-btn",
														disabled: openingAcademiesDir || submitting,
														onClick: () => void handleOpenAcademiesDir(),
														style: isSkinActive ? void 0 : fallbackBtnStyle$1,
														children: openingAcademiesDir ? "打开中…" : "🏫 打开目录"
													})
												]
											})]
										}),
										academyLibrary.length > 0 ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "mt-modal-library-grid",
											style: {
												display: "grid",
												gridTemplateColumns: "repeat(5, minmax(0, 1fr))",
												gap: 8,
												maxHeight: 164,
												overflowY: "auto"
											},
											children: academyLibrary.map((item) => {
												const meta = getAcademyMetaByFileName(item.fileName);
												const label = meta?.name || item.label;
												const isSelected = !hasCustomAvatar && academyIcon === item.fileName;
												const bg = meta?.defaultAccent || accentColor;
												return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
													type: "button",
													className: "mt-modal-library-item",
													"data-active": isSelected ? "true" : "false",
													"aria-pressed": isSelected,
													disabled: isBusy,
													title: `${label} (${item.fileName})`,
													"aria-label": `选取学院校徽 ${label}`,
													onClick: () => handlePickAcademyIcon(item.fileName, label),
													style: isSkinActive ? void 0 : {
														...fallbackBtnStyle$1,
														flexDirection: "column",
														gap: 4,
														padding: "6px 4px",
														fontSize: 10.5,
														borderColor: isSelected ? bg : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
														background: isSelected ? "rgba(251, 144, 167, 0.14)" : "var(--dsw-alias-bg-layer-2, transparent)"
													},
													children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
														className: "mt-modal-library-thumb",
														src: item.url,
														alt: label,
														loading: "lazy",
														decoding: "async",
														width: 40,
														height: 40,
														"data-mt-avatar-kind": "academy",
														style: {
															"--mt-avatar-badge-bg": bg,
															...isSkinActive ? {} : {
																width: 40,
																height: 40,
																borderRadius: "50%",
																backgroundColor: bg,
																objectFit: "contain",
																padding: 6,
																boxSizing: "border-box"
															}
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
														children: label
													})]
												}, item.fileName);
											})
										}) : /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "mt-modal-library-empty",
											style: isSkinActive ? void 0 : {
												padding: "10px 12px",
												borderRadius: 8,
												border: "1px dashed var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.32))",
												fontSize: 11.5,
												opacity: .78
											},
											children: "本地学院目录暂无校徽。点击上方「⬇ 一键导入原版校徽」可从 SchaleDB 社区图库拉取 11 所学院校徽到本机目录，也可手动放入 PNG / WebP 后点击「刷新」。"
										}),
										academyNotice ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
											className: "mt-modal-upload-ok",
											role: "status",
											style: isSkinActive ? { marginTop: 0 } : {
												fontSize: 11.5,
												fontWeight: 600,
												color: "#E06380",
												marginTop: 0
											},
											children: academyNotice
										}) : null
									]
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
										children: "几何纹样（无图片时的默认回退）"
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										className: "mt-modal-patterns",
										style: {
											display: "grid",
											gridTemplateColumns: "repeat(6, minmax(0, 1fr))",
											gap: 8
										},
										children: PATTERN_INDICES.map((idx) => {
											const selected = !hasCustomAvatar && !academyIcon && patternIndex === idx;
											const styleLabel = `纹样 ${idx + 1}`;
											const patternPreview = store.getAvatarDataUri(workspaceKey, previewName, accentColor, idx);
											return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
												type: "button",
												className: "mt-modal-pattern-btn",
												"data-selected": selected ? "true" : "false",
												"aria-label": styleLabel,
												title: styleLabel,
												"aria-pressed": selected,
												onClick: () => {
													setPatternIndex(idx);
													if (avatarDataUrl || avatarFile || academyIcon) {
														setAvatarDataUrl(void 0);
														setAvatarFile(void 0);
														setAcademyIcon(void 0);
														setUploadNotice("已切回默认字母纹样（点击保存生效）");
													}
												},
												style: isSkinActive ? void 0 : {
													...fallbackBtnStyle$1,
													flexDirection: "column",
													gap: 4,
													padding: "6px 4px",
													borderRadius: 10,
													borderColor: selected ? accentColor : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
													background: selected ? "rgba(251, 144, 167, 0.14)" : "transparent"
												},
												children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
													src: patternPreview,
													alt: styleLabel,
													width: 32,
													height: 32,
													style: {
														width: 32,
														height: 32,
														borderRadius: 999,
														display: "block"
													}
												}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "mt-modal-pattern-label",
													style: isSkinActive ? void 0 : {
														fontSize: 10.5,
														lineHeight: 1.2,
														whiteSpace: "nowrap"
													},
													children: styleLabel
												})]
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
								disabled: isBusy || !hasSavedProfile,
								onClick: () => void handleReset(),
								style: isSkinActive ? void 0 : {
									...fallbackBtnStyle$1,
									opacity: isBusy || !hasSavedProfile ? .5 : 1,
									cursor: isBusy || !hasSavedProfile ? "not-allowed" : "pointer"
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
									disabled: isBusy,
									onClick: handleClose,
									style: isSkinActive ? void 0 : fallbackBtnStyle$1,
									children: "取消"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
									type: "submit",
									className: "mt-modal-btn mt-modal-btn-save",
									disabled: isBusy,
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
			const resolvedAvatar = store.resolveAvatarUrl(activeWorkspaceKey, profile, displayName);
			return /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
				type: "button",
				className: "mt-header-pill",
				onClick: () => store.openCharacterEditor(activeWorkspaceKey),
				title: `编辑当前工作区角色：${displayName}`,
				"aria-label": `编辑当前工作区角色：${displayName}`,
				children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
					className: "mt-header-pill-frame",
					children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mt-header-pill-lead",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
							className: "mt-header-pill-unskew",
							children: /* @__PURE__ */ (0, react_jsx_runtime.jsx)("img", {
								className: "mt-header-pill-avatar",
								src: resolvedAvatar.primary,
								alt: "",
								"aria-hidden": "true",
								width: 20,
								height: 20,
								"data-mt-avatar-kind": resolvedAvatar.isAcademyEmblem ? "academy" : void 0,
								style: resolvedAvatar.isAcademyEmblem && resolvedAvatar.badgeColor ? { "--mt-avatar-badge-bg": resolvedAvatar.badgeColor } : void 0,
								onError: (event) => {
									const img = event.currentTarget;
									if (img.dataset.mtFallbackApplied === "true") return;
									img.dataset.mtFallbackApplied = "true";
									img.removeAttribute("data-mt-avatar-kind");
									img.style.removeProperty("--mt-avatar-badge-bg");
									img.src = resolvedAvatar.fallback;
								}
							}, resolvedAvatar.primary)
						})
					}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
						className: "mt-header-pill-body",
						children: /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("span", {
							className: "mt-header-pill-unskew mt-header-pill-copy",
							children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "mt-header-pill-name",
								children: displayName
							}), clubTag ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
								className: "mt-header-pill-club",
								children: clubTag
							}) : null]
						})
					})]
				})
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
				desc: "沙勒夜间模式，低眩光深海军蓝"
			},
			{
				value: "auto",
				label: "跟随 DeepSeek Harness 系统明暗",
				desc: "自动同步 DeepSeek Harness 浅色 / 深色模式"
			}
		];
		const ACADEMY_ACCENT_OPTIONS = [
			{
				value: "schale",
				label: "沙勒青蓝",
				swatch: "#4A9FD8"
			},
			{
				value: "millennium",
				label: "千年科技蓝",
				swatch: "#2F86EB"
			},
			{
				value: "trinity",
				label: "圣三一暖金",
				swatch: "#D9962B"
			},
			{
				value: "abydos",
				label: "阿拜多斯晴青",
				swatch: "#28B5B5"
			},
			{
				value: "gehenna",
				label: "格黑娜绯红",
				swatch: "#DC4C64"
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
		const SOUND_MODE_OPTIONS = [{
			value: "all",
			label: "全部回复完成",
			desc: "当前对话与后台工作区完成时都轻响一声"
		}, {
			value: "background",
			label: "仅后台工作区完成",
			desc: "仅在切到别的会话/工作区且后台跑完时提醒"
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
			const [dirNotice, setDirNotice] = (0, react.useState)(null);
			const [academyNotice, setAcademyNotice] = (0, react.useState)(null);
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
						style: isSkinActive ? void 0 : cardStyle,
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
						style: isSkinActive ? void 0 : cardStyle,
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
									children: "学院点缀色卡（Academy Accent）"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-academy-grid",
									style: isSkinActive ? void 0 : {
										display: "flex",
										flexWrap: "wrap",
										gap: 8
									},
									children: ACADEMY_ACCENT_OPTIONS.map((opt) => {
										const active = config.academyAccent === opt.value;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "mt-academy-chip",
											"data-active": active ? "true" : "false",
											"data-academy": opt.value,
											"aria-pressed": active,
											title: `${opt.label} (${opt.swatch})`,
											disabled: pendingAction === "academyAccent",
											onClick: () => void runAction("academyAccent", () => store.updateConfig({ academyAccent: opt.value })),
											style: isSkinActive ? { "--mt-chip-color": opt.swatch } : {
												...fallbackBtnStyle,
												padding: "7px 11px",
												borderColor: active ? opt.swatch : "var(--dsw-alias-border-l2, rgba(128, 128, 128, 0.28))",
												background: active ? `${opt.swatch}22` : "var(--dsw-alias-bg-layer-2, transparent)"
											},
											children: [
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "mt-academy-dot",
													"aria-hidden": "true",
													style: {
														background: opt.swatch,
														...isSkinActive ? {} : {
															width: 12,
															height: 12,
															borderRadius: 999,
															display: "inline-block",
															flexShrink: 0
														}
													}
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "mt-academy-chip-label",
													style: { fontWeight: 600 },
													children: opt.label
												}),
												/* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
													className: "mt-academy-chip-hex",
													style: isSkinActive ? void 0 : {
														fontSize: 10.5,
														fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, monospace",
														opacity: .72
													},
													children: opt.swatch
												})
											]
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
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
												children: "右下角陪伴水印层（Companion Watermark）"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												style: {
													...mutedStyle,
													fontSize: 11.5,
													marginTop: 2
												},
												children: "在对话区右下角独立静态层以极低透明度展示当前工作区立绘/头像，零滚动性能损耗"
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MomoToggleSwitch, {
											checked: config.watermarkEnabled,
											disabled: pendingAction === "watermarkEnabled",
											stateOn: "开启",
											stateOff: "关闭",
											ariaLabel: "右下角陪伴水印层",
											isSkinActive,
											onChange: (next) => {
												runAction("watermarkEnabled", () => store.updateConfig({ watermarkEnabled: next }));
											}
										})]
									})
								]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "mt-settings-card",
						style: isSkinActive ? void 0 : cardStyle,
						children: [
							/* @__PURE__ */ (0, react_jsx_runtime.jsx)("h3", {
								className: "mt-settings-section-title",
								style: sectionTitleStyle,
								children: "互动提示音与本地头像库"
							}),
							/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
								className: "mt-settings-toggle-list",
								style: {
									display: "flex",
									flexDirection: "column",
									gap: 8
								},
								children: [
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
												children: "新工作区自动随机分配图库头像"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												style: {
													...mutedStyle,
													fontSize: 11.5,
													marginTop: 2
												},
												children: "将 PNG / JPEG / WebP 放入本地头像目录后，新发现的工作区会自动抽一张不重复的头像"
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MomoToggleSwitch, {
											checked: config.autoRandomAvatar,
											disabled: pendingAction === "autoRandomAvatar",
											stateOn: "开启",
											stateOff: "关闭",
											ariaLabel: "新工作区自动随机分配图库头像",
											isSkinActive,
											onChange: (next) => {
												runAction("autoRandomAvatar", () => store.updateConfig({ autoRandomAvatar: next }));
											}
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "flex",
											alignItems: "center",
											flexWrap: "wrap",
											gap: 8
										},
										children: [
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "mt-settings-btn",
												disabled: pendingAction === "openAvatarsDir",
												style: isSkinActive ? void 0 : fallbackBtnStyle,
												onClick: () => void runAction("openAvatarsDir", async () => {
													const res = await openLocalAvatarsDir();
													setDirNotice(res.opened ? `已打开头像目录：${res.dir}` : `头像目录路径：${res.dir || "~/.dsh/dsh-momotalk-ui/avatars/"}`);
												}),
												children: pendingAction === "openAvatarsDir" ? "打开中…" : "📂 打开头像目录"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "mt-settings-btn",
												disabled: pendingAction === "syncAcademies",
												style: isSkinActive ? void 0 : fallbackBtnStyle,
												onClick: () => void runAction("syncAcademies", async () => {
													const res = await store.syncAcademyLibrary();
													const readyCount = res.items.length;
													const failNote = res.failed.length > 0 ? `，${res.failed.length} 枚失败（可重试或手动放入目录）` : "";
													setAcademyNotice(`已就绪 ${readyCount} 枚学院校徽（新增 ${res.downloaded.length}，跳过 ${res.skipped.length}）${failNote}`);
												}),
												children: pendingAction === "syncAcademies" ? "导入中…" : "⬇ 导入原版学院校徽（SchaleDB）"
											}),
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
												type: "button",
												className: "mt-settings-btn",
												disabled: pendingAction === "openAcademiesDir",
												style: isSkinActive ? void 0 : fallbackBtnStyle,
												onClick: () => void runAction("openAcademiesDir", async () => {
													const res = await openLocalAcademiesDir();
													setAcademyNotice(res.opened ? `已打开学院图标目录：${res.dir}` : `学院图标目录：${res.dir || "~/.dsh/dsh-momotalk-ui/academies/"}`);
												}),
												children: pendingAction === "openAcademiesDir" ? "打开中…" : "🏫 打开学院目录"
											}),
											dirNotice ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("span", {
												style: {
													...mutedStyle,
													fontSize: 11.5
												},
												children: dirNotice
											}) : null
										]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											...mutedStyle,
											fontSize: 11.5
										},
										children: [
											"学院校徽仅在你点击「导入」时从第三方社区图库 SchaleDB 拉取到本机",
											" ",
											/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "~/.dsh/dsh-momotalk-ui/academies/" }),
											"（默认绝不静默联网，仓库零原作素材）；断网时也可手动放入 PNG / WebP。"
										]
									}),
									academyNotice ? /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
										style: {
											...mutedStyle,
											fontSize: 11.5,
											color: "var(--mt-accent-strong, var(--mt-coral-strong))"
										},
										children: academyNotice
									}) : null,
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
												children: "MomoTalk 完成提示音"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												style: {
													...mutedStyle,
													fontSize: 11.5,
													marginTop: 2
												},
												children: "原版 MomoTalk 通知提示音（SE_MomoTalk_01），内置离线解码、零合成电子音"
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MomoToggleSwitch, {
											checked: config.soundEnabled,
											disabled: pendingAction === "soundEnabled",
											stateOn: "开启",
											stateOff: "关闭",
											ariaLabel: "MomoTalk 完成提示音",
											isSkinActive,
											onChange: (next) => {
												runAction("soundEnabled", () => store.updateConfig({ soundEnabled: next }));
											}
										})]
									}),
									/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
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
												children: "平板触控交互音效"
											}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
												style: {
													...mutedStyle,
													fontSize: 11.5,
													marginTop: 2
												},
												children: "点击按钮、切换工作区/标签与返回确认时播放原版什亭之匣平板玻璃触控音（UI_Button_Touch）"
											})]
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)(MomoToggleSwitch, {
											checked: config.uiSoundEnabled,
											disabled: pendingAction === "uiSoundEnabled",
											stateOn: "开启",
											stateOff: "关闭",
											ariaLabel: "平板触控交互音效",
											isSkinActive,
											onChange: (next) => {
												runAction("uiSoundEnabled", () => store.updateConfig({ uiSoundEnabled: next }));
											}
										})]
									})
								]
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
									children: "提示音触发时机"
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("div", {
									className: "mt-settings-option-grid",
									style: {
										display: "grid",
										gridTemplateColumns: "repeat(auto-fit, minmax(210px, 1fr))",
										gap: 8
									},
									children: SOUND_MODE_OPTIONS.map((opt) => {
										const active = config.soundMode === opt.value;
										return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("button", {
											type: "button",
											className: "mt-settings-option-btn",
											"data-active": active ? "true" : "false",
											"aria-pressed": active,
											disabled: !config.soundEnabled || pendingAction === "soundMode",
											onClick: () => void runAction("soundMode", () => store.updateConfig({ soundMode: opt.value })),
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
								children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
									style: {
										display: "flex",
										alignItems: "center",
										justifyContent: "space-between",
										gap: 12
									},
									children: [/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("label", {
										htmlFor: "mt-sound-volume",
										className: "mt-settings-field-label",
										style: { fontWeight: 500 },
										children: [
											"音效音量：",
											config.soundVolume,
											"%"
										]
									}), /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										style: {
											display: "flex",
											alignItems: "center",
											gap: 8,
											flexWrap: "wrap"
										},
										children: [/* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "mt-settings-btn",
											"data-mt-sfx": "none",
											disabled: config.soundVolume <= 0,
											style: isSkinActive ? void 0 : fallbackBtnStyle,
											onClick: () => {
												playMomoTalkChime({
													volume: config.soundVolume,
													force: true
												});
											},
											children: "🔊 试听通知音"
										}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("button", {
											type: "button",
											className: "mt-settings-btn",
											"data-mt-sfx": "none",
											disabled: config.soundVolume <= 0,
											style: isSkinActive ? void 0 : fallbackBtnStyle,
											onClick: () => {
												playUiSound("touch", {
													volume: config.soundVolume,
													force: true
												});
											},
											children: "👆 试听平板按键"
										})]
									})]
								}), /* @__PURE__ */ (0, react_jsx_runtime.jsx)("input", {
									id: "mt-sound-volume",
									className: "mt-volume-slider",
									type: "range",
									min: 0,
									max: 100,
									step: 5,
									value: config.soundVolume,
									disabled: !config.soundEnabled && !config.uiSoundEnabled,
									onChange: (event) => {
										const nextVol = Math.max(0, Math.min(100, Math.round(Number(event.target.value))));
										runAction("soundVolume", () => store.updateConfig({ soundVolume: nextVol }));
									},
									style: isSkinActive ? {
										width: "100%",
										cursor: config.soundEnabled || config.uiSoundEnabled ? "pointer" : "not-allowed"
									} : {
										width: "100%",
										accentColor: "#FB90A7",
										cursor: config.soundEnabled || config.uiSoundEnabled ? "pointer" : "not-allowed"
									}
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, react_jsx_runtime.jsxs)("section", {
						className: "mt-settings-card",
						style: isSkinActive ? void 0 : cardStyle,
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
									"说明：默认使用干净字母占位图标；可点击上方一键导入原版学院校徽到 ",
									/* @__PURE__ */ (0, react_jsx_runtime.jsx)("code", { children: "~/.dsh/dsh-momotalk-ui/academies/" }),
									"，也可在「编辑」弹窗中上传自定义图片、直接 ",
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
									const resolvedAvatar = store.resolveAvatarUrl(entry.workspaceKey, saved, displayName);
									const isResetting = pendingAction === `reset:${entry.workspaceKey}`;
									return /* @__PURE__ */ (0, react_jsx_runtime.jsxs)("div", {
										className: "mt-settings-char-row",
										style: isSkinActive ? void 0 : {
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
												src: resolvedAvatar.primary,
												alt: displayName,
												width: 40,
												height: 40,
												"data-mt-avatar-kind": resolvedAvatar.isAcademyEmblem ? "academy" : void 0,
												onError: (event) => {
													const img = event.currentTarget;
													if (img.dataset.mtFallbackApplied === "true") return;
													img.dataset.mtFallbackApplied = "true";
													img.removeAttribute("data-mt-avatar-kind");
													img.style.removeProperty("--mt-avatar-badge-bg");
													img.src = resolvedAvatar.fallback;
												},
												style: isSkinActive ? resolvedAvatar.isAcademyEmblem && resolvedAvatar.badgeColor ? { "--mt-avatar-badge-bg": resolvedAvatar.badgeColor } : void 0 : {
													width: 40,
													height: 40,
													borderRadius: 999,
													flexShrink: 0,
													boxSizing: "border-box",
													objectFit: resolvedAvatar.isAcademyEmblem ? "contain" : "cover",
													...resolvedAvatar.isAcademyEmblem ? {
														backgroundColor: resolvedAvatar.badgeColor || "#4A8ACA",
														padding: 6
													} : {},
													border: "1px solid rgba(128, 128, 128, 0.2)"
												}
											}, resolvedAvatar.primary),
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
