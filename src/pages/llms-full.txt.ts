import type { APIRoute } from "astro";
import { LLMS_FULL_TXT, TEXT_CONTENT_TYPE } from "../application/agent-content";

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(LLMS_FULL_TXT, { headers: { "Content-Type": TEXT_CONTENT_TYPE } });
