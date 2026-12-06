import { i as __toESM } from "../_runtime.mjs";
import { c as downloadBlob, l as escapeHtml, o as resolveDesign } from "./router-FR6U44dL.mjs";
import { t as require_lib } from "../_libs/jszip+[...].mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/zip-export-DaxqdFB1.js
var import_lib = /* @__PURE__ */ __toESM(require_lib());
/** Tiny markdown: paragraphs, **bold**, *italic*, line breaks. */
function markdownToHtml(source) {
	return source.trim().split(/\n{2,}/).map((block) => {
		const lines = block.split("\n").map((line) => {
			const trimmed = line.trim();
			if (trimmed.startsWith("- ")) return `<li>${inline(trimmed.slice(2))}</li>`;
			return inline(line);
		});
		if (lines.every((l) => l.startsWith("<li>"))) return `<ul>${lines.join("")}</ul>`;
		return `<p>${lines.join("<br>")}</p>`;
	}).join("");
}
function inline(text) {
	return escapeHtml(text).replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>").replace(/\*(.+?)\*/g, "<em>$1</em>");
}
function generateSite(project, media) {
	const design = resolveDesign(project);
	const css = buildCss(design);
	const js = buildJs(project);
	const body = buildBody(project, design, media);
	const html = assembleHtml(project, design, body, false);
	const previewDocument = assembleHtml(project, design, body, true, css, js);
	return {
		html,
		css,
		js,
		readme: buildReadme(project),
		previewDocument,
		design
	};
}
function assembleHtml(project, design, body, inline, css = "", js = "") {
	const title = escapeHtml(project.websiteTitle);
	const desc = escapeHtml(project.content.seoDescription || project.content.heroSubheadline || `${project.websiteTitle} — ${project.customerName}`);
	const fonts = design.fonts.href;
	const cssBlock = inline ? `<style>${css}</style>` : `<link rel="stylesheet" href="style.css">`;
	const jsBlock = inline ? `<script>${js}<\/script>` : `<script src="script.js"><\/script>`;
	return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${desc}">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${desc}">
  <meta property="og:type" content="website">
  <meta name="theme-color" content="${design.colors.primary}">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link rel="stylesheet" href="${fonts}">
  ${cssBlock}
</head>
<body>
${body}
${jsBlock}
</body>
</html>`;
}
function pick(media, assignment) {
	return media.find((m) => m.assignment === assignment);
}
function list(media, assignment) {
	return media.filter((m) => m.assignment === assignment);
}
function mediaTag(item, className, extra = "") {
	const alt = escapeHtml(item.name.replace(/\.[^.]+$/, ""));
	if (item.type === "video") return `<video class="${className}" src="${item.url}" autoplay muted loop playsinline ${extra}></video>`;
	return `<img class="${className}" src="${item.url}" alt="${alt}" ${extra}>`;
}
function buildBody(project, design, media) {
	const c = project.content;
	const s = project.sections;
	const heroMedia = pick(media, "hero_bg");
	const aboutMedia = pick(media, "about");
	const gallery = list(media, "gallery");
	const specials = list(media, "special_banner");
	const year = (/* @__PURE__ */ new Date()).getFullYear();
	const navLinks = [];
	if (s.about) navLinks.push(`<a href="#about">About</a>`);
	if (s.services) navLinks.push(`<a href="#services">${escapeHtml(c.servicesTitle || "Services")}</a>`);
	if (s.gallery) navLinks.push(`<a href="#gallery">${escapeHtml(c.galleryTitle || "Gallery")}</a>`);
	if (s.contact) navLinks.push(`<a href="#contact">Contact</a>`);
	const header = `
<header class="site-header nav-${design.nav}">
  <a class="brand" href="#top">${escapeHtml(project.websiteTitle)}</a>
  <button class="nav-toggle" id="nav-toggle" aria-label="Open menu"><span></span></button>
  <nav id="site-nav">${navLinks.join("")}</nav>
</header>`;
	let hero = "";
	if (s.hero) {
		const mediaHtml = heroMedia ? mediaTag(heroMedia, "hero-media") : `<div class="hero-fallback"></div>`;
		const copy = `
      <p class="eyebrow">${escapeHtml(project.customerName)}</p>
      <h1>${escapeHtml(c.heroHeadline || project.websiteTitle)}</h1>
      <p class="lede">${escapeHtml(c.heroSubheadline)}</p>
      ${s.contact ? `<a class="btn" href="#contact">${escapeHtml(c.ctaLabel || "Get in touch")}</a>` : ""}`;
		hero = `<section class="hero hero-${design.hero}" id="top">
      ${design.hero === "minimal" ? "" : mediaHtml}
      <div class="hero-copy">${copy}</div>
    </section>`;
	}
	let about = "";
	if (s.about) about = `<section class="section about" id="about">
      <div class="wrap about-grid ${aboutMedia ? "has-media" : ""}">
        <div>
          <h2>${escapeHtml(c.aboutTitle || "About")}</h2>
          <div class="prose ${design.dropcap ? "dropcap" : ""}">${markdownToHtml(c.aboutText || "")}</div>
        </div>
        ${aboutMedia ? `<div class="about-media frame-${design.imageFrame}">${mediaTag(aboutMedia, "fit")}</div>` : ""}
      </div>
    </section>`;
	let services = "";
	if (s.services) {
		const cards = c.services.filter((item) => item.title.trim()).map((item, i) => `<article class="service">
          <span class="idx">${String(i + 1).padStart(2, "0")}</span>
          <h3>${escapeHtml(item.title)}</h3>
          <p>${escapeHtml(item.description)}</p>
        </article>`).join("");
		services = `<section class="section services services-${design.services}" id="services">
      <div class="wrap">
        <h2>${escapeHtml(c.servicesTitle || "Services")}</h2>
        <div class="service-list">${cards}</div>
      </div>
    </section>`;
	}
	let specialsBlock = "";
	if (specials.length) {
		const items = specials.map((item) => `<figure class="special-card">
          ${mediaTag(item, "fit")}
          <figcaption>${escapeHtml(item.name.replace(/\.[^.]+$/, ""))}</figcaption>
        </figure>`).join("");
		specialsBlock = `<section class="section specials" id="specials">
      <div class="wrap">
        <h2>${escapeHtml(c.specialsTitle || "Specials")}</h2>
        <div class="special-row">${items}</div>
      </div>
    </section>`;
	}
	let galleryBlock = "";
	if (s.gallery) {
		const items = gallery.length ? gallery.map((item) => `<figure class="g-item">${mediaTag(item, "fit")}<figcaption>${escapeHtml(item.kind === "event" ? "Event" : "Special")}</figcaption></figure>`).join("") : `<p class="muted">Gallery images will appear here once they are assigned in the Media Vault.</p>`;
		galleryBlock = `<section class="section gallery gallery-${design.gallery}" id="gallery">
      <div class="wrap">
        <h2>${escapeHtml(c.galleryTitle || "Gallery")}</h2>
        ${c.galleryIntro ? `<p class="intro">${escapeHtml(c.galleryIntro)}</p>` : ""}
        <div class="g-grid">${items}</div>
      </div>
    </section>`;
	}
	let contact = "";
	if (s.contact) {
		const endpoint = escapeHtml(c.contactEndpoint.trim());
		contact = `<section class="section contact" id="contact">
      <div class="wrap contact-grid">
        <div>
          <h2>${escapeHtml(c.contactTitle || "Contact")}</h2>
          <p class="intro">${escapeHtml(c.contactIntro)}</p>
          <ul class="contact-meta">
            ${c.contactEmail ? `<li><a href="mailto:${escapeHtml(c.contactEmail)}">${escapeHtml(c.contactEmail)}</a></li>` : ""}
            ${c.contactPhone ? `<li><a href="tel:${escapeHtml(c.contactPhone)}">${escapeHtml(c.contactPhone)}</a></li>` : ""}
            ${c.contactAddress ? `<li>${escapeHtml(c.contactAddress)}</li>` : ""}
          </ul>
        </div>
        <form id="contact-form" data-endpoint="${endpoint}" data-email="${escapeHtml(c.contactEmail)}" novalidate>
          <label>Name<input name="name" required autocomplete="name"></label>
          <label>Email<input name="email" type="email" required autocomplete="email"></label>
          <label>Phone<input name="phone" type="tel" autocomplete="tel"></label>
          <label>Message<textarea name="message" rows="4" required></textarea></label>
          <button class="btn" type="submit">${escapeHtml(c.ctaLabel || "Send message")}</button>
          <p class="form-status" id="form-status" hidden></p>
        </form>
      </div>
    </section>`;
	}
	const footerNote = c.footerText || `© ${year} ${project.websiteTitle}. All rights reserved.`;
	const footer = `<footer class="site-footer">
    <div class="wrap">
      <p>${escapeHtml(footerNote)}</p>
      <p class="credit">Site crafted with SureSen Website Builder</p>
    </div>
  </footer>`;
	return `${header}${hero}${about}${services}${specialsBlock}${galleryBlock}${contact}${footer}`;
}
function buildCss(design) {
	const c = design.colors;
	const radius = `${design.radius}px`;
	const headingTransform = design.uppercaseHeadings ? "uppercase" : "none";
	const btnRadius = design.button === "pill" ? "999px" : radius;
	const btnBg = design.button === "outline" ? "transparent" : c.primary;
	const btnColor = design.button === "outline" ? c.primary : contrastText(c.primary);
	const btnBorder = c.primary;
	return `/* SureSen Website Builder — ${design.themeName} / ${design.hero} / ${design.services} */
:root {
  --bg: ${c.bg};
  --surface: ${c.surface};
  --text: ${c.text};
  --muted: ${c.muted};
  --primary: ${c.primary};
  --secondary: ${c.secondary};
  --accent: ${c.accent};
  --header: ${c.headerBg};
  --footer: ${c.footerBg};
  --overlay: ${c.heroOverlay};
  --radius: ${radius};
  --font-h: ${design.fonts.heading};
  --font-b: ${design.fonts.body};
}
*, *::before, *::after { box-sizing: border-box; }
html { scroll-behavior: smooth; }
html, body { margin: 0; padding: 0; }
body {
  font-family: var(--font-b);
  background: var(--bg);
  color: var(--text);
  line-height: 1.65;
  -webkit-font-smoothing: antialiased;
}
img, video { max-width: 100%; display: block; }
.fit { width: 100%; height: 100%; object-fit: cover; }
a { color: var(--primary); }
.wrap { width: min(1120px, calc(100% - 40px)); margin: 0 auto; }
h1, h2, h3 {
  font-family: var(--font-h);
  line-height: 1.15;
  letter-spacing: ${design.headingTracking};
  text-transform: ${headingTransform};
  text-wrap: balance;
}
h1 { font-size: clamp(2.2rem, 6vw, 4.4rem); margin: 0 0 16px; }
h2 { font-size: clamp(1.6rem, 3vw, 2.4rem); margin: 0 0 18px; }
h3 { font-size: 1.2rem; margin: 8px 0; }
.eyebrow {
  letter-spacing: 0.22em;
  text-transform: uppercase;
  font-size: 0.75rem;
  color: var(--accent);
  margin: 0 0 10px;
}
.lede, .intro, .muted { color: var(--muted); }
.site-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 16px 5%;
  position: sticky;
  top: 0;
  z-index: 20;
}
.nav-solid { background: var(--header); color: #fff; }
.nav-transparent { background: color-mix(in srgb, var(--header) 78%, transparent); color: #fff; backdrop-filter: blur(12px); }
.brand { color: inherit; text-decoration: none; font-family: var(--font-h); font-weight: 700; letter-spacing: 0.08em; }
.site-header nav { display: flex; gap: 8px; flex-wrap: wrap; }
.site-header nav a {
  color: inherit;
  text-decoration: none;
  padding: 8px 12px;
  opacity: 0.85;
}
.site-header nav a:hover { opacity: 1; }
.nav-toggle { display: none; background: none; border: 0; width: 40px; height: 40px; }
.nav-toggle span, .nav-toggle span:before, .nav-toggle span:after {
  display: block; width: 22px; height: 2px; background: currentColor; position: relative;
}
.nav-toggle span:before, .nav-toggle span:after { content: ""; position: absolute; left: 0; }
.nav-toggle span:before { top: -7px; }
.nav-toggle span:after { top: 7px; }
.btn {
  display: inline-block;
  background: ${btnBg};
  color: ${btnColor};
  border: 1px solid ${btnBorder};
  padding: 14px 26px;
  text-decoration: none;
  border-radius: ${btnRadius};
  font-weight: 600;
  letter-spacing: 0.04em;
  cursor: pointer;
  transition: transform 160ms ease, box-shadow 160ms ease;
}
.btn:hover { transform: translateY(-2px); box-shadow: 0 10px 24px color-mix(in srgb, var(--primary) 35%, transparent); }
.hero { position: relative; }
.hero-overlay { min-height: 88vh; display: grid; place-items: center; overflow: hidden; }
.hero-overlay .hero-media, .hero-overlay .hero-fallback {
  position: absolute; inset: 0; width: 100%; height: 100%; object-fit: cover;
}
.hero-overlay .hero-copy {
  position: relative; z-index: 1; text-align: center; color: #fff;
  padding: 80px 24px; max-width: 860px;
}
.hero-overlay::after {
  content: ""; position: absolute; inset: 0; background: var(--overlay);
}
.hero-split { display: grid; grid-template-columns: 1.1fr 0.9fr; min-height: 78vh; }
.hero-split .hero-media, .hero-split .hero-fallback { height: 100%; min-height: 420px; object-fit: cover; }
.hero-split .hero-copy, .hero-stacked .hero-copy, .hero-minimal .hero-copy {
  padding: 72px 8%; display: flex; flex-direction: column; justify-content: center;
}
.hero-stacked .hero-media, .hero-stacked .hero-fallback { width: 100%; height: 52vh; object-fit: cover; }
.hero-minimal { min-height: 70vh; display: grid; place-items: center; background:
  radial-gradient(1200px 400px at 20% 20%, color-mix(in srgb, var(--primary) 22%, transparent), transparent),
  var(--bg);
}
.hero-fallback {
  background:
    linear-gradient(135deg, color-mix(in srgb, var(--primary) 70%, #000), var(--accent));
}
.section { padding: 80px 0; }
.about-grid.has-media { display: grid; grid-template-columns: 1.1fr 0.9fr; gap: 48px; align-items: center; }
.prose p { margin: 0 0 14px; }
.dropcap p:first-child::first-letter {
  font-family: var(--font-h); float: left; font-size: 3.4rem; line-height: 0.8; padding: 8px 10px 0 0; color: var(--primary);
}
.frame-shadow img, .frame-shadow video { box-shadow: 24px 24px 0 color-mix(in srgb, var(--primary) 25%, transparent); }
.frame-polaroid { background: #fff; padding: 12px 12px 36px; transform: rotate(-1.5deg); box-shadow: 0 16px 40px rgba(0,0,0,.18); }
.about-media { min-height: 320px; border-radius: var(--radius); overflow: hidden; }
.services { background: color-mix(in srgb, var(--surface) 70%, var(--bg)); }
.service-list { display: grid; gap: 20px; }
.services-cards .service-list { grid-template-columns: repeat(auto-fit, minmax(240px, 1fr)); }
.services-bento .service-list { grid-template-columns: 1.2fr 1fr; }
.service {
  background: var(--surface);
  border-radius: var(--radius);
  padding: 24px;
  border: 1px solid color-mix(in srgb, var(--text) 8%, transparent);
}
.idx { font-family: var(--font-h); color: var(--accent); letter-spacing: 0.12em; font-size: 0.85rem; }
.special-row, .g-grid { display: grid; gap: 16px; }
.special-row { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.gallery-grid .g-grid { grid-template-columns: repeat(auto-fit, minmax(220px, 1fr)); }
.gallery-masonry .g-grid { columns: 3 200px; }
.gallery-masonry .g-item { break-inside: avoid; margin-bottom: 16px; }
.gallery-carousel .g-grid { grid-auto-flow: column; overflow-x: auto; scroll-snap-type: x mandatory; }
.gallery-carousel .g-item { min-width: min(70vw, 360px); scroll-snap-align: start; }
.g-item, .special-card { margin: 0; border-radius: var(--radius); overflow: hidden; background: var(--surface); }
.g-item img, .g-item video, .special-card img, .special-card video { aspect-ratio: 4/3; object-fit: cover; width: 100%; }
.g-item figcaption, .special-card figcaption { padding: 10px 12px; font-size: 0.8rem; color: var(--muted); }
.contact { background: var(--surface); }
.contact-grid { display: grid; grid-template-columns: 0.9fr 1.1fr; gap: 40px; }
.contact-meta { list-style: none; padding: 0; }
.contact-meta li { margin: 8px 0; }
form { display: grid; gap: 12px; }
label { display: grid; gap: 6px; font-size: 0.85rem; color: var(--muted); }
input, textarea {
  font: inherit; color: var(--text); background: var(--bg);
  border: 1px solid color-mix(in srgb, var(--text) 16%, transparent);
  border-radius: var(--radius); padding: 12px 14px;
}
input:focus, textarea:focus { outline: 2px solid var(--primary); border-color: var(--primary); }
.form-status { margin: 0; font-weight: 600; }
.form-status.ok { color: #1f7a3a; }
.form-status.err { color: #9b1c1c; }
.site-footer { background: var(--footer); color: #fff; padding: 40px 0; }
.site-footer a { color: inherit; }
.credit { opacity: 0.55; font-size: 0.8rem; }
${design.grain ? `body::before {
  content: ""; pointer-events: none; position: fixed; inset: 0; z-index: 80; opacity: 0.08;
  background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='80' height='80'><filter id='n'><feTurbulence baseFrequency='.8' numOctaves='2'/></filter><rect width='80' height='80' filter='url(%23n)'/></svg>");
}` : ""}
${design.accentLine ? `h2 { box-shadow: inset 0 -3px 0 var(--accent); display: inline-block; padding-bottom: 6px; }` : ""}
@media (max-width: 860px) {
  .hero-split, .about-grid.has-media, .contact-grid, .services-bento .service-list { grid-template-columns: 1fr; }
  .nav-toggle { display: grid; place-items: center; }
  .site-header nav {
    display: none; position: absolute; top: 100%; left: 0; right: 0;
    background: var(--header); flex-direction: column; padding: 12px 16px 20px;
  }
  .site-header nav.open { display: flex; }
  .hero-overlay { min-height: 78vh; }
}
@media (prefers-reduced-motion: reduce) {
  html { scroll-behavior: auto; }
  .btn { transition: none; }
}`;
}
function contrastText(hex) {
	const n = hex.replace("#", "");
	if (n.length < 6) return "#111";
	const r = parseInt(n.slice(0, 2), 16);
	const g = parseInt(n.slice(2, 4), 16);
	const b = parseInt(n.slice(4, 6), 16);
	return (r * 299 + g * 587 + b * 114) / 1e3 > 160 ? "#111111" : "#ffffff";
}
function buildJs(project) {
	return `(() => {
  const toggle = document.getElementById("nav-toggle");
  const nav = document.getElementById("site-nav");
  if (toggle && nav) toggle.addEventListener("click", () => nav.classList.toggle("open"));
  const form = document.getElementById("contact-form");
  if (!form) return;
  const status = document.getElementById("form-status");
  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const fd = new FormData(form);
    const name = String(fd.get("name") || "").trim();
    const from = String(fd.get("email") || "").trim();
    const phone = String(fd.get("phone") || "").trim();
    const message = String(fd.get("message") || "").trim();
    if (!name || !from || !message) {
      setStatus("Please complete the required fields.", false);
      return;
    }
    const endpoint = form.getAttribute("data-endpoint") || "";
    if (endpoint) {
      try {
        const res = await fetch(endpoint, {
          method: "POST",
          headers: { Accept: "application/json", "Content-Type": "application/json" },
          body: JSON.stringify({ name, email: from, phone, message }),
        });
        if (!res.ok) throw new Error("send failed");
        form.reset();
        setStatus("Thank you — your message is on its way.", true);
      } catch {
        setStatus("Could not send just now. Please email us directly.", false);
      }
      return;
    }
    const to = ${JSON.stringify(project.content.contactEmail || "")};
    const body = encodeURIComponent(message + "\\n\\n" + from + (phone ? "\\n" + phone : ""));
    const subject = encodeURIComponent("Website enquiry from " + name);
    form.reset();
    setStatus("Opening your email client…", true);
    if (to) window.location.href = "mailto:" + to + "?subject=" + subject + "&body=" + body;
  });
  function setStatus(text, ok) {
    if (!status) return;
    status.hidden = false;
    status.textContent = text;
    status.className = "form-status " + (ok ? "ok" : "err");
  }
})();`;
}
function buildReadme(project) {
	const when = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const formHint = project.content.contactEndpoint ? `Contact form posts to: ${project.content.contactEndpoint}` : project.content.contactEmail ? `Contact form opens a mailto to ${project.content.contactEmail}. To use Formspree, paste the form endpoint in the project and re-export.` : `Add a contact email or Formspree endpoint in the project, then re-export.`;
	return `SURESEN WEBSITE BUILDER — UPLOAD INSTRUCTIONS
==============================================
Site:     ${project.websiteTitle}
Customer: ${project.customerName}
Slug:     ${project.slug}
Generated: ${when}

This ZIP is a self-contained static website. No Node, PHP, or build step is required.

1. Unzip the folder on your computer.
2. Log in to the hosting control panel (cPanel, Afrihost ClientZone, DirectAdmin, etc.).
3. Open File Manager and go to public_html
   (or the folder for this addon / parked domain).
4. Upload ALL of these, keeping the structure:
     index.html     ← must sit in the web root
     style.css
     script.js
     README.txt
     assets/        ← images and videos
5. Visit the domain. If you see the homepage, the upload succeeded.

Contact form
------------
${formHint}

Need a hand?
SureSen Business Services
Email: sbsbelinda@gmail.com
WhatsApp: +27 78 120 8904
https://www.suresen.co.za/
`;
}
function assetName(index, item) {
	const extFromName = item.name.split(".").pop()?.toLowerCase() || "";
	const fallback = item.type === "video" ? "mp4" : extFromName === "png" ? "png" : "jpg";
	const ext = [
		"jpg",
		"jpeg",
		"png",
		"webp",
		"gif",
		"mp4",
		"webm",
		"mov"
	].includes(extFromName) ? extFromName : fallback;
	return `${`${item.assignment.replace("_", "-")}-${String(index + 1).padStart(2, "0")}`}.${ext}`;
}
async function exportProjectZip(project, records) {
	const assets = records.map((record, index) => ({
		filename: assetName(index, record),
		blob: record.blob,
		assignment: record.assignment,
		kind: record.kind,
		type: record.type
	}));
	const site = generateSite(project, assets.map((asset, i) => ({
		id: records[i].id,
		filename: asset.filename,
		url: `assets/${asset.filename}`,
		assignment: asset.assignment,
		kind: asset.kind,
		type: asset.type,
		name: records[i].name
	})));
	const zip = new import_lib.default();
	zip.file("index.html", site.html);
	zip.file("style.css", site.css);
	zip.file("script.js", site.js);
	zip.file("README.txt", site.readme);
	const folder = zip.folder("assets");
	for (const asset of assets) folder?.file(asset.filename, asset.blob);
	const blob = await zip.generateAsync({ type: "blob" });
	const filename = `${project.slug}-website.zip`;
	downloadBlob(blob, filename);
	return filename;
}
function previewMedia(records) {
	const urls = [];
	return {
		media: records.map((record, index) => {
			const url = URL.createObjectURL(record.blob);
			urls.push(url);
			return {
				id: record.id,
				filename: assetName(index, record),
				url,
				assignment: record.assignment,
				kind: record.kind,
				type: record.type,
				name: record.name
			};
		}),
		revoke: () => urls.forEach((u) => URL.revokeObjectURL(u))
	};
}
//#endregion
export { generateSite as n, previewMedia as r, exportProjectZip as t };
