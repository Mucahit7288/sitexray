import { siteConfig } from "@/config/site";
import { buildOutreachDrafts } from "@/lib/audit/outreach";
import type { AuditFinding, AuditReport } from "@/lib/audit/types";

const clinicFindings: AuditFinding[] = [
  {
    id: "conv-missing-h1",
    category: "conversion",
    severity: "critical",
    effort: "15m",
    title: {
      en: "No primary <h1> headline above the fold",
      tr: "İlk ekranda ana <h1> başlığı eksik",
    },
    domEvidence: '<h1> count=0 · fallback <title>="Aura Dental | Home"',
    impact: {
      en: "New patients decide in seconds whether you handle implants, veneers, or emergency care. Without an H1, the opening screen feels generic.",
      tr: "Yeni hastalar implant, estetik diş veya acil bakım sunup sunmadığınıza saniyeler içinde karar verir. H1 olmadan ilk ekran belirsiz kalır.",
    },
    fix: {
      en: "Place one clear H1 naming your specialty, neighborhood, and primary patient outcome directly in the hero.",
      tr: "Hero bölümüne uzmanlığınızı, semtinizi ve temel hasta faydasını anlatan tek bir güçlü H1 başlığı ekleyin.",
    },
  },
  {
    id: "conv-no-direct-contact",
    category: "conversion",
    severity: "critical",
    effort: "15m",
    title: {
      en: "No direct WhatsApp or tap-to-call link detected",
      tr: "Doğrudan WhatsApp veya tek tıkla arama linki yok",
    },
    domEvidence: "tel:=false · whatsapp=false · mailto=true",
    impact: {
      en: "Clinic patients on mobile strongly prefer one-tap WhatsApp or phone booking over filling a multi-field contact form.",
      tr: "Mobildeki klinik hastaları uzun form doldurmak yerine tek dokunuşla WhatsApp veya telefonla randevu almayı tercih eder.",
    },
    fix: {
      en: "Add a prominent wa.me/ WhatsApp booking button and clickable tel: phone link in the header and hero.",
      tr: "Üst menüye ve Hero alanına görünür bir wa.me/ WhatsApp randevu butonu ve tıklanabilir tel: telefon linki ekleyin.",
    },
  },
  {
    id: "perf-ttfb",
    category: "performance",
    severity: "high",
    effort: "1d",
    title: {
      en: "Slow server response time (842ms TTFB)",
      tr: "Yavaş sunucu yanıt süresi (842ms TTFB)",
    },
    domEvidence: "HTTP 200 · TTFB=842ms · html=186.4KB · encoding=gzip",
    impact: {
      en: "Slow initial HTML responses increase mobile bounce rates from paid search and map listings.",
      tr: "Yavaş ilk HTML yanıtı, reklam ve harita listelerinden gelen mobil ziyaretçilerin çıkış oranını artırır.",
    },
    fix: {
      en: "Enable edge/page caching and trim blocking scripts in the document head.",
      tr: "Sayfa/edge önbelleklemesini açın ve <head> içindeki engelleyici scriptleri azaltın.",
    },
  },
  {
    id: "mobile-img-alt",
    category: "mobile",
    severity: "high",
    effort: "15m",
    title: {
      en: "9 of 14 images missing alt text",
      tr: "14 görselin 9 tanesinde alt metni eksik",
    },
    domEvidence: "<img> total=14 · missing_alt=9 (64%)",
    impact: {
      en: "Reduces local image search visibility and leaves clinic photography unlabeled for screen readers.",
      tr: "Yerel görsel arama görünürlüğünü düşürür ve klinik fotoğraflarını ekran okuyucular için tanımsız bırakır.",
    },
    fix: {
      en: "Add concise descriptive alt attributes for treatment room, doctor, and equipment photos.",
      tr: "Tedavi odası, hekim ve ekipman fotoğraflarına kısa açıklayıcı alt metinleri ekleyin.",
    },
  },
  {
    id: "seo-no-schema",
    category: "seo",
    severity: "quick-win",
    effort: "1h",
    title: {
      en: "No Schema.org structured data (JSON-LD)",
      tr: "Schema.org yapısal verisi (JSON-LD) yok",
    },
    domEvidence: 'script[type="application/ld+json"] count=0',
    impact: {
      en: "Misses structured Dentist / LocalBusiness signals used by search engines to understand hours and location.",
      tr: "Arama motorlarının çalışma saatlerini ve konumu anlamasında kullanılan yapısal Dentist / LocalBusiness sinyallerini kaçırır.",
    },
    fix: {
      en: "Add a Dentist JSON-LD block containing clinic name, address, phone, and opening hours.",
      tr: "Klinik adı, adres, telefon ve çalışma saatlerini içeren bir Dentist JSON-LD bloğu ekleyin.",
    },
  },
];

