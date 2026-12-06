import { create } from "zustand";
import {
  idbDeleteMedia,
  idbDeleteProject,
  idbGetAllMedia,
  idbGetAllProjects,
  idbGetProjectMedia,
  idbPutMedia,
  idbPutProject,
  idbWipe,
} from "./idb";
import { seedIfEmpty } from "./seed";
import { defaultContent, type MediaMeta, type MediaRecord, type Project } from "./types";
import { downloadBlob } from "./utils";

interface AppState {
  ready: boolean;
  projects: Project[];
  media: MediaMeta[];
  hydrate: () => Promise<void>;
  saveProject: (project: Project) => Promise<void>;
  removeProject: (id: string) => Promise<void>;
  duplicateProject: (id: string) => Promise<Project | undefined>;
  saveMedia: (record: MediaRecord) => Promise<void>;
  removeMedia: (id: string) => Promise<void>;
  loadProjectMedia: (projectId: string) => Promise<MediaRecord[]>;
  wipeAll: () => Promise<void>;
  exportAccessCopy: () => Promise<void>;
}

function toMeta(record: MediaRecord): MediaMeta {
  const { blob: _blob, ...meta } = record;
  return meta;
}

function normalizeProject(project: Project): Project {
  return {
    ...project,
    mediaLikenessConfirmed: project.mediaLikenessConfirmed === true || project.sample === true,
    clientApproved: Boolean(project.clientApproved),
    changeRequests: project.changeRequests ?? [],
    versions: project.versions ?? [],
    exportLog: project.exportLog ?? [],
    content: defaultContent(project.content),
  };
}

export const useAppStore = create<AppState>((set, get) => ({
  ready: false,
  projects: [],
  media: [],

  hydrate: async () => {
    try {
      if (typeof indexedDB === "undefined") {
        set({ ready: true });
        return;
      }
      await seedIfEmpty();
      const [projects, records] = await Promise.all([idbGetAllProjects(), idbGetAllMedia()]);
      set({
        ready: true,
        projects: projects.map(normalizeProject),
        media: records.map(toMeta),
      });
    } catch (err) {
      console.error("[suresen-wb] hydrate failed", err);
      set({ ready: true });
    }
  },

  saveProject: async (project) => {
    const next = normalizeProject(project);
    await idbPutProject(next);
    set({
      projects: [next, ...get().projects.filter((p) => p.id !== next.id)].sort(
        (a, b) => b.updatedAt - a.updatedAt,
      ),
    });
  },

  removeProject: async (id) => {
    await idbDeleteProject(id);
    set({
      projects: get().projects.filter((p) => p.id !== id),
      media: get().media.filter((m) => m.projectId !== id),
    });
  },

  duplicateProject: async (id) => {
    const source = get().projects.find((p) => p.id === id);
    if (!source) return;
    const now = Date.now();
    const copy: Project = {
      ...source,
      id: crypto.randomUUID(),
      customerName: `${source.customerName} (copy)`,
      slug: `${source.slug}-copy`,
      status: "draft",
      clientApproved: false,
      sample: false,
      createdAt: now,
      updatedAt: now,
      lastExportedAt: undefined,
      exportLog: [],
      versions: [],
      changeRequests: [],
      designSeed: crypto.randomUUID(),
      mediaLikenessConfirmed: source.mediaLikenessConfirmed === true,
    };
    await idbPutProject(copy);
    const records = await idbGetProjectMedia(id);
    for (const record of records) {
      const cloned: MediaRecord = {
        ...record,
        id: crypto.randomUUID(),
        projectId: copy.id,
        createdAt: now,
      };
      await idbPutMedia(cloned);
    }
    const media = await idbGetAllMedia();
    set({
      projects: [copy, ...get().projects].sort((a, b) => b.updatedAt - a.updatedAt),
      media: media.map(toMeta),
    });
    return copy;
  },

  saveMedia: async (record) => {
    await idbPutMedia(record);
    const meta = toMeta(record);
    set({
      media: [meta, ...get().media.filter((m) => m.id !== record.id)].sort((a, b) => a.order - b.order),
    });
  },

  removeMedia: async (id) => {
    await idbDeleteMedia(id);
    set({ media: get().media.filter((m) => m.id !== id) });
  },

  loadProjectMedia: async (projectId) => idbGetProjectMedia(projectId),

  wipeAll: async () => {
    await idbWipe();
    set({ projects: [], media: [] });
  },

  exportAccessCopy: async () => {
    const { projects, media } = get();
    const payload = {
      exportedAt: new Date().toISOString(),
      responsibleParty: "SureSen Business Services",
      notice:
        "POPIA access copy of records stored in this browser. Media files themselves are not embedded; export each project ZIP for the published assets.",
      projects,
      media,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    downloadBlob(blob, `suresen-popia-access-${new Date().toISOString().slice(0, 10)}.json`);
  },
}));

export function useProject(id: string | undefined): Project | undefined {
  return useAppStore((s) => s.projects.find((p) => p.id === id));
}
