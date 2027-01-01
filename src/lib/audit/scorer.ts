import { detectSiteSector, type SectorInfo } from "./sector";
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
  sectorInfo: SectorInfo;
}

export function scoreAudit(
  extracted: ExtractedSiteData,
  pageSpeed: PageSpeedMetrics,
  providedSector?: SectorInfo
): ScoreResult {
  const sectorInfo = providedSector ?? detectSiteSector(extracted);
  const findings: AuditFinding[] = [];
  const htmlKb = Number((extracted.htmlBytes / 1024).toFixed(1));
  const loadSec = (extracted.responseTimeMs / 1000).toFixed(1);

  // 1. LOADING SPEED (25%) — trust live Google Lighthouse mobile score when available
  let perf = pageSpeed.source === "live" ? pageSpeed.performanceScore : 94;
  if (pageSpeed.source === "fallback") {
    if (extracted.responseTimeMs > 1500) {
      perf -= 26;
    } else if (extracted.responseTimeMs > 900) {
      perf -= 14;
    } else if (extracted.responseTimeMs > 500) {
      perf -= 6;
    }
    if (htmlKb > 350) perf -= 16;
    else if (htmlKb > 180) perf -= 8;
    if (extracted.scriptsCount > 25) perf -= 16;
    else if (extracted.scriptsCount > 14) perf -= 8;
    if (extracted.stylesheetsCount > 10) perf -= 6;
  }

  const isTrulySlow =
    pageSpeed.source === "live"
      ? pageSpeed.performanceScore < 70
      : extracted.responseTimeMs > 950;

  if (isTrulySlow) {
    findings.push({
      id: "perf-speed",
      category: "performance",
      severity:
        (pageSpeed.source === "live"
          ? pageSpeed.performanceScore < 50
          : extracted.responseTimeMs > 1500)
          ? "critical"
          : "high",
      effort: "1d",
      title: {
        en:
          pageSpeed.source === "live"
            ? `Mobile speed scored ${pageSpeed.performanceScore}/100 on Google Lighthouse`
            : "Your site responds slowly on mobile, causing visitors to leave early",
        tr:
          pageSpeed.source === "live"
            ? `Google mobil hız ölçümü ${pageSpeed.performanceScore}/100 olarak geldi`
            : "Site telefonda geç yanıt veriyor, ziyaretçiler beklemeden çıkabilir",
      },
      domEvidence: `source=${pageSpeed.source} · perf=${pageSpeed.performanceScore} · LCP=${(pageSpeed.lcpMs / 1000).toFixed(1)}s · TTFB=${extracted.responseTimeMs}ms · html=${htmlKb}KB`,
      impact: {
        en:
          pageSpeed.source === "live"
            ? `Main screen takes around ${(pageSpeed.lcpMs / 1000).toFixed(1)}s to paint on mobile. Trimming heavy assets helps keep visitors browsing.`
            : `It takes around ${loadSec}s just to start responding. Slow pages lose impatient mobile visitors.`,
        tr:
          pageSpeed.source === "live"
            ? `Ana ekranın telefonda tam açılması yaklaşık ${(pageSpeed.lcpMs / 1000).toFixed(1)} sn sürüyor. Ağır dosyaları hafifletmek ziyaretçi kaybını azaltır.`
            : `Sayfa yanıt vermeye başlamak için bile yaklaşık ${loadSec} sn bekliyor. Yavaş açılan siteler mobil ziyaretçi kaybeder.`,
      },
      fix: {
        en: "Compress large hero images to WebP/AVIF, enable page caching, and defer non-critical scripts.",
        tr: "Büyük açılış görsellerini WebP/AVIF formatında sıkıştırın, önbellekleme açın ve acil olmayan scriptleri erteleyin.",
      },
    });
  }

  const shouldFlagScripts =
    extracted.scriptsCount > 15 &&
    (pageSpeed.source === "fallback" || pageSpeed.performanceScore < 82);

  if (shouldFlagScripts) {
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
        en: `Your page loads ${extracted.scriptsCount} separate scripts before settling, delaying interactivity on everyday phones.`,
        tr: `Sayfanız açılırken arka planda ${extracted.scriptsCount} ayrı kod/eklenti yükleniyor; orta segment telefonlarda ekranı ağırlaştırıyor.`,
      },
      fix: {
        en: "Remove unused widgets and load non-essential add-ons only after the opening screen appears.",
        tr: "Kullanılmayan eklentileri kaldırın ve acil olmayan araçların açılış ekranından sonra yüklenmesini sağlayın.",
      },
    });
  }

  // 2. MOBILE EXPERIENCE (25%)
  let mobile = 95;
  if (!extracted.viewportMeta && !extracted.isLikelySpaShell) {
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
        en: "Phones open your page zoomed out like a desktop screen, forcing visitors to pinch and zoom just to read.",
        tr: "Telefonlar sitenizi bilgisayar ekranı gibi küçülterek açıyor; müşteriler okuyabilmek için sürekli yakınlaştırmak zorunda kalıyor.",
      },
      fix: {
        en: "Enable mobile-friendly screen scaling and verify readability on a standard phone width.",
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
        en: "Search engines and slow connections can't tell what those photos depict, costing free search visibility.",
        tr: "Google ve yavaş bağlantılar bu fotoğrafların ne gösterdiğini anlayamıyor; ücretsiz arama görünürlüğü kaçıyor.",
      },
      fix: {
        en: `Add short natural descriptions to key photos (such as ${sectorInfo.altPhotoExample.en}).`,
        tr: `Önemli fotoğraflara kısa açıklamalar ekleyin (ör. ${sectorInfo.altPhotoExample.tr}).`,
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
        en: "International visitors and accessibility tools may miss automatic translation prompts.",
        tr: "Yabancı ziyaretçiler ve erişilebilirlik araçları otomatik çeviri önerilerini doğru çalıştıramayabilir.",
      },
      fix: {
        en: "Set the main page language explicitly in your website settings.",
        tr: "Sayfanızın ana dil bilgisini site ayarlarında açıkça tanımlayın.",
      },
    });
  }

  // 3. LEAD / ACTION CONVERSION (30%) — strictly sector-aware!
  let conversion = 95;
  if (extracted.h1s.length === 0 && !extracted.isLikelySpaShell) {
    conversion -= 26;
    findings.push({
      id: "conv-missing-h1",
      category: "conversion",
      severity: "critical",
      effort: "15m",
      title: {
        en: "Visitors don't see a clear main headline on the first screen",
        tr: "Site açıldığında ne sunduğunuz ilk 3 saniyede net bir başlıkla anlatılmıyor",
      },
      domEvidence: `<h1> count=0 · fallback <title>="${extracted.title || "empty"}"`,
      impact: {
        en: "Without a clear opening headline, new visitors and Google have to guess your main offering.",
        tr: "İlk ekranda belirgin bir ana başlık olmadığı için yeni ziyaretçiler ve Google ana odağınızı tahmin etmek zorunda kalıyor.",
      },
      fix: {
        en: "Place one strong headline right at the top stating your brand promise clearly.",
        tr: "Açılış ekranının üstüne markanızın temel vaadini anlatan tek ve güçlü bir başlık yerleştirin.",
      },
    });
  } else if (extracted.h1s.length > 1) {
    conversion -= 6;
  }

  // Direct WhatsApp / phone check ONLY makes sense for clinics, hotels, and local services
  if (
    sectorInfo.expectsDirectWhatsApp &&
    !extracted.hasWhatsAppLink &&
    !extracted.hasPhoneLink
  ) {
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
      domEvidence: `sector=${sectorInfo.sector} · tel:=${extracted.hasPhoneLink} · whatsapp=${extracted.hasWhatsAppLink} · mailto=${extracted.hasEmailLink}`,
      impact: {
        en: "For appointment and inquiry businesses, phone visitors prefer instant WhatsApp or call booking over long forms.",
        tr: "Randevu ve talep odaklı işletmelerde mobil ziyaretçiler uzun form yerine tek dokunuşla WhatsApp veya aramayı tercih eder.",
      },
      fix: {
        en: "Add a visible WhatsApp chat button and a clickable phone number right on the opening screen.",
        tr: "Üst alana ve açılış ekranına görünür bir WhatsApp butonu ile dokununca arayan telefon numarası ekleyin.",
      },
    });
  }

  // Sector-specific conversion checks for Cafe/Restaurant & E-Commerce
  const hasMenuOrBranchCta = extracted.ctaTexts.some((c) =>
    /(menu|menü|şube|franchise|mağaza|shop|ürün|product|konsept|order|sipariş|rezerv|book)/i.test(
      c
    )
  );

  if (sectorInfo.sector === "cafe-restaurant" && !hasMenuOrBranchCta) {
    conversion -= 18;
    findings.push({
      id: "conv-cafe-cta",
      category: "conversion",
      severity: "high",
      effort: "1h",
      title: {
        en: "Opening screen doesn't guide guests to your menu, locations, or franchise",
        tr: "Açılış ekranı misafirleri menü, şubeler veya mağaza sayfasına net yönlendirmiyor",
      },
      domEvidence: `sector=cafe-restaurant · action_ctas=[${extracted.ctaTexts.join(", ") || "none"}]`,
      impact: {
        en: "Cafe visitors usually want one of three things immediately: explore drinks/menu, find the nearest branch, or browse beans/franchise.",
        tr: "Kafe ziyaretçileri genelde ilk saniyede üç şey arar: menüyü görmek, en yakın şubeyi bulmak veya mağaza/franchise bilgisine ulaşmak.",
      },
      fix: {
        en: "Place crisp buttons like 'Explore Menu' and 'Locations / Store' directly over the hero photography.",
        tr: "Açılış fotoğrafının üstüne 'Menüyü Keşfet' ve 'Şubeler / Mağaza' gibi net yönlendirme butonları ekleyin.",
      },
    });
  } else if (
    sectorInfo.sector === "ecommerce-retail" &&
    extracted.ctaTexts.length === 0
  ) {
    conversion -= 18;
    findings.push({
      id: "conv-ecom-cta",
      category: "conversion",
      severity: "high",
      effort: "1h",
      title: {
        en: "No clear shopping button guides visitors to your products",
        tr: "İlk ekranda ziyaretçileri ürünlere yönlendiren net bir alışveriş butonu yok",
      },
      domEvidence: `sector=ecommerce-retail · cta_matches=0 · forms=${extracted.formsCount}`,
      impact: {
        en: "Shoppers hesitate when featured collections and a clear 'Shop Now' button aren't visible above the fold.",
        tr: "Öne çıkan koleksiyonlar ve net bir 'Alışverişe Başla' butonu ilk ekranda olmadığında satış dönüşümü düşer.",
      },
      fix: {
        en: "Highlight your flagship collection with one high-contrast 'Shop Collection' button in the hero.",
        tr: "Ana koleksiyonunuzu ilk ekranda yüksek kontrastlı tek bir 'Koleksiyonu İncele' butonuyla öne çıkarın.",
      },
    });
  } else if (
    sectorInfo.expectsDirectWhatsApp &&
    extracted.ctaTexts.length === 0 &&
    extracted.formsCount === 0
  ) {
    conversion -= 18;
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
        en: "Interested visitors hesitate and leave when the next step isn't obvious.",
        tr: "Hizmetinizle ilgilenen ziyaretçiler bile ne yapacağını net göremediğinde kararsız kalıp çıkabilir.",
      },
      fix: {
        en: "Put one standout action button on the opening screen.",
        tr: "Açılış ekranına göze çarpan tek bir ana aksiyon butonu ekleyin.",
      },
    });
  }

  if (extracted.wordCount < 100 && !extracted.isLikelySpaShell) {
    conversion -= 10;
    findings.push({
      id: "conv-thin-copy",
      category: "conversion",
      severity: "quick-win",
      effort: "1h",
      title: {
        en: "Page copy is too short to explain your offering clearly",
        tr: "Sayfadaki açıklama metni markanızı anlatmak için çok kısa",
      },
      domEvidence: `visible_words=${extracted.wordCount} · h2_count=${extracted.h2s.length}`,
      impact: {
        en: "Visitors leave with unanswered questions about what sets you apart.",
        tr: "Ziyaretçiler sizi farklı kılan detaylar hakkında yeterli bilgi bulamadan ayrılabilir.",
      },
      fix: {
        en: "Add brief scannable blocks highlighting your signature offerings and story.",
        tr: "Öne çıkan hizmet/ürünlerinizi ve hikayenizi özetleyen kısa bölümler ekleyin.",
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
        en: "People immediately distrust unsecure sites, and Google ranks them lower.",
        tr: "Güvenli değil uyarısı müşteri güvenini ilk saniyede sarsar ve Google sıralamanızı düşürür.",
      },
      fix: {
        en: "Activate an SSL certificate and redirect all traffic to HTTPS.",
        tr: "SSL sertifikasını aktif ederek tüm trafiği güvenli bağlantıya yönlendirin.",
      },
    });
  }

  if (!extracted.title || extracted.title.length < 15) {
    seo -= 14;
    findings.push({
      id: "seo-weak-title",
      category: "seo",
      severity: "high",
      effort: "15m",
      title: {
        en: "Your main headline on Google search results is too short or generic",
        tr: "Google arama sonuçlarında görünen başlığınız çok kısa veya sade",
      },
      domEvidence: `<title>${extracted.title || "(empty)"}</title> (len=${extracted.title.length})`,
      impact: {
        en: "A richer search title naming your brand and core specialty earns more clicks from Google.",
        tr: "Markanızla birlikte ana alanınızı da yazan bir başlık Google'dan daha fazla tıklama getirir.",
      },
      fix: {
        en: "Expand the page title to 45–60 characters combining your brand name and primary focus.",
        tr: "Sayfa başlığını marka adı + ana odak kelimesiyle 45–60 karakter civarına çıkarın.",
      },
    });
  }

  if (!extracted.metaDescription && !extracted.isLikelySpaShell) {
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
        en: "Google pulls random lines from your page instead of your persuasive summary.",
        tr: "İkna edici bir özet yerine Google rastgele satırlar gösterir; tıklanma oranı düşer.",
      },
      fix: {
        en: "Add a crisp 1–2 sentence search summary describing your brand.",
        tr: "Markanızı ve sunduğunuz deneyimi özetleyen 1–2 cümlelik açıklama ekleyin.",
      },
    });
  }

  if (!extracted.hasSchemaOrg && sectorInfo.sector !== "saas-platform") {
    seo -= 10;
    findings.push({
      id: "seo-no-schema",
      category: "seo",
      severity: "quick-win",
      effort: "1h",
      title: {
        en: "Google can't automatically read your business profile & locations",
        tr: "Google işletme bilgilerinizi ve konumlarınızı otomatik okuyamıyor",
      },
      domEvidence: `script[type="application/ld+json"] count=0`,
      impact: {
        en: "Structured business info helps you stand out clearly in local and brand search results.",
        tr: "Yapısal işletme bilgisi Google yerel ve marka aramalarında daha güçlü görünmenizi sağlar.",
      },
      fix: {
        en: "Add structured business details (name, locations, hours, and social profiles).",
        tr: "Site altyapısına marka adı, konum, saatler ve sosyal profilleri içeren yapısal bilgiyi ekleyin.",
      },
    });
  }

  if (!extracted.ogImage) {
    seo -= 8;
    findings.push({
      id: "seo-no-og-image",
      category: "seo",
      severity: "quick-win",
      effort: "15m",
      title: {
        en: "Sharing your link on WhatsApp or LinkedIn shows no cover photo",
        tr: "Linkiniz WhatsApp veya LinkedIn'de paylaşıldığında kapak fotoğrafı görünmüyor",
      },
      domEvidence: `<meta property="og:image"> -> NOT FOUND`,
      impact: {
        en: "Links shared in chats show a plain box instead of a crisp visual preview of your brand.",
        tr: "Sohbetlerde paylaşılan linkler markanızın şık bir fotoğrafı yerine boş kutu olarak görünür.",
      },
      fix: {
        en: "Set a sharp wide photograph of your brand as your default share cover image.",
        tr: "Markanızı en iyi yansıtan yatay bir fotoğrafı varsayılan paylaşım kapak görseli olarak ayarlayın.",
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

  // Sector-appropriate Conversion summary line
  const conversionSummary: { en: string; tr: string } =
    sectorInfo.expectsDirectWhatsApp
      ? {
          en: `${extracted.h1s.length > 0 ? "Headline OK" : "No headline"} · ${extracted.hasWhatsAppLink ? "WhatsApp OK" : "No WhatsApp"}`,
          tr: `${extracted.h1s.length > 0 ? "Başlık var" : "Ana başlık yok"} · ${extracted.hasWhatsAppLink ? "WhatsApp var" : "WhatsApp yok"}`,
        }
      : sectorInfo.sector === "cafe-restaurant"
        ? {
            en: `${extracted.h1s.length > 0 ? "Headline OK" : "No headline"} · ${hasMenuOrBranchCta ? "Menu/Store CTA OK" : "Weak Menu CTA"}`,
            tr: `${extracted.h1s.length > 0 ? "Başlık var" : "Ana başlık yok"} · ${hasMenuOrBranchCta ? "Menü/Mağaza CTA var" : "Menü/Mağaza yönlendirmesi zayıf"}`,
          }
        : sectorInfo.sector === "ecommerce-retail"
          ? {
              en: `${extracted.h1s.length > 0 ? "Headline OK" : "No headline"} · ${extracted.ctaTexts.length > 0 ? "Shop CTA OK" : "No Shop CTA"}`,
              tr: `${extracted.h1s.length > 0 ? "Başlık var" : "Ana başlık yok"} · ${extracted.ctaTexts.length > 0 ? "Mağaza CTA var" : "Mağaza CTA eksik"}`,
            }
          : {
              en: extracted.isLikelySpaShell
                ? "Dynamic web app shell"
                : `${extracted.h1s.length > 0 ? "Headline OK" : "No headline"} · ${extracted.ctaTexts.length} action links`,
              tr: extracted.isLikelySpaShell
                ? "Dinamik uygulama arayüzü"
                : `${extracted.h1s.length > 0 ? "Başlık var" : "Ana başlık yok"} · ${extracted.ctaTexts.length} aksiyon`,
            };

  const categories: CategoryScore[] = [
    {
      key: "performance",
      weight: 25,
      score: perfScore,
      status: statusFromScore(perfScore),
      metricSummary:
        pageSpeed.source === "live"
          ? {
              en: `Lighthouse ${pageSpeed.performanceScore}/100 · LCP ${(pageSpeed.lcpMs / 1000).toFixed(1)}s`,
              tr: `Google Hız ${pageSpeed.performanceScore}/100 · Açılış ${(pageSpeed.lcpMs / 1000).toFixed(1)} sn`,
            }
          : {
              en: `Response ~${loadSec}s · ${htmlKb} KB`,
              tr: `Yanıt ~${loadSec} sn · ${htmlKb} KB`,
            },
    },
    {
      key: "mobile",
      weight: 25,
      score: mobileScore,
      status: statusFromScore(mobileScore),
      metricSummary: {
        en: extracted.isLikelySpaShell
          ? "JS-rendered mobile app"
          : `${extracted.viewportMeta ? "Phone-sized" : "Not phone-sized"} · ${extracted.imagesMissingAlt} unlabeled photos`,
        tr: extracted.isLikelySpaShell
          ? "JS tabanlı mobil arayüz"
          : `${extracted.viewportMeta ? "Mobil uyumlu" : "Mobil uyumsuz"} · ${extracted.imagesMissingAlt} tanımsız foto`,
      },
    },
    {
      key: "conversion",
      weight: 30,
      score: convScore,
      status: statusFromScore(convScore),
      metricSummary: conversionSummary,
    },
    {
      key: "seo",
      weight: 20,
      score: seoScore,
      status: statusFromScore(seoScore),
      metricSummary: {
        en: `${extracted.hasHttps ? "Secure lock OK" : "Not secure"} · ${extracted.ogImage ? "Share photo OK" : "No share photo"}`,
        tr: `${extracted.hasHttps ? "Güvenli bağlantı" : "Güvenli değil"} · ${extracted.ogImage ? "Kapak fotosu var" : "Kapak fotosu yok"}`,
      },
    },
  ];

  findings.sort((a, b) => severityRank[a.severity] - severityRank[b.severity]);

  return { overallScore, categories, findings, sectorInfo };
}
