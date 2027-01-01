import type { BilingualText, ExtractedSiteData } from "./types";

export type SiteSector =
  | "cafe-restaurant"
  | "clinic-medical"
  | "hotel-hospitality"
  | "ecommerce-retail"
  | "saas-platform"
  | "local-service";

export interface SectorInfo {
  sector: SiteSector;
  label: BilingualText;
  expectsDirectWhatsApp: boolean;
  heroStyle: "fullbleed" | "split-editorial";
  altPhotoExample: BilingualText;
}

const SECTOR_META: Record<SiteSector, SectorInfo> = {
  "cafe-restaurant": {
    sector: "cafe-restaurant",
    label: { en: "Cafe & Gastronomy", tr: "Kafe & Gastronomi" },
    expectsDirectWhatsApp: false,
    heroStyle: "fullbleed",
    altPhotoExample: {
      en: "your coffee pours, menu items, and cafe interior",
      tr: "kahve çeşitleri, mekan atmosferi ve ürün fotoğrafları",
    },
  },
  "hotel-hospitality": {
    sector: "hotel-hospitality",
    label: { en: "Hotel & Hospitality", tr: "Otel & Konaklama" },
    expectsDirectWhatsApp: true,
    heroStyle: "fullbleed",
    altPhotoExample: {
      en: "your rooms, terrace views, and shared spaces",
      tr: "odalar, teras manzarası ve tesis fotoğrafları",
    },
  },
  "clinic-medical": {
    sector: "clinic-medical",
    label: { en: "Clinic & Healthcare", tr: "Klinik & Sağlık" },
    expectsDirectWhatsApp: true,
    heroStyle: "split-editorial",
    altPhotoExample: {
      en: "your treatment rooms, specialists, and clinic environment",
      tr: "klinik ortamı, hekimler ve tedavi odası fotoğrafları",
    },
  },
  "ecommerce-retail": {
    sector: "ecommerce-retail",
    label: { en: "E-Commerce & Retail", tr: "E-Ticaret & Mağaza" },
    expectsDirectWhatsApp: false,
    heroStyle: "fullbleed",
    altPhotoExample: {
      en: "your products, collections, and lifestyle shots",
      tr: "ürünler, koleksiyonlar ve yaşam tarzı fotoğrafları",
    },
  },
  "saas-platform": {
    sector: "saas-platform",
    label: { en: "Tech & Digital Platform", tr: "Teknoloji & Platform" },
    expectsDirectWhatsApp: false,
    heroStyle: "split-editorial",
    altPhotoExample: {
      en: "product screens, illustrations, and visual guides",
      tr: "ürün ekranları, arayüz görselleri ve rehber görselleri",
    },
  },
  "local-service": {
    sector: "local-service",
    label: { en: "Local Business & Service", tr: "Yerel Hizmet & İşletme" },
    expectsDirectWhatsApp: true,
    heroStyle: "split-editorial",
    altPhotoExample: {
      en: "your main services, finished work, and team",
      tr: "ana hizmetler, tamamlanan işler ve ekip fotoğrafları",
    },
  },
};

const KNOWN_PLATFORM_DOMAINS = [
  "youtube.com",
  "youtu.be",
  "github.com",
  "gitlab.com",
  "vercel.com",
  "notion.so",
  "figma.com",
  "stripe.com",
  "google.com",
  "twitter.com",
  "x.com",
  "linkedin.com",
  "reddit.com",
  "openai.com",
  "instagram.com",
  "facebook.com",
  "netflix.com",
  "spotify.com",
  "airbnb.com",
  "amazon.com",
];

