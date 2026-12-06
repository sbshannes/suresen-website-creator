import { GripVertical, Trash2, Upload } from "lucide-react";
import { useRef, useState } from "react";
import { toast } from "sonner";
import { compressImageFile, videoPoster } from "@/lib/compress";
import {
  ASSIGNMENT_LABEL,
  type MediaAssignment,
  type MediaKind,
  type MediaRecord,
} from "@/lib/types";
import { formatBytes, uid } from "@/lib/utils";

const ASSIGNMENTS: MediaAssignment[] = ["hero_bg", "about", "gallery", "special_banner", "unassigned"];

export function MediaPanel({
  projectId,
  records,
  onSave,
  onRemove,
  likenessConfirmed = false,
  onLikenessConfirm,
}: {
  projectId: string;
  records: MediaRecord[];
  onSave: (record: MediaRecord) => Promise<void>;
  onRemove: (id: string) => Promise<void>;
  likenessConfirmed?: boolean;
  onLikenessConfirm?: () => void;
}) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [pending, setPending] = useState<File[] | null>(null);
  const [kind, setKind] = useState<MediaKind>("event");
  const [assignment, setAssignment] = useState<MediaAssignment>("gallery");
  const [busy, setBusy] = useState(false);
  const [dragId, setDragId] = useState<string | null>(null);
  const [uploadConsent, setUploadConsent] = useState(false);

  async function ingest(files: File[]) {
    if (!files.length) return;
    if (!uploadConsent) {
      toast.error("> confirm publication consent before storing media");
      return;
    }
    setBusy(true);
    try {
      const nextOrder = records.reduce((m, r) => Math.max(m, r.order), -1) + 1;
      for (let i = 0; i < files.length; i++) {
        const file = files[i]!;
        const isVideo = file.type.startsWith("video/");
        const isImage = file.type.startsWith("image/");
        if (!isVideo && !isImage) {
          toast.error(`> skipped ${file.name} (not image/video)`);
          continue;
        }
        if (isVideo && file.size > 40 * 1024 * 1024) {
          toast.error(`> ${file.name} is over 40MB`);
          continue;
        }
        let blob: Blob = file;
        let width: number | undefined;
        let height: number | undefined;
        let thumb: string | undefined;
        if (isImage) {
          const compressed = await compressImageFile(file);
          blob = compressed.blob;
          width = compressed.width;
          height = compressed.height;
          thumb = compressed.thumb;
        } else {
          try {
            const poster = await videoPoster(file);
            thumb = poster.thumb;
            width = poster.width;
            height = poster.height;
          } catch {
            /* optional poster */
          }
        }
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
          thumb,
        });
      }
      onLikenessConfirm?.();
      toast.success("> media stored in vault");
      setPending(null);
      setUploadConsent(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    const files = [...e.dataTransfer.files];
    if (files.length) {
      setPending(files);
      setUploadConsent(false);
    }
  }

  async function changeAssignment(record: MediaRecord, next: MediaAssignment) {
    await onSave({ ...record, assignment: next });
  }

  async function changeKind(record: MediaRecord, next: MediaKind) {
    await onSave({ ...record, kind: next });
  }

  async function onReorder(targetId: string) {
    if (!dragId || dragId === targetId) return;
    const ordered = [...records].sort((a, b) => a.order - b.order);
    const from = ordered.findIndex((r) => r.id === dragId);
    const to = ordered.findIndex((r) => r.id === targetId);
    if (from < 0 || to < 0) return;
    const [moved] = ordered.splice(from, 1);
    ordered.splice(to, 0, moved!);
    await Promise.all(ordered.map((r, i) => onSave({ ...r, order: i })));
    setDragId(null);
  }

  return (
    <div>
      <div
        className="mb-5 grid min-h-36 place-items-center rounded-md border border-dashed border-neon-cyan/50 bg-bg/60 p-6 text-center"
        onDragOver={(e) => e.preventDefault()}
        onDrop={onDrop}
      >
        <Upload className="mb-2 size-6 text-neon-cyan" />
        <p className="font-mono text-sm text-neon-cyan">Drop photos & videos — or browse</p>
        <p className="mt-1 text-xs text-muted">Images are compressed to 1920px. Videos stored as-is (max 40MB).</p>
        <button type="button" className="btn-ghost mt-4" onClick={() => inputRef.current?.click()}>
          Browse files
        </button>
        <input
          ref={inputRef}
          type="file"
          accept="image/*,video/*"
          multiple
          className="hidden"
          onChange={(e) => {
            const files = [...(e.target.files ?? [])];
            if (files.length) {
              setPending(files);
              setUploadConsent(false);
            }
            e.target.value = "";
          }}
        />
      </div>

      {pending ? (
        <div className="panel mb-5 p-4">
          <p className="label">classify upload · {pending.length} file(s)</p>
          <div className="mb-3 flex flex-wrap gap-2">
            <button type="button" className={kind === "event" ? "nav-link nav-link-active" : "nav-link"} onClick={() => setKind("event")}>
              Event
            </button>
            <button type="button" className={kind === "special" ? "nav-link nav-link-active" : "nav-link"} onClick={() => setKind("special")}>
              Special
            </button>
          </div>
          <label className="label">Place on website</label>
          <select className="field mb-4" value={assignment} onChange={(e) => setAssignment(e.target.value as MediaAssignment)}>
            {ASSIGNMENTS.map((a) => (
              <option key={a} value={a}>
                {ASSIGNMENT_LABEL[a]}
              </option>
            ))}
          </select>
          <ul className="mb-4 font-mono text-xs text-muted">
            {pending.map((f) => (
              <li key={f.name}>
                {f.name} · {formatBytes(f.size)}
              </li>
            ))}
          </ul>
          <label className="mb-4 flex items-start gap-3 text-sm text-muted">
            <input
              type="checkbox"
              className="mt-1 size-4 shrink-0 accent-[#00f0ff]"
              checked={uploadConsent}
              onChange={(e) => setUploadConsent(e.target.checked)}
            />
            <span>
              I confirm these files may be published on the customer website. Identifiable people have consented to
              publication, or no identifiable people appear.
            </span>
          </label>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              className="btn-ghost"
              onClick={() => {
                setPending(null);
                setUploadConsent(false);
              }}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-neon"
              disabled={busy || !uploadConsent}
              onClick={() => void ingest(pending)}
            >
              {busy ? "Optimizing…" : "Store in vault"}
            </button>
          </div>
        </div>
      ) : null}

      {records.length > 0 && !likenessConfirmed ? (
        <p className="mb-4 rounded-md border border-neon-pink/40 bg-neon-pink/10 p-3 font-mono text-xs text-neon-pink">
          Publication consent is not confirmed for this project. Confirm on the ./POPIA tab before exporting.
        </p>
      ) : null}

      {records.length === 0 ? (
        <p className="font-mono text-sm text-muted">./vault_empty — drop media to classify as Event or Special.</p>
      ) : (
        <ul className="grid gap-3 sm:grid-cols-2">
          {records
            .slice()
            .sort((a, b) => a.order - b.order)
            .map((record) => (
              <li
                key={record.id}
                draggable
                onDragStart={() => setDragId(record.id)}
                onDragOver={(e) => e.preventDefault()}
                onDrop={() => void onReorder(record.id)}
                className="overflow-hidden rounded-md border border-line bg-panel"
              >
                <div className="relative h-36 bg-bg">
                  {record.thumb ? (
                    <img src={record.thumb} alt="" className="h-full w-full object-cover" />
                  ) : record.type === "image" ? (
                    <BlobImg blob={record.blob} />
                  ) : (
                    <div className="grid h-full place-items-center font-mono text-xs text-muted">video</div>
                  )}
                  <span className="status-tag absolute top-2 left-2">{record.kind}</span>
                  <GripVertical className="absolute top-2 right-2 size-4 text-fg/80" />
                </div>
                <div className="space-y-2 p-3">
                  <p className="truncate font-mono text-xs text-muted">{record.name}</p>
                  <select
                    className="field py-2 text-sm"
                    value={record.kind}
                    onChange={(e) => void changeKind(record, e.target.value as MediaKind)}
                  >
                    <option value="event">Event</option>
                    <option value="special">Special</option>
                  </select>
                  <select
                    className="field py-2 text-sm"
                    value={record.assignment}
                    onChange={(e) => void changeAssignment(record, e.target.value as MediaAssignment)}
                  >
                    {ASSIGNMENTS.map((a) => (
                      <option key={a} value={a}>
                        {ASSIGNMENT_LABEL[a]}
                      </option>
                    ))}
                  </select>
                  <button type="button" className="btn-danger w-full text-sm" onClick={() => void onRemove(record.id)}>
                    <Trash2 className="size-4" /> Remove
                  </button>
                </div>
              </li>
            ))}
        </ul>
      )}
    </div>
  );
}

function BlobImg({ blob }: { blob: Blob }) {
  const url = URL.createObjectURL(blob);
  return <img src={url} alt="" className="h-full w-full object-cover" onLoad={() => URL.revokeObjectURL(url)} />;
}
