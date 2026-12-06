import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, V as require_react, b as useNavigate, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { c as Search, f as FolderOpen, g as Archive, l as Plus, m as Copy, p as Download } from "../_libs/lucide-react.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as designThumbnail, d as formatWhen, h as STATUS_LABEL, i as useAppStore, o as resolveDesign, r as Typewriter } from "./router-FR6U44dL.mjs";
import { t as exportProjectZip } from "./zip-export-DaxqdFB1.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/routes-BvQDUjxZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var FILTERS = [
	{
		id: "all",
		label: "All"
	},
	{
		id: "draft",
		label: "Draft"
	},
	{
		id: "preview_ready",
		label: "Preview Ready"
	},
	{
		id: "exported",
		label: "Exported"
	},
	{
		id: "client_approved",
		label: "Approved"
	},
	{
		id: "archived",
		label: "Archived"
	}
];
function Home() {
	const projects = useAppStore((s) => s.projects);
	const [query, setQuery] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const visible = (0, import_react.useMemo)(() => {
		const q = query.trim().toLowerCase();
		return projects.filter((p) => {
			if (filter === "all" && p.status === "archived") return false;
			if (filter !== "all" && p.status !== filter) return false;
			if (!q) return true;
			return p.customerName.toLowerCase().includes(q) || p.websiteTitle.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q);
		});
	}, [
		projects,
		query,
		filter
	]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-12 text-center",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "title-glow mb-5 text-3xl md:text-5xl",
				children: "SureSen Website Builder"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "mx-auto mb-4 min-h-12 max-w-3xl font-mono text-lg text-neon-cyan md:text-xl",
				style: { textShadow: "0 0 10px rgba(0,240,255,0.5)" },
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: "> " }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Typewriter, { phrases: [
					"Internal Deployment Console",
					"Customer one-pagers · ZIP export ready",
					"Events & Specials media vault",
					"Neon-infused digital infrastructure"
				] })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mx-auto mb-8 max-w-2xl text-muted",
				children: "Create, preview, and export high-quality one-page customer websites for any hosting reseller account."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
				to: "/new",
				className: "btn-neon",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "size-4" }), " New Project"]
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		id: "projects",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
					className: "font-mono text-neon-cyan",
					style: { textShadow: "0 0 8px rgba(0,240,255,0.6)" },
					children: "./deployed_assets"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "relative w-full md:w-80",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						id: "project-search",
						className: "field pl-10",
						placeholder: "Search customer, title, slug…",
						value: query,
						onChange: (e) => setQuery(e.target.value)
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "mb-6 flex flex-wrap gap-2",
				children: FILTERS.map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
					className: filter === f.id ? "nav-link nav-link-active" : "nav-link",
					onClick: () => setFilter(f.id),
					children: f.label
				}, f.id))
			}),
			visible.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "panel p-10 text-center",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 font-mono text-neon-cyan",
						children: "./empty_set"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-5 text-muted",
						children: "No projects match this filter. Spin up a customer site to begin."
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/new",
						className: "btn-neon",
						children: "Create first project"
					})
				]
			}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-5 md:grid-cols-2",
				children: visible.map((project, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ProjectCard, {
					project,
					delay: i * 40
				}, project.id))
			})
		]
	})] });
}
function ProjectCard({ project, delay }) {
	const navigate = useNavigate();
	const duplicateProject = useAppStore((s) => s.duplicateProject);
	const saveProject = useAppStore((s) => s.saveProject);
	const loadProjectMedia = useAppStore((s) => s.loadProjectMedia);
	const thumb = project.thumbnail || designThumbnail(resolveDesign(project), project.websiteTitle);
	async function onExport() {
		toast.message("> packing ZIP…");
		const media = await loadProjectMedia(project.id);
		const filename = await exportProjectZip(project, media);
		const next = {
			...project,
			status: project.clientApproved ? "client_approved" : "exported",
			lastExportedAt: Date.now(),
			updatedAt: Date.now(),
			exportLog: [{
				id: crypto.randomUUID(),
				createdAt: Date.now(),
				filename,
				note: "Dashboard export"
			}, ...project.exportLog]
		};
		await saveProject(next);
		toast.success(`> ${filename} ready`);
	}
	async function onDuplicate() {
		const copy = await duplicateProject(project.id);
		if (copy) {
			toast.success("> project duplicated");
			navigate({
				to: "/projects/$id",
				params: { id: copy.id }
			});
		}
	}
	async function onArchive() {
		await saveProject({
			...project,
			status: project.status === "archived" ? "draft" : "archived",
			updatedAt: Date.now()
		});
		toast.success(project.status === "archived" ? "> restored from archive" : "> archived");
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: "panel stagger-in overflow-hidden",
		style: { animationDelay: `${delay}ms` },
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "relative h-36 overflow-hidden bg-bg",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: thumb,
				alt: "",
				className: "h-full w-full object-cover"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute top-3 right-3 flex gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `status-tag status-${project.status}`,
					children: STATUS_LABEL[project.status]
				}), project.sample ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "status-tag",
					children: "Sample"
				}) : null]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "p-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "font-mono text-xs tracking-widest text-muted uppercase",
					children: project.customerName
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: "mt-1 text-xl font-semibold",
					children: project.websiteTitle
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "mt-2 font-mono text-xs text-muted",
					children: ["updated ", formatWhen(project.updatedAt)]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-4 flex flex-wrap gap-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link, {
							to: "/projects/$id",
							params: { id: project.id },
							className: "btn-ghost text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderOpen, { className: "size-4" }), " Open"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "btn-ghost text-sm",
							onClick: () => void onDuplicate(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "size-4" }), " Duplicate"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "btn-ghost text-sm",
							onClick: () => void onExport(),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "size-4" }), " Export ZIP"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							className: "btn-danger text-sm",
							onClick: () => void onArchive(),
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Archive, { className: "size-4" }),
								" ",
								project.status === "archived" ? "Restore" : "Archive"
							]
						})
					]
				})
			]
		})]
	});
}
//#endregion
export { Home as component };
