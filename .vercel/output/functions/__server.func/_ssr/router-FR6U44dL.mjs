import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, V as require_react, _ as createFileRoute, b as useNavigate, d as HeadContent, f as useRouterState, g as lazyRouteComponent, h as Outlet, m as createRouter, u as Scripts, v as createRootRoute, x as useRouter, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { r as TriangleAlert, t as X } from "../_libs/lucide-react.mjs";
import { a as union, i as string, n as number, r as object, t as literal } from "../_libs/zod.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { t as create } from "../_libs/zustand.mjs";
import { t as clsx } from "../_libs/clsx.mjs";
import { t as twMerge } from "../_libs/tailwind-merge.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/router-FR6U44dL.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var __defProp = Object.defineProperty;
var __exportAll = (all, no_symbols) => {
	let target = {};
	for (var name in all) __defProp(target, name, {
		get: all[name],
		enumerable: true
	});
	if (!no_symbols) __defProp(target, Symbol.toStringTag, { value: "Module" });
	return target;
};
function AppErrorComponent({ error }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "flex min-h-screen flex-col items-center justify-center gap-3 bg-bg px-6 text-center text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-neon-pink",
				"aria-hidden": "true",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TriangleAlert, {
					className: "size-10",
					strokeWidth: 2
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "font-mono text-lg font-semibold text-neon-cyan",
				children: "./runtime_fault"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "max-w-md text-sm break-words text-muted",
				children: error.message || "An unexpected error occurred. Try reloading the page."
			})
		]
	});
}
/**
* App-wide client provider mounted once near the root (in `src/routes/__root.tsx`):
*
*   <AuthProvider><Outlet /></AuthProvider>
*
* Better Auth's React client (`@/lib/auth/client`) needs NO context provider —
* its `useSession()` works standalone — so this is a passthrough today. It's
* kept as the single, stable mount point for any future client-side providers
* (e.g. a toast or theme provider) without churning the root shell.
*/
function AuthProvider({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
}
function isGrokEmbedderOrigin(origin) {
	try {
		const url = new URL(origin);
		if (url.protocol !== "https:" && url.protocol !== "http:") return false;
		const host = url.hostname.toLowerCase();
		if (host === "grok.com" || host.endsWith(".grok.com")) return true;
		if (host === "localhost" || host === "127.0.0.1" || host === "[::1]") return true;
		return false;
	} catch {
		return false;
	}
}
function isSandboxPreviewGuestHost(hostname) {
	const host = hostname.toLowerCase();
	return host === "grok-sandbox.com" || host.endsWith(".grok-sandbox.com");
}
function isRemintPreviewPair(guestHost, parentHost) {
	const guest = guestHost.toLowerCase();
	const parent = parentHost.toLowerCase();
	const i = guest.indexOf(".preview.");
	if (i <= 0) return false;
	const label = guest.slice(0, i);
	const rest = guest.slice(i + 9);
	if (label.includes(".") || !rest.includes(".")) return false;
	return parent === rest || parent === `grok.${rest}`;
}
function resolveParentEmbedderOrigin(parentIsSelf, referrer, ancestorOrigin, guestHostname = "") {
	if (parentIsSelf) return null;
	for (const candidate of [referrer, ancestorOrigin ?? ""].filter(Boolean)) try {
		const url = new URL(candidate.includes("://") ? candidate : `https://${candidate}`);
		if (url.protocol !== "https:" && url.protocol !== "http:") continue;
		if (isGrokEmbedderOrigin(url.origin)) return url.origin;
		if (isSandboxPreviewGuestHost(guestHostname) || isRemintPreviewPair(guestHostname, url.hostname)) return url.origin;
	} catch {}
	return null;
}
/**
* Guest side of the grok-web ↔ sandbox preview postMessage bridge.
*
* Activates only when this page is framed by an allowlisted Grok embedder.
* Top-level runs (download/export, local `npm run dev`, deployed sites) noop.
*/
var PREVIEW_BRIDGE_CHANNEL = "grok-preview-bridge";
var EnvelopeSchema = object({
	channel: literal(PREVIEW_BRIDGE_CHANNEL),
	version: number().int().positive(),
	type: string().min(1)
});
var HelloSchema = EnvelopeSchema.extend({ type: literal("hello") });
var NavigateSchema = EnvelopeSchema.extend({
	type: literal("navigate"),
	path: string().min(1)
});
var HistorySchema = EnvelopeSchema.extend({
	type: literal("history"),
	delta: union([literal(-1), literal(1)])
});
function isSafeBridgePath(path) {
	if (!path.startsWith("/") || path.startsWith("//") || path.includes("\\")) return false;
	try {
		return new URL(path, "https://preview.invalid").origin === "https://preview.invalid";
	} catch {
		return false;
	}
}
/**
* Install host↔guest messaging. Returns a dispose function.
* Noops (returns a no-op dispose) when not embedded under a Grok parent.
*/
function installPreviewHostBridge(options = {}) {
	if (typeof window === "undefined") return () => {};
	const ancestorOrigin = typeof location.ancestorOrigins !== "undefined" && location.ancestorOrigins.length > 0 ? location.ancestorOrigins[0] : null;
	const parentOrigin = resolveParentEmbedderOrigin(window.parent === window, document.referrer, ancestorOrigin, window.location.hostname);
	if (parentOrigin === null) return () => {};
	const ROOT_STATE_KEY = "__grokPreviewBridgeRoot";
	const originalPushState = window.history.pushState.bind(window.history);
	const originalReplaceState = window.history.replaceState.bind(window.history);
	const isAtHistoryRoot = () => {
		const state = window.history.state;
		return Boolean(state && typeof state === "object" && state[ROOT_STATE_KEY] === true);
	};
	try {
		const current = window.history.state;
		if (!(current !== null && typeof current === "object" && Object.prototype.hasOwnProperty.call(current, ROOT_STATE_KEY))) {
			const isRoot = window.history.length <= 1;
			originalReplaceState(current && typeof current === "object" ? {
				...current,
				[ROOT_STATE_KEY]: isRoot
			} : { [ROOT_STATE_KEY]: isRoot }, "", window.location.href);
		}
	} catch {}
	const post = (message) => {
		window.parent.postMessage(message, parentOrigin);
	};
	const reportLocation = () => {
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "location",
			path: window.location.pathname || "/",
			search: window.location.search,
			hash: window.location.hash
		});
	};
	const reportRoutes = () => {
		const paths = options.getRoutePaths?.() ?? [];
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "routes",
			paths
		});
	};
	const defaultNavigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		try {
			const url = new URL(path, window.location.origin);
			if (url.origin !== window.location.origin) return;
			const next = `${url.pathname}${url.search}${url.hash}`;
			window.history.pushState(window.history.state, "", next);
			window.dispatchEvent(new PopStateEvent("popstate", { state: window.history.state }));
		} catch {}
	};
	const navigate = (path) => {
		if (!isSafeBridgePath(path)) return;
		if (options.navigate) {
			options.navigate(path);
			return;
		}
		defaultNavigate(path);
	};
	const announce = () => {
		reportLocation();
		reportRoutes();
		post({
			channel: PREVIEW_BRIDGE_CHANNEL,
			version: 1,
			type: "ready"
		});
	};
	const onMessage = (event) => {
		if (event.source !== window.parent) return;
		if (event.origin !== parentOrigin) return;
		const envelope = EnvelopeSchema.safeParse(event.data);
		if (!envelope.success || envelope.data.version !== 1) return;
		if (envelope.data.type === "hello") {
			if (!HelloSchema.safeParse(event.data).success) return;
			announce();
			return;
		}
		if (envelope.data.type === "navigate") {
			const parsed = NavigateSchema.safeParse(event.data);
			if (!parsed.success) return;
			navigate(parsed.data.path);
			queueMicrotask(reportLocation);
			return;
		}
		if (envelope.data.type === "history") {
			const parsed = HistorySchema.safeParse(event.data);
			if (!parsed.success) return;
			if (parsed.data.delta === -1 && isAtHistoryRoot()) return;
			window.history.go(parsed.data.delta);
		}
	};
	const onPopState = () => {
		reportLocation();
	};
	const onHashChange = () => {
		reportLocation();
	};
	window.history.pushState = (data, unused, url) => {
		const next = data && typeof data === "object" ? {
			...data,
			[ROOT_STATE_KEY]: false
		} : data;
		originalPushState(next, unused, url);
		reportLocation();
	};
	window.history.replaceState = (data, unused, url) => {
		const next = isAtHistoryRoot() ? {
			...data && typeof data === "object" ? data : {},
			[ROOT_STATE_KEY]: true
		} : data;
		originalReplaceState(next, unused, url);
		reportLocation();
	};
	window.addEventListener("message", onMessage);
	window.addEventListener("popstate", onPopState);
	window.addEventListener("hashchange", onHashChange);
	announce();
	return () => {
		window.removeEventListener("message", onMessage);
		window.removeEventListener("popstate", onPopState);
		window.removeEventListener("hashchange", onHashChange);
		window.history.pushState = originalPushState;
		window.history.replaceState = originalReplaceState;
	};
}
/** Collect static path patterns from a TanStack route tree (best-effort). */
function collectRoutePathsFromTree(routeTree) {
	const paths = /* @__PURE__ */ new Set();
	const walk = (node) => {
		if (!node || typeof node !== "object") return;
		const record = node;
		const full = typeof record.fullPath === "string" ? record.fullPath : typeof record.path === "string" ? record.path : null;
		if (full !== null && full !== "") paths.add(full.startsWith("/") ? full : `/${full}`);
		else if (full === "") paths.add("/");
		const children = record.children;
		if (Array.isArray(children)) for (const child of children) walk(child);
		else if (children && typeof children === "object") for (const child of Object.values(children)) walk(child);
	};
	walk(routeTree);
	return [...paths];
}
/**
* Mount once in `__root.tsx` so the Grok preview chrome can drive navigation
* (and later receive registered routes). Noops when the app is not embedded.
*/
function PreviewHostBridge() {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		return installPreviewHostBridge({
			navigate: (path) => {
				router.history.push(path);
			},
			getRoutePaths: () => collectRoutePathsFromTree(router.routeTree)
		});
	}, [router]);
	return null;
}
var DB_NAME = "suresen-wb";
var DB_VERSION = 1;
function openDb() {
	return new Promise((resolve, reject) => {
		const req = indexedDB.open(DB_NAME, DB_VERSION);
		req.onupgradeneeded = () => {
			const db = req.result;
			if (!db.objectStoreNames.contains("projects")) db.createObjectStore("projects", { keyPath: "id" });
			if (!db.objectStoreNames.contains("media")) db.createObjectStore("media", { keyPath: "id" }).createIndex("byProject", "projectId", { unique: false });
		};
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error ?? /* @__PURE__ */ new Error("IndexedDB open failed"));
	});
}
function reqToPromise(req) {
	return new Promise((resolve, reject) => {
		req.onsuccess = () => resolve(req.result);
		req.onerror = () => reject(req.error ?? /* @__PURE__ */ new Error("IndexedDB request failed"));
	});
}
async function idbGetAllProjects() {
	return (await reqToPromise((await openDb()).transaction("projects", "readonly").objectStore("projects").getAll())).sort((a, b) => b.updatedAt - a.updatedAt);
}
async function idbPutProject(project) {
	await reqToPromise((await openDb()).transaction("projects", "readwrite").objectStore("projects").put(project));
}
async function idbDeleteProject(id) {
	const db = await openDb();
	const mediaTx = db.transaction("media", "readwrite");
	const media = await reqToPromise(mediaTx.objectStore("media").index("byProject").getAll(id));
	await Promise.all(media.map((m) => reqToPromise(mediaTx.objectStore("media").delete(m.id))));
	await reqToPromise(db.transaction("projects", "readwrite").objectStore("projects").delete(id));
}
async function idbGetAllMedia() {
	return await reqToPromise((await openDb()).transaction("media", "readonly").objectStore("media").getAll());
}
async function idbPutMedia(record) {
	await reqToPromise((await openDb()).transaction("media", "readwrite").objectStore("media").put(record));
}
async function idbDeleteMedia(id) {
	await reqToPromise((await openDb()).transaction("media", "readwrite").objectStore("media").delete(id));
}
async function idbGetProjectMedia(projectId) {
	return (await reqToPromise((await openDb()).transaction("media", "readonly").objectStore("media").index("byProject").getAll(projectId))).sort((a, b) => a.order - b.order);
}
var STATUS_LABEL = {
	draft: "Draft",
	preview_ready: "Preview Ready",
	exported: "Exported",
	client_approved: "Client Approved",
	archived: "Archived"
};
var ASSIGNMENT_LABEL = {
	hero_bg: "Hero background",
	about: "About section",
	gallery: "Gallery grid",
	special_banner: "Specials banner",
	unassigned: "Unassigned"
};
function defaultSections() {
	return {
		hero: true,
		about: true,
		services: true,
		gallery: true,
		contact: true
	};
}
function defaultContent(partial) {
	return {
		heroHeadline: "",
		heroSubheadline: "",
		ctaLabel: "Get in touch",
		aboutTitle: "About us",
		aboutText: "",
		servicesTitle: "What we offer",
		services: [
			{
				id: crypto.randomUUID(),
				title: "Service one",
				description: "Describe this offering."
			},
			{
				id: crypto.randomUUID(),
				title: "Service two",
				description: "Describe this offering."
			},
			{
				id: crypto.randomUUID(),
				title: "Service three",
				description: "Describe this offering."
			}
		],
		galleryTitle: "Events & moments",
		galleryIntro: "A look at recent events and highlights.",
		specialsTitle: "Current specials",
		contactTitle: "Contact",
		contactIntro: "Tell us what you need — we will get back to you shortly.",
		contactEmail: "",
		contactPhone: "",
		contactAddress: "",
		contactEndpoint: "",
		footerText: "",
		seoDescription: "",
		...partial
	};
}
function cn(...inputs) {
	return twMerge(clsx(inputs));
}
function uid() {
	return crypto.randomUUID();
}
function slugify(value) {
	return value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 48) || "site";
}
function formatWhen(ts) {
	return new Intl.DateTimeFormat("en-ZA", {
		day: "2-digit",
		month: "short",
		year: "numeric",
		hour: "2-digit",
		minute: "2-digit"
	}).format(ts);
}
function formatBytes(bytes) {
	if (bytes < 1024) return `${bytes} B`;
	if (bytes < 1048576) return `${(bytes / 1024).toFixed(1)} KB`;
	return `${(bytes / 1048576).toFixed(1)} MB`;
}
function hashString(input) {
	let h = 2166136261;
	for (let i = 0; i < input.length; i++) {
		h ^= input.charCodeAt(i);
		h = Math.imul(h, 16777619);
	}
	return h >>> 0;
}
function downloadBlob(blob, filename) {
	const url = URL.createObjectURL(blob);
	const a = document.createElement("a");
	a.href = url;
	a.download = filename;
	document.body.appendChild(a);
	a.click();
	a.remove();
	setTimeout(() => URL.revokeObjectURL(url), 1500);
}
function escapeHtml(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&#39;");
}
var FONTS = {
	playfair: pair("Playfair Display", "600;700", "Source Sans 3", "400;600"),
	cormorant: pair("Cormorant Garamond", "600;700", "Nunito", "400;600"),
	oswald: pair("Oswald", "500;600", "Barlow", "400;600"),
	fraunces: pair("Fraunces", "600;700", "Outfit", "400;600"),
	bebas: pair("Bebas Neue", "400", "Karla", "400;600"),
	libre: pair("Libre Baskerville", "400;700", "Work Sans", "400;600"),
	syne: pair("Syne", "600;700;800", "DM Sans", "400;500"),
	cinzel: pair("Cinzel", "600;700", "Lato", "400;700"),
	archivo: pair("Archivo", "600;700", "Manrope", "400;600"),
	instrument: pair("Instrument Serif", "400", "Figtree", "400;600")
};
function pair(heading, headingWeights, body, bodyWeights) {
	const families = `${encodeURIComponent(heading)}:wght@${headingWeights}&family=${encodeURIComponent(body)}:wght@${bodyWeights}`;
	return {
		heading: `'${heading}', Georgia, serif`,
		headingWeights,
		body: `'${body}', 'Segoe UI', sans-serif`,
		bodyWeights,
		href: `https://fonts.googleapis.com/css2?family=${families}&display=swap`
	};
}
var PRESETS = [
	{
		id: "harbor",
		name: "Harbor",
		keywords: [
			"marina",
			"water",
			"coast",
			"ocean",
			"lake",
			"tourism",
			"boat",
			"vaal",
			"beach",
			"navy"
		],
		colors: {
			bg: "#f4efe6",
			surface: "#ffffff",
			text: "#132033",
			muted: "#5c6b7a",
			primary: "#1c4e6a",
			secondary: "#c9a36a",
			accent: "#2f6f8f",
			headerBg: "#132033",
			heroOverlay: "rgba(12, 28, 44, 0.55)",
			footerBg: "#132033"
		},
		fonts: [
			FONTS.libre,
			FONTS.playfair,
			FONTS.archivo
		],
		radius: [
			2,
			8,
			16
		]
	},
	{
		id: "atelier",
		name: "Atelier",
		keywords: [
			"spa",
			"wellness",
			"beauty",
			"salon",
			"luxury",
			"massage",
			"blush",
			"elegant",
			"soft"
		],
		colors: {
			bg: "#f7f1ea",
			surface: "#fffdf9",
			text: "#3b2a28",
			muted: "#8a726c",
			primary: "#9a5b52",
			secondary: "#d4b48c",
			accent: "#c9897a",
			headerBg: "#3b2a28",
			heroOverlay: "rgba(59, 42, 40, 0.42)",
			footerBg: "#3b2a28"
		},
		fonts: [
			FONTS.cormorant,
			FONTS.cinzel,
			FONTS.instrument
		],
		radius: [
			0,
			12,
			24
		],
		dropcap: true,
		headingTracking: "0.18em",
		uppercaseHeadings: true
	},
	{
		id: "forge",
		name: "Forge",
		keywords: [
			"build",
			"steel",
			"construction",
			"industrial",
			"wood",
			"solar",
			"workshop",
			"contractor"
		],
		colors: {
			bg: "#111111",
			surface: "#1b1b1b",
			text: "#f3f1ec",
			muted: "#b3aea4",
			primary: "#e07a2f",
			secondary: "#8a8f96",
			accent: "#f0c27a",
			headerBg: "#0a0a0a",
			heroOverlay: "rgba(8, 8, 8, 0.55)",
			footerBg: "#0a0a0a"
		},
		fonts: [
			FONTS.oswald,
			FONTS.bebas,
			FONTS.syne
		],
		radius: [0, 4],
		uppercaseHeadings: true,
		headingTracking: "0.12em",
		grain: true
	},
	{
		id: "canopy",
		name: "Canopy",
		keywords: [
			"farm",
			"organic",
			"garden",
			"green",
			"plant",
			"nature",
			"rustic",
			"earth",
			"fresh"
		],
		colors: {
			bg: "#f3efe4",
			surface: "#fffcf5",
			text: "#243226",
			muted: "#66725f",
			primary: "#3f6b46",
			secondary: "#c4a574",
			accent: "#6d8f62",
			headerBg: "#243226",
			heroOverlay: "rgba(36, 50, 38, 0.45)",
			footerBg: "#243226"
		},
		fonts: [
			FONTS.fraunces,
			FONTS.libre,
			FONTS.instrument
		],
		radius: [6, 14],
		dropcap: true
	},
	{
		id: "lumen",
		name: "Lumen",
		keywords: [
			"fashion",
			"boutique",
			"editorial",
			"modern",
			"minimal",
			"studio",
			"black",
			"gallery"
		],
		colors: {
			bg: "#fafafa",
			surface: "#ffffff",
			text: "#111111",
			muted: "#6b6b6b",
			primary: "#111111",
			secondary: "#c4a484",
			accent: "#b42318",
			headerBg: "#111111",
			heroOverlay: "rgba(10, 10, 10, 0.4)",
			footerBg: "#111111"
		},
		fonts: [
			FONTS.syne,
			FONTS.archivo,
			FONTS.bebas
		],
		radius: [0, 2],
		uppercaseHeadings: true,
		headingTracking: "0.16em"
	},
	{
		id: "hearth",
		name: "Hearth",
		keywords: [
			"restaurant",
			"cafe",
			"food",
			"coffee",
			"kitchen",
			"bistro",
			"wine",
			"bakery",
			"stasie"
		],
		colors: {
			bg: "#f6efe6",
			surface: "#fffaf3",
			text: "#2c1b12",
			muted: "#7a5c4a",
			primary: "#8b3a1d",
			secondary: "#c9a36a",
			accent: "#d9783a",
			headerBg: "#2c1b12",
			heroOverlay: "rgba(44, 27, 18, 0.5)",
			footerBg: "#2c1b12"
		},
		fonts: [
			FONTS.playfair,
			FONTS.instrument,
			FONTS.cormorant
		],
		radius: [4, 12],
		dropcap: true
	},
	{
		id: "pulse",
		name: "Pulse",
		keywords: [
			"clinic",
			"medical",
			"health",
			"dentist",
			"care",
			"professional",
			"trust",
			"clean"
		],
		colors: {
			bg: "#f5f8fa",
			surface: "#ffffff",
			text: "#1c2b33",
			muted: "#5e717c",
			primary: "#1b7a8f",
			secondary: "#94c6d0",
			accent: "#0e5c6d",
			headerBg: "#14323c",
			heroOverlay: "rgba(20, 50, 60, 0.45)",
			footerBg: "#14323c"
		},
		fonts: [
			FONTS.archivo,
			FONTS.playfair,
			FONTS.fraunces
		],
		radius: [8, 16]
	},
	{
		id: "paw",
		name: "Paw",
		keywords: [
			"pet",
			"dog",
			"cat",
			"groom",
			"animal",
			"purr",
			"pamper",
			"vet",
			"friendly"
		],
		colors: {
			bg: "#fff6ef",
			surface: "#ffffff",
			text: "#3a2a24",
			muted: "#8b6e62",
			primary: "#d1654a",
			secondary: "#f0c7a8",
			accent: "#7a9e7e",
			headerBg: "#3a2a24",
			heroOverlay: "rgba(58, 42, 36, 0.38)",
			footerBg: "#3a2a24"
		},
		fonts: [
			FONTS.fraunces,
			FONTS.cormorant,
			FONTS.instrument
		],
		radius: [16, 22]
	},
	{
		id: "summit",
		name: "Summit",
		keywords: [
			"corporate",
			"consult",
			"business",
			"office",
			"finance",
			"legal",
			"agency"
		],
		colors: {
			bg: "#eef2f6",
			surface: "#ffffff",
			text: "#152033",
			muted: "#5b6b80",
			primary: "#1e4e8c",
			secondary: "#9aa8b8",
			accent: "#c9a227",
			headerBg: "#152033",
			heroOverlay: "rgba(15, 28, 48, 0.55)",
			footerBg: "#152033"
		},
		fonts: [
			FONTS.archivo,
			FONTS.syne,
			FONTS.libre
		],
		radius: [6, 10]
	},
	{
		id: "nocturne",
		name: "Nocturne",
		keywords: [
			"night",
			"event",
			"gold",
			"premium",
			"club",
			"wedding",
			"evening",
			"glam"
		],
		colors: {
			bg: "#120c18",
			surface: "#1c1426",
			text: "#f7f1e4",
			muted: "#b9a8c9",
			primary: "#d4af67",
			secondary: "#7a4ead",
			accent: "#e8d5a3",
			headerBg: "#0b0710",
			heroOverlay: "rgba(10, 6, 16, 0.55)",
			footerBg: "#0b0710"
		},
		fonts: [
			FONTS.cinzel,
			FONTS.playfair,
			FONTS.bebas
		],
		radius: [2, 10],
		uppercaseHeadings: true,
		headingTracking: "0.2em",
		grain: true
	}
];
var HERO = [
	"overlay",
	"split",
	"stacked",
	"minimal"
];
var GALLERY = [
	"grid",
	"masonry",
	"carousel"
];
var SERVICES = [
	"cards",
	"list",
	"bento"
];
var NAV$1 = ["solid", "transparent"];
var BUTTON = [
	"filled",
	"outline",
	"pill"
];
var FRAME = [
	"none",
	"shadow",
	"polaroid"
];
function resolveDesign(project) {
	const corpus = `${project.lookAndFeel} ${project.websiteTitle} ${project.customerName}`.toLowerCase();
	const scored = PRESETS.map((preset) => {
		return {
			preset,
			hits: preset.keywords.reduce((n, k) => n + (corpus.includes(k) ? 2 : 0), 0)
		};
	}).sort((a, b) => b.hits - a.hits);
	const h = hashString(project.designSeed + project.slug + project.lookAndFeel);
	const top = scored[0];
	const preset = top && top.hits > 0 ? top.preset : PRESETS[h % PRESETS.length];
	const fonts = preset.fonts[h % preset.fonts.length];
	const radius = preset.radius[(h >>> 3) % preset.radius.length];
	let colors = { ...preset.colors };
	if (project.paletteMode === "custom" && project.palette) colors = {
		...colors,
		...project.palette,
		headerBg: project.palette.bg,
		footerBg: project.palette.bg,
		heroOverlay: "rgba(0,0,0,0.45)"
	};
	return {
		themeId: preset.id,
		themeName: preset.name,
		fonts,
		colors,
		hero: HERO[h % HERO.length],
		gallery: GALLERY[(h >>> 5) % GALLERY.length],
		services: SERVICES[(h >>> 8) % SERVICES.length],
		nav: NAV$1[(h >>> 11) % NAV$1.length],
		button: BUTTON[(h >>> 13) % BUTTON.length],
		radius,
		uppercaseHeadings: Boolean(preset.uppercaseHeadings) || (h >>> 17) % 5 === 0,
		headingTracking: preset.headingTracking ?? ((h >>> 19) % 2 === 0 ? "0.04em" : "0"),
		grain: Boolean(preset.grain) || (h >>> 21) % 4 === 0,
		dropcap: Boolean(preset.dropcap),
		imageFrame: FRAME[(h >>> 23) % FRAME.length],
		accentLine: (h >>> 25) % 2 === 0
	};
}
function designThumbnail(design, title) {
	const c = design.colors;
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
    <rect width="640" height="360" fill="${c.bg}"/>
    <rect width="640" height="44" fill="${c.headerBg}"/>
    <rect x="24" y="16" width="90" height="12" rx="2" fill="${c.primary}"/>
    <rect x="430" y="16" width="50" height="8" rx="2" fill="#ffffff55"/>
    <rect x="490" y="16" width="50" height="8" rx="2" fill="#ffffff55"/>
    <rect x="550" y="16" width="60" height="8" rx="2" fill="${c.accent}"/>
    <rect x="0" y="44" width="640" height="160" fill="${c.primary}"/>
    <rect x="0" y="44" width="640" height="160" fill="${c.heroOverlay}"/>
    <text x="320" y="130" text-anchor="middle" fill="#fff" font-size="22" font-family="Georgia, serif">${escapeXml(title.slice(0, 28))}</text>
    <rect x="270" y="148" width="100" height="22" rx="${Math.min(design.radius, 11)}" fill="${c.accent}"/>
    <rect x="32" y="224" width="180" height="100" rx="${design.radius}" fill="${c.surface}"/>
    <rect x="230" y="224" width="180" height="100" rx="${design.radius}" fill="${c.surface}"/>
    <rect x="428" y="224" width="180" height="100" rx="${design.radius}" fill="${c.surface}"/>
    <rect x="48" y="244" width="100" height="8" fill="${c.primary}"/>
    <rect x="246" y="244" width="100" height="8" fill="${c.primary}"/>
    <rect x="444" y="244" width="100" height="8" fill="${c.primary}"/>
  </svg>`;
	return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}
function escapeXml(value) {
	return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}
function svgBlob(svg) {
	return new Blob([svg], { type: "image/svg+xml" });
}
function scene(bg, shapes, label) {
	const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
    <rect width="1600" height="900" fill="${bg}"/>
    ${shapes}
    <text x="80" y="820" fill="#ffffffcc" font-size="42" font-family="Georgia, serif">${label}</text>
  </svg>`;
	return {
		blob: svgBlob(svg),
		thumb: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`
	};
}
async function seedIfEmpty() {
	if ((await idbGetAllProjects()).length > 0) return;
	const now = Date.now();
	const purr = makeProject({
		id: "sample-purr",
		customerName: "Purr & Pamper",
		slug: "purr-and-pamper",
		websiteTitle: "Purr & Pamper",
		lookAndFeel: "Warm, friendly pet spa. Soft blush and cream, rounded corners, inviting and gentle. Boutique grooming salon for cats and dogs in Centurion — elegant but playful, never clinical.",
		createdAt: now - 5184e5,
		updatedAt: now - 36e5,
		status: "preview_ready",
		content: defaultContent({
			heroHeadline: "Where tails tell the story.",
			heroSubheadline: "Premium grooming and spa days for the animals who run the house.",
			ctaLabel: "Book a pamper day",
			aboutTitle: "A quieter kind of spa",
			aboutText: "Purr & Pamper is a tailored digital storefront for premium pet care. We keep appointments unhurried, products considered, and every animal treated as a regular — not a slot in a diary.\n\nFrom first brush-out to the ribbon on the way home, the room stays calm, scented lightly, and run by people who actually like the job.",
			servicesTitle: "The menu",
			services: [
				{
					id: "s1",
					title: "Full groom",
					description: "Bath, dry, clip or scissor finish, nails, ears, and a slow brush-out."
				},
				{
					id: "s2",
					title: "Cat spa",
					description: "Lion cuts, sanitary trims, and handling that does not rush a nervous cat."
				},
				{
					id: "s3",
					title: "Day pamper",
					description: "A half-day stay with a tidy-up, treat, and photo to send home."
				}
			],
			galleryTitle: "In the studio",
			galleryIntro: "Recent grooms, birthday visits, and weekend specials.",
			specialsTitle: "This month",
			contactTitle: "Come say hello",
			contactIntro: "Tell us the breed, the temperament, and what you want done. We will reply with a time.",
			contactEmail: "hello@purrandpamper.co.za",
			contactPhone: "+27 12 000 0000",
			contactAddress: "Centurion, Gauteng",
			footerText: "© 2026 Purr & Pamper. Grooming with patience.",
			seoDescription: "Premium pet grooming and spa in Centurion. Calm, considered care for cats and dogs."
		})
	});
	const stasie = makeProject({
		id: "sample-stasie",
		customerName: "Die Stasie Vaal Marina",
		slug: "die-stasie-vaal-marina",
		websiteTitle: "Die Stasie",
		lookAndFeel: "Lakeside restaurant at Vaal Marina. Coastal navy and sand, warm wood, sunset photography, tourism weekend traffic. Inviting food-and-drink establishment with a marina atmosphere, not a nightclub.",
		createdAt: now - 10368e5,
		updatedAt: now - 864e5,
		status: "exported",
		lastExportedAt: now - 864e5,
		content: defaultContent({
			heroHeadline: "A table by the water.",
			heroSubheadline: "Kitchen, deck, and dam light — Vaal Marina’s weekend address.",
			ctaLabel: "Reserve a table",
			aboutTitle: "On the dam",
			aboutText: "Die Stasie is a high-visibility lakeside room built for Friday arrivals and slow Sundays. We plate honest food, keep the deck open when the weather allows, and treat the Vaal as the reason people drive out — not a backdrop.\n\nCome for lunch after the boat, or stay through sunset when the water goes copper.",
			servicesTitle: "On the menu",
			services: [
				{
					id: "s1",
					title: "Day deck",
					description: "Breakfast through late lunch, shade, and a view of the slipway."
				},
				{
					id: "s2",
					title: "Weekend kitchen",
					description: "Seasonal plates, fire-side specials, and a short, serious wine list."
				},
				{
					id: "s3",
					title: "Private tables",
					description: "Birthdays and small functions booked off the main floor."
				}
			],
			galleryTitle: "Events on the dam",
			galleryIntro: "Live sets, holiday markets, and the long table nights.",
			specialsTitle: "This weekend",
			contactTitle: "Book in",
			contactIntro: "Weekends fill early. Send the date, the count, and whether you want the deck.",
			contactEmail: "bookings@diestasievm.co.za",
			contactPhone: "+27 16 000 0000",
			contactAddress: "Vaal Marina, Gauteng",
			footerText: "© 2026 Die Stasie Vaal Marina.",
			seoDescription: "Die Stasie — lakeside restaurant and deck at Vaal Marina. Book a table for the weekend."
		}),
		exportLog: [{
			id: "e1",
			createdAt: now - 864e5,
			filename: "die-stasie-vaal-marina-website.zip",
			note: "First live export"
		}]
	});
	const camel = makeProject({
		id: "sample-camelman",
		customerName: "Camelman Building Projects",
		slug: "camelman-building-projects",
		websiteTitle: "Camelman",
		lookAndFeel: "Industrial construction catalog. Charcoal, steel, amber highlights. Structural steel, custom woodwork, and solar installations. Highly animated, confident, contractor-grade — not corporate-soft.",
		createdAt: now - 2592e5,
		updatedAt: now - 72e5,
		status: "draft",
		content: defaultContent({
			heroHeadline: "Structure, timber, sun.",
			heroSubheadline: "Steel frames, custom woodwork, and solar — built to be used hard.",
			ctaLabel: "Request a site visit",
			aboutTitle: "How we build",
			aboutText: "Camelman is a responsive catalog for core structural and design operations. We fabricate, install, and finish — steel that holds, joinery that lasts, and solar that earns its keep on South African roofs.\n\nIf you can point at it on a drawing, we can talk about making it.",
			servicesTitle: "Operations",
			services: [
				{
					id: "s1",
					title: "Structural steel",
					description: "Frames, mezzanines, staircases, and on-site installation."
				},
				{
					id: "s2",
					title: "Custom woodwork",
					description: "Doors, decks, built-ins, and joinery specified to the millimetre."
				},
				{
					id: "s3",
					title: "Solar installs",
					description: "Roof surveys, arrays, and tidy electrical integration."
				}
			],
			galleryTitle: "Sites & installs",
			galleryIntro: "Recent frames, timber, and arrays.",
			specialsTitle: "Capacity this quarter",
			contactTitle: "Start a job",
			contactIntro: "Send the suburb, a sketch or photo, and the problem you need solved.",
			contactEmail: "jobs@camelman.co.za",
			contactPhone: "+27 82 000 0000",
			contactAddress: "Gauteng",
			footerText: "© 2026 Camelman Building Projects.",
			seoDescription: "Camelman Building Projects — structural steel, custom woodwork, and solar installation."
		})
	});
	purr.thumbnail = designThumbnail(resolveDesign(purr), purr.websiteTitle);
	stasie.thumbnail = designThumbnail(resolveDesign(stasie), stasie.websiteTitle);
	camel.thumbnail = designThumbnail(resolveDesign(camel), camel.websiteTitle);
	stasie.clientApproved = true;
	stasie.status = "client_approved";
	await idbPutProject(purr);
	await idbPutProject(stasie);
	await idbPutProject(camel);
	const media = [
		img(purr.id, "hero_bg", "event", "Studio light", warmStudio(), 0),
		img(purr.id, "gallery", "event", "Birthday groom", petWash(), 1),
		img(purr.id, "gallery", "event", "Cat spa day", catSpa(), 2),
		img(purr.id, "special_banner", "special", "Winter coat tidy", ribbon(), 3),
		img(purr.id, "about", "event", "The room", warmStudio(), 4),
		img(stasie.id, "hero_bg", "event", "Deck at dusk", marinaDusk(), 0),
		img(stasie.id, "gallery", "event", "Sunday long table", tableSet(), 1),
		img(stasie.id, "gallery", "event", "Live on the deck", liveSet(), 2),
		img(stasie.id, "special_banner", "special", "Sunset menu", sunsetPlate(), 3),
		img(camel.id, "hero_bg", "event", "Steel frame", steel(), 0),
		img(camel.id, "gallery", "event", "Timber stair", timber(), 1),
		img(camel.id, "gallery", "event", "Roof array", solar(), 2),
		img(camel.id, "special_banner", "special", "Q3 steel slots", steel(), 3)
	];
	for (const record of media) await idbPutMedia(record);
}
function makeProject(partial) {
	return {
		paletteMode: "ai",
		sections: defaultSections(),
		designSeed: partial.id,
		sample: true,
		clientApproved: false,
		changeRequests: [],
		versions: [],
		exportLog: [],
		...partial
	};
}
function img(projectId, assignment, kind, name, asset, order) {
	return {
		id: crypto.randomUUID(),
		projectId,
		kind,
		type: "image",
		name: `${name}.svg`,
		mime: "image/svg+xml",
		assignment,
		order,
		createdAt: Date.now(),
		size: asset.blob.size,
		blob: asset.blob,
		thumb: asset.thumb
	};
}
function warmStudio() {
	return scene("#d9b39a", `<circle cx="1280" cy="180" r="220" fill="#f0d3b8"/>
     <rect x="180" y="280" width="720" height="420" rx="40" fill="#f7efe6"/>
     <ellipse cx="520" cy="620" rx="160" ry="70" fill="#c9897a"/>
     <circle cx="470" cy="470" r="54" fill="#3a2a24"/>
     <circle cx="570" cy="470" r="54" fill="#3a2a24"/>`, "Studio");
}
function petWash() {
	return scene("#7a9e7e", `<rect x="200" y="240" width="900" height="480" rx="28" fill="#efe7dc"/>
     <circle cx="620" cy="480" r="140" fill="#d1654a"/>
     <circle cx="560" cy="430" r="28" fill="#3a2a24"/>
     <circle cx="680" cy="430" r="28" fill="#3a2a24"/>`, "Groom");
}
function catSpa() {
	return scene("#c9897a", `<rect x="260" y="200" width="1080" height="560" rx="8" fill="#f7efe6"/>
     <ellipse cx="800" cy="560" rx="220" ry="90" fill="#3a2a24"/>
     <circle cx="720" cy="420" r="70" fill="#3a2a24"/>
     <polygon points="660,360 720,300 780,360" fill="#3a2a24"/>
     <polygon points="780,360 840,300 900,360" fill="#3a2a24"/>`, "Cat spa");
}
function ribbon() {
	return scene("#f0c7a8", `<rect x="500" y="220" width="600" height="460" rx="20" fill="#fff"/>
     <path d="M800 300 q80 80 0 200 q-80-80 0-200" fill="#d1654a"/>
     <circle cx="800" cy="300" r="36" fill="#7a9e7e"/>`, "Special");
}
function marinaDusk() {
	return scene("#1c4e6a", `<rect y="520" width="1600" height="380" fill="#132033"/>
     <rect y="500" width="1600" height="40" fill="#c9a36a"/>
     <polygon points="0,520 400,300 800,520" fill="#2f6f8f"/>
     <rect x="980" y="340" width="280" height="180" fill="#f4efe6"/>
     <rect x="1020" y="380" width="80" height="60" fill="#1c4e6a"/>`, "Vaal Marina");
}
function tableSet() {
	return scene("#8b3a1d", `<rect x="120" y="360" width="1360" height="280" rx="8" fill="#2c1b12"/>
     <ellipse cx="400" cy="420" rx="70" ry="28" fill="#f6efe6"/>
     <ellipse cx="700" cy="420" rx="70" ry="28" fill="#f6efe6"/>
     <ellipse cx="1000" cy="420" rx="70" ry="28" fill="#f6efe6"/>
     <ellipse cx="1300" cy="420" rx="70" ry="28" fill="#f6efe6"/>`, "Long table");
}
function liveSet() {
	return scene("#132033", `<circle cx="800" cy="420" r="180" fill="#c9a36a"/>
     <rect x="700" y="500" width="200" height="220" fill="#1c4e6a"/>
     <rect x="200" y="700" width="1200" height="40" fill="#2f6f8f"/>`, "Live set");
}
function sunsetPlate() {
	return scene("#d9783a", `<circle cx="800" cy="420" r="240" fill="#f6efe6"/>
     <circle cx="800" cy="420" r="140" fill="#8b3a1d"/>
     <circle cx="800" cy="420" r="40" fill="#c9a36a"/>`, "Sunset menu");
}
function steel() {
	return scene("#1b1b1b", `<rect x="180" y="160" width="40" height="620" fill="#8a8f96"/>
     <rect x="1380" y="160" width="40" height="620" fill="#8a8f96"/>
     <rect x="180" y="160" width="1240" height="36" fill="#e07a2f"/>
     <rect x="180" y="420" width="1240" height="24" fill="#8a8f96"/>
     <rect x="420" y="196" width="24" height="560" fill="#f0c27a"/>
     <rect x="1160" y="196" width="24" height="560" fill="#f0c27a"/>`, "Steel");
}
function timber() {
	return scene("#2a2118", `<rect x="240" y="200" width="1120" height="80" fill="#c4a574"/>
     <rect x="320" y="280" width="960" height="80" fill="#a9844f"/>
     <rect x="400" y="360" width="800" height="80" fill="#c4a574"/>
     <rect x="480" y="440" width="640" height="80" fill="#a9844f"/>
     <rect x="560" y="520" width="480" height="80" fill="#c4a574"/>`, "Timber");
}
function solar() {
	return scene("#243226", `<polygon points="200,700 800,220 1400,700" fill="#3f6b46"/>
     <rect x="520" y="360" width="560" height="280" transform="rotate(-18 800 500)" fill="#1a1a1a"/>
     <rect x="540" y="380" width="520" height="240" transform="rotate(-18 800 500)" fill="#6d8f62"/>`, "Solar");
}
function toMeta(record) {
	const { blob: _blob, ...meta } = record;
	return meta;
}
var useAppStore = create((set, get) => ({
	ready: false,
	projects: [],
	media: [],
	hydrate: async () => {
		try {
			if (typeof indexedDB === "undefined") {
				set({ ready: true });
				return;
			}
			await seedIfEmpty();
			const [projects, records] = await Promise.all([idbGetAllProjects(), idbGetAllMedia()]);
			set({
				ready: true,
				projects,
				media: records.map(toMeta)
			});
		} catch (err) {
			console.error("[suresen-wb] hydrate failed", err);
			set({ ready: true });
		}
	},
	saveProject: async (project) => {
		await idbPutProject(project);
		set({ projects: [project, ...get().projects.filter((p) => p.id !== project.id)].sort((a, b) => b.updatedAt - a.updatedAt) });
	},
	removeProject: async (id) => {
		await idbDeleteProject(id);
		set({
			projects: get().projects.filter((p) => p.id !== id),
			media: get().media.filter((m) => m.projectId !== id)
		});
	},
	duplicateProject: async (id) => {
		const source = get().projects.find((p) => p.id === id);
		if (!source) return;
		const now = Date.now();
		const copy = {
			...source,
			id: crypto.randomUUID(),
			customerName: `${source.customerName} (copy)`,
			slug: `${source.slug}-copy`,
			status: "draft",
			clientApproved: false,
			sample: false,
			createdAt: now,
			updatedAt: now,
			lastExportedAt: void 0,
			exportLog: [],
			versions: [],
			changeRequests: [],
			designSeed: crypto.randomUUID()
		};
		await idbPutProject(copy);
		const records = await idbGetProjectMedia(id);
		for (const record of records) await idbPutMedia({
			...record,
			id: crypto.randomUUID(),
			projectId: copy.id,
			createdAt: now
		});
		const media = await idbGetAllMedia();
		set({
			projects: [copy, ...get().projects].sort((a, b) => b.updatedAt - a.updatedAt),
			media: media.map(toMeta)
		});
		return copy;
	},
	saveMedia: async (record) => {
		await idbPutMedia(record);
		set({ media: [toMeta(record), ...get().media.filter((m) => m.id !== record.id)].sort((a, b) => a.order - b.order) });
	},
	removeMedia: async (id) => {
		await idbDeleteMedia(id);
		set({ media: get().media.filter((m) => m.id !== id) });
	},
	loadProjectMedia: async (projectId) => idbGetProjectMedia(projectId)
}));
function Shortcuts() {
	const [open, setOpen] = (0, import_react.useState)(false);
	const navigate = useNavigate();
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	(0, import_react.useEffect)(() => {
		function onKey(e) {
			const target = e.target;
			const typing = target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.tagName === "SELECT" || target.isContentEditable);
			if (e.key === "?" && !typing) {
				e.preventDefault();
				setOpen((v) => !v);
				return;
			}
			if (e.key === "Escape") {
				setOpen(false);
				return;
			}
			if (typing) return;
			if (e.key === "n") {
				e.preventDefault();
				navigate({ to: "/new" });
			}
			if (e.key === "h") {
				e.preventDefault();
				navigate({ to: "/" });
			}
			if (e.key === "v") {
				e.preventDefault();
				navigate({ to: "/vault" });
			}
			if (e.key === "/" && pathname === "/") {
				e.preventDefault();
				document.getElementById("project-search")?.focus();
			}
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [navigate, pathname]);
	if (!open) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-50 grid place-items-center bg-black/70 p-4",
		onClick: () => setOpen(false),
		role: "dialog",
		"aria-label": "Keyboard shortcuts",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "panel w-full max-w-md p-6",
			onClick: (e) => e.stopPropagation(),
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "mb-4 font-mono text-neon-cyan",
				children: "./keyboard_map"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
				className: "space-y-2 font-mono text-sm text-muted",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "n",
						label: "New project"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "h",
						label: "Home / dashboard"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "v",
						label: "Media vault"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "/",
						label: "Focus project search"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "⌘S",
						label: "Save project (editor)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "⌘↵",
						label: "Generate website (editor)"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Row, {
						k: "?",
						label: "Toggle this map"
					})
				]
			})]
		})
	});
}
function Row({ k, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
		className: "flex items-center justify-between gap-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("kbd", {
			className: "rounded-sm border border-line bg-bg px-2 py-0.5 text-neon-green",
			children: k
		})]
	});
}
var STEPS = [
	{
		title: "./welcome",
		body: "This is the SureSen Website Builder — an internal console for spinning up one-page customer sites, previewing them, and exporting a hosting-ready ZIP."
	},
	{
		title: "./projects",
		body: "Every customer gets a project. Search, filter by status, duplicate, archive, or export from the dashboard cards."
	},
	{
		title: "./media_vault",
		body: "Drop photos and videos into the customer vault. Classify each as Event or Special, then pin it to Hero, Gallery, About, or the Specials banner."
	},
	{
		title: "./generate",
		body: "Describe the look and feel — the engine picks layout, type, and colour. Generate, request changes, mark client approved, then download the ZIP."
	}
];
var KEY = "suresen-wb-tour";
function Tour() {
	const [step, setStep] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		if (typeof window === "undefined") return;
		if (!localStorage.getItem(KEY)) setStep(0);
	}, []);
	if (step === null) return null;
	const current = STEPS[step];
	if (!current) return null;
	function finish() {
		localStorage.setItem(KEY, "1");
		setStep(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "fixed inset-0 z-[80] grid place-items-end bg-black/55 p-4 md:place-items-center",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "panel w-full max-w-lg p-6",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "label",
					children: [
						"first run · ",
						step + 1,
						"/",
						STEPS.length
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "mb-3 font-mono text-xl text-neon-cyan",
					children: current.title
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mb-6 text-muted",
					children: current.body
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-ghost",
						onClick: finish,
						children: "Skip"
					}), step < STEPS.length - 1 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-neon",
						onClick: () => setStep(step + 1),
						children: "Next"
					}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "btn-neon",
						onClick: finish,
						children: "Enter console"
					})]
				})
			]
		})
	});
}
function Typewriter({ phrases, loop = true }) {
	const [text, setText] = (0, import_react.useState)("");
	const [index, setIndex] = (0, import_react.useState)(0);
	const [deleting, setDeleting] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const phrase = phrases[index % phrases.length] ?? "";
		if (!loop && index >= phrases.length - 1 && text === phrase && !deleting) return;
		let delay = deleting ? 36 : 72;
		if (!deleting && text === phrase) delay = 1800;
		if (deleting && text === "") delay = 400;
		const t = window.setTimeout(() => {
			if (!deleting && text === phrase) {
				if (loop) setDeleting(true);
				return;
			}
			if (deleting && text === "") {
				setDeleting(false);
				setIndex((i) => i + 1);
				return;
			}
			const next = deleting ? phrase.slice(0, text.length - 1) : phrase.slice(0, text.length + 1);
			setText(next);
		}, delay);
		return () => window.clearTimeout(t);
	}, [
		text,
		deleting,
		index,
		phrases,
		loop
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [text, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "ml-0.5 text-neon-pink",
		style: { animation: "blink 0.7s infinite" },
		children: "|"
	})] });
}
var NAV = [
	{
		to: "/",
		label: "./Home",
		hash: void 0
	},
	{
		to: "/",
		label: "./Projects",
		hash: "projects"
	},
	{
		to: "/new",
		label: "./New Project",
		hash: void 0
	},
	{
		to: "/vault",
		label: "./Media Vault",
		hash: void 0
	}
];
function AppShell({ children }) {
	const hydrate = useAppStore((s) => s.hydrate);
	const ready = useAppStore((s) => s.ready);
	const pathname = useRouterState({ select: (s) => s.location.pathname });
	const [open, setOpen] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		hydrate();
	}, [hydrate]);
	(0, import_react.useEffect)(() => {
		setOpen(false);
	}, [pathname]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen text-fg",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "relative sticky top-0 z-40 flex items-center justify-between overflow-x-clip border-b-2 border-neon-purple bg-bg/95 px-[5%] py-3 shadow-[0_0_20px_rgba(157,78,221,0.5)] backdrop-blur-md",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
						to: "/",
						className: "relative z-10 flex h-11 min-w-0 items-center gap-2 no-underline",
						"aria-label": "SureSen home",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "text-lg font-extrabold tracking-[0.18em] text-fg md:hidden",
							style: { textShadow: "0 0 10px var(--color-neon-cyan)" },
							children: "SURESEN"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
							src: "/brand/newlogovideo.mp4",
							autoPlay: true,
							loop: true,
							muted: true,
							playsInline: true,
							preload: "metadata",
							className: "hidden h-11 w-32 object-contain object-left md:block",
							style: { filter: "drop-shadow(0 0 10px var(--color-neon-cyan))" }
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						className: "z-50 flex h-11 w-11 flex-col items-center justify-center gap-1.5 md:hidden",
						"aria-label": "Menu",
						onClick: () => setOpen((v) => !v),
						children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "size-6 text-neon-pink" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block h-[3px] w-8 bg-neon-cyan shadow-[0_0_8px_var(--color-neon-cyan)]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block h-[3px] w-8 bg-neon-cyan shadow-[0_0_8px_var(--color-neon-cyan)]" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "block h-[3px] w-8 bg-neon-cyan shadow-[0_0_8px_var(--color-neon-cyan)]" })
						] })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: open ? "absolute top-full left-0 flex w-full flex-col items-center gap-1 border-b-2 border-neon-pink bg-bg/98 py-4 shadow-[0_15px_25px_rgba(255,0,127,0.4)]" : "hidden items-center gap-3 md:flex",
						children: NAV.map((item) => {
							const active = item.to === "/" && item.label === "./Home" && pathname === "/" || item.to === "/new" && pathname === "/new" || item.to === "/vault" && pathname === "/vault" || item.label === "./Projects" && pathname.startsWith("/projects");
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
								to: item.to,
								hash: item.hash,
								className: active ? "nav-link nav-link-active" : "nav-link",
								children: item.label
							}, item.label);
						})
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
				className: "mx-auto w-full max-w-[1180px] px-4 py-8 md:px-6 md:py-10",
				children: ready ? children : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Boot, {})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
				className: "mt-16 border-t border-line px-4 py-10 text-center text-sm text-muted",
				children: [
					"© ",
					(/* @__PURE__ */ new Date()).getFullYear(),
					" SureSen Business Services · Internal Website Builder"
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
				theme: "dark",
				position: "bottom-right",
				toastOptions: { style: {
					background: "#0c0524",
					border: "1px solid #2c0e4d",
					color: "#fff",
					fontFamily: "Courier New, monospace"
				} }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Shortcuts, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Tour, {})
		]
	});
}
function Boot() {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-[50vh] flex-col items-center justify-center gap-3 font-mono text-neon-cyan",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "text-sm tracking-widest",
			children: ["> ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Typewriter, {
				phrases: ["booting deployment console…"],
				loop: false
			})]
		})
	});
}
var styles_default = "/assets/styles-DxV7Jl7l.css";
var APP_NAME = "SureSen Website Builder";
var Route$4 = createRootRoute({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: APP_NAME },
			{
				name: "theme-color",
				content: "#050212"
			},
			{
				name: "description",
				content: "Internal SureSen console for creating, previewing, and exporting customer one-page websites."
			}
		],
		links: [
			{
				rel: "icon",
				type: "image/svg+xml",
				href: "/favicon.svg"
			},
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "manifest",
				href: "/__grok/manifest.webmanifest"
			},
			{
				rel: "apple-touch-icon",
				href: "/__grok/icon-180.png"
			}
		]
	}),
	component: () => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "en",
		className: "antialiased",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", {
			className: "bg-bg text-fg",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewHostBridge, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppShell, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {}) }) }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})
			]
		})]
	})
});
var $$splitComponentImporter$3 = () => import("./routes-BvQDUjxZ.mjs");
var Route$3 = createFileRoute("/")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./new-CI9Ulv2h.mjs");
var Route$2 = createFileRoute("/new")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("./vault-CAa1Celf.mjs");
var Route$1 = createFileRoute("/vault")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./projects._id-CgCeAGBh.mjs");
var Route = createFileRoute("/projects/$id")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
var rootRouteChildren = {
	IndexRoute: Route$3.update({
		id: "/",
		path: "/",
		getParentRoute: () => Route$4
	}),
	NewRoute: Route$2.update({
		id: "/new",
		path: "/new",
		getParentRoute: () => Route$4
	}),
	VaultRoute: Route$1.update({
		id: "/vault",
		path: "/vault",
		getParentRoute: () => Route$4
	}),
	ProjectsIdRoute: Route.update({
		id: "/projects/$id",
		path: "/projects/$id",
		getParentRoute: () => Route$4
	})
};
var routeTree = Route$4._addFileChildren(rootRouteChildren)._addFileTypes();
var router_exports = /* @__PURE__ */ __exportAll({ getRouter: () => getRouter });
function getRouter() {
	return createRouter({
		routeTree,
		defaultErrorComponent: AppErrorComponent
	});
}
//#endregion
export { defaultSections as _, designThumbnail as a, downloadBlob as c, formatWhen as d, slugify as f, defaultContent as g, STATUS_LABEL as h, useAppStore as i, escapeHtml as l, ASSIGNMENT_LABEL as m, Route as n, resolveDesign as o, uid as p, Typewriter as r, cn as s, router_exports as t, formatBytes as u };
