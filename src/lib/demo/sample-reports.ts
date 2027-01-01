import { siteConfig } from "@/config/site";
import { buildOutreachDrafts } from "@/lib/audit/outreach";
import { getFallbackSectorPhotos } from "@/lib/audit/sector";
import type { AuditFinding, AuditReport } from "@/lib/audit/types";

const clinicFindings: AuditFinding[] = [
  {
    id: "conv-missing-h1",
    category: "conversion",
    severity: "critical",
    effort: "15m",
    title: {
      en: "Visitors can't tell what you offer in the first 3 seconds",
      tr: "Site açıldığında ne sunduğunuz ilk 3 saniyede anlaşılmıyor",
    },
    domEvidence: '<h1> count=0 · fallback <title>="Aura Dental | Home"',
    impact: {
      en: "New patients decide in seconds whether you handle implants, veneers, or routine care. Without a strong opening headline, the page feels generic.",
      tr: "Yeni hastalar implant, estetik diş veya muayene için doğru yerde olup olmadıklarına ilk birkaç saniyede karar verir. Güçlü bir ana başlık olmadığı için ilk ekran belirsiz kalıyor.",
    },
    fix: {
      en: "Put one clear headline at the top naming your dental specialty, city, and patient comfort promise.",
      tr: "Açılış ekranının en üstüne uzmanlık alanınızı, şehrinizi ve hasta konforunu anlatan tek ve net bir başlık ekleyin.",
    },
  },
  {
    id: "conv-no-direct-contact",
    category: "conversion",
    severity: "critical",
    effort: "15m",
    title: {
      en: "Mobile visitors can't message on WhatsApp or call in one tap",
      tr: "Telefondan giren hastalar tek tıkla WhatsApp'tan yazıp arayamıyor",
    },
    domEvidence: "tel:=false · whatsapp=false · mailto=true",
    impact: {
      en: "Clinic patients on phones strongly prefer a quick WhatsApp message or call instead of filling out a contact form.",
      tr: "Mobilden giren hastalar uzun iletişim formu doldurmak yerine tek dokunuşla WhatsApp'tan yazıp randevu almayı tercih ediyor.",
    },
    fix: {
      en: "Add a visible WhatsApp booking button and a clickable phone number right on the opening screen.",
      tr: "Üst menüye ve açılış ekranına görünür bir WhatsApp randevu butonu ile dokununca arayan telefon numarası ekleyin.",
    },
  },
  {
    id: "perf-ttfb",
    category: "performance",
    severity: "high",
    effort: "1d",
    title: {
      en: "Your site loads slowly on mobile, causing visitors to leave early",
      tr: "Site telefonda geç açılıyor, ziyaretçiler beklemeden çıkabiliyor",
    },
    domEvidence: "HTTP 200 · TTFB=842ms · html=186.4KB · encoding=gzip",
    impact: {
      en: "Slow opening pages make patients clicking from Google Ads or Maps hit the back button before reading about your doctors.",
      tr: "Google aramalarından veya Haritalar'dan gelen hastalar sayfa geç açıldığı için doktorlarınızı bile görmeden geri çıkabiliyor.",
    },
    fix: {
      en: "Turn on page caching and trim heavy background add-ons so the homepage opens sharply on mobile.",
      tr: "Sayfa önbelleklemesini aktif edin ve ağır arka plan eklentilerini sadeleştirerek açılışı hızlandırın.",
    },
  },
  {
    id: "mobile-img-alt",
    category: "mobile",
    severity: "high",
    effort: "15m",
    title: {
      en: "9 of your 14 photos are invisible to Google search",
      tr: "14 fotoğrafınızın 9 tanesi Google aramalarında tanımlı değil",
    },
    domEvidence: "<img> total=14 · missing_alt=9 (64%)",
    impact: {
      en: "Unlabeled clinic and equipment photos miss local search visibility and leave visitors waiting on slow connections without context.",
      tr: "Açıklamasız klinik ve ekipman fotoğrafları Google'da öne çıkma şansını azaltıyor.",
    },
    fix: {
      en: "Add brief, natural descriptions to photos of your treatment rooms, dentists, and clinic environment.",
      tr: "Tedavi odası, hekim ve klinik fotoğraflarına kısa, anlaşılır açıklamalar ekleyin.",
    },
  },
  {
    id: "seo-no-schema",
    category: "seo",
    severity: "quick-win",
    effort: "1h",
    title: {
      en: "Google can't automatically read your clinic address, hours & services",
      tr: "Google klinik adresinizi, çalışma saatlerinizi ve hizmetlerinizi otomatik okuyamıyor",
    },
    domEvidence: 'script[type="application/ld+json"] count=0',
    impact: {
      en: "Search engines have to guess your location and opening hours instead of displaying clear local clinic details.",
      tr: "Arama motorları konumunuzu ve açık olduğunuz saatleri net bir işletme kartı olarak algılamakta zorlanıyor.",
    },
    fix: {
      en: "Add a structured clinic profile with your exact name, address, phone number, and opening hours.",
      tr: "Site altyapısına klinik adı, adres, telefon ve çalışma saatlerini içeren tanıtım bilgisini ekleyin.",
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
      en: "Too many background plugins are slowing down mobile browsing",
      tr: "Arka planda çalışan fazla eklenti mobil deneyimi ağırlaştırıyor",
    },
    domEvidence: '<script> count=19 · <link rel="stylesheet"> count=7 · html=248.2KB',
    impact: {
      en: "Booking widgets and heavy sliders stall the screen for travelers browsing on hotel Wi-Fi or roaming mobile data.",
      tr: "Rezervasyon eklentileri ve ağır sliderlar, mobil internetle bakan misafirlerde ekranı dondurabiliyor.",
    },
    fix: {
      en: "Keep only essential widgets active on the first screen and load photo galleries as guests scroll.",
      tr: "İlk ekranda sadece gerekli araçları yükleyin; galeri görsellerini kaydırdıkça açılacak şekilde ayarlayın.",
    },
  },
  {
    id: "conv-no-direct-contact",
    category: "conversion",
    severity: "high",
    effort: "15m",
    title: {
      en: "Guests can't reach your reception on WhatsApp in one tap",
      tr: "Misafirler resepsiyona tek tıkla WhatsApp'tan ulaşamıyor",
    },
    domEvidence: "tel:=true · whatsapp=false · mailto=true · cta_matches=1",
    impact: {
      en: "International travelers frequently send a quick WhatsApp message about transfers or sea-view rooms before booking.",
      tr: "Yabancı misafirler rezervasyon öncesinde transfer veya manzaralı oda sormak için doğrudan WhatsApp'ı tercih ediyor.",
    },
    fix: {
      en: "Pair your booking button with a discreet one-tap WhatsApp concierge link on the opening screen.",
      tr: "Rezervasyon butonunun yanına sade bir tek dokunuş WhatsApp danışma linki ekleyin.",
    },
  },
  {
    id: "seo-no-og-image",
    category: "seo",
    severity: "quick-win",
    effort: "15m",
    title: {
      en: "Sharing your link on WhatsApp shows a blank box instead of a terrace photo",
      tr: "Linkiniz WhatsApp'ta paylaşıldığında teras fotoğrafı görünmüyor",
    },
    domEvidence: '<meta property="og:image"> -> NOT FOUND',
    impact: {
      en: "When friends share your hotel link in group chats, they see a plain address instead of an inviting room preview.",
      tr: "Misafirleriniz otelinizi arkadaş gruplarına gönderdiğinde dikkat çekici bir fotoğraf yerine düz link çıkıyor.",
    },
    fix: {
      en: "Set a bright wide photograph of your terrace as your default link sharing cover image.",
      tr: "Terasınızdan aydınlık ve yatay bir fotoğrafı varsayılan paylaşım kapak görseli olarak ayarlayın.",
    },
  },
];

