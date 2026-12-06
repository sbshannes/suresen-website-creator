import JSZip from "jszip";
import { generateSite, assetName, type ResolvedMedia, type SiteAsset } from "./generate-site";
import type { MediaRecord, Project } from "./types";
import { downloadBlob } from "./utils";

export async function exportProjectZip(project: Project, records: MediaRecord[]): Promise<string> {
  const assets: SiteAsset[] = records.map((record, index) => ({
    filename: assetName(index, record),
    blob: record.blob,
    assignment: record.assignment,
    kind: record.kind,
    type: record.type,
  }));

  const media: ResolvedMedia[] = assets.map((asset, i) => ({
    id: records[i]!.id,
    filename: asset.filename,
    url: `assets/${asset.filename}`,
    assignment: asset.assignment,
    kind: asset.kind,
    type: asset.type,
    name: records[i]!.name,
  }));

  const site = generateSite(project, media);
  const zip = new JSZip();
  zip.file("index.html", site.html);
  zip.file("style.css", site.css);
  zip.file("script.js", site.js);
  zip.file("README.txt", site.readme);
  const folder = zip.folder("assets");
  for (const asset of assets) {
    folder?.file(asset.filename, asset.blob);
  }
  const blob = await zip.generateAsync({ type: "blob" });
  const filename = `${project.slug}-website.zip`;
  downloadBlob(blob, filename);
  return filename;
}

export function previewMedia(records: MediaRecord[]): { media: ResolvedMedia[]; revoke: () => void } {
  const urls: string[] = [];
  const media: ResolvedMedia[] = records.map((record, index) => {
    const url = URL.createObjectURL(record.blob);
    urls.push(url);
    return {
      id: record.id,
      filename: assetName(index, record),
      url,
      assignment: record.assignment,
      kind: record.kind,
      type: record.type,
      name: record.name,
    };
  });
  return {
    media,
    revoke: () => urls.forEach((u) => URL.revokeObjectURL(u)),
  };
}
