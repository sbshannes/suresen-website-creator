export type ProjectStatus =
  | "draft"
  | "preview_ready"
  | "exported"
  | "client_approved"
  | "archived";

export type SectionKey = "hero" | "about" | "services" | "gallery" | "contact";

export type MediaKind = "event" | "special";
export type MediaType = "image" | "video";
export type MediaAssignment =
  | "hero_bg"
  | "about"
  | "gallery"
  | "special_banner"
  | "unassigned";

export type PaletteMode = "ai" | "custom";

export interface Palette {
  bg: string;
  surface: string;
  text: string;
  muted: string;
  primary: string;
  secondary: string;
  accent: string;
}

export interface ServiceItem {
  id: string;
  title: string;
  description: string;
}

export interface ProjectContent {
  heroHeadline: string;
  heroSubheadline: string;
  ctaLabel: string;
  aboutTitle: string;
  aboutText: string;
  servicesTitle: string;
  services: ServiceItem[];
  galleryTitle: string;
  galleryIntro: string;
  specialsTitle: string;
  contactTitle: string;
  contactIntro: string;
  contactEmail: string;
  contactPhone: string;
  contactAddress: string;
  contactEndpoint: string;
  footerText: string;
  seoDescription: string;
  privacyOfficerName: string;
  privacyOfficerEmail: string;
  privacyPolicy: string;
  formConsentText: string;
  retentionMonths: number;
}

export interface ProjectSections {
  hero: boolean;
  about: boolean;
  services: boolean;
  gallery: boolean;
  contact: boolean;
}

export interface ChangeRequest {
  id: string;
  createdAt: number;
  author: string;
  category: "content" | "design" | "media" | "other";
  message: string;
  resolved: boolean;
}

export interface VersionEntry {
  id: string;
  createdAt: number;
  note: string;
  content: ProjectContent;
  lookAndFeel: string;
  paletteMode: PaletteMode;
  palette?: Palette;
}

export interface ExportLogEntry {
  id: string;
  createdAt: number;
  filename: string;
  note: string;
}

export interface Project {
  id: string;
  customerName: string;
  slug: string;
  websiteTitle: string;
  lookAndFeel: string;
  paletteMode: PaletteMode;
  palette?: Palette;
  sections: ProjectSections;
  content: ProjectContent;
  status: ProjectStatus;
  createdAt: number;
  updatedAt: number;
  lastExportedAt?: number;
  thumbnail?: string;
  designSeed: string;
  sample?: boolean;
  clientApproved: boolean;
  changeRequests: ChangeRequest[];
  versions: VersionEntry[];
  exportLog: ExportLogEntry[];
  mediaLikenessConfirmed: boolean;
}

export interface MediaRecord {
  id: string;
  projectId: string;
  kind: MediaKind;
  type: MediaType;
  name: string;
  mime: string;
  assignment: MediaAssignment;
  order: number;
  createdAt: number;
  size: number;
  width?: number;
  height?: number;
  blob: Blob;
  thumb?: string;
}

export type MediaMeta = Omit<MediaRecord, "blob">;

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  draft: "Draft",
  preview_ready: "Preview Ready",
  exported: "Exported",
  client_approved: "Client Approved",
  archived: "Archived",
};

export const ASSIGNMENT_LABEL: Record<MediaAssignment, string> = {
  hero_bg: "Hero background",
  about: "About section",
  gallery: "Gallery grid",
  special_banner: "Specials banner",
  unassigned: "Unassigned",
};

export function defaultSections(): ProjectSections {
  return {
    hero: true,
    about: true,
    services: true,
    gallery: true,
    contact: true,
  };
}

export function defaultContent(partial?: Partial<ProjectContent>): ProjectContent {
  const defaults: ProjectContent = {
    heroHeadline: "",
    heroSubheadline: "",
    ctaLabel: "Get in touch",
    aboutTitle: "About us",
    aboutText: "",
    servicesTitle: "What we offer",
    services: [
      { id: crypto.randomUUID(), title: "Service one", description: "Describe this offering." },
      { id: crypto.randomUUID(), title: "Service two", description: "Describe this offering." },
      { id: crypto.randomUUID(), title: "Service three", description: "Describe this offering." },
    ],
    galleryTitle: "Events & moments",
    galleryIntro: "A look at recent events and highlights.",
    specialsTitle: "Current specials",
    contactTitle: "Contact",
    contactIntro: "Tell us what you need — we will get back to you shortly.",
    contactEmail: "",
    contactPhone: "",
    contactAddress: "",
    contactEndpoint: "",
    footerText: "",
    seoDescription: "",
    privacyOfficerName: "",
    privacyOfficerEmail: "",
    privacyPolicy: "",
    formConsentText: "",
    retentionMonths: 12,
  };
  return {
    ...defaults,
    ...partial,
    privacyOfficerName: partial?.privacyOfficerName ?? "",
    privacyOfficerEmail: partial?.privacyOfficerEmail ?? "",
    privacyPolicy: partial?.privacyPolicy ?? "",
    formConsentText: partial?.formConsentText ?? "",
    retentionMonths:
      typeof partial?.retentionMonths === "number" && partial.retentionMonths > 0 ? partial.retentionMonths : 12,
  };
}