function createSampleClinic(): AuditReport {
  const baseUrl = siteConfig.url.replace(/\/+$/, "");
  const reportUrl = `${baseUrl}/report/sample-clinic`;
  const gallery = getFallbackSectorPhotos("clinic-medical");

  return {
    id: "sample-clinic",
    source: "sample",
    createdAt: "2027-01-01T14:20:00.000Z",
    sector: "clinic-medical",
    sectorLabel: { en: "Clinic & Healthcare", tr: "Klinik & Sağlık" },
    heroStyle: "split-editorial",
    overallScore: 54,
    categories: [
      {
        key: "performance",
        weight: 25,
        score: 61,
        status: "needs-work",
        metricSummary: {
          en: "Opens in ~0.8s · 186 KB",
          tr: "Yanıt ~0.8 sn · 186 KB",
        },
      },
      {
        key: "mobile",
        weight: 25,
        score: 48,
        status: "critical",
        metricSummary: {
          en: "Phone-sized · 9 unlabeled photos",
          tr: "Mobil uyumlu · 9 tanımsız foto",
        },
      },
      {
        key: "conversion",
        weight: 30,
        score: 38,
        status: "critical",
        metricSummary: {
          en: "No headline · No WhatsApp",
          tr: "Ana başlık yok · WhatsApp yok",
        },
      },
      {
        key: "seo",
        weight: 20,
        score: 72,
        status: "needs-work",
        metricSummary: {
          en: "Secure lock OK · No share photo",
          tr: "Güvenli bağlantı · Kapak fotosu yok",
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
      logoUrl: "",
      galleryImages: gallery,
      isLikelySpaShell: false,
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
    media: {
      logoUrl: "",
      galleryImages: gallery,
      desktopScreenshotUrl: null,
      mobileScreenshotDataUrl: null,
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
        en: "auradental-istanbul.example scored 54/100. Visitors arriving on phones don't see a clear opening promise or a quick WhatsApp booking button — fixing those two items is the fastest way to win more patient inquiries.",
        tr: "auradental-istanbul.example genel değerlendirmede 54/100 aldı. Telefondan gelen hastalar ilk ekranda net bir başlık ve tek tıkla WhatsApp randevu butonu görmüyor; bu iki düzeltme en hızlı hasta artışı sağlayacak adımdır.",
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
          { en: "Direct WhatsApp booking", tr: "Tek dokunuş WhatsApp randevu" },
          { en: "Digital 3D smile planning", tr: "Dijital 3D gülüş planlama" },
          { en: "Calm boutique clinic rooms", tr: "Sakin ve modern klinik odalar" },
        ],
        sectionCards: [
          {
            title: { en: "Implant & Aesthetic Care", tr: "İmplant & Estetik Tedaviler" },
            description: {
              en: "Personalized restorative and cosmetic dentistry planned digitally for natural comfort.",
              tr: "Doğal görünüm ve konfor için dijital olarak planlanan implant ve estetik uygulamalar.",
            },
          },
          {
            title: { en: "Specialist Dental Team", tr: "Uzman Hekim Kadrosu" },
            description: {
              en: "Transparent consultations with experienced doctors guiding every step calmly.",
              tr: "Her adımda açık iletişim kuran deneyimli diş hekimleriyle birebir muayene.",
            },
          },
          {
            title: { en: "Easy Clinic Appointments", tr: "Kolay Randevu & Ulaşım" },
            description: {
              en: "Schedule your visit in seconds via WhatsApp or a direct phone call.",
              tr: "WhatsApp veya tek tıkla arama üzerinden saniyeler içinde randevu planlayın.",
            },
          },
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
  const gallery = getFallbackSectorPhotos("hotel-hospitality");

  return {
    id: "sample-hotel",
    source: "sample",
    createdAt: "2027-01-01T15:10:00.000Z",
    sector: "hotel-hospitality",
    sectorLabel: { en: "Hotel & Hospitality", tr: "Otel & Konaklama" },
    heroStyle: "fullbleed",
    overallScore: 62,
    categories: [
      {
        key: "performance",
        weight: 25,
        score: 49,
        status: "critical",
        metricSummary: {
          en: "Opens in ~0.7s · 248 KB",
          tr: "Yanıt ~0.7 sn · 248 KB",
        },
      },
      {
        key: "mobile",
        weight: 25,
        score: 74,
        status: "needs-work",
        metricSummary: {
          en: "Phone-sized · 3 unlabeled photos",
          tr: "Mobil uyumlu · 3 tanımsız foto",
        },
      },
      {
        key: "conversion",
        weight: 30,
        score: 58,
        status: "needs-work",
        metricSummary: {
          en: "Headline OK · No WhatsApp",
          tr: "Başlık var · WhatsApp yok",
        },
      },
      {
        key: "seo",
        weight: 20,
        score: 69,
        status: "needs-work",
        metricSummary: {
          en: "Secure lock OK · No share photo",
          tr: "Güvenli bağlantı · Kapak fotosu yok",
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
      logoUrl: "",
      galleryImages: gallery,
      isLikelySpaShell: false,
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
    media: {
      logoUrl: "",
      galleryImages: gallery,
      desktopScreenshotUrl: null,
      mobileScreenshotDataUrl: null,
    },
    pageSpeed: {
      source: "fallback",
      performanceScore: 49,
      lcpMs: 4120,
      fcpMs: 2800,
      cls: 0.14,
      inpMs: null,
      note: {
        en: "Sample diagnostic profile demonstrating background add-on weight analysis.",
        tr: "Arka plan eklenti yükü analizini gösteren örnek teşhis profili.",
      },
    },
    teardown: {
      source: "deterministic",
      model: "sample-fixture",
      executiveSummary: {
        en: "bosphorusterrace.example scored 62/100. Simplifying heavy background add-ons and placing a one-tap WhatsApp concierge link beside booking will lift direct reservations.",
        tr: "bosphorusterrace.example 62/100 aldı. Ağır arka plan eklentilerini sadeleştirmek ve rezervasyonun yanına tek dokunuş WhatsApp danışma linki eklemek doğrudan rezervasyonları artıracaktır.",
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
          { en: "Sea-view private terraces", tr: "Deniz manzaralı özel teras" },
          { en: "Direct concierge WhatsApp", tr: "Doğrudan WhatsApp resepsiyon" },
          { en: "Seasonal rooftop breakfast", tr: "Terasta mevsimsel kahvaltı" },
        ],
        sectionCards: [
          {
            title: { en: "Sea-View Suites", tr: "Deniz Manzaralı Süitler" },
            description: {
              en: "Quiet waterfront rooms dressed in natural linen, warm oak, and panoramic windows.",
              tr: "Doğal keten, sıcak ahşap ve geniş manzara pencereleriyle sakin süitler.",
            },
          },
          {
            title: { en: "Rooftop Dining", tr: "Teras & Kahvaltı" },
            description: {
              en: "Slow mornings with artisanal breakfast overlooking the Bosphorus skyline.",
              tr: "Boğaz silüetine karşı keyifli sabah kahvaltıları ve gün batımı içecekleri.",
            },
          },
          {
            title: { en: "Waterfront Location", tr: "Sahil Konumu" },
            description: {
              en: "Steps from ferries, galleries, and quiet neighborhood cafes.",
              tr: "Vapur iskelesi, galeriler ve seçkin kafelere sadece birkaç dakika mesafede.",
            },
          },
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
