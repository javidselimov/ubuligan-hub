import { http as mswHttp, HttpResponse } from "msw";

import { server } from "@/shared/config/tests/msw/server";

import { makeSkill, makeSkillIndex } from "../model/skill.fixtures";

import { skillApi } from "./skill.api";

describe("skillApi", () => {
  it("loads and validates the index", async () => {
    const index = await skillApi.index();
    expect(index.skills.length).toBeGreaterThan(0);
  });

  it("rejects an index with the wrong shape", async () => {
    server.use(mswHttp.get("*/skills.json", () => HttpResponse.json({ skills: "nope" })));
    await expect(skillApi.index()).rejects.toThrow(/expected array/i);
  });

  it("loads SKILL.md as text from raw.githubusercontent.com", async () => {
    server.use(
      mswHttp.get(
        "https://raw.githubusercontent.com/o/r/main/skills/a/SKILL.md",
        () =>
          new HttpResponse("# Hello", {
            headers: { "Content-Type": "text/plain", "Access-Control-Allow-Origin": "*" },
          }),
      ),
    );
    const md = await skillApi.readme(
      makeSkill({ owner: "o", repo: "r", path: "skills/a/SKILL.md" }),
    );
    expect(md).toBe("# Hello");
  });

  it("parses the fixture index", () => {
    expect(makeSkillIndex().skills).toHaveLength(1);
  });
});
