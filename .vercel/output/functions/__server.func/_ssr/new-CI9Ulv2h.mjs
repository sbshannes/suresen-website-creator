import { i as __toESM } from "../_runtime.mjs";
import { S as require_jsx_runtime, V as require_react, b as useNavigate } from "../_libs/@tanstack/react-router+[...].mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { _ as defaultSections, a as designThumbnail, f as slugify, g as defaultContent, i as useAppStore, o as resolveDesign } from "./router-FR6U44dL.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/new-CI9Ulv2h.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function NewProject() {
	const navigate = useNavigate();
	const saveProject = useAppStore((s) => s.saveProject);
	const [customerName, setCustomerName] = (0, import_react.useState)("");
	const [slug, setSlug] = (0, import_react.useState)("");
	const [slugTouched, setSlugTouched] = (0, import_react.useState)(false);
	const [websiteTitle, setWebsiteTitle] = (0, import_react.useState)("");
	const [lookAndFeel, setLookAndFeel] = (0, import_react.useState)("");
	const [paletteMode, setPaletteMode] = (0, import_react.useState)("ai");
	const [primary, setPrimary] = (0, import_react.useState)("#1c4e6a");
	const [accent, setAccent] = (0, import_react.useState)("#c9a36a");
	const [bg, setBg] = (0, import_react.useState)("#f4efe6");
	const [sections, setSections] = (0, import_react.useState)(defaultSections());
	const [busy, setBusy] = (0, import_react.useState)(false);
	const autoSlug = (0, import_react.useMemo)(() => slugify(customerName || websiteTitle), [customerName, websiteTitle]);
	function toggle(key) {
		setSections((s) => ({
			...s,
			[key]: !s[key]
		}));
	}
	async function onSubmit(e) {
		e.preventDefault();
		if (!customerName.trim() || !websiteTitle.trim() || !lookAndFeel.trim()) {
			toast.error("> customer, title, and look & feel are required");
			return;
		}
		setBusy(true);
		const now = Date.now();
		const project = {
			id: crypto.randomUUID(),
			customerName: customerName.trim(),
			slug: slugify(slugTouched ? slug : autoSlug),
			websiteTitle: websiteTitle.trim(),
			lookAndFeel: lookAndFeel.trim(),
			paletteMode,
			palette: paletteMode === "custom" ? {
				bg,
				surface: "#ffffff",
				text: "#161616",
				muted: "#6b6b6b",
				primary,
				secondary: accent,
				accent
			} : void 0,
			sections,
			content: defaultContent({
				heroHeadline: websiteTitle.trim(),
				heroSubheadline: lookAndFeel.trim().split(/[.!?]/)[0] ?? "",
				footerText: `© ${(/* @__PURE__ */ new Date()).getFullYear()} ${websiteTitle.trim()}`,
				seoDescription: `${websiteTitle.trim()} — ${customerName.trim()}`
			}),
			status: "draft",
			createdAt: now,
			updatedAt: now,
			designSeed: crypto.randomUUID(),
			clientApproved: false,
			changeRequests: [],
			versions: [],
			exportLog: []
		};
		project.thumbnail = designThumbnail(resolveDesign(project), project.websiteTitle);
		await saveProject(project);
		toast.success("> project initialized");
		navigate({
			to: "/projects/$id",
			params: { id: project.id }
		});
	}
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "mx-auto max-w-3xl",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "title-glow mb-2 text-3xl md:text-4xl",
				children: "./new_project"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mb-8 text-muted",
				children: "Stand up a customer site. The look-and-feel brief drives a unique layout, type, and palette."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				className: "panel space-y-5 p-6 md:p-8",
				onSubmit: (e) => void onSubmit(e),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Customer name",
						hint: "legal / trading name",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field",
							value: customerName,
							onChange: (e) => setCustomerName(e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Project slug",
						hint: "used in the ZIP filename",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field font-mono",
							value: slugTouched ? slug : autoSlug,
							onChange: (e) => {
								setSlugTouched(true);
								setSlug(e.target.value);
							}
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Website title / brand",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							className: "field",
							value: websiteTitle,
							onChange: (e) => setWebsiteTitle(e.target.value),
							required: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
						label: "Look & feel brief",
						hint: "mood, colours, audience, references — this is the design driver",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
							className: "field min-h-32",
							value: lookAndFeel,
							onChange: (e) => setLookAndFeel(e.target.value),
							required: true,
							placeholder: "e.g. Warm lakeside restaurant, navy and sand, sunset photography, weekend tourism…"
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
							className: "label",
							children: "Colour palette"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "nav-link flex cursor-pointer items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "radio",
									name: "palette",
									checked: paletteMode === "ai",
									onChange: () => setPaletteMode("ai")
								}), "Let the engine decide"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "nav-link flex cursor-pointer items-center gap-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "radio",
									name: "palette",
									checked: paletteMode === "custom",
									onChange: () => setPaletteMode("custom")
								}), "Custom"]
							})]
						}),
						paletteMode === "custom" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-3 grid grid-cols-3 gap-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Color, {
									label: "Primary",
									value: primary,
									onChange: setPrimary
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Color, {
									label: "Accent",
									value: accent,
									onChange: setAccent
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Color, {
									label: "Background",
									value: bg,
									onChange: setBg
								})
							]
						}) : null
					] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("fieldset", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("legend", {
						className: "label",
						children: "Sections"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex flex-wrap gap-2",
						children: Object.keys(sections).map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: sections[key] ? "nav-link nav-link-active" : "nav-link",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								className: "mr-2",
								checked: sections[key],
								onChange: () => toggle(key)
							}), key]
						}, key))
					})] }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex justify-end pt-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							className: "btn-neon",
							type: "submit",
							disabled: busy,
							children: busy ? "Initializing…" : "Create project"
						})
					})
				]
			})
		]
	});
}
function Field({ label, hint, children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
		className: "block",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: "label",
			children: [label, hint ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "ml-2 font-sans font-normal tracking-normal text-muted",
				children: ["· ", hint]
			}) : null]
		}), children]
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
//#endregion
export { NewProject as component };
