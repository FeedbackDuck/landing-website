import type { APIRoute } from "astro";
import { buildAgentSkillsIndex } from "../../../application/agent-content";

export const prerender = true;

export const GET: APIRoute = async () =>
  new Response(`${JSON.stringify(await buildAgentSkillsIndex(), null, 2)}\n`, {
    headers: { "Content-Type": "application/json; charset=utf-8" },
  });
