import type { APIRoute } from "astro";
import { buildAtomFeed } from "../application/changelog-feed";

export const prerender = true;

export const GET: APIRoute = () =>
  new Response(buildAtomFeed(), {
    headers: { "Content-Type": "application/atom+xml; charset=utf-8" },
  });
