import type { APIRoute } from "astro";
import { MARKDOWN_CONTENT_TYPE, REACT_NATIVE_DOCS_MD } from "../../application/agent-content";

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(REACT_NATIVE_DOCS_MD, { headers: { "Content-Type": MARKDOWN_CONTENT_TYPE } });
