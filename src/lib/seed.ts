import { idbGetAllProjects, idbPutMedia, idbPutProject } from "./idb";
import { SEED_FLAG_KEY } from "./popia";
import { defaultContent, defaultSections, type MediaRecord, type Project } from "./types";
import { designThumbnail, resolveDesign } from "./design-engine";

function svgBlob(svg: string): Blob {
  return new Blob([svg], { type: "image/svg+xml" });
}

function scene(bg: string, shapes: string, label: string): { blob: Blob; thumb: string } {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1600 900">
    <rect width="1600" height="900" fill="${bg}"/>
    ${shapes}
    <text x="80" y="820" fill="#ffffffcc" font-size="42" font-family="Georgia, serif">${label}</text>
  </svg>`;
  return {
    blob: svgBlob(svg),
    thumb: `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`,
  };
}

export async function seedIfEmpty(): Promise<void> {
  const existing = await idbGetAllProjects();
  if (existing.length > 0) {
    if (typeof localStorage !== "undefined") localStorage.setItem(SEED_FLAG_KEY, "1");
    return;
  }
  if (typeof localStorage !== "undefined" && localStorage.getItem(SEED_FLAG_KEY)) return;

  const now = Date.now();

  const purr = makeProject({
    id: "sample-purr",
    customerName: "Purr & Pamper",
    slug: "purr-and-pamper",
    websiteTitle: "Purr & Pamper",
    lookAndFeel:
      "Warm, friendly pet spa. Soft blush and cream, rounded corners, inviting and gentle. Boutique grooming salon for cats and dogs in Centurion — elegant but playful, never clinical.",
    createdAt: now - 86400000 * 6,
    updatedAt: now - 3600000,
    status: "preview_ready",
    content: defaultContent({
      heroHeadline: "Where tails tell the story.",
      heroSubheadline: "Premium grooming and spa days for the animals who run the house.",
      ctaLabel: "Book a pamper day",
      aboutTitle: "A quieter kind of spa",
      aboutText:
        "Purr & Pamper is a tailored digital storefront for premium pet care. We keep appointments unhurried, products considered, and every animal treated as a regular — not a slot in a diary.\n\nFrom first brush-out to the ribbon on the way home, the room stays calm, scented lightly, and run by people who actually like the job.",
      servicesTitle: "The menu",
      services: [
        { id: "s1", title: "Full groom", description: "Bath, dry, clip or scissor finish, nails, ears, and a slow brush-out." },
        { id: "s2", title: "Cat spa", description: "Lion cuts, sanitary trims, and handling that does not rush a nervous cat." },
        { id: "s3", title: "Day pamper", description: "A half-day stay with a tidy-up, treat, and photo to send home." },
      ],
      galleryTitle: "In the studio",
      galleryIntro: "Recent grooms, birthday visits, and weekend specials.",
      specialsTitle: "This month",
      contactTitle: "Come say hello",
      contactIntro: "Tell us the breed, the temperament, and what you want done. We will reply with a time.",
      contactEmail: "hello@purrandpamper.co.za",
      contactPhone: "+27 12 000 0000",
      contactAddress: "Centurion, Gauteng",
      footerText: "© 2026 Purr & Pamper. Grooming with patience.",
      seoDescription: "Premium pet grooming and spa in Centurion. Calm, considered care for cats and dogs.",
    }),
  });

  const stasie = makeProject({
    id: "sample-stasie",
    customerName: "Die Stasie Vaal Marina",
    slug: "die-stasie-vaal-marina",
    websiteTitle: "Die Stasie",
    lookAndFeel:
      "Lakeside restaurant at Vaal Marina. Coastal navy and sand, warm wood, sunset photography, tourism weekend traffic. Inviting food-and-drink establishment with a marina atmosphere, not a nightclub.",
    createdAt: now - 86400000 * 12,
    updatedAt: now - 86400000,
    status: "exported",
    lastExportedAt: now - 86400000,
    content: defaultContent({
      heroHeadline: "A table by the water.",
      heroSubheadline: "Kitchen, deck, and dam light — Vaal Marina’s weekend address.",
      ctaLabel: "Reserve a table",
      aboutTitle: "On the dam",
      aboutText:
        "Die Stasie is a high-visibility lakeside room built for Friday arrivals and slow Sundays. We plate honest food, keep the deck open when the weather allows, and treat the Vaal as the reason people drive out — not a backdrop.\n\nCome for lunch after the boat, or stay through sunset when the water goes copper.",
      servicesTitle: "On the menu",
      services: [
        { id: "s1", title: "Day deck", description: "Breakfast through late lunch, shade, and a view of the slipway." },
        { id: "s2", title: "Weekend kitchen", description: "Seasonal plates, fire-side specials, and a short, serious wine list." },
        { id: "s3", title: "Private tables", description: "Birthdays and small functions booked off the main floor." },
      ],
      galleryTitle: "Events on the dam",
      galleryIntro: "Live sets, holiday markets, and the long table nights.",
      specialsTitle: "This weekend",
      contactTitle: "Book in",
      contactIntro: "Weekends fill early. Send the date, the count, and whether you want the deck.",
      contactEmail: "bookings@diestasievm.co.za",
      contactPhone: "+27 16 000 0000",
      contactAddress: "Vaal Marina, Gauteng",
      footerText: "© 2026 Die Stasie Vaal Marina.",
      seoDescription: "Die Stasie — lakeside restaurant and deck at Vaal Marina. Book a table for the weekend.",
    }),
    exportLog: [
      {
        id: "e1",
        createdAt: now - 86400000,
        filename: "die-stasie-vaal-marina-website.zip",
        note: "First live export",
      },
    ],
  });

  const camel = makeProject({
    id: "sample-camelman",
    customerName: "Camelman Building Projects",
    slug: "camelman-building-projects",
    websiteTitle: "Camelman",
    lookAndFeel:
      "Industrial construction catalog. Charcoal, steel, amber highlights. Structural steel, custom woodwork, and solar installations. Highly animated, confident, contractor-grade — not corporate-soft.",
    createdAt: now - 86400000 * 3,
    updatedAt: now - 7200000,
    status: "draft",
    content: defaultContent({
      heroHeadline: "Structure, timber, sun.",
      heroSubheadline: "Steel frames, custom woodwork, and solar — built to be used hard.",
      ctaLabel: "Request a site visit",
      aboutTitle: "How we build",
      aboutText:
        "Camelman is a responsive catalog for core structural and design operations. We fabricate, install, and finish — steel that holds, joinery that lasts, and solar that earns its keep on South African roofs.\n\nIf you can point at it on a drawing, we can talk about making it.",
      servicesTitle: "Operations",
      services: [
        { id: "s1", title: "Structural steel", description: "Frames, mezzanines, staircases, and on-site installation." },
        { id: "s2", title: "Custom woodwork", description: "Doors, decks, built-ins, and joinery specified to the millimetre." },
        { id: "s3", title: "Solar installs", description: "Roof surveys, arrays, and tidy electrical integration." },
      ],
      galleryTitle: "Sites & installs",
      galleryIntro: "Recent frames, timber, and arrays.",
      specialsTitle: "Capacity this quarter",
      contactTitle: "Start a job",
      contactIntro: "Send the suburb, a sketch or photo, and the problem you need solved.",
      contactEmail: "jobs@camelman.co.za",
      contactPhone: "+27 82 000 0000",
      contactAddress: "Gauteng",
      footerText: "© 2026 Camelman Building Projects.",
      seoDescription: "Camelman Building Projects — structural steel, custom woodwork, and solar installation.",
    }),
  });

  purr.thumbnail = designThumbnail(resolveDesign(purr), purr.websiteTitle);
  stasie.thumbnail = designThumbnail(resolveDesign(stasie), stasie.websiteTitle);
  camel.thumbnail = designThumbnail(resolveDesign(camel), camel.websiteTitle);
  stasie.clientApproved = true;
  stasie.status = "client_approved";

  await idbPutProject(purr);
  await idbPutProject(stasie);
  await idbPutProject(camel);

  const media: MediaRecord[] = [
    img(purr.id, "hero_bg", "event", "Studio light", warmStudio(), 0),
    img(purr.id, "gallery", "event", "Birthday groom", petWash(), 1),
    img(purr.id, "gallery", "event", "Cat spa day", catSpa(), 2),
    img(purr.id, "special_banner", "special", "Winter coat tidy", ribbon(), 3),
    img(purr.id, "about", "event", "The room", warmStudio(), 4),
    img(stasie.id, "hero_bg", "event", "Deck at dusk", marinaDusk(), 0),
    img(stasie.id, "gallery", "event", "Sunday long table", tableSet(), 1),
    img(stasie.id, "gallery", "event", "Live on the deck", liveSet(), 2),
    img(stasie.id, "special_banner", "special", "Sunset menu", sunsetPlate(), 3),
    img(camel.id, "hero_bg", "event", "Steel frame", steel(), 0),
    img(camel.id, "gallery", "event", "Timber stair", timber(), 1),
    img(camel.id, "gallery", "event", "Roof array", solar(), 2),
    img(camel.id, "special_banner", "special", "Q3 steel slots", steel(), 3),
  ];
  for (const record of media) await idbPutMedia(record);
  if (typeof localStorage !== "undefined") localStorage.setItem(SEED_FLAG_KEY, "1");
}

function makeProject(
  partial: Omit<
    Project,
    | "paletteMode"
    | "sections"
    | "designSeed"
    | "sample"
    | "clientApproved"
    | "changeRequests"
    | "versions"
    | "exportLog"
    | "mediaLikenessConfirmed"
  > &
    Partial<Pick<Project, "exportLog" | "clientApproved">>,
): Project {
  return {
    paletteMode: "ai",
    sections: defaultSections(),
    designSeed: partial.id,
    sample: true,
    clientApproved: false,
    changeRequests: [],
    versions: [],
    exportLog: [],
    mediaLikenessConfirmed: true,
    ...partial,
  };
}

function img(
  projectId: string,
  assignment: MediaRecord["assignment"],
  kind: MediaRecord["kind"],
  name: string,
  asset: { blob: Blob; thumb: string },
  order: number,
): MediaRecord {
  return {
    id: crypto.randomUUID(),
    projectId,
    kind,
    type: "image",
    name: `${name}.svg`,
    mime: "image/svg+xml",
    assignment,
    order,
    createdAt: Date.now(),
    size: asset.blob.size,
    blob: asset.blob,
    thumb: asset.thumb,
  };
}

function warmStudio() {
  return scene(
    "#d9b39a",
    `<circle cx="1280" cy="180" r="220" fill="#f0d3b8"/>
     <rect x="180" y="280" width="720" height="420" rx="40" fill="#f7efe6"/>
     <ellipse cx="520" cy="620" rx="160" ry="70" fill="#c9897a"/>
     <circle cx="470" cy="470" r="54" fill="#3a2a24"/>
     <circle cx="570" cy="470" r="54" fill="#3a2a24"/>`,
    "Studio",
  );
}
function petWash() {
  return scene(
    "#7a9e7e",
    `<rect x="200" y="240" width="900" height="480" rx="28" fill="#efe7dc"/>
     <circle cx="620" cy="480" r="140" fill="#d1654a"/>
     <circle cx="560" cy="430" r="28" fill="#3a2a24"/>
     <circle cx="680" cy="430" r="28" fill="#3a2a24"/>`,
    "Groom",
  );
}
function catSpa() {
  return scene(
    "#c9897a",
    `<rect x="260" y="200" width="1080" height="560" rx="8" fill="#f7efe6"/>
     <ellipse cx="800" cy="560" rx="220" ry="90" fill="#3a2a24"/>
     <circle cx="720" cy="420" r="70" fill="#3a2a24"/>
     <polygon points="660,360 720,300 780,360" fill="#3a2a24"/>
     <polygon points="780,360 840,300 900,360" fill="#3a2a24"/>`,
    "Cat spa",
  );
}
function ribbon() {
  return scene(
    "#f0c7a8",
    `<rect x="500" y="220" width="600" height="460" rx="20" fill="#fff"/>
     <path d="M800 300 q80 80 0 200 q-80-80 0-200" fill="#d1654a"/>
     <circle cx="800" cy="300" r="36" fill="#7a9e7e"/>`,
    "Special",
  );
}
function marinaDusk() {
  return scene(
    "#1c4e6a",
    `<rect y="520" width="1600" height="380" fill="#132033"/>
     <rect y="500" width="1600" height="40" fill="#c9a36a"/>
     <polygon points="0,520 400,300 800,520" fill="#2f6f8f"/>
     <rect x="980" y="340" width="280" height="180" fill="#f4efe6"/>
     <rect x="1020" y="380" width="80" height="60" fill="#1c4e6a"/>`,
    "Vaal Marina",
  );
}
function tableSet() {
  return scene(
    "#8b3a1d",
    `<rect x="120" y="360" width="1360" height="280" rx="8" fill="#2c1b12"/>
     <ellipse cx="400" cy="420" rx="70" ry="28" fill="#f6efe6"/>
     <ellipse cx="700" cy="420" rx="70" ry="28" fill="#f6efe6"/>
     <ellipse cx="1000" cy="420" rx="70" ry="28" fill="#f6efe6"/>
     <ellipse cx="1300" cy="420" rx="70" ry="28" fill="#f6efe6"/>`,
    "Long table",
  );
}
function liveSet() {
  return scene(
    "#132033",
    `<circle cx="800" cy="420" r="180" fill="#c9a36a"/>
     <rect x="700" y="500" width="200" height="220" fill="#1c4e6a"/>
     <rect x="200" y="700" width="1200" height="40" fill="#2f6f8f"/>`,
    "Live set",
  );
}
function sunsetPlate() {
  return scene(
    "#d9783a",
    `<circle cx="800" cy="420" r="240" fill="#f6efe6"/>
     <circle cx="800" cy="420" r="140" fill="#8b3a1d"/>
     <circle cx="800" cy="420" r="40" fill="#c9a36a"/>`,
    "Sunset menu",
  );
}
function steel() {
  return scene(
    "#1b1b1b",
    `<rect x="180" y="160" width="40" height="620" fill="#8a8f96"/>
     <rect x="1380" y="160" width="40" height="620" fill="#8a8f96"/>
     <rect x="180" y="160" width="1240" height="36" fill="#e07a2f"/>
     <rect x="180" y="420" width="1240" height="24" fill="#8a8f96"/>
     <rect x="420" y="196" width="24" height="560" fill="#f0c27a"/>
     <rect x="1160" y="196" width="24" height="560" fill="#f0c27a"/>`,
    "Steel",
  );
}
function timber() {
  return scene(
    "#2a2118",
    `<rect x="240" y="200" width="1120" height="80" fill="#c4a574"/>
     <rect x="320" y="280" width="960" height="80" fill="#a9844f"/>
     <rect x="400" y="360" width="800" height="80" fill="#c4a574"/>
     <rect x="480" y="440" width="640" height="80" fill="#a9844f"/>
     <rect x="560" y="520" width="480" height="80" fill="#c4a574"/>`,
    "Timber",
  );
}
function solar() {
  return scene(
    "#243226",
    `<polygon points="200,700 800,220 1400,700" fill="#3f6b46"/>
     <rect x="520" y="360" width="560" height="280" transform="rotate(-18 800 500)" fill="#1a1a1a"/>
     <rect x="540" y="380" width="520" height="240" transform="rotate(-18 800 500)" fill="#6d8f62"/>`,
    "Solar",
  );
}
