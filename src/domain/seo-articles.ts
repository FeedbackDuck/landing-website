import { absoluteUrl, type JsonLdNode, LICENSE_URL } from "../application/seo-content.ts";
import { SITE_ORIGIN } from "../infrastructure/site-links.ts";

export interface ArticleJsonLdInput {
  readonly path: string;
  readonly headline: string;
  readonly description: string;
  readonly updatedAt: string;
  readonly ogImage: string;
}

export interface CollectionJsonLdInput {
  readonly path: string;
  readonly name: string;
  readonly description: string;
  readonly items: readonly { readonly name: string; readonly path: string }[];
}

export function articleJsonLd(input: ArticleJsonLdInput): JsonLdNode {
  const url = absoluteUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: input.headline,
    description: input.description,
    url,
    mainEntityOfPage: url,
    inLanguage: "en",
    datePublished: input.updatedAt,
    dateModified: input.updatedAt,
    image: absoluteUrl(input.ogImage),
    author: { "@id": `${SITE_ORIGIN}/#organization` },
    publisher: { "@id": `${SITE_ORIGIN}/#organization` },
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    license: LICENSE_URL,
  };
}

export function collectionPageJsonLd(input: CollectionJsonLdInput): JsonLdNode {
  const url = absoluteUrl(input.path);
  return {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: input.name,
    description: input.description,
    url,
    inLanguage: "en",
    isPartOf: { "@id": `${SITE_ORIGIN}/#website` },
    mainEntity: {
      "@type": "ItemList",
      itemListElement: input.items.map((item, index) => ({
        "@type": "ListItem",
        position: index + 1,
        name: item.name,
        url: absoluteUrl(item.path),
      })),
    },
  };
}

export function serializeJsonLd(node: JsonLdNode): string {
  return JSON.stringify(node).replaceAll("<", "\\u003c");
}