const SECTOR_KEYWORDS: Record<Exclude<SiteSector, "local-service">, string[]> = {
  "saas-platform": [
    "github",
    "youtube",
    "software",
    "saas",
    "platform",
    "dashboard",
    "api",
    "docs",
    "developer",
    "repositories",
    "workspace",
    "cloud",
    "sign in",
    "sign up",
    "login",
    "open source",
    "yazılım",
    "uygulama",
    "video",
  ],
  "cafe-restaurant": [
    "coffee",
    "kahve",
    "cafe",
    "kafe",
    "espresso",
    "roast",
    "kavurma",
    "bakery",
    "fırın",
    "restaurant",
    "restoran",
    "bistro",
    "menu",
    "menü",
    "konsept",
    "franchise",
    "şube",
    "şubeler",
    "barista",
    "patisserie",
    "pastane",
    "latte",
  ],
  "hotel-hospitality": [
    "hotel",
    "otel",
    "resort",
    "suite",
    "süit",
    "villa",
    "boutique hotel",
    "butik otel",
    "konaklama",
    "rezervasyon",
    "booking",
    "spa",
    "terrace",
    "rooms",
    "odalar",
  ],
  "clinic-medical": [
    "dental",
    "diş",
    "implant",
    "clinic",
    "klinik",
    "estetik",
    "aesthetic",
    "doctor",
    "doktor",
    "hekim",
    "sağlık",
    "health",
    "hospital",
    "hastane",
    "dermatolog",
    "terapi",
    "randevu",
    "muayene",
  ],
  "ecommerce-retail": [
    "shop",
    "store",
    "mağaza",
    "cart",
    "sepet",
    "checkout",
    "product",
    "ürün",
    "ürünler",
    "koleksiyon",
    "collection",
    "kargo",
    "shipping",
    "fiyat",
    "price",
    "buy now",
    "satın al",
  ],
};

export function detectSiteSector(extracted: ExtractedSiteData): SectorInfo {
  const domainLower = extracted.domain.toLowerCase();
  if (
    KNOWN_PLATFORM_DOMAINS.some(
      (d) => domainLower === d || domainLower.endsWith(`.${d}`)
    )
  ) {
    return SECTOR_META["saas-platform"];
  }

  const corpus = [
    extracted.domain,
    extracted.brandName,
    extracted.title,
    extracted.metaDescription,
    ...extracted.h1s,
    ...extracted.h2s,
    ...extracted.navItems,
    extracted.heroSnippet,
  ]
    .join(" ")
    .toLowerCase();

  let bestSector: SiteSector = "local-service";
  let bestScore = 0;

  (
    Object.keys(SECTOR_KEYWORDS) as Array<Exclude<SiteSector, "local-service">>
  ).forEach((sector) => {
    let score = 0;
    for (const kw of SECTOR_KEYWORDS[sector]) {
      if (domainLower.includes(kw)) score += 4;
      if (corpus.includes(kw)) score += 1;
    }
    if (score > bestScore) {
      bestScore = score;
      bestSector = sector;
    }
  });

  if (bestScore < 2) {
    return SECTOR_META["local-service"];
  }

  return SECTOR_META[bestSector];
}

export function getSectorInfo(sector: SiteSector): SectorInfo {
  return SECTOR_META[sector] ?? SECTOR_META["local-service"];
}

export function getFallbackSectorPhotos(sector: SiteSector): string[] {
  switch (sector) {
    case "cafe-restaurant":
      return [
        "https://images.unsplash.com/photo-1495474472287-4d71bcdd2085?auto=format&fit=crop&w=1400&q=85",
        "https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1442512595331-e89e73853f31?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1511920170033-f8396924c348?auto=format&fit=crop&w=1000&q=85",
      ];
    case "hotel-hospitality":
      return [
        "https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=1400&q=85",
        "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1571896349842-33c89424de2d?auto=format&fit=crop&w=1000&q=85",
      ];
    case "clinic-medical":
      return [
        "https://images.unsplash.com/photo-1629909613654-28e377c37b09?auto=format&fit=crop&w=1400&q=85",
        "https://images.unsplash.com/photo-1588776814546-1ffcf47267a5?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1606811841689-23dfddce3e95?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1579684385127-1ef15d508118?auto=format&fit=crop&w=1000&q=85",
      ];
    case "ecommerce-retail":
      return [
        "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1400&q=85",
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1000&q=85",
      ];
    case "saas-platform":
      return [
        "https://images.unsplash.com/photo-1551434678-e076c223a692?auto=format&fit=crop&w=1400&q=85",
        "https://images.unsplash.com/photo-1460925895917-afdab827c52f?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1519389950473-47ba0277781c?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1555066931-4365d14bab8c?auto=format&fit=crop&w=1000&q=85",
      ];
    default:
      return [
        "https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1400&q=85",
        "https://images.unsplash.com/photo-1497366811353-6870744d04b2?auto=format&fit=crop&w=1200&q=85",
        "https://images.unsplash.com/photo-1522071820081-009f0129c71c?auto=format&fit=crop&w=1000&q=85",
        "https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1000&q=85",
      ];
  }
}
