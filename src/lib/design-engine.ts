import type { Palette, Project } from "./types";
import { hashString } from "./utils";

export type HeroLayout = "overlay" | "split" | "stacked" | "minimal";
export type GalleryLayout = "grid" | "masonry" | "carousel";
export type ServicesLayout = "cards" | "list" | "bento";
export type NavStyle = "solid" | "transparent";
export type ButtonStyle = "filled" | "outline" | "pill";

export interface FontPair {
  heading: string;
  headingWeights: string;
  body: string;
  bodyWeights: string;
  href: string;
}

export interface SiteDesign {
  themeId: string;
  themeName: string;
  fonts: FontPair;
  colors: Palette & { headerBg: string; heroOverlay: string; footerBg: string };
  hero: HeroLayout;
  gallery: GalleryLayout;
  services: ServicesLayout;
  nav: NavStyle;
  button: ButtonStyle;
  radius: number;
  uppercaseHeadings: boolean;
  headingTracking: string;
  grain: boolean;
  dropcap: boolean;
  imageFrame: "none" | "shadow" | "polaroid";
  accentLine: boolean;
}

interface ThemePreset {
  id: string;
  name: string;
  keywords: string[];
  colors: SiteDesign["colors"];
  fonts: FontPair[];
  radius: number[];
  uppercaseHeadings?: boolean;
  headingTracking?: string;
  grain?: boolean;
  dropcap?: boolean;
}

const FONTS = {
  playfair: pair("Playfair Display", "600;700", "Source Sans 3", "400;600"),
  cormorant: pair("Cormorant Garamond", "600;700", "Nunito", "400;600"),
  oswald: pair("Oswald", "500;600", "Barlow", "400;600"),
  fraunces: pair("Fraunces", "600;700", "Outfit", "400;600"),
  bebas: pair("Bebas Neue", "400", "Karla", "400;600"),
  libre: pair("Libre Baskerville", "400;700", "Work Sans", "400;600"),
  syne: pair("Syne", "600;700;800", "DM Sans", "400;500"),
  cinzel: pair("Cinzel", "600;700", "Lato", "400;700"),
  archivo: pair("Archivo", "600;700", "Manrope", "400;600"),
  instrument: pair("Instrument Serif", "400", "Figtree", "400;600"),
};

function pair(heading: string, headingWeights: string, body: string, bodyWeights: string): FontPair {
  const families = `${encodeURIComponent(heading)}:wght@${headingWeights}&family=${encodeURIComponent(body)}:wght@${bodyWeights}`;
  return {
    heading: `'${heading}', Georgia, serif`,
    headingWeights,
    body: `'${body}', 'Segoe UI', sans-serif`,
    bodyWeights,
    href: `https://fonts.googleapis.com/css2?family=${families}&display=swap`,
  };
}

