export type Locale = "en" | "tr";

export interface Dictionary {
  common: {
    brand: string;
    sampleReport: string;
    howItWorks: string;
    methodology: string;
    backToScanner: string;
    scanAnother: string;
    copied: string;
    copy: string;
    close: string;
    open: string;
    live: string;
    sample: string;
    fallback: string;
    deterministic: string;
    gemini: string;
    all: string;
    critical: string;
    high: string;
    quickWin: string;
  };
  header: {
    statusLabel: string;
    statusRight: string;
    primaryCta: string;
    menuOpen: string;
    menuClose: string;
  };
  landing: {
    eyebrow: string;
    headlineStart: string;
    headlineItalic: string;
    headlineEnd: string;
    subtitle: string;
    urlPlaceholder: string;
    scanCta: string;
    scanningCta: string;
    trySampleLabel: string;
    trustNote: string;
    scanSteps: string[];
    scanErrorPrefix: string;
    stageLabel: string;
    stageBadge: string;
    stageDomain: string;
    stageScoreLabel: string;
    stageDeltaLabel: string;
    stagePins: {
      topLeft: string;
      bottomLeft: string;
      right: string;
    };
    rubricEyebrow: string;
    rubricTitle: string;
    rubricSubtitle: string;
    rubricCards: {
      key: "performance" | "mobile" | "conversion" | "seo";
      weight: string;
      title: string;
      desc: string;
      checks: string;
    }[];
    workflowEyebrow: string;
    workflowTitleStart: string;
    workflowTitleItalic: string;
    workflowSubtitle: string;
    workflowSteps: {
      index: string;
      title: string;
      summary: string;
      terminalTitle: string;
      terminalLines: string[];
    }[];
    dualEyebrow: string;
    dualTitle: string;
    dualCards: {
      tag: string;
      title: string;
      desc: string;
      points: string[];
    }[];
    footerNote: string;
    footerOpenCore: string;
  };
  report: {
    rail: {
      analysis: string;
      preview: string;
      outreach: string;
    };
    provenance: {
      liveScan: string;
      sampleScan: string;
      psiLive: string;
      psiFallback: string;
      aiLive: string;
      aiFallback: string;
    };
    actions: {
      copyLink: string;
      linkCopied: string;
      printPdf: string;
      outreachJump: string;
      requestRedesign: string;
    };
    overallScore: string;
    scannedAt: string;
    verdictLabel: string;
    findingsCount: string;
    categories: {
      performance: { title: string; subtitle: string };
      mobile: { title: string; subtitle: string };
      conversion: { title: string; subtitle: string };
      seo: { title: string; subtitle: string };
    };
    scoreStatus: {
      strong: string;
      needsWork: string;
      critical: string;
    };
    chapter1Eyebrow: string;
    chapter1TitleStart: string;
    chapter1TitleItalic: string;
    chapter1Subtitle: string;
    noFindingsForFilter: string;
    showTechProof: string;
    hideTechProof: string;
    techProofLabel: string;
    techDrawerTitle: string;
    techDrawerSubtitle: string;
    serverBlockTitle: string;
    domBlockTitle: string;
    impactLabel: string;
    fixLabel: string;
    effortLabel: string;
    chapter2Eyebrow: string;
    chapter2TitleStart: string;
    chapter2TitleItalic: string;
    chapter2Subtitle: string;
    afterTab: string;
    beforeTab: string;
    compareTab: string;
    desktopToggle: string;
    mobileToggle: string;
    beforeMissingH1: string;
    beforeExtractedTitle: string;
    beforeDetectedCtas: string;
    beforeNoCta: string;
    beforeGapsLabel: string;
    afterBadge: string;
    afterChecklistTitle: string;
    afterGroundNote: string;
    afterNoFakeNote: string;
    outreachEyebrow: string;
    outreachTitleStart: string;
    outreachTitleItalic: string;
    outreachSubtitle: string;
    whatsappTab: string;
    emailTab: string;
    senderNameLabel: string;
    subjectLabel: string;
    messageLabel: string;
    copyWhatsapp: string;
    copyEmail: string;
    copySubject: string;
    openWhatsapp: string;
    openEmail: string;
    pitchCopied: string;
    drawer: {
      title: string;
      subtitle: string;
      domainLabel: string;
      scoreLabel: string;
      whatsappCta: string;
      emailCta: string;
      note: string;
    };
    notFound: {
      title: string;
      desc: string;
      cta: string;
    };
  };
}
