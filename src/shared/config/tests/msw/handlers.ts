import { http, HttpResponse } from "msw";

/** Default handlers — tests override per case with server.use(...). Wire format v2. */
const index = {
  v: 2,
  generatedAt: "2026-12-06T00:00:00Z",
  repos: [
    {
      o: "ubuligan-skills",
      r: "brutal-code-review",
      b: "main",
      s: 12,
      t: ["agent-skills", "code-review"],
      u: "2026-12-05T00:00:00Z",
      src: ["owner"],
    },
    {
      o: "ubuligan-skills",
      r: "progit-commit",
      b: "main",
      s: 4,
      t: ["agent-skills", "git"],
      u: "2026-12-04T00:00:00Z",
      src: ["owner", "topic"],
    },
  ],
  skills: [
    {
      n: "brutal-code-review",
      d: "Strict senior code review of one diff with a merge verdict.",
      p: ".agents/skills/brutal-code-review/SKILL.md",
      r: 0,
    },
    {
      n: "progit-commit",
      d: "Writes Conventional Commits messages for staged changes.",
      p: "SKILL.md",
      r: 1,
    },
  ],
};

export const handlers = [
  http.get("*/skills.json", () => HttpResponse.json(index)),
  http.get("https://raw.githubusercontent.com/*", () =>
    // raw.githubusercontent.com sends ACAO: * — jsdom enforces CORS for cross-origin XHR
    HttpResponse.text("---\nname: x\n---\n# Skill\n\nBody text.", {
      headers: { "Access-Control-Allow-Origin": "*" },
    }),
  ),
];