const PRESETS: ThemePreset[] = [
  {
    id: "harbor",
    name: "Harbor",
    keywords: ["marina", "water", "coast", "ocean", "lake", "tourism", "boat", "vaal", "beach", "navy"],
    colors: {
      bg: "#f4efe6",
      surface: "#ffffff",
      text: "#132033",
      muted: "#5c6b7a",
      primary: "#1c4e6a",
      secondary: "#c9a36a",
      accent: "#2f6f8f",
      headerBg: "#132033",
      heroOverlay: "rgba(12, 28, 44, 0.55)",
      footerBg: "#132033",
    },
    fonts: [FONTS.libre, FONTS.playfair, FONTS.archivo],
    radius: [2, 8, 16],
  },
  {
    id: "atelier",
    name: "Atelier",
    keywords: ["spa", "wellness", "beauty", "salon", "luxury", "massage", "blush", "elegant", "soft"],
    colors: {
      bg: "#f7f1ea",
      surface: "#fffdf9",
      text: "#3b2a28",
      muted: "#8a726c",
      primary: "#9a5b52",
      secondary: "#d4b48c",
      accent: "#c9897a",
      headerBg: "#3b2a28",
      heroOverlay: "rgba(59, 42, 40, 0.42)",
      footerBg: "#3b2a28",
    },
    fonts: [FONTS.cormorant, FONTS.cinzel, FONTS.instrument],
    radius: [0, 12, 24],
    dropcap: true,
    headingTracking: "0.18em",
    uppercaseHeadings: true,
  },
  {
    id: "forge",
    name: "Forge",
    keywords: ["build", "steel", "construction", "industrial", "wood", "solar", "workshop", "contractor"],
    colors: {
      bg: "#111111",
      surface: "#1b1b1b",
      text: "#f3f1ec",
      muted: "#b3aea4",
      primary: "#e07a2f",
      secondary: "#8a8f96",
      accent: "#f0c27a",
      headerBg: "#0a0a0a",
      heroOverlay: "rgba(8, 8, 8, 0.55)",
      footerBg: "#0a0a0a",
    },
    fonts: [FONTS.oswald, FONTS.bebas, FONTS.syne],
    radius: [0, 4],
    uppercaseHeadings: true,
    headingTracking: "0.12em",
    grain: true,
  },
  {
    id: "canopy",
    name: "Canopy",
    keywords: ["farm", "organic", "garden", "green", "plant", "nature", "rustic", "earth", "fresh"],
    colors: {
      bg: "#f3efe4",
      surface: "#fffcf5",
      text: "#243226",
      muted: "#66725f",
      primary: "#3f6b46",
      secondary: "#c4a574",
      accent: "#6d8f62",
      headerBg: "#243226",
      heroOverlay: "rgba(36, 50, 38, 0.45)",
      footerBg: "#243226",
    },
    fonts: [FONTS.fraunces, FONTS.libre, FONTS.instrument],
    radius: [6, 14],
    dropcap: true,
  },
  {
    id: "lumen",
    name: "Lumen",
    keywords: ["fashion", "boutique", "editorial", "modern", "minimal", "studio", "black", "gallery"],
    colors: {
      bg: "#fafafa",
      surface: "#ffffff",
      text: "#111111",
      muted: "#6b6b6b",
      primary: "#111111",
      secondary: "#c4a484",
      accent: "#b42318",
      headerBg: "#111111",
      heroOverlay: "rgba(10, 10, 10, 0.4)",
      footerBg: "#111111",
    },
    fonts: [FONTS.syne, FONTS.archivo, FONTS.bebas],
    radius: [0, 2],
    uppercaseHeadings: true,
    headingTracking: "0.16em",
  },
  {
    id: "hearth",
    name: "Hearth",
    keywords: ["restaurant", "cafe", "food", "coffee", "kitchen", "bistro", "wine", "bakery", "stasie"],
    colors: {
      bg: "#f6efe6",
      surface: "#fffaf3",
      text: "#2c1b12",
      muted: "#7a5c4a",
      primary: "#8b3a1d",
      secondary: "#c9a36a",
      accent: "#d9783a",
      headerBg: "#2c1b12",
      heroOverlay: "rgba(44, 27, 18, 0.5)",
      footerBg: "#2c1b12",
    },
    fonts: [FONTS.playfair, FONTS.instrument, FONTS.cormorant],
    radius: [4, 12],
    dropcap: true,
  },
  {
    id: "pulse",
    name: "Pulse",
    keywords: ["clinic", "medical", "health", "dentist", "care", "professional", "trust", "clean"],
    colors: {
      bg: "#f5f8fa",
      surface: "#ffffff",
      text: "#1c2b33",
      muted: "#5e717c",
      primary: "#1b7a8f",
      secondary: "#94c6d0",
      accent: "#0e5c6d",
      headerBg: "#14323c",
      heroOverlay: "rgba(20, 50, 60, 0.45)",
      footerBg: "#14323c",
    },
    fonts: [FONTS.archivo, FONTS.playfair, FONTS.fraunces],
    radius: [8, 16],
  },
  {
    id: "paw",
    name: "Paw",
    keywords: ["pet", "dog", "cat", "groom", "animal", "purr", "pamper", "vet", "friendly"],
    colors: {
      bg: "#fff6ef",
      surface: "#ffffff",
      text: "#3a2a24",
      muted: "#8b6e62",
      primary: "#d1654a",
      secondary: "#f0c7a8",
      accent: "#7a9e7e",
      headerBg: "#3a2a24",
      heroOverlay: "rgba(58, 42, 36, 0.38)",
      footerBg: "#3a2a24",
    },
    fonts: [FONTS.fraunces, FONTS.cormorant, FONTS.instrument],
    radius: [16, 22],
  },
  {
    id: "summit",
    name: "Summit",
    keywords: ["corporate", "consult", "business", "office", "finance", "legal", "agency"],
    colors: {
      bg: "#eef2f6",
      surface: "#ffffff",
      text: "#152033",
      muted: "#5b6b80",
      primary: "#1e4e8c",
      secondary: "#9aa8b8",
      accent: "#c9a227",
      headerBg: "#152033",
      heroOverlay: "rgba(15, 28, 48, 0.55)",
      footerBg: "#152033",
    },
    fonts: [FONTS.archivo, FONTS.syne, FONTS.libre],
    radius: [6, 10],
  },
  {
    id: "nocturne",
    name: "Nocturne",
    keywords: ["night", "event", "gold", "premium", "club", "wedding", "evening", "glam"],
    colors: {
      bg: "#120c18",
      surface: "#1c1426",
      text: "#f7f1e4",
      muted: "#b9a8c9",
      primary: "#d4af67",
      secondary: "#7a4ead",
      accent: "#e8d5a3",
      headerBg: "#0b0710",
      heroOverlay: "rgba(10, 6, 16, 0.55)",
      footerBg: "#0b0710",
    },
    fonts: [FONTS.cinzel, FONTS.playfair, FONTS.bebas],
    radius: [2, 10],
    uppercaseHeadings: true,
    headingTracking: "0.2em",
    grain: true,
  },
];