const hotelFindings: AuditFinding[] = [
  {
    id: "perf-scripts",
    category: "performance",
    severity: "critical",
    effort: "1h",
    title: {
      en: "Heavy script footprint (19 script tags)",
      tr: "Yüksek script yükü (19 script etiketi)",
    },
    domEvidence: '<script> count=19 · <link rel="stylesheet"> count=7 · html=248.2KB',
    impact: {
      en: "Third-party booking widgets and sliders stall mobile rendering for travelers browsing on roaming connections.",
      tr: "Üçüncü parti rezervasyon eklentileri ve sliderlar, mobil ağda gezen misafirler için ekranı yavaşlatır.",
    },
    fix: {
      en: "Defer non-critical widgets, drop unused analytics snippets, and lazy-load gallery assets below the fold.",
      tr: "Kritik olmayan eklentilere defer verin, gereksiz analiz kodlarını temizleyin ve alt galeri görsellerini gecikmeli yükleyin.",
    },
  },
  {
    id: "conv-no-direct-contact",
    category: "conversion",
    severity: "high",
    effort: "15m",
    title: {
      en: "No direct WhatsApp concierge link detected",
      tr: "Doğrudan WhatsApp resepsiyon linki yok",
    },
    domEvidence: "tel:=true · whatsapp=false · mailto=true · cta_matches=1",
    impact: {
      en: "International guests often message on WhatsApp to ask about airport transfers or sea-view availability before booking.",
      tr: "Yabancı misafirler rezervasyon öncesi transfer veya deniz manzarası sormak için doğrudan WhatsApp'ı tercih eder.",
    },
    fix: {
      en: "Pair the booking button with a discreet one-tap WhatsApp concierge link inside the hero.",
      tr: "Rezervasyon butonunun yanına sade bir tek dokunuş WhatsApp danışma linki ekleyin.",
    },
  },
  {
    id: "seo-no-og-image",
    category: "seo",
    severity: "quick-win",
    effort: "15m",
    title: {
      en: "Missing Open Graph share image (og:image)",
      tr: "Paylaşım görseli (og:image) eksik",
    },
    domEvidence: '<meta property="og:image"> -> NOT FOUND',
    impact: {
      en: "Links shared by travelers in WhatsApp group chats show plain URLs instead of a terrace preview.",
      tr: "Misafirlerin WhatsApp gruplarında paylaştığı linkler otel fotoğrafı yerine düz bağlantı olarak görünür.",
    },
    fix: {
      en: "Set a crisp 1200×630 terrace photograph as og:image with matching og:title and og:description.",
      tr: "1200×630 boyutunda net bir teras fotoğrafını og:image olarak tanımlayın.",
    },
  },
];

