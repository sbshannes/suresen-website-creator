import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, V as require_react, y as Link } from "../_libs/@tanstack/react-router+[...].mjs";
import { d as formatWhen, i as useAppStore, m as ASSIGNMENT_LABEL, u as formatBytes } from "./router-FR6U44dL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/vault-CAa1Celf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function Vault() {
	const projects = useAppStore((s) => s.projects);
	const media = useAppStore((s) => s.media);
	const groups = (0, import_react.useMemo)(() => {
		return projects.map((project) => ({
			project,
			items: media.filter((m) => m.projectId === project.id).sort((a, b) => a.order - b.order)
		})).filter((g) => g.items.length > 0);
	}, [projects, media]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "title-glow mb-2 text-3xl md:text-4xl",
			children: "./media_vault"
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mb-8 max-w-2xl text-muted",
			children: "Every Event and Special across customer projects. Open a project to upload, classify, and place media on the site."
		}),
		groups.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "panel p-10 text-center",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-mono text-neon-cyan",
				children: "./vault_empty"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-2 text-muted",
				children: "Create a project, then drop photos and videos into its vault."
			})]
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "space-y-8",
			children: groups.map(({ project, items }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "panel p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mb-4 flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-mono text-neon-cyan",
						children: project.customerName
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted",
						children: project.websiteTitle
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/projects/$id",
						params: { id: project.id },
						hash: "vault",
						className: "btn-ghost",
						children: "Open vault"
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "grid gap-3 sm:grid-cols-2 lg:grid-cols-3",
					children: items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "overflow-hidden rounded-md border border-line bg-bg",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-28 bg-panel",
							children: item.thumb ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: item.thumb,
								alt: "",
								className: "h-full w-full object-cover"
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid h-full place-items-center font-mono text-xs text-muted",
								children: item.type
							})
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "p-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "truncate font-mono text-xs",
									children: item.name
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "mt-1 text-xs text-muted",
									children: [
										item.kind,
										" · ",
										ASSIGNMENT_LABEL[item.assignment],
										" · ",
										formatBytes(item.size)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-mono text-[11px] text-muted",
									children: formatWhen(item.createdAt)
								})
							]
						})]
					}, item.id))
				})]
			}, project.id))
		})
	] });
}
//#endregion
export { Vault as component };