const HERO: HeroLayout[] = ["overlay", "split", "stacked", "minimal"];
const GALLERY: GalleryLayout[] = ["grid", "masonry", "carousel"];
const SERVICES: ServicesLayout[] = ["cards", "list", "bento"];
const NAV: NavStyle[] = ["solid", "transparent"];
const BUTTON: ButtonStyle[] = ["filled", "outline", "pill"];
const FRAME: SiteDesign["imageFrame"][] = ["none", "shadow", "polaroid"];

export function resolveDesign(project: Project): SiteDesign {
  const corpus = `${project.lookAndFeel} ${project.websiteTitle} ${project.customerName}`.toLowerCase();
  const scored = PRESETS.map((preset) => {
    const hits = preset.keywords.reduce((n, k) => n + (corpus.includes(k) ? 2 : 0), 0);
    return { preset, hits };
  }).sort((a, b) => b.hits - a.hits);

  const h = hashString(project.designSeed + project.slug + project.lookAndFeel);
  const top = scored[0];
  const preset =
    top && top.hits > 0
      ? top.preset
      : PRESETS[h % PRESETS.length]!;

  const fonts = preset.fonts[h % preset.fonts.length]!;
  const radius = preset.radius[(h >>> 3) % preset.radius.length]!;

  let colors = { ...preset.colors };
  if (project.paletteMode === "custom" && project.palette) {
    colors = {
      ...colors,
      ...project.palette,
      headerBg: project.palette.bg,
      footerBg: project.palette.bg,
      heroOverlay: "rgba(0,0,0,0.45)",
    };
  }

  return {
    themeId: preset.id,
    themeName: preset.name,
    fonts,
    colors,
    hero: HERO[h % HERO.length]!,
    gallery: GALLERY[(h >>> 5) % GALLERY.length]!,
    services: SERVICES[(h >>> 8) % SERVICES.length]!,
    nav: NAV[(h >>> 11) % NAV.length]!,
    button: BUTTON[(h >>> 13) % BUTTON.length]!,
    radius,
    uppercaseHeadings: Boolean(preset.uppercaseHeadings) || (h >>> 17) % 5 === 0,
    headingTracking: preset.headingTracking ?? ((h >>> 19) % 2 === 0 ? "0.04em" : "0"),
    grain: Boolean(preset.grain) || (h >>> 21) % 4 === 0,
    dropcap: Boolean(preset.dropcap),
    imageFrame: FRAME[(h >>> 23) % FRAME.length]!,
    accentLine: (h >>> 25) % 2 === 0,
  };
}

export function designThumbnail(design: SiteDesign, title: string): string {
  const c = design.colors;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360">
    <rect width="640" height="360" fill="${c.bg}"/>
    <rect width="640" height="44" fill="${c.headerBg}"/>
    <rect x="24" y="16" width="90" height="12" rx="2" fill="${c.primary}"/>
    <rect x="430" y="16" width="50" height="8" rx="2" fill="#ffffff55"/>
    <rect x="490" y="16" width="50" height="8" rx="2" fill="#ffffff55"/>
    <rect x="550" y="16" width="60" height="8" rx="2" fill="${c.accent}"/>
    <rect x="0" y="44" width="640" height="160" fill="${c.primary}"/>
    <rect x="0" y="44" width="640" height="160" fill="${c.heroOverlay}"/>
    <text x="320" y="130" text-anchor="middle" fill="#fff" font-size="22" font-family="Georgia, serif">${escapeXml(title.slice(0, 28))}</text>
    <rect x="270" y="148" width="100" height="22" rx="${Math.min(design.radius, 11)}" fill="${c.accent}"/>
    <rect x="32" y="224" width="180" height="100" rx="${design.radius}" fill="${c.surface}"/>
    <rect x="230" y="224" width="180" height="100" rx="${design.radius}" fill="${c.surface}"/>
    <rect x="428" y="224" width="180" height="100" rx="${design.radius}" fill="${c.surface}"/>
    <rect x="48" y="244" width="100" height="8" fill="${c.primary}"/>
    <rect x="246" y="244" width="100" height="8" fill="${c.primary}"/>
    <rect x="444" y="244" width="100" height="8" fill="${c.primary}"/>
  </svg>`;
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function escapeXml(value: string): string {
  return value.replace(/&/g, "\u0026amp;").replace(/</g, "\u0026lt;").replace(/>/g, "\u0026gt;");
}
