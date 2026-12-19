import { copyFileSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, writeFileSync } from "node:fs";
import { homedir } from "node:os";
import { basename, extname, join, resolve, sep } from "node:path";
//#region src/shared/types.ts
const PACKAGE_NAME = "dsh-momotalk-ui";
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
//#region src/host/storage.ts
var ValidationError = class extends Error {
	statusCode;
	constructor(message, statusCode = 400) {
		super(message);
		this.name = "ValidationError";
		this.statusCode = statusCode;
	}
};
const STATE_FILE = "state.json";
let writeSeq = 0;
const MAX_CHARACTERS = 200;
const WORKSPACE_KEY_MAX = 300;
const DISPLAY_NAME_MAX = 60;
const CLUB_TAG_MAX = 40;
const BIO_MAX = 120;
const AVATAR_DATA_URL_MAX = 32e3;
const HEX_COLOR_RE = /^#[0-9a-fA-F]{6}$/;
const AVATAR_DATA_URL_RE = /^data:image\/(png|jpeg|webp);base64,[A-Za-z0-9+/=]+$/;
const CONTROL_CHARS_RE = /[\u0000-\u001F\u007F]/g;
const UNSAFE_HTML_RE = /[<>]/g;
const FORBIDDEN_KEYS = /* @__PURE__ */ new Set([
	"__proto__",
	"constructor",
	"prototype"
]);
const THEME_MODES = [
	"auto",
	"daylight",
	"schale-night"
];
const RAIL_MODES = ["rail", "compact"];
const ASSISTANT_BUBBLES = ["classic-slate", "clean-card"];
const USER_BUBBLES = ["sky", "coral"];
const AVATARS_SUBDIR = "avatars";
const MAX_LOCAL_AVATARS = 120;
const MAX_LOCAL_AVATAR_BYTES = 2 * 1024 * 1024;
const LOCAL_AVATAR_MIME_BY_EXT = {
	".png": "image/png",
	".jpg": "image/jpeg",
	".jpeg": "image/jpeg",
	".webp": "image/webp"
};
function normalizeAssistantBubble(value) {
	if (value === "classic-slate-prose") return "classic-slate";
	if (typeof value === "string" && ASSISTANT_BUBBLES.includes(value)) return value;
}
function isPlainObject(value) {
	return value !== null && typeof value === "object" && !Array.isArray(value);
}
function resolveStorageRoot(ctx) {
	const resolvePath = ctx?.get?.("dshHomePath");
	if (typeof resolvePath === "function") {
		const resolved = resolvePath(PACKAGE_NAME);
		if (typeof resolved === "string" && resolved.length > 0) return resolved;
	}
	const envHome = process.env.DSH_HOME;
	return join(typeof envHome === "string" && envHome.length > 0 ? envHome : join(homedir(), ".dsh"), PACKAGE_NAME);
}
function resolveAvatarsDir(ctx) {
	return join(resolveStorageRoot(ctx), AVATARS_SUBDIR);
}
function getLocalAvatarMime(fileName) {
	return LOCAL_AVATAR_MIME_BY_EXT[extname(fileName).toLowerCase()];
}
function validateLocalAvatarFileName(fileName) {
	if (typeof fileName !== "string") throw new ValidationError("avatar file name must be a string", 400);
	const trimmed = fileName.trim();
	if (trimmed.length === 0 || trimmed.length > 180 || CONTROL_CHARS_RE.test(trimmed) || trimmed.includes("..") || trimmed.includes("/") || trimmed.includes("\\") || basename(trimmed) !== trimmed) throw new ValidationError("invalid avatar file name", 400);
	const mimeType = getLocalAvatarMime(trimmed);
	if (!mimeType) throw new ValidationError("unsupported avatar format (allowed: png, jpg, jpeg, webp)", 400);
	return {
		safeName: trimmed,
		mimeType
	};
}
function listLocalAvatars(ctx) {
	const dir = resolveAvatarsDir(ctx);
	try {
		mkdirSync(dir, { recursive: true });
	} catch {
		return {
			dir,
			items: []
		};
	}
	let entries;
	try {
		entries = readdirSync(dir);
	} catch {
		return {
			dir,
			items: []
		};
	}
	const items = [];
	for (const name of entries) {
		if (name.includes("/") || name.includes("\\") || name.includes("..")) continue;
		const mimeType = getLocalAvatarMime(name);
		if (!mimeType) continue;
		try {
			const stat = statSync(join(dir, name));
			if (!stat.isFile() || stat.size < 1 || stat.size > MAX_LOCAL_AVATAR_BYTES) continue;
			const ext = extname(name);
			items.push({
				fileName: name,
				label: name.slice(0, name.length - ext.length) || name,
				bytes: stat.size,
				mimeType
			});
		} catch {}
	}
	items.sort((a, b) => a.fileName.localeCompare(b.fileName, "zh-Hans-CN"));
	return {
		dir,
		items: items.slice(0, MAX_LOCAL_AVATARS)
	};
}
function readLocalAvatarFile(fileName, ctx) {
	const { safeName, mimeType } = validateLocalAvatarFileName(fileName);
	const dir = resolve(resolveAvatarsDir(ctx));
	const target = resolve(dir, safeName);
	if (!target.startsWith(`${dir}${sep}`)) throw new ValidationError("invalid avatar path", 400);
	let stat;
	try {
		stat = statSync(target);
	} catch {
		throw new ValidationError("avatar file not found", 404);
	}
	if (!stat.isFile()) throw new ValidationError("avatar file not found", 404);
	if (stat.size < 1 || stat.size > MAX_LOCAL_AVATAR_BYTES) throw new ValidationError("avatar file exceeds size limit (2 MiB)", 413);
	let buffer;
	try {
		buffer = readFileSync(target);
	} catch {
		throw new ValidationError("avatar file unreadable", 404);
	}
	return {
		fileName: safeName,
		mimeType,
		buffer
	};
}
function defaultConfigCopy() {
	return { ...DEFAULT_CONFIG };
}
function sanitizeConfigFromDisk(raw) {
	const next = defaultConfigCopy();
	if (!isPlainObject(raw)) return next;
	if (typeof raw.enabled === "boolean") next.enabled = raw.enabled;
	if (typeof raw.themeMode === "string" && THEME_MODES.includes(raw.themeMode)) next.themeMode = raw.themeMode;
	if (typeof raw.railMode === "string" && RAIL_MODES.includes(raw.railMode)) next.railMode = raw.railMode;
	const normalizedBubble = normalizeAssistantBubble(raw.assistantBubble);
	if (normalizedBubble !== void 0) next.assistantBubble = normalizedBubble;
	if (typeof raw.userBubble === "string" && USER_BUBBLES.includes(raw.userBubble)) next.userBubble = raw.userBubble;
	if (typeof raw.showBio === "boolean") next.showBio = raw.showBio;
	if (typeof raw.showClubTag === "boolean") next.showClubTag = raw.showClubTag;
	return next;
}
function validateConfigPatch(patch) {
	if (!isPlainObject(patch)) throw new ValidationError("config patch must be a JSON object");
	const clean = {};
	if (Object.hasOwn(patch, "enabled") && patch.enabled !== void 0) {
		if (typeof patch.enabled !== "boolean") throw new ValidationError("enabled must be a boolean");
		clean.enabled = patch.enabled;
	}
	if (Object.hasOwn(patch, "themeMode") && patch.themeMode !== void 0) {
		if (typeof patch.themeMode !== "string" || !THEME_MODES.includes(patch.themeMode)) throw new ValidationError(`themeMode must be one of: ${THEME_MODES.join(", ")}`);
		clean.themeMode = patch.themeMode;
	}
	if (Object.hasOwn(patch, "railMode") && patch.railMode !== void 0) {
		if (typeof patch.railMode !== "string" || !RAIL_MODES.includes(patch.railMode)) throw new ValidationError(`railMode must be one of: ${RAIL_MODES.join(", ")}`);
		clean.railMode = patch.railMode;
	}
	if (Object.hasOwn(patch, "assistantBubble") && patch.assistantBubble !== void 0) {
		const normalizedBubble = normalizeAssistantBubble(patch.assistantBubble);
		if (normalizedBubble === void 0) throw new ValidationError(`assistantBubble must be one of: ${ASSISTANT_BUBBLES.join(", ")}`);
		clean.assistantBubble = normalizedBubble;
	}
	if (Object.hasOwn(patch, "userBubble") && patch.userBubble !== void 0) {
		if (typeof patch.userBubble !== "string" || !USER_BUBBLES.includes(patch.userBubble)) throw new ValidationError(`userBubble must be one of: ${USER_BUBBLES.join(", ")}`);
		clean.userBubble = patch.userBubble;
	}
	if (Object.hasOwn(patch, "showBio") && patch.showBio !== void 0) {
		if (typeof patch.showBio !== "boolean") throw new ValidationError("showBio must be a boolean");
		clean.showBio = patch.showBio;
	}
	if (Object.hasOwn(patch, "showClubTag") && patch.showClubTag !== void 0) {
		if (typeof patch.showClubTag !== "boolean") throw new ValidationError("showClubTag must be a boolean");
		clean.showClubTag = patch.showClubTag;
	}
	return clean;
}
function validateWorkspaceKey(workspaceKey) {
	if (typeof workspaceKey !== "string") throw new ValidationError("workspaceKey must be a string");
	if (CONTROL_CHARS_RE.test(workspaceKey)) throw new ValidationError("workspaceKey must not contain control characters");
	const key = workspaceKey.trim();
	if (key.length === 0 || key.length > WORKSPACE_KEY_MAX) throw new ValidationError(`workspaceKey must be 1..${WORKSPACE_KEY_MAX} characters`);
	if (FORBIDDEN_KEYS.has(key)) throw new ValidationError("invalid workspaceKey");
	return key;
}
function sanitizeOptionalText(value, field, maxLen) {
	if (value === void 0 || value === null) return void 0;
	if (typeof value !== "string") throw new ValidationError(`${field} must be a string`);
	const cleaned = value.replace(UNSAFE_HTML_RE, "").replace(CONTROL_CHARS_RE, "").trim().slice(0, maxLen);
	return cleaned.length > 0 ? cleaned : void 0;
}
function sanitizeCharacterProfile(key, profile) {
	if (!isPlainObject(profile)) throw new ValidationError("character profile must be an object");
	const sanitized = { workspaceKey: key };
	if (Object.hasOwn(profile, "displayName")) {
		const displayName = sanitizeOptionalText(profile.displayName, "displayName", DISPLAY_NAME_MAX);
		if (displayName !== void 0) sanitized.displayName = displayName;
	}
	if (Object.hasOwn(profile, "clubTag")) {
		const clubTag = sanitizeOptionalText(profile.clubTag, "clubTag", CLUB_TAG_MAX);
		if (clubTag !== void 0) sanitized.clubTag = clubTag;
	}
	if (Object.hasOwn(profile, "bio")) {
		const bio = sanitizeOptionalText(profile.bio, "bio", BIO_MAX);
		if (bio !== void 0) sanitized.bio = bio;
	}
	if (Object.hasOwn(profile, "accentColor") && profile.accentColor !== void 0 && profile.accentColor !== null) {
		if (typeof profile.accentColor !== "string") throw new ValidationError("accentColor must be a #rrggbb hex string");
		const trimmed = profile.accentColor.trim();
		if (trimmed.length > 0) {
			if (!HEX_COLOR_RE.test(trimmed)) throw new ValidationError("accentColor must match /^#[0-9a-fA-F]{6}$/");
			sanitized.accentColor = trimmed;
		}
	}
	if (Object.hasOwn(profile, "patternIndex") && profile.patternIndex !== void 0 && profile.patternIndex !== null) {
		if (typeof profile.patternIndex !== "number" || !Number.isInteger(profile.patternIndex) || profile.patternIndex < 0 || profile.patternIndex > 5) throw new ValidationError("patternIndex must be an integer between 0 and 5");
		sanitized.patternIndex = profile.patternIndex;
	}
	if (Object.hasOwn(profile, "avatarDataUrl") && profile.avatarDataUrl !== void 0 && profile.avatarDataUrl !== null) {
		if (typeof profile.avatarDataUrl !== "string") throw new ValidationError("avatarDataUrl must be a string");
		const trimmed = profile.avatarDataUrl.trim();
		if (trimmed.length > 0) {
			if (trimmed.length > AVATAR_DATA_URL_MAX) throw new ValidationError(`avatarDataUrl must be at most ${AVATAR_DATA_URL_MAX} characters`);
			if (!AVATAR_DATA_URL_RE.test(trimmed)) throw new ValidationError("avatarDataUrl must be a base64-encoded png, jpeg, or webp data URL");
			sanitized.avatarDataUrl = trimmed;
		}
	}
	return sanitized;
}
function sanitizeCharactersFromDisk(raw) {
	const clean = {};
	if (!isPlainObject(raw)) return clean;
	for (const [rawKey, rawProfile] of Object.entries(raw)) {
		if (Object.keys(clean).length >= MAX_CHARACTERS) break;
		try {
			const key = validateWorkspaceKey(rawKey);
			clean[key] = sanitizeCharacterProfile(key, rawProfile);
		} catch {}
	}
	return clean;
}
function cloneCharacters(characters) {
	const copy = {};
	for (const [key, profile] of Object.entries(characters)) if (!FORBIDDEN_KEYS.has(key)) copy[key] = { ...profile };
	return copy;
}
function writeStateAtomic(rootDir, state) {
	mkdirSync(rootDir, { recursive: true });
	const target = join(rootDir, STATE_FILE);
	const tmp = `${target}.${process.pid}.${Date.now()}.${++writeSeq}.tmp`;
	try {
		writeFileSync(tmp, JSON.stringify(state, null, 2), "utf8");
		for (let attempt = 0; attempt < 5; attempt += 1) try {
			renameSync(tmp, target);
			return;
		} catch (err) {
			const code = err?.code;
			if (code !== "EPERM" && code !== "EBUSY") throw err;
			if (attempt === 4) {
				copyFileSync(tmp, target);
				rmSync(tmp, { force: true });
				return;
			}
		}
	} catch (error) {
		try {
			rmSync(tmp, { force: true });
		} catch {}
		throw error;
	}
}
function readState(ctx) {
	const target = join(resolveStorageRoot(ctx), STATE_FILE);
	let rawText;
	try {
		rawText = readFileSync(target, "utf8");
	} catch {
		return {
			config: defaultConfigCopy(),
			characters: {}
		};
	}
	try {
		const parsed = JSON.parse(rawText);
		if (!isPlainObject(parsed)) return {
			config: defaultConfigCopy(),
			characters: {}
		};
		return {
			config: sanitizeConfigFromDisk(parsed.config),
			characters: sanitizeCharactersFromDisk(parsed.characters)
		};
	} catch {
		return {
			config: defaultConfigCopy(),
			characters: {}
		};
	}
}
function writeConfig(patch, ctx) {
	const validPatch = validateConfigPatch(patch);
	const current = readState(ctx);
	const nextConfig = {
		...current.config,
		...validPatch
	};
	writeStateAtomic(resolveStorageRoot(ctx), {
		config: nextConfig,
		characters: current.characters
	});
	return { ...nextConfig };
}
function upsertCharacter(workspaceKey, profile, ctx) {
	const key = validateWorkspaceKey(workspaceKey);
	const sanitized = sanitizeCharacterProfile(key, profile);
	const current = readState(ctx);
	if (!Object.hasOwn(current.characters, key) && Object.keys(current.characters).length >= MAX_CHARACTERS) throw new ValidationError(`character profile limit (${MAX_CHARACTERS}) reached`, 409);
	const nextCharacters = cloneCharacters(current.characters);
	nextCharacters[key] = sanitized;
	writeStateAtomic(resolveStorageRoot(ctx), {
		config: current.config,
		characters: nextCharacters
	});
	return cloneCharacters(nextCharacters);
}
function deleteCharacter(workspaceKey, ctx) {
	const key = validateWorkspaceKey(workspaceKey);
	const current = readState(ctx);
	const nextCharacters = cloneCharacters(current.characters);
	if (Object.hasOwn(nextCharacters, key)) {
		delete nextCharacters[key];
		writeStateAtomic(resolveStorageRoot(ctx), {
			config: current.config,
			characters: nextCharacters
		});
	}
	return cloneCharacters(nextCharacters);
}
function createStorage(ctx) {
	return {
		rootDir: () => resolveStorageRoot(ctx),
		avatarsDir: () => resolveAvatarsDir(ctx),
		readState: () => readState(ctx),
		writeConfig: (patch) => writeConfig(patch, ctx),
		upsertCharacter: (workspaceKey, profile) => upsertCharacter(workspaceKey, profile, ctx),
		deleteCharacter: (workspaceKey) => deleteCharacter(workspaceKey, ctx),
		listLocalAvatars: () => listLocalAvatars(ctx),
		readLocalAvatarFile: (fileName) => readLocalAvatarFile(fileName, ctx)
	};
}
//#endregion
//#region src/host/routes.ts
const MAX_BODY_BYTES = 96 * 1024;
const STATE_PATH = `/${API_BASE}/state`;
const CONFIG_PATH = `/${API_BASE}/config`;
const CHARACTERS_PATH = `/${API_BASE}/characters`;
const AVATARS_PATH = `/${API_BASE}/avatars`;
const AVATAR_FILE_PATH = `/${API_BASE}/avatars/file`;
function isLoopbackPeer(address) {
	if (typeof address !== "string") return false;
	const plain = address.startsWith("::ffff:") ? address.slice(7) : address;
	return plain === "::1" || /^127\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(plain);
}
function refusalOf(ctx, req, peer) {
	if (peer !== void 0) {
		if (peer === null || typeof peer !== "object" || peer.signal?.aborted === true) return 403;
		return peer.principal?.kind === "owner" ? void 0 : 403;
	}
	const connection = ctx?.get?.("connection");
	if (typeof connection?.requestRejection === "function") return connection.requestRejection(req);
	if (!isLoopbackPeer(req?.socket?.remoteAddress)) return 403;
	const host = req?.headers?.host;
	if (typeof host !== "string" || host === "" || /[@/?#\\\s]/.test(host) || !URL.canParse(`http://${host}`)) return 403;
	const parsedHost = new URL(`http://${host}`);
	if (parsedHost.username !== "" || parsedHost.password !== "" || parsedHost.pathname !== "/") return 403;
	const name = parsedHost.hostname;
	if (name !== "localhost" && name !== "[::1]" && !/^127\.\d+\.\d+\.\d+$/.test(name)) return 403;
	const site = req?.headers?.["sec-fetch-site"];
	if (site !== void 0 && site !== "same-origin" && site !== "none") return 403;
	const origin = req?.headers?.origin;
	if (origin === void 0) return void 0;
	if (typeof origin !== "string" || !URL.canParse(origin)) return 403;
	return new URL(origin).host === parsedHost.host ? void 0 : 403;
}
function sendJson(res, status, payload, method) {
	const body = Buffer.from(JSON.stringify(payload));
	res.writeHead(status, {
		"content-type": "application/json; charset=utf-8",
		"content-length": String(body.byteLength),
		"cache-control": "no-store"
	});
	res.end(method === "HEAD" ? void 0 : body);
}
function routeFailure(res, error) {
	if (error instanceof ValidationError) {
		if (!res.headersSent) sendJson(res, error.statusCode, {
			ok: false,
			error: error.message
		});
		return;
	}
	if (res.headersSent) res.destroy();
	else sendJson(res, 500, {
		ok: false,
		error: error instanceof Error ? error.message : String(error)
	});
}
function methodRefused(req, res, methods) {
	if (typeof req?.method === "string" && methods.includes(req.method)) return false;
	res.writeHead(405, { allow: methods.join(", ") });
	res.end();
	return true;
}
function fenceRefused(ctx, req, res, peer) {
	const refused = refusalOf(ctx, req, peer);
	if (refused === void 0) return false;
	sendJson(res, refused, {
		ok: false,
		error: refused === 401 ? "unauthorized" : "forbidden"
	});
	return true;
}
function readBoundedBody(req, limit) {
	return new Promise((settle) => {
		const chunks = [];
		let size = 0;
		let done = false;
		req.on("data", (chunk) => {
			if (done) return;
			const bytes = Buffer.isBuffer(chunk) ? chunk : Buffer.from(String(chunk), "utf8");
			size += bytes.byteLength;
			if (size > limit) {
				done = true;
				settle({
					ok: false,
					reason: "overflow"
				});
				return;
			}
			chunks.push(bytes);
		});
		req.on("end", () => {
			if (done) return;
			done = true;
			settle({
				ok: true,
				body: Buffer.concat(chunks)
			});
		});
		req.on("error", () => {
			if (done) return;
			done = true;
			settle({
				ok: false,
				reason: "error"
			});
		});
	});
}
async function readJsonBody(req, res, limit) {
	const read = await readBoundedBody(req, limit);
	if (!read.ok) {
		if (read.reason === "overflow") {
			res.once?.("finish", () => req.destroy?.());
			sendJson(res, 413, {
				ok: false,
				error: "request body too large"
			});
		} else if (!res.headersSent) sendJson(res, 400, {
			ok: false,
			error: "request body unreadable"
		});
		return { ok: false };
	}
	try {
		return {
			ok: true,
			value: JSON.parse(read.body.toString("utf8"))
		};
	} catch {
		sendJson(res, 400, {
			ok: false,
			error: "request body is not JSON"
		});
		return { ok: false };
	}
}
function registerRoutes(ctx, scope) {
	const storage = createStorage(ctx);
	const report = (message, error) => ctx.logger?.warn?.(`${PACKAGE_NAME}: ${message}: ${error instanceof Error ? error.message : String(error)}`);
	const attach = () => {
		const server = scope?.webServer;
		if (server === void 0 || server === null) {
			report("web server unavailable", /* @__PURE__ */ new Error("the host carries no webServer service, so no route of this plugin is registered"));
			return;
		}
		const disposers = [];
		const register = (label, path, methods, handle) => {
			try {
				const dispose = server.register({
					kind: "exact",
					path,
					handler: (req, res, peer) => {
						if (methodRefused(req, res, methods)) return;
						if (fenceRefused(ctx, req, res, peer)) return;
						Promise.resolve(handle(req, res)).catch((error) => routeFailure(res, error));
					}
				});
				if (typeof dispose === "function") disposers.push(dispose);
			} catch (error) {
				report(`${label} route unavailable`, error);
			}
		};
		register("state", STATE_PATH, ["GET", "HEAD"], (req, res) => {
			const snapshot = storage.readState();
			sendJson(res, 200, {
				ok: true,
				config: snapshot.config,
				characters: snapshot.characters
			}, req.method);
		});
		register("config", CONFIG_PATH, ["PUT"], async (req, res) => {
			const parsed = await readJsonBody(req, res, MAX_BODY_BYTES);
			if (!parsed.ok) return;
			sendJson(res, 200, {
				ok: true,
				config: storage.writeConfig(parsed.value)
			});
		});
		register("characters", CHARACTERS_PATH, ["PUT", "DELETE"], async (req, res) => {
			if (req.method === "PUT") {
				const parsed = await readJsonBody(req, res, MAX_BODY_BYTES);
				if (!parsed.ok) return;
				if (!isPlainObject(parsed.value)) throw new ValidationError("request body must be a JSON object");
				sendJson(res, 200, {
					ok: true,
					characters: storage.upsertCharacter(parsed.value.workspaceKey, parsed.value.profile)
				});
				return;
			}
			const queryKey = new URL(req.url ?? "/", "http://local").searchParams.get("workspaceKey");
			let workspaceKey = queryKey;
			if (queryKey === null) {
				const parsed = await readJsonBody(req, res, MAX_BODY_BYTES);
				if (!parsed.ok) return;
				if (!isPlainObject(parsed.value)) throw new ValidationError("request body must be a JSON object");
				workspaceKey = parsed.value.workspaceKey;
			}
			sendJson(res, 200, {
				ok: true,
				characters: storage.deleteCharacter(workspaceKey)
			});
		});
		register("avatars", AVATARS_PATH, ["GET", "HEAD"], (req, res) => {
			const { dir, items } = storage.listLocalAvatars();
			sendJson(res, 200, {
				ok: true,
				dir,
				items: items.map((item) => ({
					fileName: item.fileName,
					label: item.label,
					bytes: item.bytes,
					url: `${AVATAR_FILE_PATH}?name=${encodeURIComponent(item.fileName)}`
				}))
			}, req.method);
		});
		register("avatar-file", AVATAR_FILE_PATH, ["GET", "HEAD"], async (req, res) => {
			const name = new URL(req.url ?? "/", "http://local").searchParams.get("name");
			const file = storage.readLocalAvatarFile(name);
			res.writeHead(200, {
				"content-type": file.mimeType,
				"content-length": String(file.buffer.byteLength),
				"cache-control": "private, max-age=300",
				"x-content-type-options": "nosniff"
			});
			res.end(req.method === "HEAD" ? void 0 : file.buffer);
		});
		return () => {
			for (const dispose of disposers) try {
				dispose();
			} catch (error) {
				report("route disposal failed", error);
			}
		};
	};
	const effectFn = typeof scope?.effect === "function" ? scope.effect.bind(scope) : typeof ctx?.effect === "function" ? ctx.effect.bind(ctx) : void 0;
	if (effectFn) {
		effectFn(attach, `${PACKAGE_NAME}: host routes`);
		return;
	}
	return attach();
}
//#endregion
//#region src/host/settings.ts
async function resolveSchemaFactory() {
	try {
		const { createRequire } = await import("node:module");
		const factory = createRequire(typeof process.argv[1] === "string" && process.argv[1] !== "" ? process.argv[1] : import.meta.url)("@deepseek-ai/schemastery");
		if (factory !== null && factory !== void 0 && typeof factory.object === "function") return factory;
	} catch {}
	try {
		const { createRequire } = await import("node:module");
		const factory = createRequire(import.meta.url)("@deepseek-ai/schemastery");
		if (factory !== null && factory !== void 0 && typeof factory.object === "function") return factory;
	} catch {}
	try {
		const resolved = await import("@deepseek-ai/schemastery");
		const factory = resolved?.default ?? resolved?.Schema ?? null;
		return factory !== null && factory !== void 0 && typeof factory.object === "function" ? factory : null;
	} catch {
		return null;
	}
}
function volatileField(field) {
	return typeof field?.volatile === "function" ? field.volatile() : field;
}
const SchemaFactory = await resolveSchemaFactory();
const Config = SchemaFactory === null ? void 0 : SchemaFactory.object({
	enabled: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.enabled)),
	themeMode: volatileField(SchemaFactory.union([
		"auto",
		"daylight",
		"schale-night"
	]).default(DEFAULT_CONFIG.themeMode)),
	railMode: volatileField(SchemaFactory.union(["rail", "compact"]).default(DEFAULT_CONFIG.railMode)),
	assistantBubble: volatileField(SchemaFactory.union(["classic-slate", "clean-card"]).default(DEFAULT_CONFIG.assistantBubble)),
	userBubble: volatileField(SchemaFactory.union(["sky", "coral"]).default(DEFAULT_CONFIG.userBubble)),
	showBio: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.showBio)),
	showClubTag: volatileField(SchemaFactory.boolean().default(DEFAULT_CONFIG.showClubTag))
});
function registerSettings(ctx) {
	const report = (message, error) => ctx.logger?.warn?.(`${PACKAGE_NAME}: ${message}: ${error instanceof Error ? error.message : String(error)}`);
	if (typeof ctx.inject !== "function") {
		report("settings registration skipped", /* @__PURE__ */ new Error("the host context offers no inject"));
		return;
	}
	ctx.inject(["settings"], (scope) => {
		const settings = scope.settings;
		if (typeof settings?.configure !== "function") {
			report("settings registration skipped", /* @__PURE__ */ new Error("the settings service offers no configure"));
			return;
		}
		if (typeof scope.effect === "function") scope.effect(() => settings.configure({ auto: false }, ctx.fiber), `${PACKAGE_NAME}: settings presentation`);
		else settings.configure({ auto: false }, ctx.fiber);
	});
}
//#endregion
//#region src/host/index.ts
const name = PACKAGE_NAME;
function apply(ctx) {
	if (typeof ctx.inject === "function") ctx.inject(["webServer"], (scope) => {
		registerRoutes(ctx, scope);
	});
	else registerRoutes(ctx, ctx);
	registerSettings(ctx);
}
//#endregion
export { Config, apply, name };
