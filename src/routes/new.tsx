import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { designThumbnail, resolveDesign } from "@/lib/design-engine";
import { useAppStore } from "@/lib/store";
import { defaultContent, defaultSections, type PaletteMode, type Project, type ProjectSections } from "@/lib/types";
import { slugify } from "@/lib/utils";

export const Route = createFileRoute("/new")({ component: NewProject });

function NewProject() {
  const navigate = useNavigate();
  const saveProject = useAppStore((s) => s.saveProject);
  const [customerName, setCustomerName] = useState("");
  const [slug, setSlug] = useState("");
  const [slugTouched, setSlugTouched] = useState(false);
  const [websiteTitle, setWebsiteTitle] = useState("");
  const [lookAndFeel, setLookAndFeel] = useState("");
  const [paletteMode, setPaletteMode] = useState<PaletteMode>("ai");
  const [primary, setPrimary] = useState("#1c4e6a");
  const [accent, setAccent] = useState("#c9a36a");
  const [bg, setBg] = useState("#f4efe6");
  const [sections, setSections] = useState<ProjectSections>(defaultSections());
  const [busy, setBusy] = useState(false);

  const autoSlug = useMemo(() => slugify(customerName || websiteTitle), [customerName, websiteTitle]);

  function toggle(key: keyof ProjectSections) {
    setSections((s) => ({ ...s, [key]: !s[key] }));
  }

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!customerName.trim() || !websiteTitle.trim() || !lookAndFeel.trim()) {
      toast.error("> customer, title, and look & feel are required");
      return;
    }
    setBusy(true);
    const now = Date.now();
    const project: Project = {
      id: crypto.randomUUID(),
      customerName: customerName.trim(),
      slug: slugify(slugTouched ? slug : autoSlug),
      websiteTitle: websiteTitle.trim(),
      lookAndFeel: lookAndFeel.trim(),
      paletteMode,
      palette:
        paletteMode === "custom"
          ? {
              bg,
              surface: "#ffffff",
              text: "#161616",
              muted: "#6b6b6b",
              primary,
              secondary: accent,
              accent,
            }
          : undefined,
      sections,
      content: defaultContent({
        heroHeadline: websiteTitle.trim(),
        heroSubheadline: lookAndFeel.trim().split(/[.!?]/)[0] ?? "",
        footerText: `© ${new Date().getFullYear()} ${websiteTitle.trim()}`,
        seoDescription: `${websiteTitle.trim()} — ${customerName.trim()}`,
      }),
      status: "draft",
      createdAt: now,
      updatedAt: now,
      designSeed: crypto.randomUUID(),
      clientApproved: false,
      changeRequests: [],
      versions: [],
      exportLog: [],
      mediaLikenessConfirmed: false,
    };
    project.thumbnail = designThumbnail(resolveDesign(project), project.websiteTitle);
    await saveProject(project);
    toast.success("> project initialized");
    void navigate({ to: "/projects/$id", params: { id: project.id } });
  }

  return (
    <div className="mx-auto max-w-3xl">
      <p className="eyebrow">New customer site</p>
      <h1 className="title-glow mb-3 text-4xl md:text-5xl">Start a project</h1>
      <p className="lead mb-8">The look-and-feel brief drives a unique layout, type and palette for this customer.</p>

      <form className="panel space-y-5 p-6 md:p-8" onSubmit={(e) => void onSubmit(e)}>
        <Field label="Customer name" hint="legal / trading name">
          <input
            className="field"
            value={customerName}
            onChange={(e) => setCustomerName(e.target.value)}
            required
          />
        </Field>
        <Field label="Project slug" hint="used in the ZIP filename">
          <input
            className="field font-mono"
            value={slugTouched ? slug : autoSlug}
            onChange={(e) => {
              setSlugTouched(true);
              setSlug(e.target.value);
            }}
          />
        </Field>
        <Field label="Website title / brand">
          <input className="field" value={websiteTitle} onChange={(e) => setWebsiteTitle(e.target.value)} required />
        </Field>
        <Field label="Look & feel brief" hint="mood, colours, audience, references — this is the design driver">
          <textarea
            className="field min-h-32"
            value={lookAndFeel}
            onChange={(e) => setLookAndFeel(e.target.value)}
            required
            placeholder="e.g. Warm lakeside restaurant, navy and sand, sunset photography, weekend tourism…"
          />
        </Field>

        <fieldset>
          <legend className="label">Colour palette</legend>
          <div className="flex flex-wrap gap-3">
            <label className="nav-link flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="palette"
                checked={paletteMode === "ai"}
                onChange={() => setPaletteMode("ai")}
              />
              Let the engine decide
            </label>
            <label className="nav-link flex cursor-pointer items-center gap-2">
              <input
                type="radio"
                name="palette"
                checked={paletteMode === "custom"}
                onChange={() => setPaletteMode("custom")}
              />
              Custom
            </label>
          </div>
          {paletteMode === "custom" ? (
            <div className="mt-3 grid grid-cols-3 gap-3">
              <Color label="Primary" value={primary} onChange={setPrimary} />
              <Color label="Accent" value={accent} onChange={setAccent} />
              <Color label="Background" value={bg} onChange={setBg} />
            </div>
          ) : null}
        </fieldset>

        <fieldset>
          <legend className="label">Sections</legend>
          <div className="flex flex-wrap gap-2">
            {(Object.keys(sections) as Array<keyof ProjectSections>).map((key) => (
              <label key={key} className={sections[key] ? "nav-link nav-link-active" : "nav-link"}>
                <input
                  type="checkbox"
                  className="mr-2"
                  checked={sections[key]}
                  onChange={() => toggle(key)}
                />
                {key}
              </label>
            ))}
          </div>
        </fieldset>

        <div className="flex justify-end pt-2">
          <button className="btn-neon" type="submit" disabled={busy}>
            {busy ? "Initializing…" : "Create project"}
          </button>
        </div>
      </form>
    </div>
  );
}

function Field({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="label">
        {label}
        {hint ? <span className="ml-2 font-sans font-normal tracking-normal text-muted">· {hint}</span> : null}
      </span>
      {children}
    </label>
  );
}

function Color({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input type="color" className="h-11 w-full cursor-pointer rounded-sm border border-line bg-bg" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}
