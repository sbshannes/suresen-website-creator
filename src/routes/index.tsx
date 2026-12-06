import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Archive, Copy, Download, FolderOpen, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Typewriter } from "@/components/shell/Typewriter";
import { designThumbnail, resolveDesign } from "@/lib/design-engine";
import { useAppStore } from "@/lib/store";
import { STATUS_LABEL, type Project, type ProjectStatus } from "@/lib/types";
import { formatWhen } from "@/lib/utils";
import { exportProjectZip } from "@/lib/zip-export";

export const Route = createFileRoute("/")({ component: Home });

const FILTERS: Array<{ id: "all" | ProjectStatus; label: string }> = [
  { id: "all", label: "All" },
  { id: "draft", label: "Draft" },
  { id: "preview_ready", label: "Preview Ready" },
  { id: "exported", label: "Exported" },
  { id: "client_approved", label: "Approved" },
  { id: "archived", label: "Archived" },
];

function Home() {
  const projects = useAppStore((s) => s.projects);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["id"]>("all");

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter((p) => {
      if (filter === "all" && p.status === "archived") return false;
      if (filter !== "all" && p.status !== filter) return false;
      if (!q) return true;
      return (
        p.customerName.toLowerCase().includes(q) ||
        p.websiteTitle.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q)
      );
    });
  }, [projects, query, filter]);

  return (
    <div>
      <section className="mb-12 text-center">
        <h1 className="title-glow mb-5 text-3xl md:text-5xl">SureSen Website Builder</h1>
        <p className="mx-auto mb-4 min-h-12 max-w-3xl font-mono text-lg text-neon-cyan md:text-xl" style={{ textShadow: "0 0 10px rgba(0,240,255,0.5)" }}>
          <span>{"> "}</span>
          <Typewriter
            phrases={[
              "Internal Deployment Console",
              "Customer one-pagers · ZIP export ready",
              "Events & Specials media vault",
              "POPIA notices, consent, and data-subject rights",
              "Neon-infused digital infrastructure",
            ]}
          />
        </p>
        <p className="mx-auto mb-8 max-w-2xl text-muted">
          Create, preview, and export high-quality one-page customer websites for any hosting reseller account.
        </p>
        <Link to="/new" className="btn-neon">
          <Plus className="size-4" /> New Project
        </Link>
      </section>

      <section id="projects">
        <div className="mb-5 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="font-mono text-neon-cyan" style={{ textShadow: "0 0 8px rgba(0,240,255,0.6)" }}>
            ./deployed_assets
          </h2>
          <div className="relative w-full md:w-80">
            <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted" />
            <input
              id="project-search"
              className="field pl-10"
              placeholder="Search customer, title, slug…"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="mb-6 flex flex-wrap gap-2">
          {FILTERS.map((f) => (
            <button
              key={f.id}
              className={filter === f.id ? "nav-link nav-link-active" : "nav-link"}
              onClick={() => setFilter(f.id)}
            >
              {f.label}
            </button>
          ))}
        </div>

        {visible.length === 0 ? (
          <div className="panel p-10 text-center">
            <p className="mb-2 font-mono text-neon-cyan">./empty_set</p>
            <p className="mb-5 text-muted">No projects match this filter. Spin up a customer site to begin.</p>
            <Link to="/new" className="btn-neon">
              Create first project
            </Link>
          </div>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {visible.map((project, i) => (
              <ProjectCard key={project.id} project={project} delay={i * 40} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}

function ProjectCard({ project, delay }: { project: Project; delay: number }) {
  const navigate = useNavigate();
  const duplicateProject = useAppStore((s) => s.duplicateProject);
  const saveProject = useAppStore((s) => s.saveProject);
  const removeProject = useAppStore((s) => s.removeProject);
  const loadProjectMedia = useAppStore((s) => s.loadProjectMedia);
  const [confirmDelete, setConfirmDelete] = useState(false);
  const thumb = project.thumbnail || designThumbnail(resolveDesign(project), project.websiteTitle);

  async function onExport() {
    if (project.mediaLikenessConfirmed !== true) {
      const media = await loadProjectMedia(project.id);
      if (media.length > 0) {
        toast.error("> confirm media publication consent on ./POPIA before exporting");
        void navigate({ to: "/projects/$id", params: { id: project.id } });
        return;
      }
    }
    toast.message("> packing ZIP…");
    const media = await loadProjectMedia(project.id);
    const filename = await exportProjectZip(project, media);
    const next: Project = {
      ...project,
      status: project.clientApproved ? "client_approved" : "exported",
      lastExportedAt: Date.now(),
      updatedAt: Date.now(),
      exportLog: [
        { id: crypto.randomUUID(), createdAt: Date.now(), filename, note: "Dashboard export" },
        ...project.exportLog,
      ],
    };
    await saveProject(next);
    toast.success(`> ${filename} ready`);
  }

  async function onDuplicate() {
    const copy = await duplicateProject(project.id);
    if (copy) {
      toast.success("> project duplicated");
      void navigate({ to: "/projects/$id", params: { id: copy.id } });
    }
  }

  async function onArchive() {
    setConfirmDelete(false);
    await saveProject({
      ...project,
      status: project.status === "archived" ? "draft" : "archived",
      updatedAt: Date.now(),
    });
    toast.success(project.status === "archived" ? "> restored from archive" : "> archived");
  }

  async function onDelete() {
    if (!confirmDelete) {
      setConfirmDelete(true);
      return;
    }
    await removeProject(project.id);
    toast.success("> project erased");
  }

  return (
    <article
      className="panel stagger-in overflow-hidden"
      style={{ animationDelay: `${delay}ms` }}
    >
      <div className="relative h-36 overflow-hidden bg-bg">
        <img src={thumb} alt="" className="h-full w-full object-cover" />
        <div className="absolute top-3 right-3 flex gap-2">
          <span className={`status-tag status-${project.status}`}>{STATUS_LABEL[project.status]}</span>
          {project.sample ? <span className="status-tag">Sample</span> : null}
        </div>
      </div>
      <div className="p-5">
        <p className="font-mono text-xs tracking-widest text-muted uppercase">{project.customerName}</p>
        <h3 className="mt-1 text-xl font-semibold">{project.websiteTitle}</h3>
        <p className="mt-2 font-mono text-xs text-muted">updated {formatWhen(project.updatedAt)}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          <Link to="/projects/$id" params={{ id: project.id }} className="btn-ghost text-sm">
            <FolderOpen className="size-4" /> Open
          </Link>
          <button className="btn-ghost text-sm" onClick={() => void onDuplicate()}>
            <Copy className="size-4" /> Duplicate
          </button>
          <button className="btn-ghost text-sm" onClick={() => void onExport()}>
            <Download className="size-4" /> Export ZIP
          </button>
          <button className="btn-danger text-sm" onClick={() => void onArchive()}>
            <Archive className="size-4" /> {project.status === "archived" ? "Restore" : "Archive"}
          </button>
          {confirmDelete ? (
            <>
              <button className="btn-danger text-sm" onClick={() => void onDelete()}>
                <Trash2 className="size-4" /> Confirm erase
              </button>
              <button className="btn-ghost text-sm" onClick={() => setConfirmDelete(false)}>
                Cancel
              </button>
            </>
          ) : (
            <button className="btn-danger text-sm" onClick={() => void onDelete()}>
              <Trash2 className="size-4" /> Delete
            </button>
          )}
        </div>
      </div>
    </article>
  );
}
