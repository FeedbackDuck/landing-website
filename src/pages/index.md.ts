import type { APIRoute } from "astro";
import { MARKDOWN_CONTENT_TYPE } from "../application/agent-content";
import { buildHomeMarkdown } from "../application/home-markdown";

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(buildHomeMarkdown(), { headers: { "Content-Type": MARKDOWN_CONTENT_TYPE } });
