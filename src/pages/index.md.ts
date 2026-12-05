import type { APIRoute } from "astro";
import { HOME_MD, MARKDOWN_CONTENT_TYPE } from "../application/agent-content";

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(HOME_MD, { headers: { "Content-Type": MARKDOWN_CONTENT_TYPE } });
