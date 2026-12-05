import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { describe, it } from "node:test";
import { SITE_ORIGIN } from "../infrastructure/site-links.ts";
import {
  AGENT_INSTALL_LABELS,
  AGENT_PROMPT,
  AGENT_SKILLS_DISCOVERY_SCHEMA,
  buildAgentSkillsIndex,
  DOCS_MD,
  HOME_MD,
  LLMS_FULL_TXT,
  LLMS_TXT,
  SKILL_MD,
  SKILL_NAME,
  SKILLS_ADD_CMD,
} from "./agent-content.ts";
import {
  ANDROID_GRADLE_SNIPPET,
  ANDROID_INSTALL_CMD,
  APPS_JSON_SAMPLE,
  GITHUB_APP_CMD,
  WORKER_INSTALL_CMD,
  WORKER_SECRETS_DEPLOY_CMD,
  WRANGLER_ROUTE_SNIPPET,
} from "./docs-content.ts";
import { SDK_SNIPPETS } from "./home-content.ts";
import { SITE_ROUTES } from "./site-map.ts";

function parseFrontmatter(markdown: string): Record<string, string> {
  const match = /^---\n([\s\S]*?)\n---\n/.exec(markdown);
  assert.ok(match, "SKILL.md must start with a YAML frontmatter block");
  const fields: Record<string, string> = {};
  for (const line of (match[1] ?? "").split("\n")) {
    const top = /^([a-z][a-z-]*):\s?(.*)$/.exec(line);
    if (top?.[1]) {
      fields[top[1]] = top[2] ?? "";
    }
  }
  return fields;
}

const DOC_COMMANDS: Record<string, string> = {
  WORKER_INSTALL_CMD,
  GITHUB_APP_CMD,
  APPS_JSON_SAMPLE,
  WRANGLER_ROUTE_SNIPPET,
  WORKER_SECRETS_DEPLOY_CMD,
  ANDROID_INSTALL_CMD,
  ANDROID_GRADLE_SNIPPET,
  ...Object.fromEntries(SDK_SNIPPETS.map((snippet) => [snippet.title, snippet.code])),
};

describe("agent content", () => {
  it("SKILL.md has valid frontmatter with name and description", () => {
    const fields = parseFrontmatter(SKILL_MD);
    assert.equal(fields.name, SKILL_NAME);
    assert.match(fields.name ?? "", /^[a-z0-9]+(-[a-z0-9]+)*$/);
    const description = fields.description ?? "";
    assert.ok(description.length > 0 && description.length <= 1024);
    assert.ok(!description.includes(": "), "plain YAML scalar must not contain ': '");
    assert.match(description, /Use this skill when/);
  });

  it("SKILL.md contains every command constant that the docs page uses", () => {
    for (const [name, command] of Object.entries(DOC_COMMANDS)) {
      assert.ok(SKILL_MD.includes(command), `SKILL_MD is missing ${name}`);
      assert.ok(DOCS_MD.includes(command), `DOCS_MD is missing ${name}`);
    }
  });

  it("SKILL.md keeps the human gates and safety rules", () => {
    assert.ok(SKILL_MD.includes("git ls-remote --tags https://github.com/FeedbackDuck/sdk"));
    assert.ok(SKILL_MD.includes("STOP and ask the user"));
    assert.ok(SKILL_MD.includes('Wait for one clear "yes"'));
    assert.ok(SKILL_MD.includes("enableEdgeToEdge()"));
    assert.ok(SKILL_MD.includes("FeedbackDuck.present(context)"));
  });

  it("agent prompt points at the published SKILL.md", () => {
    assert.equal(
      AGENT_PROMPT,
      "Add Feedback Duck in-app feedback to this app. Fetch https://feedbackduck.eslamx.com/SKILL.md and follow it.",
    );
  });

  it("labels the two install paths as Recommended and Alternative", () => {
    assert.equal(AGENT_INSTALL_LABELS.recommended, "Recommended");
    assert.equal(AGENT_INSTALL_LABELS.alternative, "Alternative");
    for (const text of [DOCS_MD, HOME_MD]) {
      assert.ok(text.includes(`**${AGENT_INSTALL_LABELS.recommended}:**`));
      assert.ok(text.includes(`**${AGENT_INSTALL_LABELS.alternative}:**`));
      assert.ok(text.includes(AGENT_PROMPT));
      assert.ok(text.includes(SKILLS_ADD_CMD));
    }
  });

  it("llms.txt follows the spec and links only to known routes", () => {
    assert.ok(LLMS_TXT.startsWith("# "));
    assert.match(LLMS_TXT, /^> .+/m);
    for (const section of ["Docs", "Agent setup", "Contract", "Source repos"]) {
      assert.match(LLMS_TXT, new RegExp(`^## ${section}$`, "m"));
    }
    const knownPaths = new Set(SITE_ROUTES.map((route) => route.path));
    const links = [...LLMS_TXT.matchAll(/\]\((https:\/\/[^)]+)\)/g)].map((m) => m[1] ?? "");
    assert.ok(links.length > 0);
    for (const link of links) {
      const url = new URL(link);
      if (url.origin === SITE_ORIGIN) {
        assert.ok(knownPaths.has(url.pathname), `unknown site route in llms.txt: ${url.pathname}`);
      } else {
        assert.equal(url.hostname, "github.com", `unexpected external link: ${link}`);
      }
    }
  });

  it("llms-full.txt joins the docs and the skill", () => {
    assert.ok(LLMS_FULL_TXT.startsWith(DOCS_MD));
    assert.ok(LLMS_FULL_TXT.endsWith(SKILL_MD));
    assert.ok(HOME_MD.startsWith("# Feedback Duck"));
  });

  it("agent-skills index matches the discovery schema and the SKILL.md digest", async () => {
    const index = await buildAgentSkillsIndex();
    assert.equal(index.$schema, AGENT_SKILLS_DISCOVERY_SCHEMA);
    assert.equal(index.skills.length, 1);
    const entry = index.skills[0];
    assert.equal(entry?.name, SKILL_NAME);
    assert.equal(entry?.url, `${SITE_ORIGIN}/SKILL.md`);
    const expected = createHash("sha256").update(SKILL_MD, "utf8").digest("hex");
    assert.equal(entry?.digest, `sha256:${expected}`);
  });
});

describe("site identity", () => {
  it("config.ts literals match site-links.ts", async () => {
    const { readFile } = await import("node:fs/promises");
    const { SITE_DOMAIN } = await import("../infrastructure/site-links.ts");
    const source = await readFile(new URL("../infrastructure/config.ts", import.meta.url), "utf8");
    assert.ok(source.includes(`domain: "${SITE_DOMAIN}"`));
    assert.ok(source.includes(`dataDomains: "${SITE_DOMAIN}"`));
  });
});