function createSampleClinic(): AuditReport {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const reportUrl = `${baseUrl}/report/sample-clinic`;
  return {
    id: "sample-clinic",
    source: "sample",
    createdAt: "2027-01-01T14:20:00.000Z",
    overallScore: 54,
    categories: [
      {
        key: "performance",
        weight: 25,
        score: 61,
        status: "needs-work",
        metricSummary: {
          en: "842ms TTFB · 186.4 KB",
          tr: "842ms TTFB · 186.4 KB",
        },
      },
      {
        key: "mobile",
        weight: 25,
        score: 48,
        status: "critical",
        metricSummary: {
          en: "Viewport OK · 9 missing alt",
          tr: "Viewport var · 9 eksik alt",
        },
      },
      {
        key: "conversion",
        weight: 30,
        score: 38,
        status: "critical",
        metricSummary: {
          en: "0 H1 · No WA · 1 CTA",
          tr: "0 H1 · WA yok · 1 CTA",
        },
      },
      {
        key: "seo",
        weight: 20,
        score: 72,
        status: "needs-work",
        metricSummary: {
          en: "HTTPS · Schema no",
          tr: "HTTPS · Schema yok",
        },
      },
    ],
    findings: clinicFindings,
    extracted: {
      url: "https://auradental-istanbul.example",
      finalUrl: "https://auradental-istanbul.example/",
      domain: "auradental-istanbul.example",
      statusCode: 200,
      responseTimeMs: 842,
      htmlBytes: 190874,
      title: "Aura Dental | Home",
      metaDescription: "Modern dental and implant care in Istanbul.",
      h1s: [],
      h2s: ["Our Treatments", "Meet the Team", "Book a Visit"],
      wordCount: 318,
      viewportMeta: "width=device-width, initial-scale=1",
      langAttr: "en",
      canonicalUrl: "https://auradental-istanbul.example/",
      ogTitle: "Aura Dental",
      ogImage: "",
      hasHttps: true,
      hasSchemaOrg: false,
      hasFavicon: true,
      imagesTotal: 14,
      imagesMissingAlt: 9,
      scriptsCount: 11,
      stylesheetsCount: 4,
      linksTotal: 28,
      buttonsCount: 2,
      formsCount: 1,
      ctaTexts: ["Send"],
      hasPhoneLink: false,
      hasEmailLink: true,
      hasWhatsAppLink: false,
      navItems: ["Treatments", "Doctors", "Clinic", "Contact"],
      heroSnippet:
        "Welcome to Aura Dental. We provide modern dental treatments with experienced specialists in a comfortable clinic environment.",
      brandName: "Aura Dental & Implant Studio",
      accentColorHex: "#0B7A4B",
      serverHeaders: {
        "content-type": "text/html; charset=UTF-8",
        "content-encoding": "gzip",
        server: "nginx",
        "cache-control": "no-cache, must-revalidate",
      },
      domEvidenceSnippets: [
        "<title>Aura Dental | Home</title>",
        "<h1>(MISSING H1)</h1>  // count=0",
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<html lang="en">  canonical=yes',
        "images: total=14 missing_alt=9 | scripts=11 css=4",
        "conversion: buttons=2 forms=1 tel=false mailto=true whatsapp=false",
        "trust: https=true schema_ld_json=false og_image=false favicon=true",
      ],
    },
    pageSpeed: {
      source: "fallback",
      performanceScore: 61,
      lcpMs: 3680,
      fcpMs: 2490,
      cls: 0.14,
      inpMs: null,
      note: {
        en: "Sample diagnostic profile demonstrating deterministic HTTP + DOM telemetry.",
        tr: "Deterministik HTTP + DOM telemetrisini gösteren örnek teşhis profili.",
      },
    },
    teardown: {
      source: "deterministic",
      model: "sample-fixture",
      executiveSummary: {
        en: "auradental-istanbul.example scored 54/100. Missing a primary H1 and direct WhatsApp/phone links creates unnecessary friction for mobile patients ready to book a consultation.",
        tr: "auradental-istanbul.example 54/100 aldı. Ana H1 başlığının ve doğrudan WhatsApp/telefon linklerinin eksikliği, randevu almaya hazır mobil hastalar için gereksiz sürtünme yaratıyor.",
      },
      heroBlueprint: {
        brandName: "Aura Dental & Implant Studio",
        accentColorHex: "#0B7A4B",
        navItems: ["Treatments", "Doctors", "Clinic", "Contact"],
        eyebrow: {
          en: "ISTANBUL · IMPLANTS & AESTHETIC DENTISTRY",
          tr: "İSTANBUL · İMPLANT & ESTETİK DİŞ HEKİMLİĞİ",
        },
        headlineStart: {
          en: "Calm, specialist care designed for",
          tr: "Uzmanlık ve konfor odaklı",
        },
        headlineItalic: {
          en: "confident smiles.",
          tr: "gülüş tasarımı.",
        },
        subheadline: {
          en: "Digital treatment planning, transparent consultations, and direct WhatsApp scheduling with the Aura Dental clinical team.",
          tr: "Dijital tedavi planlaması, şeffaf muayene süreci ve Aura Dental klinik ekibiyle doğrudan WhatsApp randevu hattı.",
        },
        primaryCta: {
          en: "Book via WhatsApp",
          tr: "WhatsApp'tan Randevu Al",
        },
        secondaryCta: {
          en: "Explore Treatments",
          tr: "Tedavileri İncele",
        },
        capabilities: [
          { en: "Clear specialist H1 promise", tr: "Net uzmanlık H1 vaadi" },
          { en: "One-tap WhatsApp booking", tr: "Tek dokunuş WhatsApp randevu" },
          { en: "Structured LocalBusiness SEO", tr: "Yapısal LocalBusiness SEO" },
        ],
      },
    },
    outreach: buildOutreachDrafts({
      brandName: "Aura Dental",
      domain: "auradental-istanbul.example",
      overallScore: 54,
      findings: clinicFindings,
      reportUrl,
    }),
  };
}

