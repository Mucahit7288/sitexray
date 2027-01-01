import { describe, expect, it } from "vitest";
import { extractSiteData } from "@/lib/audit/html-extractor";

describe("html-extractor", () => {
  it("extracts headings, contact links, palette, alt coverage, and DOM snippets", () => {
    const html = `
      <!doctype html>
      <html lang="tr">
        <head>
          <title>Klinik Nova | Istanbul Dental</title>
          <meta name="description" content="Specialist dental implants and aesthetic smiles." />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <meta name="theme-color" content="#12684C" />
          <link rel="icon" href="/favicon.ico" />
          <script type="application/ld+json">{"@type":"Dentist"}</script>
        </head>
        <body>
          <header>
            <nav>
              <a href="/treatments">Treatments</a>
              <a href="/doctors">Doctors</a>
              <a href="/contact">Contact</a>
            </nav>
          </header>
          <main>
            <h1>Precision Dental Care in Istanbul</h1>
            <h2>Core Services</h2>
            <p>Book your digital consultation directly with our specialist team.</p>
            <img src="/a.jpg" alt="Treatment room" />
            <img src="/b.jpg" />
            <a href="https://wa.me/905551112233">WhatsApp Booking</a>
            <a href="tel:+902121112233">Call Clinic</a>
            <a href="mailto:hi@kliniknova.example">Email</a>
            <button>Get Quote</button>
          </main>
        </body>
      </html>
    `;

    const result = extractSiteData({
      url: "https://kliniknova.example",
      finalUrl: "https://kliniknova.example/",
      statusCode: 200,
      responseTimeMs: 310,
      htmlBytes: Buffer.byteLength(html),
      headers: { "content-type": "text/html", "content-encoding": "br" },
      html,
    });

    expect(result.brandName).toBe("Klinik Nova");
    expect(result.accentColorHex).toBe("#12684C");
    expect(result.h1s).toEqual(["Precision Dental Care in Istanbul"]);
    expect(result.imagesTotal).toBe(2);
    expect(result.imagesMissingAlt).toBe(1);
    expect(result.hasWhatsAppLink).toBe(true);
    expect(result.hasPhoneLink).toBe(true);
    expect(result.hasEmailLink).toBe(true);
    expect(result.hasSchemaOrg).toBe(true);
    expect(result.navItems).toEqual(["Treatments", "Doctors", "Contact"]);
    expect(result.domEvidenceSnippets.some((l) => l.includes("whatsapp=true"))).toBe(true);
  });
});
