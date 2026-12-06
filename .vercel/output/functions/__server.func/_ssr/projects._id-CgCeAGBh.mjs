import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, V as require_react, f as useRouterState, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as Tablet, d as GripVertical, h as BadgeCheck, i as Trash2, n as Upload, o as Sparkles, p as Download, s as Smartphone, u as Monitor } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as designThumbnail, d as formatWhen, h as STATUS_LABEL, i as useAppStore, m as ASSIGNMENT_LABEL, n as Route, o as resolveDesign, p as uid, s as cn, u as formatBytes } from "./router-FR6U44dL.mjs";
import { n as generateSite, r as previewMedia, t as exportProjectZip } from "./zip-export-DaxqdFB1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/projects._id-CgCeAGBh.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var MAX_EDGE = 1920;
var JPEG_QUALITY = .82;
async function compressImageFile(file) {
	const bitmap = await createImageBitmap(file);
	const scale = Math.min(1, MAX_EDGE / Math.max(bitmap.width, bitmap.height));
	const width = Math.max(1, Math.round(bitmap.width * scale));
	const height = Math.max(1, Math.round(bitmap.height * scale));
	const canvas = document.createElement("canvas");
	canvas.width = width;
	canvas.height = height;
	const ctx = canvas.getContext("2d");
	if (!ctx) throw new Error("Canvas unavailable");
	ctx.drawImage(bitmap, 0, 0, width, height);
	bitmap.close();
	return {
		blob: await canvasToBlob(canvas, "image/jpeg", JPEG_QUALITY),
		width,
		height,
		thumb: makeThumb(canvas)
	};
}
async function videoPoster(file) {
	const url = URL.createObjectURL(file);
	try {
		const video = document.createElement("video");
		video.muted = true;
		video.playsInline = true;
		video.preload = "metadata";
		const loaded = new Promise((resolve, reject) => {
			video.onloadeddata = () => resolve();
			video.onerror = () => reject(/* @__PURE__ */ new Error("Video could not be read"));
		});
		video.src = url;
		await loaded;
		try {
			video.currentTime = Math.min(.4, (video.duration || 1) * .05);
			await new Promise((resolve) => {
				video.onseeked = () => resolve();
				setTimeout(() => resolve(), 400);
			});
		} catch {}
		const canvas = document.createElement("canvas");
		const w = video.videoWidth || 640;
		const h = video.videoHeight || 360;
		const scale = Math.min(1, 480 / Math.max(w, h));
		canvas.width = Math.max(1, Math.round(w * scale));
		canvas.height = Math.max(1, Math.round(h * scale));
		const ctx = canvas.getContext("2d");
		if (ctx) ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
		return {
			thumb: canvas.toDataURL("image/jpeg", .7),
			width: w,
			height: h
		};
	} finally {
		URL.revokeObjectURL(url);
	}
}
function makeThumb(source) {
	const scale = Math.min(1, 480 / Math.max(source.width, source.height));
	const canvas = document.createElement("canvas");
	canvas.width = Math.max(1, Math.round(source.width * scale));
	canvas.height = Math.max(1, Math.round(source.height * scale));
	const ctx = canvas.getContext("2d");
	if (!ctx) return source.toDataURL("image/jpeg", .6);
	ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
	return canvas.toDataURL("image/jpeg", .7);
}
function canvasToBlob(canvas, type, quality) {
	return new Promise((resolve, reject) => {
		canvas.toBlob((blob) => blob ? resolve(blob) : reject(/* @__PURE__ */ new Error("Image compress failed")), type, quality);
	});
}
var ASSIGNMENTS = [
	"hero_bg",
	"about",
	"gallery",
	"special_banner",
	"unassigned"
];
function MediaPanel({ projectId, records, onSave, onRemove }) {
	const inputRef = (0, import_react.useRef)(null);
	const [pending, setPending] = (0, import_react.useState)(null);
	const [kind, setKind] = (0, import_react.useState)("event");
	const [assignment, setAssignment] = (0, import_react.useState)("gallery");
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [dragId, setDragId] = (0, import_react.useState)(null);
	async function ingest(files) {
		if (!files.length) return;
		setBusy(true);
		try {
			const nextOrder = records.reduce((m, r) => Math.max(m, r.order), -1) + 1;
			for (let i = 0; i < files.length; i++) {
				const file = files[i];
				const isVideo = file.type.startsWith("video/");
				const isImage = file.type.startsWith("image/");
				if (!isVideo && !isImage) {
					toast.error(`> skipped ${file.name} (not image/video)`);
					continue;
				}
				if (isVideo && file.size > 41943040) {
					toast.error(`> ${file.name} is over 40MB`);
					continue;
				}
				let blob = file;
				let width;
				let height;
				let thumb;
				if (isImage) {
					const compressed = await compressImageFile(file);
					blob = compressed.blob;
					width = compressed.width;
					height = compressed.height;
					thumb = compressed.thumb;
				} else try {
					const poster = await videoPoster(file);
					thumb = poster.thumb;
					width = poster.width;
					height = poster.height;
				} catch {}
				await onSave({
					id: uid(),
					projectId,
					kind,
					type: isVideo ? "video" : "image",
					name: file.name,
					mime: isVideo ? file.type : "image/jpeg",
					assignment,
					order: nextOrder + i,
					createdAt: Date.now(),
					size: blob.size,
					width,
					height,
					blob,
					thumb
				});
			}
			toast.success("> media stored in vault");
			setPending(null);
		} catch (err) {
			toast.error(err instanceof Error ? err.message : "Upload failed");
		} finally {
			setBusy(false);
		}
	}
	function onDrop(e) {
		e.preventDefault();
		const files = [...e.dataTransfer.files];
		if (files.length) setPending(files);
	}
	async function changeAssignment(record, next) {
		await onSave({
			...record,
			assignment: next
		});
	}
	async function changeKind(record, next) {
		await onSave({
			...record,
			kind: next
		});
	}
	async function onReorder(targetId) {
		if (!dragId || dragId === targetId) return;
		const ordered = [...records].sort((a, b) => a.order - b.order);
		const from = ordered.findIndex((r) => r.id === dragId);
		const to = ordered.findIndex((r) => r.id === targetId);
		if (from < 0 || to < 0) return;
		const [moved] = ordered.splice(from, 1);
		ordered.splice(to, 0, moved);
		await Promise.all(ordered.map((r, i) => onSave({
			...r,
			order: i
		})));
		setDragId(null);
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-5 grid min-h-36 place-items-center rounded-md border border-dashed border-neon-cyan/50 bg-bg/60 p-6 text-center",
			onDragOver: (e) => e.preventDefault(),
			onDrop,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "mb-2 size-6 text-neon-cyan" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-sm text-neon-cyan",
					children: "Drop photos & videos — or browse"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-xs text-muted",
					children: "Images are compressed to 1920px. Videos stored as-is (max 40MB)."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn-ghost mt-4",
					onClick: () => inputRef.current?.click(),
					children: "Browse files"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: inputRef,
					type: "file",
					accept: "image/*,video/*",
					multiple: true,
					className: "hidden",
					onChange: (e) => {
						const files = [...e.target.files ?? []];
						if (files.length) setPending(files);
						e.target.value = "";
					}
				})
			]
		}),
		pending ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "panel mb-5 p-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "label",
					children: [
						"classify upload · ",
						pending.length,
						" file(s)"
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-3 flex flex-wrap gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: kind === "event" ? "nav-link nav-link-active" : "nav-link",
						onClick: () => setKind("event"),
						children: "Event"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: kind === "special" ? "nav-link nav-link-active" : "nav-link",
						onClick: () => setKind("special"),
						children: "Special"
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
					className: "label",
					children: "Place on website"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					className: "field mb-4",
					value: assignment,
					onChange: (e) => setAssignment(e.target.value),
					children: ASSIGNMENTS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: a,
						children: ASSIGNMENT_LABEL[a]
					}, a))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "mb-4 font-mono text-xs text-muted",
					children: pending.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
						f.name,
						" · ",
						formatBytes(f.size)
					] }, f.name))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-ghost",
						onClick: () => setPending(null),
						children: "Cancel"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-neon",
						disabled: busy,
						onClick: () => void ingest(pending),
						children: busy ? "Optimizing…" : "Store in vault"
					})]
				})
			]
		}) : null,
		records.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-mono text-sm text-muted",
			children: "./vault_empty — drop media to classify as Event or Special."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "grid gap-3 sm:grid-cols-2",
			children: records.slice().sort((a, b) => a.order - b.order).map((record) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				draggable: true,
				onDragStart: () => setDragId(record.id),
				onDragOver: (e) => e.preventDefault(),
				onDrop: () => void onReorder(record.id),
				className: "overflow-hidden rounded-md border border-line bg-panel",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative h-36 bg-bg",
					children: [
						record.thumb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: record.thumb,
							alt: "",
							className: "h-full w-full object-cover"
						}) : record.type === "image" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BlobImg, { blob: record.blob }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-full place-items-center font-mono text-xs text-muted",
							children: "video"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "status-tag absolute top-2 left-2",
							children: record.kind
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripVertical, { className: "absolute top-2 right-2 size-4 text-fg/80" })
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 p-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "truncate font-mono text-xs text-muted",
							children: record.name
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
							className: "field py-2 text-sm",
							value: record.kind,
							onChange: (e) => void changeKind(record, e.target.value),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "event",
								children: "Event"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "special",
								children: "Special"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: "field py-2 text-sm",
							value: record.assignment,
							onChange: (e) => void changeAssignment(record, e.target.value),
							children: ASSIGNMENTS.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: a,
								children: ASSIGNMENT_LABEL[a]
							}, a))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							className: "btn-danger w-full text-sm",
							onClick: () => void onRemove(record.id),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "size-4" }), " Remove"]
						})
					]
				})]
			}, record.id))
		})
	] });
}
function BlobImg({ blob }) {
	const url = URL.createObjectURL(blob);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: url,
		alt: "",
		className: "h-full w-full object-cover",
		onLoad: () => URL.revokeObjectURL(url)
	});
}
var WIDTH = {
	desktop: 1200,
	tablet: 768,
	mobile: 390
};
function PreviewFrame({ project, records, className }) {
	const [device, setDevice] = (0, import_react.useState)("desktop");
	const [doc, setDoc] = (0, import_react.useState)("");
	const key = (0, import_react.useMemo)(() => JSON.stringify({
		t: project.updatedAt,
		look: project.lookAndFeel,
		seed: project.designSeed,
		content: project.content,
		sections: project.sections,
		palette: project.palette,
		mode: project.paletteMode,
		media: records.map((r) => r.id + r.assignment + r.order)
	}), [project, records]);
	(0, import_react.useEffect)(() => {
		const { media, revoke } = previewMedia(records);
		const site = generateSite(project, media);
		setDoc(site.previewDocument);
		return revoke;
	}, [
		key,
		project,
		records
	]);
	const width = WIDTH[device];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: cn("flex min-h-0 flex-1 flex-col", className),
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-3 flex flex-wrap items-center justify-between gap-2",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-xs text-neon-cyan",
				children: "./live_preview"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex gap-1",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceBtn, {
						icon: Monitor,
						active: device === "desktop",
						onClick: () => setDevice("desktop"),
						label: "Desktop"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceBtn, {
						icon: Tablet,
						active: device === "tablet",
						onClick: () => setDevice("tablet"),
						label: "Tablet"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DeviceBtn, {
						icon: Smartphone,
						active: device === "mobile",
						onClick: () => setDevice("mobile"),
						label: "Mobile"
					})
				]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "min-h-[420px] flex-1 overflow-auto rounded-md border border-line bg-[#04010d] p-2 md:p-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mx-auto h-full overflow-hidden rounded-sm border border-line bg-white shadow-[0_0_40px_rgba(0,240,255,0.08)]",
				style: {
					width: device === "desktop" ? "100%" : Math.min(width, 1200),
					maxWidth: "100%",
					minHeight: 520
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
					title: "Website preview",
					className: "h-[640px] w-full bg-white md:h-[720px]",
					sandbox: "allow-forms allow-scripts allow-same-origin",
					srcDoc: doc
				})
			})
		})]
	});
}
function DeviceBtn({ icon: Icon, active, onClick, label }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
		type: "button",
		className: active ? "nav-link nav-link-active" : "nav-link",
		onClick,
		"aria-label": label,
		title: label,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "size-4" })
	});
}
function Editor() {
	const { id } = Route.useParams();
	const hash = useRouterState({ select: (s) => s.location.hash });
	const ready = useAppStore((s) => s.ready);
	const stored = useAppStore((s) => s.projects.find((p) => p.id === id));
	const saveProject = useAppStore((s) => s.saveProject);
	const saveMedia = useAppStore((s) => s.saveMedia);
	const removeMedia = useAppStore((s) => s.removeMedia);
	const loadProjectMedia = useAppStore((s) => s.loadProjectMedia);
	const [draft, setDraft] = (0, import_react.useState)(stored);
	const [records, setRecords] = (0, import_react.useState)([]);
	const [tab, setTab] = (0, import_react.useState)(hash.replace("#", "") === "vault" ? "vault" : "content");
	const [generating, setGenerating] = (0, import_react.useState)(null);
	const draftRef = (0, import_react.useRef)(draft);
	draftRef.current = draft;
	(0, import_react.useEffect)(() => {
		if (stored && stored.id !== draft?.id) setDraft(stored);
		if (stored && !draft) setDraft(stored);
	}, [stored, draft]);
	(0, import_react.useEffect)(() => {
		loadProjectMedia(id).then(setRecords);
	}, [id, loadProjectMedia]);
	const persist = (0, import_react.useCallback)(async (next) => {
		setDraft(next);
		await saveProject(next);
	}, [saveProject]);
	(0, import_react.useEffect)(() => {
		if (!draft) return;
		const handle = window.setTimeout(() => {
			saveProject(draft);
		}, 450);
		return () => window.clearTimeout(handle);
	}, [draft, saveProject]);
	const patch = (0, import_react.useCallback)((partial) => {
		const current = draftRef.current;
		if (!current) return;
		setDraft({
			...current,
			...partial,
			updatedAt: Date.now()
		});
	}, []);
	const patchContent = (0, import_react.useCallback)((partial) => {
		const current = draftRef.current;
		if (!current) return;
		setDraft({
			...current,
			content: {
				...current.content,
				...partial
			},
			updatedAt: Date.now()
		});
	}, []);
	async function generate() {
		const current = draftRef.current;
		if (!current) return;
		const design = resolveDesign(current);
		const logs = [
			"> compiling design system…",
			`> theme lock: ${design.themeName.toLowerCase()}`,
			"> packing media assignments…",
			"> writing index.html / style.css / script.js…"
		];
		setGenerating([]);
		for (let i = 0; i < logs.length; i++) {
			await wait(280);
			setGenerating(logs.slice(0, i + 1));
		}
		const next = {
			...current,
			status: current.clientApproved ? "client_approved" : "preview_ready",
			updatedAt: Date.now(),
			thumbnail: designThumbnail(design, current.websiteTitle),
			versions: [{
				id: uid(),
				createdAt: Date.now(),
				note: `Generate · ${design.themeName}`,
				content: current.content,
				lookAndFeel: current.lookAndFeel,
				paletteMode: current.paletteMode,
				palette: current.palette
			}, ...current.versions].slice(0, 20)
		};
		await persist(next);
		await wait(240);
		setGenerating([...logs, "> preview ready."]);
		await wait(500);
		setGenerating(null);
		setTab("preview");
		toast.success("> website generated");
	}
	(0, import_react.useEffect)(() => {
		function onKey(e) {
			if ((e.metaKey || e.ctrlKey) && e.key === "s") {
				e.preventDefault();
				const current = draftRef.current;
				if (current) saveProject(current).then(() => toast.success("> saved"));
			}
			if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
				e.preventDefault();
				generate();
			}
		}
		window.addEventListener("keydown", onKey);
		return () => window.removeEventListener("keydown", onKey);
	}, [saveProject]);
	async function onExport() {
		const current = draftRef.current;
		if (!current) return;
		toast.message("> packing ZIP…");
		const filename = await exportProjectZip(current, records);
		await persist({
			...current,
			status: current.clientApproved ? "client_approved" : "exported",
			lastExportedAt: Date.now(),
			updatedAt: Date.now(),
			exportLog: [{
				id: uid(),
				createdAt: Date.now(),
				filename,
				note: "Editor export"
			}, ...current.exportLog]
		});
		toast.success(`> ${filename}`);
	}
	async function handleSaveMedia(record) {
		await saveMedia(record);
		setRecords((rows) => {
			return [...rows.filter((r) => r.id !== record.id), record].sort((a, b) => a.order - b.order);
		});
	}
	async function handleRemoveMedia(mediaId) {
		await removeMedia(mediaId);
		setRecords((rows) => rows.filter((r) => r.id !== mediaId));
	}
	if (!ready) return null;
	if (!draft) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "panel p-10 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "font-mono text-neon-cyan",
			children: "./project_not_found"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
			to: "/",
			className: "btn-ghost mt-4 inline-flex",
			children: "Back to dashboard"
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs tracking-widest text-muted uppercase",
					children: draft.customerName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "title-glow mt-1 text-2xl md:text-4xl",
					children: draft.websiteTitle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-3 flex flex-wrap items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: `status-tag status-${draft.status}`,
						children: STATUS_LABEL[draft.status]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "font-mono text-xs text-muted",
						children: [draft.slug, ".zip"]
					})]
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: draft.clientApproved ? "nav-link nav-link-active" : "nav-link",
						onClick: () => patch({
							clientApproved: !draft.clientApproved,
							status: !draft.clientApproved ? "client_approved" : "preview_ready"
						}),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BadgeCheck, { className: "size-4" }), " Client Approved"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "btn-ghost",
						onClick: () => void generate(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, { className: "size-4" }), " Generate"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						type: "button",
						className: "btn-neon",
						onClick: () => void onExport(),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), " Download ZIP"]
					})
				]
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-5 flex flex-wrap gap-1",
			children: [
				{
					id: "setup",
					label: "./Setup"
				},
				{
					id: "content",
					label: "./Content"
				},
				{
					id: "vault",
					label: "./Vault"
				},
				{
					id: "preview",
					label: "./Preview"
				},
				{
					id: "feedback",
					label: "./Changes"
				},
				{
					id: "history",
					label: "./History"
				}
			].map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: tab === item.id ? "nav-link nav-link-active" : "nav-link",
				onClick: () => setTab(item.id),
				children: item.label
			}, item.id))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]",
			children: [tab !== "preview" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel p-5 md:p-6",
				children: [
					tab === "setup" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SetupForm, {
						draft,
						patch
					}) : null,
					tab === "content" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentForm, {
						content: draft.content,
						patchContent
					}) : null,
					tab === "vault" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MediaPanel, {
						projectId: draft.id,
						records,
						onSave: handleSaveMedia,
						onRemove: handleRemoveMedia
					}) : null,
					tab === "feedback" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeedbackForm, {
						draft,
						patch
					}) : null,
					tab === "history" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HistoryPanel, {
						draft,
						patch
					}) : null
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
				className: "panel hidden p-4 md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-sm text-muted",
					children: "Full preview"
				})
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PreviewFrame, {
				project: draft,
				records,
				className: tab === "preview" ? "xl:col-span-2" : ""
			})]
		}),
		generating ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "fixed inset-0 z-50 grid place-items-center bg-black/70 p-4",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("pre", {
				className: "panel w-full max-w-lg p-6 font-mono text-sm text-neon-green",
				children: generating.map((line) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { children: line }, line))
			})
		}) : null
	] });
}
function SetupForm({ draft, patch }) {
	const design = resolveDesign(draft);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "label",
					children: "Customer name"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: draft.customerName,
					onChange: (e) => patch({ customerName: e.target.value })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "label",
					children: "Slug"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field font-mono",
					value: draft.slug,
					onChange: (e) => patch({ slug: e.target.value })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "label",
					children: "Website title"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					className: "field",
					value: draft.websiteTitle,
					onChange: (e) => patch({ websiteTitle: e.target.value })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "label",
					children: "Look & feel brief"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
					className: "field min-h-28",
					value: draft.lookAndFeel,
					onChange: (e) => patch({ lookAndFeel: e.target.value })
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
					className: "label",
					children: "Palette"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mb-3 flex gap-2",
					children: ["ai", "custom"].map((mode) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: draft.paletteMode === mode ? "nav-link nav-link-active" : "nav-link",
						onClick: () => patch({ paletteMode: mode }),
						children: mode === "ai" ? "Engine decides" : "Custom"
					}, mode))
				}),
				draft.paletteMode === "custom" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid grid-cols-3 gap-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Color, {
							label: "Primary",
							value: draft.palette?.primary ?? "#1c4e6a",
							onChange: (primary) => patch({ palette: {
								bg: draft.palette?.bg ?? "#f4efe6",
								surface: "#ffffff",
								text: "#161616",
								muted: "#6b6b6b",
								primary,
								secondary: draft.palette?.secondary ?? "#c9a36a",
								accent: draft.palette?.accent ?? "#c9a36a"
							} })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Color, {
							label: "Accent",
							value: draft.palette?.accent ?? "#c9a36a",
							onChange: (accent) => patch({ palette: {
								...draft.palette ?? {
									bg: "#f4efe6",
									surface: "#ffffff",
									text: "#161616",
									muted: "#6b6b6b",
									primary: "#1c4e6a",
									secondary: accent,
									accent
								},
								accent,
								secondary: accent
							} })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Color, {
							label: "Background",
							value: draft.palette?.bg ?? "#f4efe6",
							onChange: (bg) => patch({ palette: {
								...draft.palette ?? {
									bg,
									surface: "#ffffff",
									text: "#161616",
									muted: "#6b6b6b",
									primary: "#1c4e6a",
									secondary: "#c9a36a",
									accent: "#c9a36a"
								},
								bg
							} })
						})
					]
				}) : null
			] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
				className: "label",
				children: "Sections"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap gap-2",
				children: Object.keys(draft.sections).map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: draft.sections[key] ? "nav-link nav-link-active" : "nav-link",
					onClick: () => patch({ sections: {
						...draft.sections,
						[key]: !draft.sections[key]
					} }),
					children: key
				}, key))
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "font-mono text-xs text-muted",
				children: [
					"Active theme: ",
					design.themeName,
					" · ",
					design.hero,
					" hero · ",
					design.services,
					" services"
				]
			})
		]
	});
}
function ContentForm({ content, patchContent }) {
	function patchService(id, partial) {
		patchContent({ services: content.services.map((s) => s.id === id ? {
			...s,
			...partial
		} : s) });
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Hero headline",
				value: content.heroHeadline,
				onChange: (heroHeadline) => patchContent({ heroHeadline })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
				label: "Hero subheadline",
				value: content.heroSubheadline,
				onChange: (heroSubheadline) => patchContent({ heroSubheadline })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "CTA label",
				value: content.ctaLabel,
				onChange: (ctaLabel) => patchContent({ ctaLabel })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "About title",
				value: content.aboutTitle,
				onChange: (aboutTitle) => patchContent({ aboutTitle })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
				label: "About (markdown)",
				value: content.aboutText,
				onChange: (aboutText) => patchContent({ aboutText }),
				tall: true
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Services title",
				value: content.servicesTitle,
				onChange: (servicesTitle) => patchContent({ servicesTitle })
			}),
			content.services.map((service, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "rounded-md border border-line bg-bg/50 p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "label",
						children: ["service ", String(i + 1).padStart(2, "0")]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						className: "field mb-2",
						value: service.title,
						onChange: (e) => patchService(service.id, { title: e.target.value })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
						className: "field min-h-20",
						value: service.description,
						onChange: (e) => patchService(service.id, { description: e.target.value })
					})
				]
			}, service.id)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: "btn-ghost",
				onClick: () => patchContent({ services: [...content.services, {
					id: uid(),
					title: "New service",
					description: ""
				}] }),
				children: "Add service"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Gallery title",
				value: content.galleryTitle,
				onChange: (galleryTitle) => patchContent({ galleryTitle })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
				label: "Gallery intro",
				value: content.galleryIntro,
				onChange: (galleryIntro) => patchContent({ galleryIntro })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Specials title",
				value: content.specialsTitle,
				onChange: (specialsTitle) => patchContent({ specialsTitle })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Contact title",
				value: content.contactTitle,
				onChange: (contactTitle) => patchContent({ contactTitle })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
				label: "Contact intro",
				value: content.contactIntro,
				onChange: (contactIntro) => patchContent({ contactIntro })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Email",
				value: content.contactEmail,
				onChange: (contactEmail) => patchContent({ contactEmail })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Phone",
				value: content.contactPhone,
				onChange: (contactPhone) => patchContent({ contactPhone })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Address",
				value: content.contactAddress,
				onChange: (contactAddress) => patchContent({ contactAddress })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Form endpoint (Formspree URL, optional)",
				value: content.contactEndpoint,
				onChange: (contactEndpoint) => patchContent({ contactEndpoint })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Text, {
				label: "Footer",
				value: content.footerText,
				onChange: (footerText) => patchContent({ footerText })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Area, {
				label: "SEO description",
				value: content.seoDescription,
				onChange: (seoDescription) => patchContent({ seoDescription })
			})
		]
	});
}
function FeedbackForm({ draft, patch }) {
	const [author, setAuthor] = (0, import_react.useState)("SureSen staff");
	const [category, setCategory] = (0, import_react.useState)("content");
	const [message, setMessage] = (0, import_react.useState)("");
	function add() {
		if (!message.trim()) return;
		patch({ changeRequests: [{
			id: uid(),
			createdAt: Date.now(),
			author: author.trim() || "Staff",
			category,
			message: message.trim(),
			resolved: false
		}, ...draft.changeRequests] });
		setMessage("");
		toast.success("> change request logged");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-4 text-sm text-muted",
			children: "Structured feedback stays attached to this customer project."
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
			className: "mb-3 block",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "label",
				children: "Author"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				className: "field",
				value: author,
				onChange: (e) => setAuthor(e.target.value)
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "mb-3 flex flex-wrap gap-2",
			children: [
				"content",
				"design",
				"media",
				"other"
			].map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
				type: "button",
				className: category === c ? "nav-link nav-link-active" : "nav-link",
				onClick: () => setCategory(c),
				children: c
			}, c))
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			className: "field mb-3 min-h-24",
			value: message,
			onChange: (e) => setMessage(e.target.value),
			placeholder: "What should change?"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			type: "button",
			className: "btn-neon mb-6",
			onClick: add,
			children: "Request changes"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-3",
			children: draft.changeRequests.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
				className: "font-mono text-sm text-muted",
				children: "./no_requests"
			}) : draft.changeRequests.map((req) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "rounded-md border border-line bg-bg/40 p-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mb-1 flex flex-wrap items-center justify-between gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "status-tag",
							children: req.category
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "font-mono text-xs text-muted",
							children: formatWhen(req.createdAt)
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm",
						children: req.message
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 font-mono text-xs text-muted",
						children: req.author
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "btn-ghost mt-2 text-xs",
						onClick: () => patch({ changeRequests: draft.changeRequests.map((r) => r.id === req.id ? {
							...r,
							resolved: !r.resolved
						} : r) }),
						children: req.resolved ? "Reopen" : "Mark resolved"
					})
				]
			}, req.id))
		})
	] });
}
function HistoryPanel({ draft, patch }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "mb-2 font-mono text-neon-cyan",
			children: "./generation_history"
		}), draft.versions.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "Generate a website to snapshot this version."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2",
			children: draft.versions.map((v) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex flex-wrap items-center justify-between gap-2 rounded-md border border-line p-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm",
					children: v.note
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs text-muted",
					children: formatWhen(v.createdAt)
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					type: "button",
					className: "btn-ghost text-sm",
					onClick: () => {
						patch({
							content: v.content,
							lookAndFeel: v.lookAndFeel,
							paletteMode: v.paletteMode,
							palette: v.palette
						});
						toast.success("> version restored");
					},
					children: "Restore"
				})]
			}, v.id))
		})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "mb-2 font-mono text-neon-cyan",
			children: "./export_log"
		}), draft.exportLog.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-sm text-muted",
			children: "No ZIP downloads yet."
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "space-y-2 font-mono text-sm text-muted",
			children: draft.exportLog.map((e) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [
				formatWhen(e.createdAt),
				" — ",
				e.filename
			] }, e.id))
		})] })]
	});
}
function Text({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "label",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			className: "field",
			value,
			onChange: (e) => onChange(e.target.value)
		})]
	});
}
function Area({ label, value, onChange, tall }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "label",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
			className: tall ? "field min-h-36" : "field min-h-24",
			value,
			onChange: (e) => onChange(e.target.value)
		})]
	});
}
function Color({ label, value, onChange }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "label",
			children: label
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
			type: "color",
			className: "h-11 w-full cursor-pointer rounded-sm border border-line bg-bg",
			value,
			onChange: (e) => onChange(e.target.value)
		})]
	});
}
function wait(ms) {
	return new Promise((r) => setTimeout(r, ms));
}
//#endregion
export { Editor as component };