function createSampleHotel(): AuditReport {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const reportUrl = `${baseUrl}/report/sample-hotel`;
  return {
    id: "sample-hotel",
    source: "sample",
    createdAt: "2027-01-01T15:10:00.000Z",
    overallScore: 62,
    categories: [
      {
        key: "performance",
        weight: 25,
        score: 49,
        status: "critical",
        metricSummary: {
          en: "684ms TTFB · 248.2 KB",
          tr: "684ms TTFB · 248.2 KB",
        },
      },
      {
        key: "mobile",
        weight: 25,
        score: 74,
        status: "needs-work",
        metricSummary: {
          en: "Viewport OK · 3 missing alt",
          tr: "Viewport var · 3 eksik alt",
        },
      },
      {
        key: "conversion",
        weight: 30,
        score: 58,
        status: "needs-work",
        metricSummary: {
          en: "1 H1 · No WA · 1 CTA",
          tr: "1 H1 · WA yok · 1 CTA",
        },
      },
      {
        key: "seo",
        weight: 20,
        score: 69,
        status: "needs-work",
        metricSummary: {
          en: "HTTPS · No og:image",
          tr: "HTTPS · og:image yok",
        },
      },
    ],
    findings: hotelFindings,
    extracted: {
      url: "https://bosphorusterrace.example",
      finalUrl: "https://bosphorusterrace.example/",
      domain: "bosphorusterrace.example",
      statusCode: 200,
      responseTimeMs: 684,
      htmlBytes: 254157,
      title: "Bosphorus Terrace Boutique Hotel",
      metaDescription: "Quiet terrace suites overlooking the Bosphorus strait.",
      h1s: ["Bosphorus Terrace Hotel"],
      h2s: ["Suites", "Rooftop Dining", "Location"],
      wordCount: 412,
      viewportMeta: "width=device-width, initial-scale=1",
      langAttr: "en",
      canonicalUrl: "https://bosphorusterrace.example/",
      ogTitle: "Bosphorus Terrace Boutique Hotel",
      ogImage: "",
      hasHttps: true,
      hasSchemaOrg: false,
      hasFavicon: true,
      imagesTotal: 18,
      imagesMissingAlt: 3,
      scriptsCount: 19,
      stylesheetsCount: 7,
      linksTotal: 34,
      buttonsCount: 4,
      formsCount: 1,
      ctaTexts: ["Reserve"],
      hasPhoneLink: true,
      hasEmailLink: true,
      hasWhatsAppLink: false,
      navItems: ["Suites", "Terrace", "Gallery", "Contact"],
      heroSnippet:
        "Bosphorus Terrace welcomes travelers to a calm boutique stay minutes from the waterfront promenade.",
      brandName: "Bosphorus Terrace",
      accentColorHex: "#1E5B6B",
      serverHeaders: {
        "content-type": "text/html; charset=UTF-8",
        "content-encoding": "br",
        server: "cloudflare",
        "cache-control": "public, max-age=120",
      },
      domEvidenceSnippets: [
        "<title>Bosphorus Terrace Boutique Hotel</title>",
        "<h1>Bosphorus Terrace Hotel</h1>  // count=1",
        '<meta name="viewport" content="width=device-width, initial-scale=1">',
        '<html lang="en">  canonical=yes',
        "images: total=18 missing_alt=3 | scripts=19 css=7",
        "conversion: buttons=4 forms=1 tel=true mailto=true whatsapp=false",
        "trust: https=true schema_ld_json=false og_image=false favicon=true",
      ],
    },
    pageSpeed: {
      source: "fallback",
      performanceScore: 49,
      lcpMs: 4120,
      fcpMs: 2800,
      cls: 0.14,
      inpMs: null,
      note: {
        en: "Sample diagnostic profile demonstrating script-weight analysis and Hero concepting.",
        tr: "Script yükü analizini ve Hero konseptini gösteren örnek teşhis profili.",
      },
    },
    teardown: {
      source: "deterministic",
      model: "sample-fixture",
      executiveSummary: {
        en: "bosphorusterrace.example scored 62/100. Trimming 19 blocking scripts and adding a one-tap WhatsApp concierge CTA will speed up mobile stays and direct bookings.",
        tr: "bosphorusterrace.example 62/100 aldı. 19 engelleyici scripti sadeleştirmek ve tek dokunuş WhatsApp resepsiyon butonu eklemek doğrudan rezervasyonları hızlandırır.",
      },
      heroBlueprint: {
        brandName: "Bosphorus Terrace",
        accentColorHex: "#1E5B6B",
        navItems: ["Suites", "Terrace", "Gallery", "Contact"],
        eyebrow: {
          en: "BOUTIQUE WATERFRONT STAY",
          tr: "BOĞAZ KIYISINDA BUTİK KONAKLAMA",
        },
        headlineStart: {
          en: "Quiet terrace suites above",
          tr: "Boğaz manzarasında sakin",
        },
        headlineItalic: {
          en: "the strait.",
          tr: "teras süitler.",
        },
        subheadline: {
          en: "Reserve direct for sea-view rooms, breakfast on the rooftop terrace, and instant concierge support via WhatsApp.",
          tr: "Deniz manzaralı odalar, terasta kahvaltı ve WhatsApp üzerinden anında resepsiyon desteği için doğrudan rezervasyon yapın.",
        },
        primaryCta: {
          en: "Check Availability",
          tr: "Müsaitlik Kontrol Et",
        },
        secondaryCta: {
          en: "WhatsApp Concierge",
          tr: "WhatsApp Resepsiyon",
        },
        capabilities: [
          { en: "Fast roaming-friendly load", tr: "Mobil ağ dostu hızlı açılış" },
          { en: "Direct concierge WhatsApp", tr: "Doğrudan WhatsApp resepsiyon" },
          { en: "Rich og:image link previews", tr: "Zengin og:image paylaşım kartı" },
        ],
      },
    },
    outreach: buildOutreachDrafts({
      brandName: "Bosphorus Terrace",
      domain: "bosphorusterrace.example",
      overallScore: 62,
      findings: hotelFindings,
      reportUrl,
    }),
  };
}

const sampleReportsMap = new Map<string, AuditReport>([
  ["sample-clinic", createSampleClinic()],
  ["sample-hotel", createSampleHotel()],
]);

export function getSampleReport(id: string): AuditReport | null {
  return sampleReportsMap.get(id) ?? null;
}

export function listSampleReports(): AuditReport[] {
  return Array.from(sampleReportsMap.values());
}
