import type { MediaRecord, Project } from "./types";

const DB_NAME = "suresen-wb";
const DB_VERSION = 1;

function openDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains("projects")) {
        db.createObjectStore("projects", { keyPath: "id" });
      }
      if (!db.objectStoreNames.contains("media")) {
        const store = db.createObjectStore("media", { keyPath: "id" });
        store.createIndex("byProject", "projectId", { unique: false });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB open failed"));
  });
}

function reqToPromise<T>(req: IDBRequest<T>): Promise<T> {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error ?? new Error("IndexedDB request failed"));
  });
}

export async function idbGetAllProjects(): Promise<Project[]> {
  const db = await openDb();
  const tx = db.transaction("projects", "readonly");
  const rows = await reqToPromise(tx.objectStore("projects").getAll());
  return (rows as Project[]).sort((a, b) => b.updatedAt - a.updatedAt);
}

export async function idbPutProject(project: Project): Promise<void> {
  const db = await openDb();
  const tx = db.transaction("projects", "readwrite");
  await reqToPromise(tx.objectStore("projects").put(project));
}

export async function idbDeleteProject(id: string): Promise<void> {
  const db = await openDb();
  const mediaTx = db.transaction("media", "readwrite");
  const index = mediaTx.objectStore("media").index("byProject");
  const media = (await reqToPromise(index.getAll(id))) as MediaRecord[];
  await Promise.all(media.map((m) => reqToPromise(mediaTx.objectStore("media").delete(m.id))));
  const projTx = db.transaction("projects", "readwrite");
  await reqToPromise(projTx.objectStore("projects").delete(id));
}

export async function idbGetAllMedia(): Promise<MediaRecord[]> {
  const db = await openDb();
  const tx = db.transaction("media", "readonly");
  return (await reqToPromise(tx.objectStore("media").getAll())) as MediaRecord[];
}

export async function idbGetMedia(id: string): Promise<MediaRecord | undefined> {
  const db = await openDb();
  const tx = db.transaction("media", "readonly");
  return (await reqToPromise(tx.objectStore("media").get(id))) as MediaRecord | undefined;
}

export async function idbPutMedia(record: MediaRecord): Promise<void> {
  const db = await openDb();
  const tx = db.transaction("media", "readwrite");
  await reqToPromise(tx.objectStore("media").put(record));
}

export async function idbDeleteMedia(id: string): Promise<void> {
  const db = await openDb();
  const tx = db.transaction("media", "readwrite");
  await reqToPromise(tx.objectStore("media").delete(id));
}

export async function idbGetProjectMedia(projectId: string): Promise<MediaRecord[]> {
  const db = await openDb();
  const tx = db.transaction("media", "readonly");
  const index = tx.objectStore("media").index("byProject");
  const rows = (await reqToPromise(index.getAll(projectId))) as MediaRecord[];
  return rows.sort((a, b) => a.order - b.order);
}

export async function idbWipe(): Promise<void> {
  const db = await openDb();
  await reqToPromise(db.transaction("media", "readwrite").objectStore("media").clear());
  await reqToPromise(db.transaction("projects", "readwrite").objectStore("projects").clear());
}
