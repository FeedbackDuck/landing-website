import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/;

const sourceSchema = z.object({
  label: z.string().min(1),
  url: z.url(),
  checkedOn: z.string().regex(ISO_DATE, "Use YYYY-MM-DD date format"),
});

const platformEnum = z.enum(["iOS", "Android", "Flutter", "React Native / Expo"]);

const compare = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/compare" }),
  schema: z.object({
    title: z.string().min(10).max(75),
    description: z.string().min(50).max(165),
    competitor: z.string().min(2),
    competitorPlatforms: z.string().min(2),
    competitorPricing: z.string().min(2),
    checkedOn: z.string().regex(ISO_DATE, "Use YYYY-MM-DD date format"),
    updatedAt: z.string().regex(ISO_DATE, "Use YYYY-MM-DD date format"),
    sources: z.array(sourceSchema).min(1),
    related: z.array(z.string()).default([]),
    relatedGuides: z.array(z.string()).default([]),
    order: z.number().int().positive().default(99),
  }),
});

const guides = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/guides" }),
  schema: z.object({
    title: z.string().min(10).max(75),
    description: z.string().min(50).max(165),
    topic: z.string().min(2),
    sourceType: z.enum(["hands-on", "vendor-docs"]),
    sourceNote: z.string().min(10).optional(),
    platforms: z.array(platformEnum).min(1),
    sources: z.array(sourceSchema).min(1),
    updatedAt: z.string().regex(ISO_DATE, "Use YYYY-MM-DD date format"),
    related: z.array(z.string()).default([]),
    order: z.number().int().positive().default(99),
  }),
});

const useCases = defineCollection({
  loader: glob({ pattern: "**/*.md", base: "./src/content/use-cases" }),
  schema: z.object({
    title: z.string().min(10).max(75),
    description: z.string().min(50).max(165),
    audience: z.string().min(2),
    platforms: z.array(platformEnum).min(1),
    sources: z.array(sourceSchema).min(1),
    updatedAt: z.string().regex(ISO_DATE, "Use YYYY-MM-DD date format"),
    related: z.array(z.string()).default([]),
    relatedGuides: z.array(z.string()).default([]),
    order: z.number().int().positive().default(99),
  }),
});

export const collections = { compare, guides, useCases };
