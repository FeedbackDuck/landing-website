import type { APIRoute } from "astro";
import { MARKDOWN_CONTENT_TYPE, SKILL_MD } from "../application/agent-content";

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(SKILL_MD, { headers: { "Content-Type": MARKDOWN_CONTENT_TYPE } });
