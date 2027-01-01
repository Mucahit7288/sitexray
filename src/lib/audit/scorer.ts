import type {
  AuditFinding,
  CategoryScore,
  ExtractedSiteData,
  PageSpeedMetrics,
  Severity,
} from "./types";

function clamp(n: number, min = 0, max = 100): number {
  return Math.max(min, Math.min(max, Math.round(n)));
}

function statusFromScore(score: number): "strong" | "needs-work" | "critical" {
  if (score >= 78) return "strong";
  if (score >= 55) return "needs-work";
  return "critical";
}

const severityRank: Record<Severity, number> = {
  critical: 0,
  high: 1,
  "quick-win": 2,
};

export interface ScoreResult {
  overallScore: number;
  categories: CategoryScore[];
  findings: AuditFinding[];
}

export function scoreAudit(
  extracted: ExtractedSiteData,
  pageSpeed: PageSpeedMetrics
): ScoreResult {
  const findings: AuditFinding[] = [];
  const htmlKb = Number((extracted.htmlBytes / 1024).toFixed(1));
  const loadSec = (extracted.responseTimeMs / 1000).toFixed(1);

  // 1. LOADING SPEED (25%)
  let perf = pageSpeed.source === "live" ? pageSpeed.performanceScore : 94;
  if (pageSpeed.source === "fallback") {
    if (extracted.responseTimeMs > 1200) {
      perf -= 26;
    } else if (extracted.responseTimeMs > 700) {
      perf -= 14;
    } else if (extracted.responseTimeMs > 400) {
      perf -= 6;
    }
    if (htmlKb > 300) perf -= 16;
    else if (htmlKb > 150) perf -= 8;
    if (extracted.scriptsCount > 20) perf -= 16;
    else if (extracted.scriptsCount > 10) perf -= 8;
    if (extracted.stylesheetsCount > 8) perf -= 6;
  }

  if (extracted.responseTimeMs > 700) {
    findings.push({
      id: "perf-ttfb",
      category: "performance",
      severity: extracted.responseTimeMs > 1200 ? "critical" : "high",
      effort: "1d",
      title: {
        en: "Your site loads slowly on mobile, causing visitors to leave early",
        tr: "Site telefonda geç açılıyor, ziyaretçiler beklemeden çıkıyor",
      },
      domEvidence: `HTTP ${extracted.statusCode} · TTFB=${extracted.responseTimeMs}ms · html=${htmlKb}KB · encoding=${extracted.serverHeaders["content-encoding"] || "none"}`,
      impact: {
        en: `It takes around ${loadSec}s just to start responding. Most mobile visitors leave before reading your offer if a page feels sluggish.`,
        tr: `Sayfa yanıt vermeye başlamak için bile yaklaşık ${loadSec} saniye bekliyor. Telefondan gelen ziyaretçiler yavaş açılan sitelerden hemen çıkabiliyor.`,
      },
      fix: {
        en: "Turn on page caching, compress page files, and speed up slow server responses on the homepage.",
        tr: "Ana sayfada önbellekleme ve dosya sıkıştırmasını açarak sunucu yanıtını hızlandırın.",
      },
    });
  }

  if (extracted.scriptsCount > 10) {
    findings.push({
      id: "perf-scripts",
      category: "performance",
      severity: "high",
      effort: "1h",
      title: {
        en: "Too many background plugins are slowing down your pages",
        tr: "Arka planda çalışan fazla eklenti siteyi ağırlaştırıyor",
      },
      domEvidence: `<script> count=${extracted.scriptsCount} · <link rel="stylesheet"> count=${extracted.stylesheetsCount} · html=${htmlKb}KB`,
      impact: {
        en: `Your page loads ${extracted.scriptsCount} separate add-ons before settling, which makes buttons feel delayed on everyday phones.`,
        tr: `Sayfanız açılırken arka planda ${extracted.scriptsCount} ayrı kod/eklenti yükleniyor; bu da özellikle telefonlarda ekranı yavaşlatıyor.`,
      },
      fix: {
        en: "Remove unused widgets and delay non-essential add-ons until after the main screen appears.",
        tr: "Kullanılmayan eklentileri kaldırın ve acil olmayan araçların ana ekran açıldıktan sonra yüklenmesini sağlayın.",
      },
    });
  }

  // 2. MOBILE EXPERIENCE (25%)
  let mobile = 95;
  if (!extracted.viewportMeta) {
    mobile -= 35;
    findings.push({
      id: "mobile-viewport",
      category: "mobile",
      severity: "critical",
      effort: "15m",
      title: {
        en: "The site doesn't scale for phones — text and buttons look tiny",
        tr: "Site cep telefonuna göre ölçeklenmiyor, yazılar çok küçük görünüyor",
      },
      domEvidence: `<meta name="viewport"> -> NOT FOUND`,
      impact: {
        en: "Phones open your page zoomed out like a desktop screen, forcing visitors to pinch and zoom just to read or tap.",
        tr: "Telefonlar sitenizi bilgisayar ekranı gibi küçülterek açıyor; müşteriler okuyabilmek için sürekli yakınlaştırmak zorunda kalıyor.",
      },
      fix: {
        en: "Enable mobile-friendly screen scaling and test how the homepage reads on a standard phone width.",
        tr: "Mobil uyumlu ekran ayarını ekleyip ana sayfanın telefon genişliğinde rahat okunduğunu doğrulayın.",
      },
    });
  }

  if (extracted.imagesTotal > 0 && extracted.imagesMissingAlt > 0) {
    const missingRatio = extracted.imagesMissingAlt / extracted.imagesTotal;
    mobile -= missingRatio > 0.5 ? 24 : 14;
    findings.push({
      id: "mobile-img-alt",
      category: "mobile",
      severity: missingRatio > 0.5 ? "high" : "quick-win",
      effort: "15m",
      title: {
        en: `${extracted.imagesMissingAlt} of your ${extracted.imagesTotal} photos are invisible to Google search`,
        tr: `${extracted.imagesTotal} fotoğrafınızın ${extracted.imagesMissingAlt} tanesi Google aramalarında tanımlı değil`,
      },
      domEvidence: `<img> total=${extracted.imagesTotal} · missing_alt=${extracted.imagesMissingAlt} (${Math.round(missingRatio * 100)}%)`,
      impact: {
        en: "Search engines and slow-loading phones can't understand what those photos show, costing you free local visibility.",
        tr: "Google ve yavaş bağlantılı telefonlar bu fotoğrafların ne gösterdiğini anlayamıyor; ücretsiz yerel görünürlük kaçıyor.",
      },
      fix: {
        en: "Add short, plain descriptions to your photos (for example, your clinic interior, team, or main service).",
        tr: "Önemli fotoğraflarınıza kısa açıklamalar ekleyin (ör. klinik ortamı, ekip, oda veya hizmet adı).",
      },
    });
  }

  if (!extracted.langAttr) {
    mobile -= 8;
    findings.push({
      id: "mobile-lang",
      category: "mobile",
      severity: "quick-win",
      effort: "15m",
      title: {
        en: "Browsers can't automatically detect your website's language",
        tr: "Tarayıcılar sitenizin dilini otomatik algılayamıyor",
      },
      domEvidence: `<html> -> lang attribute missing`,
      impact: {
        en: "Foreign visitors and accessibility tools may miss helpful automatic translation prompts.",
        tr: "Yabancı ziyaretçiler ve erişilebilirlik araçları otomatik çeviri önerilerini doğru çalıştıramayabilir.",
      },
      fix: {
        en: "Set the page's main language properly (English or Turkish) in the site settings.",
        tr: "Sayfanızın ana dil bilgisini (Türkçe veya İngilizce) site ayarlarında açıkça tanımlayın.",
      },
    });
  }

  // 3. LEAD CONVERSION (30%)
  let conversion = 95;
  if (extracted.h1s.length === 0) {
    conversion -= 28;
    findings.push({
      id: "conv-missing-h1",
      category: "conversion",
      severity: "critical",
      effort: "15m",
      title: {
        en: "Visitors can't tell what you offer in the first 3 seconds",
        tr: "Site açıldığında ne sunduğunuz ilk 3 saniyede anlaşılmıyor",
      },
      domEvidence: `<h1> count=0 · fallback <title>="${extracted.title || "empty"}"`,
      impact: {
        en: "There is no strong opening headline on the first screen, so new visitors quickly lose interest or hit the back button.",
        tr: "İlk ekranda dikkat çeken net bir ana başlık yok; yeni ziyaretçiler aradığı hizmeti burada bulup bulamayacağından emin olamıyor.",
      },
      fix: {
        en: "Place one clear headline right at the top stating what you do, who you serve, and how customers benefit.",
        tr: "Sayfanın en üstüne ne yaptığınızı, kime hizmet verdiğinizi ve müşteriye faydanızı anlatan tek ve net bir başlık ekleyin.",
      },
    });
  } else if (extracted.h1s.length > 1) {
    conversion -= 8;
  }

  if (!extracted.hasWhatsAppLink && !extracted.hasPhoneLink) {
    conversion -= 22;
    findings.push({
      id: "conv-no-direct-contact",
      category: "conversion",
      severity: "critical",
      effort: "15m",
      title: {
        en: "Mobile visitors can't message on WhatsApp or call in one tap",
        tr: "Telefondan giren müşteri tek tıkla WhatsApp'tan yazıp arayamıyor",
      },
      domEvidence: `tel:=${extracted.hasPhoneLink} · whatsapp=${extracted.hasWhatsAppLink} · mailto=${extracted.hasEmailLink}`,
      impact: {
        en: "Ready-to-buy customers on phones prefer messaging or calling immediately instead of hunting for a contact page.",
        tr: "Telefondan gelen hazır müşteriler iletişim sayfası aramak veya uzun form doldurmak yerine tek dokunuşla ulaşmak istiyor.",
      },
      fix: {
        en: "Add a visible WhatsApp chat button and a clickable phone number right at the top of the page.",
        tr: "Üst alana ve açılış ekranına görünür bir WhatsApp butonu ile dokununca arayan telefon numarası ekleyin.",
      },
    });
  }

  if (extracted.ctaTexts.length === 0 && extracted.formsCount === 0) {
    conversion -= 20;
    findings.push({
      id: "conv-weak-cta",
      category: "conversion",
      severity: "high",
      effort: "1h",
      title: {
        en: "No clear button guides visitors to book or request a quote",
        tr: "İlk ekranda müşteriyi randevu veya teklife yönlendiren net buton yok",
      },
      domEvidence: `cta_matches=0 · buttons=${extracted.buttonsCount} · forms=${extracted.formsCount}`,
      impact: {
        en: "Even interested visitors hesitate and leave when there is no obvious next step to take.",
        tr: "Hizmetinizle ilgilenen ziyaretçiler bile ne yapacağını net göremediğinde kararsız kalıp siteden çıkıyor.",
      },
      fix: {
        en: "Put one standout action button on the opening screen (such as Book Appointment or Get a Quote).",
        tr: "Açılış ekranına göze çarpan tek bir ana aksiyon butonu ekleyin (ör. Randevu Al veya Teklif İste).",
      },
    });
  }

  if (extracted.wordCount < 100) {
    conversion -= 10;
    findings.push({
      id: "conv-thin-copy",
      category: "conversion",
      severity: "quick-win",
      effort: "1h",
      title: {
        en: "Page copy is too short to build trust and answer buyer questions",
        tr: "Sayfadaki açıklama metni müşteriyi ikna etmek için çok kısa",
      },
      domEvidence: `visible_words=${extracted.wordCount} · h2_count=${extracted.h2s.length}`,
      impact: {
        en: "Visitors leave with unanswered questions about your process, services, and why they should choose you.",
        tr: "Ziyaretçiler süreç, hizmet kapsamı ve sizi neden seçmeleri gerektiği konusunda yeterli bilgi bulamıyor.",
      },
      fix: {
        en: "Add brief, scannable sections explaining your main services, how you work, and how to reach you.",
        tr: "Temel hizmetlerinizi, nasıl çalıştığınızı ve iletişim bilgilerinizi anlatan kısa ve anlaşılır bölümler ekleyin.",
      },
    });
  }

  // 4. GOOGLE & TRUST (20%)
  let seo = 95;
  if (!extracted.hasHttps) {
    seo -= 35;
    findings.push({
      id: "seo-no-https",
      category: "seo",
      severity: "critical",
      effort: "1h",
      title: {
        en: "Browsers show a 'Not Secure' warning to your visitors",
        tr: "Tarayıcılar ziyaretçilerinize 'Güvenli Değil' uyarısı gösteriyor",
      },
      domEvidence: `final_url=${extracted.finalUrl}`,
      impact: {
        en: "People immediately distrust a site flagged as unsecure, and Google ranks it lower than protected competitors.",
        tr: "Güvenli değil uyarısı müşteri güvenini ilk saniyede sarsar ve Google sıralamanızı aşağı çeker.",
      },
      fix: {
        en: "Activate a security certificate (SSL) so every visitor automatically opens the protected version of your site.",
        tr: "SSL güvenlik sertifikasını aktif ederek tüm ziyaretçilerin güvenli bağlantıyla girmesini sağlayın.",
      },
    });
  }

  if (!extracted.title || extracted.title.length < 15) {
    seo -= 18;
    findings.push({
      id: "seo-weak-title",
      category: "seo",
      severity: "high",
      effort: "15m",
      title: {
        en: "Your main headline on Google search results is missing or vague",
        tr: "Google arama sonuçlarında görünen başlığınız eksik veya belirsiz",
      },
      domEvidence: `<title>${extracted.title || "(empty)"}</title> (len=${extracted.title.length})`,
      impact: {
        en: "People searching for your service are less likely to click a vague or generic link name.",
        tr: "Hizmetinizi arayan kişiler genel veya eksik görünen bir başlığa tıklamak yerine rakiplerinizi seçebiliyor.",
      },
      fix: {
        en: "Write a clear search headline that includes your business name, core service, and city.",
        tr: "İşletme adınızı, ana hizmetinizi ve şehrinizi içeren net bir arama başlığı yazın.",
      },
    });
  }

  if (!extracted.metaDescription) {
    seo -= 14;
    findings.push({
      id: "seo-missing-meta",
      category: "seo",
      severity: "quick-win",
      effort: "15m",
      title: {
        en: "Google has no summary text to show under your link",
        tr: "Google'da sitenizin altında görünen özet açıklama yok",
      },
      domEvidence: `<meta name="description"> -> NOT FOUND`,
      impact: {
        en: "Instead of a persuasive summary, Google picks random words from your page, lowering clicks.",
        tr: "Sizin hazırladığınız ikna edici cümle yerine Google rastgele satırlar gösterir; tıklanma oranı düşer.",
      },
      fix: {
        en: "Add a short 2-sentence summary explaining who you help and why someone should visit.",
        tr: "Kime hizmet verdiğinizi ve neden size ulaşmaları gerektiğini anlatan 1–2 cümlelik özet ekleyin.",
      },
    });
  }

  if (!extracted.hasSchemaOrg) {
    seo -= 10;
    findings.push({
      id: "seo-no-schema",
      category: "seo",
      severity: "quick-win",
      effort: "1h",
      title: {
        en: "Google can't automatically read your business address, hours & services",
        tr: "Google işletme bilgilerinizi (konum, saat, hizmet) otomatik okuyamıyor",
      },
      domEvidence: `script[type="application/ld+json"] count=0`,
      impact: {
        en: "Missing structured business info makes it harder to stand out in local search results.",
        tr: "Yerel arama sonuçlarında işletme detaylarınızın doğru ve zengin görünmesi zorlaşır.",
      },
      fix: {
        en: "Add a verified business profile block with your name, address, phone number, and opening hours.",
        tr: "Sitenizin altyapısına işletme adı, adres, telefon ve çalışma saatlerini içeren tanıtım bilgisini ekleyin.",
      },
    });
  }

  if (!extracted.ogImage) {
    seo -= 6;
    findings.push({
      id: "seo-no-og-image",
      category: "seo",
      severity: "quick-win",
      effort: "15m",
      title: {
        en: "Sharing your link on WhatsApp shows a blank box instead of a cover photo",
        tr: "Linkiniz WhatsApp'ta paylaşıldığında kapak fotoğrafı görünmüyor",
      },
      domEvidence: `<meta property="og:image"> -> NOT FOUND`,
      impact: {
        en: "Customers forwarding your link to family or colleagues see a plain URL instead of a trustworthy branded card.",
        tr: "Müşterileriniz sitenizi tanıdıklarına gönderdiğinde şık bir kapak kartı yerine sadece düz link görünür.",
      },
      fix: {
        en: "Set a crisp wide photo of your business or service as your default link preview image.",
        tr: "İşletmenizi veya hizmetinizi yansıtan net bir yatay fotoğrafı varsayılan paylaşım görseli olarak ayarlayın.",
      },
    });
  }

  const perfScore = clamp(perf);
  const mobileScore = clamp(mobile);
  const convScore = clamp(conversion);
  const seoScore = clamp(seo);

  const overallScore = clamp(
    perfScore * 0.25 + mobileScore * 0.25 + convScore * 0.3 + seoScore * 0.2
  );

  const categories: CategoryScore[] = [
    {
      key: "performance",
      weight: 25,
      score: perfScore,
      status: statusFromScore(perfScore),
      metricSummary: {
        en: `Opens in ~${loadSec}s · ${htmlKb} KB`,
        tr: `Yanıt ~${loadSec} sn · ${htmlKb} KB`,
      },
    },
    {
      key: "mobile",
      weight: 25,
      score: mobileScore,
      status: statusFromScore(mobileScore),
      metricSummary: {
        en: `${extracted.viewportMeta ? "Phone-sized" : "Not phone-sized"} · ${extracted.imagesMissingAlt} unlabeled photos`,
        tr: `${extracted.viewportMeta ? "Mobil uyumlu" : "Mobil uyumsuz"} · ${extracted.imagesMissingAlt} tanımsız foto`,
      },
    },
    {
      key: "conversion",
      weight: 30,
      score: convScore,
      status: statusFromScore(convScore),
      metricSummary: {
        en: `${extracted.h1s.length > 0 ? "Headline OK" : "No headline"} · ${extracted.hasWhatsAppLink ? "WhatsApp OK" : "No WhatsApp"}`,
        tr: `${extracted.h1s.length > 0 ? "Başlık var" : "Ana başlık yok"} · ${extracted.hasWhatsAppLink ? "WhatsApp var" : "WhatsApp yok"}`,
      },
    },
    {
      key: "seo",
      weight: 20,
      score: seoScore,
      status: statusFromScore(seoScore),
      metricSummary: {
        en: `${extracted.hasHttps ? "Secure lock OK" : "Not secure"} · ${extracted.hasSchemaOrg ? "Business card OK" : "No business card"}`,
        tr: `${extracted.hasHttps ? "Güvenli bağlantı" : "Güvenli değil"} · ${extracted.hasSchemaOrg ? "İşletme kartı var" : "İşletme kartı yok"}`,
      },
    },
  ];

  findings.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  return { overallScore, categories, findings };
}
