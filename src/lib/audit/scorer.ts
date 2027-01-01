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

  // 1. PERFORMANCE (25%)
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
        en: `Slow server response time (${extracted.responseTimeMs}ms TTFB)`,
        tr: `Yavaş sunucu yanıt süresi (${extracted.responseTimeMs}ms TTFB)`,
      },
      domEvidence: `HTTP ${extracted.statusCode} · TTFB=${extracted.responseTimeMs}ms · encoding=${extracted.serverHeaders["content-encoding"] || "none"}`,
      impact: {
        en: "Every extra 500ms before first paint increases mobile bounce rates before visitors ever read your offer.",
        tr: "İlk görüntüden önceki her fazladan 500ms, ziyaretçiler teklifinizi okumadan mobil çıkış oranını artırır.",
      },
      fix: {
        en: "Enable edge/page caching, Brotli/Gzip compression, and optimize slow backend queries on the landing route.",
        tr: "Ana sayfada önbellekleme (edge/page cache) ve Brotli/Gzip sıkıştırmasını açıp yavaş sunucu sorgularını optimize edin.",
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
        en: `Heavy script footprint (${extracted.scriptsCount} script tags)`,
        tr: `Yüksek script yükü (${extracted.scriptsCount} script etiketi)`,
      },
      domEvidence: `<script> count=${extracted.scriptsCount} · <link rel="stylesheet"> count=${extracted.stylesheetsCount} · html=${htmlKb}KB`,
      impact: {
        en: "Excess JavaScript delays tap responsiveness on mid-range phones and hurts Core Web Vitals.",
        tr: "Fazla JavaScript orta segment telefonlarda dokunma tepkisini geciktirir ve Core Web Vitals skorunu düşürür.",
      },
      fix: {
        en: "Audit third-party widgets, defer non-critical scripts, and remove unused trackers.",
        tr: "Üçüncü parti eklentileri temizleyin, kritik olmayan scriptlere defer ekleyin ve gereksiz izleyicileri kaldırın.",
      },
    });
  }

  // 2. MOBILE UX (25%)
  let mobile = 95;
  if (!extracted.viewportMeta) {
    mobile -= 35;
    findings.push({
      id: "mobile-viewport",
      category: "mobile",
      severity: "critical",
      effort: "15m",
      title: {
        en: "Missing responsive viewport meta tag",
        tr: "Eksik responsive viewport meta etiketi",
      },
      domEvidence: `<meta name="viewport"> -> NOT FOUND`,
      impact: {
        en: "Mobile browsers zoom out to a desktop width, making text unreadable and buttons impossible to tap.",
        tr: "Mobil tarayıcılar siteyi masaüstü genişliğinde küçülterek açar; yazılar okunmaz ve butonlara dokunmak zorlaşır.",
      },
      fix: {
        en: 'Add <meta name="viewport" content="width=device-width, initial-scale=1"> to <head> and verify 390px layout.',
        tr: '<head> içine <meta name="viewport" content="width=device-width, initial-scale=1"> ekleyip 390px görünümü doğrulayın.',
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
        en: `${extracted.imagesMissingAlt} of ${extracted.imagesTotal} images missing alt text`,
        tr: `${extracted.imagesTotal} görselin ${extracted.imagesMissingAlt} tanesinde alt metni eksik`,
      },
      domEvidence: `<img> total=${extracted.imagesTotal} · missing_alt=${extracted.imagesMissingAlt} (${Math.round(missingRatio * 100)}%)`,
      impact: {
        en: "Hurts accessibility, image SEO, and mobile context when photos load slowly on cellular networks.",
        tr: "Erişilebilirliği, görsel SEO'yu ve mobil şebekede geç yüklenen fotoğrafların anlaşılabilirliğini zayıflatır.",
      },
      fix: {
        en: "Add concise descriptive alt attributes to meaningful images and empty alt=\"\" only on decorative icons.",
        tr: "Anlamlı görsellere kısa açıklayıcı alt metinleri ekleyin; yalnızca dekoratif ikonlarda alt=\"\" kullanın.",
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
        en: "Missing <html lang> attribute",
        tr: "Eksik <html lang> dil niteliği",
      },
      domEvidence: `<html> -> lang attribute missing`,
      impact: {
        en: "Screen readers and mobile translation prompts cannot detect the page language reliably.",
        tr: "Ekran okuyucular ve mobil tarayıcı çeviri araçları sayfa dilini doğru algılayamaz.",
      },
      fix: {
        en: 'Declare lang="en" or lang="tr" on the root <html> tag.',
        tr: 'Kök <html> etiketine lang="tr" veya lang="en" ekleyin.',
      },
    });
  }

  // 3. CONVERSION & CTA (30%)
  let conversion = 95;
  if (extracted.h1s.length === 0) {
    conversion -= 28;
    findings.push({
      id: "conv-missing-h1",
      category: "conversion",
      severity: "critical",
      effort: "15m",
      title: {
        en: "No primary <h1> headline above the fold",
        tr: "İlk ekranda ana <h1> başlığı eksik",
      },
      domEvidence: `<h1> count=0 · fallback <title>="${extracted.title || "empty"}"`,
      impact: {
        en: "Visitors decide in seconds what you sell. Without a clear H1, both prospects and search engines miss your core promise.",
        tr: "Ziyaretçiler ne sunduğunuza saniyeler içinde karar verir. Net H1 yoksa hem müşteriler hem arama motorları değer önerinizi kaçırır.",
      },
      fix: {
        en: "Add one specific H1 naming your service, target customer, and primary outcome directly in the hero.",
        tr: "Hero bölümüne hizmetinizi, hedef kitlenizi ve somut faydanızı anlatan tek bir güçlü H1 başlığı ekleyin.",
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
        en: "No direct WhatsApp or tap-to-call link detected",
        tr: "Doğrudan WhatsApp veya tek tıkla arama linki yok",
      },
      domEvidence: `tel:=${extracted.hasPhoneLink} · whatsapp=${extracted.hasWhatsAppLink} · mailto=${extracted.hasEmailLink}`,
      impact: {
        en: "High-intent mobile prospects often bounce when they cannot message or call in one tap.",
        tr: "Yüksek satın alma niyetli mobil ziyaretçiler tek dokunuşla mesaj atıp arayamadığında siteden çıkar.",
      },
      fix: {
        en: "Add a prominent wa.me/ WhatsApp CTA and clickable tel: phone link in the header and hero.",
        tr: "Üst menüye ve Hero alanına görünür bir wa.me/ WhatsApp butonu ile tıklanabilir tel: telefon linki ekleyin.",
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
        en: "No clear action-oriented CTA button or form",
        tr: "Net bir aksiyon butonu (CTA) veya form bulunamadı",
      },
      domEvidence: `cta_matches=0 · buttons=${extracted.buttonsCount} · forms=${extracted.formsCount}`,
      impact: {
        en: "Passive pages leave ready-to-buy visitors without an obvious next step.",
        tr: "Pasif sayfalar almaya hazır ziyaretçilere net bir sonraki adım sunmadığı için talep kaybeder.",
      },
      fix: {
        en: "Place one high-contrast primary CTA above the fold (e.g., Book Consultation, Get a Quote).",
        tr: "İlk ekranda yüksek kontrastlı tek bir ana CTA yerleştirin (ör. Randevu Al, Ücretsiz Teklif Al).",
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
        en: `Thin visible page copy (${extracted.wordCount} words)`,
        tr: `Yetersiz sayfa içeriği (${extracted.wordCount} kelime)`,
      },
      domEvidence: `visible_words=${extracted.wordCount} · h2_count=${extracted.h2s.length}`,
      impact: {
        en: "Short landing copy fails to answer buyer objections around process, location, and trust.",
        tr: "Kısa içerik süreç, konum ve güvenle ilgili müşteri sorularını yanıtlamakta yetersiz kalır.",
      },
      fix: {
        en: "Add concise sections covering core services, how the process works, and direct contact details.",
        tr: "Temel hizmetler, işleyiş adımları ve iletişim bilgilerini içeren kısa ve net bölümler ekleyin.",
      },
    });
  }

  // 4. SEO & TRUST (20%)
  let seo = 95;
  if (!extracted.hasHttps) {
    seo -= 35;
    findings.push({
      id: "seo-no-https",
      category: "seo",
      severity: "critical",
      effort: "1h",
      title: {
        en: "Site is not served over HTTPS",
        tr: "Site HTTPS üzerinden sunulmuyor",
      },
      domEvidence: `final_url=${extracted.finalUrl}`,
      impact: {
        en: "Browsers mark HTTP sites as 'Not Secure', destroying trust immediately and hurting search rankings.",
        tr: "Tarayıcılar HTTP siteleri 'Güvenli Değil' diye işaretler; güveni ve arama sıralamasını anında zedeler.",
      },
      fix: {
        en: "Install a valid TLS/SSL certificate and permanently redirect all HTTP traffic to HTTPS (301).",
        tr: "Geçerli bir SSL sertifikası kurup tüm HTTP trafiğini 301 ile HTTPS'e yönlendirin.",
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
        en: "Missing or overly short <title> tag",
        tr: "Eksik veya çok kısa <title> etiketi",
      },
      domEvidence: `<title>${extracted.title || "(empty)"}</title> (len=${extracted.title.length})`,
      impact: {
        en: "The title tag is your primary Google search headline; weak titles reduce click-through rates.",
        tr: "Title etiketi Google'daki ana başlığınızdır; zayıf başlıklar tıklanma oranını düşürür.",
      },
      fix: {
        en: "Write a 45–60 character title combining your brand, primary service, and city/region.",
        tr: "Marka, ana hizmet ve şehir bilgisini içeren 45–60 karakterlik bir title yazın.",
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
        en: "Missing meta description",
        tr: "Meta açıklama (description) eksik",
      },
      domEvidence: `<meta name="description"> -> NOT FOUND`,
      impact: {
        en: "Search engines auto-generate unpredictable snippets instead of your persuasive pitch.",
        tr: "Arama motorları sizin ikna edici özetiniz yerine rastgele metin parçaları gösterir.",
      },
      fix: {
        en: "Add a crisp 130–155 character meta description explaining who you help and why to click.",
        tr: "Kime hizmet verdiğinizi ve neden tıklanması gerektiğini anlatan 130–155 karakterlik meta description ekleyin.",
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
        en: "No Schema.org structured data (JSON-LD)",
        tr: "Schema.org yapısal verisi (JSON-LD) yok",
      },
      domEvidence: `script[type="application/ld+json"] count=0`,
      impact: {
        en: "Misses rich search signals for LocalBusiness, service details, and contact info.",
        tr: "LocalBusiness, hizmet ve iletişim bilgilerine yönelik zengin arama sinyallerini kaçırır.",
      },
      fix: {
        en: "Embed a clean LocalBusiness or Organization JSON-LD block inside <head>.",
        tr: "<head> içine temiz bir LocalBusiness veya Organization JSON-LD bloğu ekleyin.",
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
        en: "Missing Open Graph share image (og:image)",
        tr: "Paylaşım görseli (og:image) eksik",
      },
      domEvidence: `<meta property="og:image"> -> NOT FOUND`,
      impact: {
        en: "Links shared on WhatsApp and LinkedIn show blank previews instead of a credible branded card.",
        tr: "WhatsApp ve LinkedIn paylaşımları markalı kart yerine boş önizleme olarak görünür.",
      },
      fix: {
        en: "Add a 1200×630 branded Open Graph image tag.",
        tr: "1200×630 boyutunda markalı bir og:image etiketi tanımlayın.",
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
        en: `${extracted.responseTimeMs}ms TTFB · ${htmlKb} KB`,
        tr: `${extracted.responseTimeMs}ms TTFB · ${htmlKb} KB`,
      },
    },
    {
      key: "mobile",
      weight: 25,
      score: mobileScore,
      status: statusFromScore(mobileScore),
      metricSummary: {
        en: `${extracted.viewportMeta ? "Viewport OK" : "No viewport"} · ${extracted.imagesMissingAlt} missing alt`,
        tr: `${extracted.viewportMeta ? "Viewport var" : "Viewport yok"} · ${extracted.imagesMissingAlt} eksik alt`,
      },
    },
    {
      key: "conversion",
      weight: 30,
      score: convScore,
      status: statusFromScore(convScore),
      metricSummary: {
        en: `${extracted.h1s.length} H1 · ${extracted.hasWhatsAppLink ? "WA OK" : "No WA"} · ${extracted.ctaTexts.length} CTA`,
        tr: `${extracted.h1s.length} H1 · ${extracted.hasWhatsAppLink ? "WA var" : "WA yok"} · ${extracted.ctaTexts.length} CTA`,
      },
    },
    {
      key: "seo",
      weight: 20,
      score: seoScore,
      status: statusFromScore(seoScore),
      metricSummary: {
        en: `${extracted.hasHttps ? "HTTPS" : "HTTP"} · Schema ${extracted.hasSchemaOrg ? "yes" : "no"}`,
        tr: `${extracted.hasHttps ? "HTTPS" : "HTTP"} · Schema ${extracted.hasSchemaOrg ? "var" : "yok"}`,
      },
    },
  ];

  findings.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  return { overallScore, categories, findings };
}
