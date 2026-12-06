import {
  installCommand,
  rawUrl,
  resolveSkillUrl,
  shortInstallCommand,
  skillDir,
  sourceUrl,
} from "./urls";

const skill = {
  owner: "ubuligan-skills",
  repo: "brutal-code-review",
  branch: "main",
  path: ".agents/skills/brutal-code-review/SKILL.md",
  name: "brutal-code-review",
};

describe("skill urls", () => {
  it("builds raw and source urls", () => {
    expect(rawUrl(skill)).toBe(
      "https://raw.githubusercontent.com/ubuligan-skills/brutal-code-review/main/.agents/skills/brutal-code-review/SKILL.md",
    );
    expect(sourceUrl(skill)).toBe(
      "https://github.com/ubuligan-skills/brutal-code-review/blob/main/.agents/skills/brutal-code-review/SKILL.md",
    );
  });

  it("returns the folder of SKILL.md", () => {
    expect(skillDir("SKILL.md")).toBe("");
    expect(skillDir("a/b/SKILL.md")).toBe("a/b");
  });

  it("resolves relative images to raw and links to blob", () => {
    expect(resolveSkillUrl(skill, "./img/x.png", "image")).toBe(
      "https://raw.githubusercontent.com/ubuligan-skills/brutal-code-review/main/.agents/skills/brutal-code-review/img/x.png",
    );
    expect(resolveSkillUrl(skill, "../../README.md#usage", "link")).toBe(
      "https://github.com/ubuligan-skills/brutal-code-review/blob/main/.agents/README.md#usage",
    );
  });

  it("keeps absolute urls and anchors", () => {
    expect(resolveSkillUrl(skill, "https://a.test", "link")).toBe("https://a.test");
    expect(resolveSkillUrl(skill, "#top", "link")).toBe("#top");
  });

  it("builds install commands", () => {
    expect(installCommand(skill)).toBe(
      "npx skills add https://github.com/ubuligan-skills/brutal-code-review --skill brutal-code-review",
    );
    expect(shortInstallCommand(skill)).toBe("npx skills add ubuligan-skills/brutal-code-review");
  });
});
