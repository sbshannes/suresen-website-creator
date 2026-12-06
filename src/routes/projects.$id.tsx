import { createFileRoute, Link, useRouterState } from "@tanstack/react-router";
import { BadgeCheck, Download, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { MediaPanel } from "@/components/editor/MediaPanel";
import { PreviewFrame } from "@/components/editor/PreviewFrame";
import { designThumbnail, resolveDesign } from "@/lib/design-engine";
import { DEFAULT_CONSENT, DEFAULT_RETENTION_MONTHS, REGULATOR, RETENTION_OPTIONS, SURESEN_IO, buildCustomerPrivacyMarkdown, resolvePopia } from "@/lib/popia";
import { useAppStore } from "@/lib/store";
import type {
  ChangeRequest,
  MediaRecord,
  PaletteMode,
  Project,
  ProjectContent,
  ProjectSections,
  ServiceItem,
} from "@/lib/types";
import { STATUS_LABEL } from "@/lib/types";
import { formatWhen, uid } from "@/lib/utils";
import { exportProjectZip } from "@/lib/zip-export";

export const Route = createFileRoute("/projects/$id")({ component: Editor });

type Tab = "setup" | "content" | "vault" | "preview" | "feedback" | "history" | "popia";

function Editor() {
  const { id } = Route.useParams();
  const hash = useRouterState({ select: (s) => s.location.hash });
  const ready = useAppStore((s) => s.ready);
  const stored = useAppStore((s) => s.projects.find((p) => p.id === id));
  const saveProject = useAppStore((s) => s.saveProject);
  const saveMedia = useAppStore((s) => s.saveMedia);
  const removeMedia = useAppStore((s) => s.removeMedia);
  const loadProjectMedia = useAppStore((s) => s.loadProjectMedia);

  const [draft, setDraft] = useState<Project | undefined>(stored);
  const [records, setRecords] = useState<MediaRecord[]>([]);
  const [tab, setTab] = useState<Tab>(hash.replace("#", "") === "vault" ? "vault" : "content");
  const [generating, setGenerating] = useState<string[] | null>(null);
  const draftRef = useRef(draft);
  draftRef.current = draft;

  useEffect(() => {
    if (stored && stored.id !== draft?.id) setDraft(stored);
    if (stored && !draft) setDraft(stored);
  }, [stored, draft]);

  useEffect(() => {
    void loadProjectMedia(id).then(setRecords);
  }, [id, loadProjectMedia]);

  const persist = useCallback(
    async (next: Project) => {
      setDraft(next);
      await saveProject(next);
    },
    [saveProject],
  );

  useEffect(() => {
    if (!draft) return;
    const handle = window.setTimeout(() => {
      void saveProject(draft);
    }, 450);
    return () => window.clearTimeout(handle);
  }, [draft, saveProject]);

  const patch = useCallback((partial: Partial<Project>) => {
    const current = draftRef.current;
    if (!current) return;
    setDraft({ ...current, ...partial, updatedAt: Date.now() });
  }, []);

  const patchContent = useCallback((partial: Partial<ProjectContent>) => {
    const current = draftRef.current;
    if (!current) return;
    setDraft({
      ...current,
      content: { ...current.content, ...partial },
      updatedAt: Date.now(),
    });
  }, []);

  async function generate() {
    const current = draftRef.current;
    if (!current) return;
    if (records.length > 0 && !current.mediaLikenessConfirmed) {
      toast.message("> media publication consent is still unchecked — confirm on ./POPIA before a live export");
    }
    const design = resolveDesign(current);
    const logs = [
      "> compiling design system…",
      `> theme lock: ${design.themeName.toLowerCase()}`,
      "> packing media assignments…",
      "> writing index.html / style.css / script.js…",
    ];
    setGenerating([]);
    for (let i = 0; i < logs.length; i++) {
      await wait(280);
      setGenerating(logs.slice(0, i + 1));
    }
    const next: Project = {
      ...current,
      status: current.clientApproved ? "client_approved" : "preview_ready",
      updatedAt: Date.now(),
      thumbnail: designThumbnail(design, current.websiteTitle),
      versions: [
        {
          id: uid(),
          createdAt: Date.now(),
          note: `Generate · ${design.themeName}`,
          content: current.content,
          lookAndFeel: current.lookAndFeel,
          paletteMode: current.paletteMode,
          palette: current.palette,
        },
        ...current.versions,
      ].slice(0, 20),
    };
    await persist(next);
    await wait(240);
    setGenerating([...logs, "> preview ready."]);
    await wait(500);
    setGenerating(null);
    setTab("preview");
    toast.success("> website generated");
  }

  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key === "s") {
        e.preventDefault();
        const current = draftRef.current;
        if (current) void saveProject(current).then(() => toast.success("> saved"));
      }
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        void generate();
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [saveProject]);

  async function onExport() {
    const current = draftRef.current;
    if (!current) return;
    if (records.length > 0 && !current.mediaLikenessConfirmed) {
      toast.error("> confirm media publication consent on ./POPIA before exporting");
      setTab("popia");
      return;
    }
    toast.message("> packing ZIP…");
    const filename = await exportProjectZip(current, records);
    await persist({
      ...current,
      status: current.clientApproved ? "client_approved" : "exported",
      lastExportedAt: Date.now(),
      updatedAt: Date.now(),
      exportLog: [{ id: uid(), createdAt: Date.now(), filename, note: "Editor export" }, ...current.exportLog],
    });
    toast.success(`> ${filename}`);
  }

  async function handleSaveMedia(record: MediaRecord) {
    await saveMedia(record);
    setRecords((rows) => {
      const rest = rows.filter((r) => r.id !== record.id);
      return [...rest, record].sort((a, b) => a.order - b.order);
    });
  }

  async function handleRemoveMedia(mediaId: string) {
    await removeMedia(mediaId);
    setRecords((rows) => rows.filter((r) => r.id !== mediaId));
  }

  if (!ready) return null;
  if (!draft) {
    return (
      <div className="panel p-10 text-center">
        <p className="font-mono text-neon-cyan">./project_not_found</p>
        <Link to="/" className="btn-ghost mt-4 inline-flex">
          Back to dashboard
        </Link>
      </div>
    );
  }

  const tabs: Array<{ id: Tab; label: string }> = [
    { id: "setup", label: "./Setup" },
    { id: "content", label: "./Content" },
    { id: "vault", label: "./Vault" },
    { id: "popia", label: "./POPIA" },
    { id: "preview", label: "./Preview" },
    { id: "feedback", label: "./Changes" },
    { id: "history", label: "./History" },
  ];

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
        <div>
          <p className="font-mono text-xs tracking-widest text-muted uppercase">{draft.customerName}</p>
          <h1 className="title-glow mt-1 text-2xl md:text-4xl">{draft.websiteTitle}</h1>
          <div className="mt-3 flex flex-wrap items-center gap-2">
            <span className={`status-tag status-${draft.status}`}>{STATUS_LABEL[draft.status]}</span>
            <span className="font-mono text-xs text-muted">{draft.slug}.zip</span>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            className={draft.clientApproved ? "nav-link nav-link-active" : "nav-link"}
            onClick={() =>
              patch({
                clientApproved: !draft.clientApproved,
                status: !draft.clientApproved ? "client_approved" : "preview_ready",
              })
            }
          >
            <BadgeCheck className="size-4" /> Client Approved
          </button>
          <button type="button" className="btn-ghost" onClick={() => void generate()}>
            <Sparkles className="size-4" /> Generate
          </button>
          <button type="button" className="btn-neon" onClick={() => void onExport()}>
            <Download className="size-4" /> Download ZIP
          </button>
        </div>
      </div>

      <div className="mb-5 flex flex-wrap gap-1">
        {tabs.map((item) => (
          <button
            key={item.id}
            type="button"
            className={tab === item.id ? "nav-link nav-link-active" : "nav-link"}
            onClick={() => setTab(item.id)}
          >
            {item.label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        {tab !== "preview" ? (
          <section className="panel p-5 md:p-6">
            {tab === "setup" ? <SetupForm draft={draft} patch={patch} /> : null}
            {tab === "content" ? <ContentForm content={draft.content} patchContent={patchContent} /> : null}
            {tab === "vault" ? (
              <MediaPanel
                projectId={draft.id}
                records={records}
                likenessConfirmed={draft.mediaLikenessConfirmed === true}
                onSave={handleSaveMedia}
                onRemove={handleRemoveMedia}
                onLikenessConfirm={() => patch({ mediaLikenessConfirmed: true })}
              />
            ) : null}
            {tab === "popia" ? <PopiaForm draft={draft} patch={patch} patchContent={patchContent} /> : null}
            {tab === "feedback" ? <FeedbackForm draft={draft} patch={patch} /> : null}
            {tab === "history" ? <HistoryPanel draft={draft} patch={patch} /> : null}
          </section>
        ) : (
          <section className="panel hidden p-4 md:hidden">
            <p className="font-mono text-sm text-muted">Full preview</p>
          </section>
        )}
        <PreviewFrame project={draft} records={records} className={tab === "preview" ? "xl:col-span-2" : ""} />
      </div>

      {generating ? (
        <div className="fixed inset-0 z-50 grid place-items-center bg-black/70 p-4">
          <pre className="panel w-full max-w-lg p-6 font-mono text-sm text-neon-green">
            {generating.map((line) => (
              <div key={line}>{line}</div>
            ))}
          </pre>
        </div>
      ) : null}
    </div>
  );
}

function SetupForm({ draft, patch }: { draft: Project; patch: (p: Partial<Project>) => void }) {
  const design = resolveDesign(draft);
  return (
    <div className="space-y-4">
      <label className="block">
        <span className="label">Customer name</span>
        <input className="field" value={draft.customerName} onChange={(e) => patch({ customerName: e.target.value })} />
      </label>
      <label className="block">
        <span className="label">Slug</span>
        <input className="field font-mono" value={draft.slug} onChange={(e) => patch({ slug: e.target.value })} />
      </label>
      <label className="block">
        <span className="label">Website title</span>
        <input className="field" value={draft.websiteTitle} onChange={(e) => patch({ websiteTitle: e.target.value })} />
      </label>
      <label className="block">
        <span className="label">Look & feel brief</span>
        <textarea
          className="field min-h-28"
          value={draft.lookAndFeel}
          onChange={(e) => patch({ lookAndFeel: e.target.value })}
        />
      </label>
      <fieldset>
        <legend className="label">Palette</legend>
        <div className="mb-3 flex gap-2">
          {(["ai", "custom"] as PaletteMode[]).map((mode) => (
            <button
              key={mode}
              type="button"
              className={draft.paletteMode === mode ? "nav-link nav-link-active" : "nav-link"}
              onClick={() => patch({ paletteMode: mode })}
            >
              {mode === "ai" ? "Engine decides" : "Custom"}
            </button>
          ))}
        </div>
        {draft.paletteMode === "custom" ? (
          <div className="grid grid-cols-3 gap-3">
            <Color
              label="Primary"
              value={draft.palette?.primary ?? "#1c4e6a"}
              onChange={(primary) =>
                patch({
                  palette: {
                    bg: draft.palette?.bg ?? "#f4efe6",
                    surface: "#ffffff",
                    text: "#161616",
                    muted: "#6b6b6b",
                    primary,
                    secondary: draft.palette?.secondary ?? "#c9a36a",
                    accent: draft.palette?.accent ?? "#c9a36a",
                  },
                })
              }
            />
            <Color
              label="Accent"
              value={draft.palette?.accent ?? "#c9a36a"}
              onChange={(accent) =>
                patch({
                  palette: {
                    ...(draft.palette ?? {
                      bg: "#f4efe6",
                      surface: "#ffffff",
                      text: "#161616",
                      muted: "#6b6b6b",
                      primary: "#1c4e6a",
                      secondary: accent,
                      accent,
                    }),
                    accent,
                    secondary: accent,
                  },
                })
              }
            />
            <Color
              label="Background"
              value={draft.palette?.bg ?? "#f4efe6"}
              onChange={(bg) =>
                patch({
                  palette: {
                    ...(draft.palette ?? {
                      bg,
                      surface: "#ffffff",
                      text: "#161616",
                      muted: "#6b6b6b",
                      primary: "#1c4e6a",
                      secondary: "#c9a36a",
                      accent: "#c9a36a",
                    }),
                    bg,
                  },
                })
              }
            />
          </div>
        ) : null}
      </fieldset>
      <fieldset>
        <legend className="label">Sections</legend>
        <div className="flex flex-wrap gap-2">
          {(Object.keys(draft.sections) as Array<keyof ProjectSections>).map((key) => (
            <button
              key={key}
              type="button"
              className={draft.sections[key] ? "nav-link nav-link-active" : "nav-link"}
              onClick={() => patch({ sections: { ...draft.sections, [key]: !draft.sections[key] } })}
            >
              {key}
            </button>
          ))}
        </div>
      </fieldset>
      <p className="font-mono text-xs text-muted">
        Active theme: {design.themeName} · {design.hero} hero · {design.services} services
      </p>
    </div>
  );
}

function ContentForm({
  content,
  patchContent,
}: {
  content: ProjectContent;
  patchContent: (p: Partial<ProjectContent>) => void;
}) {
  function patchService(id: string, partial: Partial<ServiceItem>) {
    patchContent({
      services: content.services.map((s) => (s.id === id ? { ...s, ...partial } : s)),
    });
  }

  return (
    <div className="space-y-4">
      <Text label="Hero headline" value={content.heroHeadline} onChange={(heroHeadline) => patchContent({ heroHeadline })} />
      <Area label="Hero subheadline" value={content.heroSubheadline} onChange={(heroSubheadline) => patchContent({ heroSubheadline })} />
      <Text label="CTA label" value={content.ctaLabel} onChange={(ctaLabel) => patchContent({ ctaLabel })} />
      <Text label="About title" value={content.aboutTitle} onChange={(aboutTitle) => patchContent({ aboutTitle })} />
      <Area label="About (markdown)" value={content.aboutText} onChange={(aboutText) => patchContent({ aboutText })} tall />
      <Text label="Services title" value={content.servicesTitle} onChange={(servicesTitle) => patchContent({ servicesTitle })} />
      {content.services.map((service, i) => (
        <div key={service.id} className="rounded-md border border-line bg-bg/50 p-3">
          <p className="label">service {String(i + 1).padStart(2, "0")}</p>
          <input
            className="field mb-2"
            value={service.title}
            onChange={(e) => patchService(service.id, { title: e.target.value })}
          />
          <textarea
            className="field min-h-20"
            value={service.description}
            onChange={(e) => patchService(service.id, { description: e.target.value })}
          />
        </div>
      ))}
      <button
        type="button"
        className="btn-ghost"
        onClick={() =>
          patchContent({
            services: [...content.services, { id: uid(), title: "New service", description: "" }],
          })
        }
      >
        Add service
      </button>
      <Text label="Gallery title" value={content.galleryTitle} onChange={(galleryTitle) => patchContent({ galleryTitle })} />
      <Area label="Gallery intro" value={content.galleryIntro} onChange={(galleryIntro) => patchContent({ galleryIntro })} />
      <Text label="Specials title" value={content.specialsTitle} onChange={(specialsTitle) => patchContent({ specialsTitle })} />
      <Text label="Contact title" value={content.contactTitle} onChange={(contactTitle) => patchContent({ contactTitle })} />
      <Area label="Contact intro" value={content.contactIntro} onChange={(contactIntro) => patchContent({ contactIntro })} />
      <Text label="Email" value={content.contactEmail} onChange={(contactEmail) => patchContent({ contactEmail })} />
      <Text label="Phone (optional)" value={content.contactPhone} onChange={(contactPhone) => patchContent({ contactPhone })} />
      <Text label="Address" value={content.contactAddress} onChange={(contactAddress) => patchContent({ contactAddress })} />
      <Text
        label="Form endpoint (Formspree URL, optional)"
        value={content.contactEndpoint}
        onChange={(contactEndpoint) => patchContent({ contactEndpoint })}
      />
      {content.contactEndpoint.trim() ? (
        <p className="rounded-md border border-neon-pink/40 bg-neon-pink/10 p-3 font-mono text-xs text-muted">
          Cross-border operator: submissions leave this browser and may be stored outside South Africa. Disclose this on the ./POPIA tab (the generated notice already does).
        </p>
      ) : null}
      <Text label="Footer" value={content.footerText} onChange={(footerText) => patchContent({ footerText })} />
      <Area label="SEO description" value={content.seoDescription} onChange={(seoDescription) => patchContent({ seoDescription })} />
    </div>
  );
}

function PopiaForm({
  draft,
  patch,
  patchContent,
}: {
  draft: Project;
  patch: (p: Partial<Project>) => void;
  patchContent: (p: Partial<ProjectContent>) => void;
}) {
  const resolved = resolvePopia(draft);
  const generated = buildCustomerPrivacyMarkdown(draft, {
    officerName: resolved.officerName,
    officerEmail: resolved.officerEmail,
    retentionMonths: resolved.retentionMonths,
  });
  const customPolicy = (draft.content.privacyPolicy || "").trim().length > 0;
  const endpoint = draft.content.contactEndpoint.trim();

  return (
    <div className="space-y-4">
      <p className="text-sm text-muted">
        These fields are published on the customer site under <span className="font-mono text-neon-cyan">#privacy</span>. The
        visitor cannot send the contact form until they tick consent.
      </p>

      <Text
        label="Information Officer name"
        value={draft.content.privacyOfficerName}
        onChange={(privacyOfficerName) => patchContent({ privacyOfficerName })}
      />
      <p className="font-mono text-xs text-muted">Fallback: {draft.customerName}</p>
      <Text
        label="Information Officer email"
        value={draft.content.privacyOfficerEmail}
        onChange={(privacyOfficerEmail) => patchContent({ privacyOfficerEmail })}
      />
      <p className="font-mono text-xs text-muted">
        Fallback: {draft.content.contactEmail || SURESEN_IO.email}
      </p>

      <fieldset>
        <legend className="label">Enquiry retention</legend>
        <div className="flex flex-wrap gap-2">
          {RETENTION_OPTIONS.map((months) => (
            <button
              key={months}
              type="button"
              className={
                (draft.content.retentionMonths || DEFAULT_RETENTION_MONTHS) === months
                  ? "nav-link nav-link-active"
                  : "nav-link"
              }
              onClick={() => patchContent({ retentionMonths: months })}
            >
              {months} months
            </button>
          ))}
        </div>
      </fieldset>

      <Area
        label="Form consent wording"
        value={draft.content.formConsentText || DEFAULT_CONSENT}
        onChange={(formConsentText) => patchContent({ formConsentText })}
      />

      <label className="block">
        <span className="label">
          Privacy notice {customPolicy ? "· custom" : "· generated"}
        </span>
        <textarea
          className="field min-h-48 font-mono text-sm"
          value={draft.content.privacyPolicy || generated}
          onChange={(e) => patchContent({ privacyPolicy: e.target.value })}
        />
      </label>
      <button
        type="button"
        className="btn-ghost text-sm"
        onClick={() => {
          patchContent({ privacyPolicy: "" });
          toast.success("> restored generated notice");
        }}
      >
        Reset to generated notice
      </button>

      {endpoint ? (
        <p className="rounded-md border border-neon-pink/40 bg-neon-pink/10 p-3 text-sm text-muted">
          Form endpoint is set. Submissions are a <strong className="text-fg">cross-border transfer</strong> to that operator.
          The generated notice names the URL. Confirm the operator’s contract and security with the customer before going live.
        </p>
      ) : (
        <p className="font-mono text-xs text-muted">
          No form processor configured — enquiries open a mailto to the Information Officer.
        </p>
      )}

      <label className="flex items-start gap-3 rounded-md border border-line bg-bg/50 p-4 text-sm">
        <input
          type="checkbox"
          className="mt-1 size-4 accent-[#00f0ff]"
          checked={draft.mediaLikenessConfirmed === true}
          onChange={(e) => patch({ mediaLikenessConfirmed: e.target.checked })}
        />
        <span>
          <span className="font-mono text-neon-cyan">Likeness / publication consent.</span> Media assigned to this site may
          be published. Identifiable people have consented, or no identifiable people appear. ZIP export is blocked until
          this is ticked when the vault is not empty.
        </span>
      </label>

      <p className="font-mono text-xs text-muted">
        Complaints: {REGULATOR.name} · {REGULATOR.email}
      </p>
    </div>
  );
}

function FeedbackForm({ draft, patch }: { draft: Project; patch: (p: Partial<Project>) => void }) {
  const [author, setAuthor] = useState("SureSen staff");
  const [category, setCategory] = useState<ChangeRequest["category"]>("content");
  const [message, setMessage] = useState("");

  function add() {
    if (!message.trim()) return;
    const entry: ChangeRequest = {
      id: uid(),
      createdAt: Date.now(),
      author: author.trim() || "Staff",
      category,
      message: message.trim(),
      resolved: false,
    };
    patch({ changeRequests: [entry, ...draft.changeRequests] });
    setMessage("");
    toast.success("> change request logged");
  }

  return (
    <div>
      <p className="mb-4 text-sm text-muted">Structured feedback stays attached to this customer project.</p>
      <label className="mb-3 block">
        <span className="label">Author</span>
        <input className="field" value={author} onChange={(e) => setAuthor(e.target.value)} />
      </label>
      <div className="mb-3 flex flex-wrap gap-2">
        {(["content", "design", "media", "other"] as const).map((c) => (
          <button key={c} type="button" className={category === c ? "nav-link nav-link-active" : "nav-link"} onClick={() => setCategory(c)}>
            {c}
          </button>
        ))}
      </div>
      <textarea className="field mb-3 min-h-24" value={message} onChange={(e) => setMessage(e.target.value)} placeholder="What should change?" />
      <button type="button" className="btn-neon mb-6" onClick={add}>
        Request changes
      </button>
      <ul className="space-y-3">
        {draft.changeRequests.length === 0 ? (
          <li className="font-mono text-sm text-muted">./no_requests</li>
        ) : (
          draft.changeRequests.map((req) => (
            <li key={req.id} className="rounded-md border border-line bg-bg/40 p-3">
              <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                <span className="status-tag">{req.category}</span>
                <span className="font-mono text-xs text-muted">{formatWhen(req.createdAt)}</span>
              </div>
              <p className="text-sm">{req.message}</p>
              <p className="mt-1 font-mono text-xs text-muted">{req.author}</p>
              <button
                type="button"
                className="btn-ghost mt-2 text-xs"
                onClick={() =>
                  patch({
                    changeRequests: draft.changeRequests.map((r) =>
                      r.id === req.id ? { ...r, resolved: !r.resolved } : r,
                    ),
                  })
                }
              >
                {req.resolved ? "Reopen" : "Mark resolved"}
              </button>
            </li>
          ))
        )}
      </ul>
    </div>
  );
}

function HistoryPanel({ draft, patch }: { draft: Project; patch: (p: Partial<Project>) => void }) {
  return (
    <div className="space-y-6">
      <div>
        <h3 className="mb-2 font-mono text-neon-cyan">./generation_history</h3>
        {draft.versions.length === 0 ? (
          <p className="text-sm text-muted">Generate a website to snapshot this version.</p>
        ) : (
          <ul className="space-y-2">
            {draft.versions.map((v) => (
              <li key={v.id} className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-line p-3">
                <div>
                  <p className="text-sm">{v.note}</p>
                  <p className="font-mono text-xs text-muted">{formatWhen(v.createdAt)}</p>
                </div>
                <button
                  type="button"
                  className="btn-ghost text-sm"
                  onClick={() => {
                    patch({
                      content: v.content,
                      lookAndFeel: v.lookAndFeel,
                      paletteMode: v.paletteMode,
                      palette: v.palette,
                    });
                    toast.success("> version restored");
                  }}
                >
                  Restore
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div>
        <h3 className="mb-2 font-mono text-neon-cyan">./export_log</h3>
        {draft.exportLog.length === 0 ? (
          <p className="text-sm text-muted">No ZIP downloads yet.</p>
        ) : (
          <ul className="space-y-2 font-mono text-sm text-muted">
            {draft.exportLog.map((e) => (
              <li key={e.id}>
                {formatWhen(e.createdAt)} — {e.filename}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Text({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <input className="field" value={value} onChange={(e) => onChange(e.target.value)} />
    </label>
  );
}

function Area({
  label,
  value,
  onChange,
  tall,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  tall?: boolean;
}) {
  return (
    <label className="block">
      <span className="label">{label}</span>
      <textarea className={tall ? "field min-h-36" : "field min-h-24"} value={value} onChange={(e) => onChange(e.target.value)} />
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

function wait(ms: number) {
  return new Promise((r) => setTimeout(r, ms));
}
