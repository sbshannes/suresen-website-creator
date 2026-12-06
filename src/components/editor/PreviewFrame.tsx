import { Monitor, Smartphone, Tablet } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { generateSite } from "@/lib/generate-site";
import type { MediaRecord, Project } from "@/lib/types";
import { previewMedia } from "@/lib/zip-export";
import { cn } from "@/lib/utils";

type Device = "desktop" | "tablet" | "mobile";

const WIDTH: Record<Device, number> = { desktop: 1200, tablet: 768, mobile: 390 };

export function PreviewFrame({
  project,
  records,
  className,
}: {
  project: Project;
  records: MediaRecord[];
  className?: string;
}) {
  const [device, setDevice] = useState<Device>("desktop");
  const [doc, setDoc] = useState("");

  const key = useMemo(
    () =>
      JSON.stringify({
        t: project.updatedAt,
        look: project.lookAndFeel,
        seed: project.designSeed,
        content: project.content,
        sections: project.sections,
        palette: project.palette,
        mode: project.paletteMode,
        media: records.map((r) => r.id + r.assignment + r.order),
      }),
    [project, records],
  );

  useEffect(() => {
    const { media, revoke } = previewMedia(records);
    const site = generateSite(project, media);
    setDoc(site.previewDocument);
    return revoke;
  }, [key, project, records]);

  const width = WIDTH[device];

  return (
    <div className={cn("flex min-h-0 flex-1 flex-col", className)}>
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <p className="text-sm font-semibold text-ink">Live preview</p>
        <div className="flex gap-1">
          <DeviceBtn icon={Monitor} active={device === "desktop"} onClick={() => setDevice("desktop")} label="Desktop" />
          <DeviceBtn icon={Tablet} active={device === "tablet"} onClick={() => setDevice("tablet")} label="Tablet" />
          <DeviceBtn icon={Smartphone} active={device === "mobile"} onClick={() => setDevice("mobile")} label="Mobile" />
        </div>
      </div>
      <div className="min-h-[420px] flex-1 overflow-auto rounded-[14px] border border-line bg-bg-alt p-3 md:p-4">
        <div
          className="mx-auto h-full overflow-hidden rounded-[14px] border border-line bg-white shadow-[0_24px_48px_rgba(15,39,68,0.12)]"
          style={{ width: device === "desktop" ? "100%" : Math.min(width, 1200), maxWidth: "100%", minHeight: 520 }}
        >
          <iframe
            title="Website preview"
            className="h-[640px] w-full bg-white md:h-[720px]"
            sandbox="allow-forms allow-scripts allow-same-origin"
            srcDoc={doc}
          />
        </div>
      </div>
    </div>
  );
}

function DeviceBtn({
  icon: Icon,
  active,
  onClick,
  label,
}: {
  icon: typeof Monitor;
  active: boolean;
  onClick: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      className={active ? "nav-link nav-link-active" : "nav-link"}
      onClick={onClick}
      aria-label={label}
      title={label}
    >
      <Icon className="size-4" />
    </button>
  );
}
