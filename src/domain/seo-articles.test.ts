import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { SITE_ORIGIN } from "../infrastructure/site-links.ts";
import { articleJsonLd, collectionPageJsonLd, serializeJsonLd } from "./seo-articles.ts";

describe("seo-articles domain helpers", () => {
  it("builds Article JSON-LD with absolute URLs and organization references", () => {
    const node = articleJsonLd({
      path: "/compare/instabug-luciq/",
      headline: "Instabug (Luciq) Alternative: Feedback Duck vs Luciq Compared",
      description:
        "Compare Feedback Duck and Luciq (formerly Instabug) for iOS, Android, Flutter, and React Native bug reporting.",
      updatedAt: "2026-12-11",
      ogImage: "/og/compare/instabug-luciq.png",
    });
    assert.equal(node["@type"], "Article");
    assert.equal(node.url, `${SITE_ORIGIN}/compare/instabug-luciq/`);
    assert.equal(node.image, `${SITE_ORIGIN}/og/compare/instabug-luciq.png`);
    assert.equal(node.dateModified, "2026-12-11");
  });

  it("builds CollectionPage JSON-LD with numbered ItemList", () => {
    const node = collectionPageJsonLd({
      path: "/compare/",
      name: "Compare Feedback Duck",
      description: "Sourced comparisons of Feedback Duck with mobile bug reporting tools.",
      items: [
        { name: "Instabug (Luciq)", path: "/compare/instabug-luciq/" },
        { name: "Shake", path: "/compare/shakebugs/" },
      ],
    });
    assert.equal(node["@type"], "CollectionPage");
    const entity = node.mainEntity as {
      itemListElement: { position: number; url: string }[];
    };
    assert.equal(entity.itemListElement[0]?.position, 1);
    assert.equal(entity.itemListElement[1]?.url, `${SITE_ORIGIN}/compare/shakebugs/`);
  });

  it("escapes < in serializeJsonLd so script tags cannot close early", () => {
    const html = serializeJsonLd({
      "@type": "Article",
      headline: "Test </script><script>alert(1)</script>",
    });
    assert.ok(!html.includes("</script>"));
    assert.ok(html.includes("\\u003c/script>"));
  });
});
