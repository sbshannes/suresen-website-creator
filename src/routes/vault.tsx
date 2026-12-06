import { createFileRoute, Link } from "@tanstack/react-router";
import { useMemo } from "react";
import { ASSIGNMENT_LABEL } from "@/lib/types";
import { useAppStore } from "@/lib/store";
import { formatBytes, formatWhen } from "@/lib/utils";

export const Route = createFileRoute("/vault")({ component: Vault });

function Vault() {
  const projects = useAppStore((s) => s.projects);
  const media = useAppStore((s) => s.media);

  const groups = useMemo(() => {
    return projects
      .map((project) => ({
        project,
        items: media.filter((m) => m.projectId === project.id).sort((a, b) => a.order - b.order),
      }))
      .filter((g) => g.items.length > 0);
  }, [projects, media]);

  return (
    <div>
      <p className="eyebrow">Events and specials</p>
      <h1 className="title-glow mb-3 text-4xl md:text-5xl">Media vault</h1>
      <p className="lead mb-8">
        Every photo and video across customer projects. Open a project to upload, classify, and place media on the site.
        Do not publish photographs of identifiable people without their consent.
      </p>

      {groups.length === 0 ? (
        <div className="panel p-10 text-center">
          <p className="text-lg font-semibold text-ink">Vault is empty</p>
          <p className="mt-2 text-muted">Create a project, then drop photos and videos into its vault.</p>
        </div>
      ) : (
        <div className="space-y-8">
          {groups.map(({ project, items }) => (
            <section key={project.id} className="panel p-5">
              <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-2xl">{project.customerName}</h2>
                  <p className="text-sm text-muted">{project.websiteTitle}</p>
                </div>
                <Link to="/projects/$id" params={{ id: project.id }} hash="vault" className="btn-ghost">
                  Open vault
                </Link>
              </div>
              <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                {items.map((item) => (
                  <li key={item.id} className="overflow-hidden rounded-md border border-line bg-bg">
                    <div className="h-28 bg-panel">
                      {item.thumb ? (
                        <img src={item.thumb} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <div className="grid h-full place-items-center text-xs text-muted">{item.type}</div>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="truncate text-xs font-medium">{item.name}</p>
                      <p className="mt-1 text-xs text-muted">
                        {item.kind} · {ASSIGNMENT_LABEL[item.assignment]} · {formatBytes(item.size)}
                      </p>
                      <p className="text-[11px] text-muted">{formatWhen(item.createdAt)}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
      )}
    </div>
  );
}
