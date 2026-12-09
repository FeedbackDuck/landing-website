import type { APIRoute } from "astro";
import { MARKDOWN_CONTENT_TYPE } from "../application/agent-content";
import { buildChangelogMarkdown } from "../application/changelog-feed";

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(buildChangelogMarkdown(), { headers: { "Content-Type": MARKDOWN_CONTENT_TYPE } });
