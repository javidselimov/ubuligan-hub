import { SubmitSkillSchema } from "../model/submit-skill.schema";

import { buildIssueUrl } from "./build-issue-url";

describe("SubmitSkillSchema", () => {
  it.each([
    ["ubuligan-skills/yaddash", "ubuligan-skills/yaddash"],
    ["https://github.com/ubuligan-skills/yaddash", "ubuligan-skills/yaddash"],
    ["https://github.com/a/b.git", "a/b"],
    ["https://github.com/a/b/tree/main/skills/x", "a/b"],
    ["  a/b/  ", "a/b"],
  ])("normalises %s", (input, repo) => {
    expect(SubmitSkillSchema.parse({ repo: input, path: "", note: "" }).repo).toBe(repo);
  });

  it.each(["", "just-owner", "https://gitlab.com/a/b", "a/b/c", "-bad/repo"])(
    "rejects %s",
    (input) => {
      expect(SubmitSkillSchema.safeParse({ repo: input, path: "", note: "" }).success).toBe(false);
    },
  );

  it("rejects path traversal", () => {
    expect(SubmitSkillSchema.safeParse({ repo: "a/b", path: "../x", note: "" }).success).toBe(
      false,
    );
  });
});

describe("buildIssueUrl", () => {
  it("prefills the issue form", () => {
    const url = new URL(
      buildIssueUrl("me/hub", { repo: "a/b", path: "skills/x", note: "hi & bye" }),
    );
    expect(url.origin + url.pathname).toBe("https://github.com/me/hub/issues/new");
    expect(Object.fromEntries(url.searchParams)).toEqual({
      template: "add-skill.yml",
      title: "[add-skill] a/b",
      repo: "a/b",
      path: "skills/x",
      note: "hi & bye",
    });
  });

  it("omits empty optional fields", () => {
    const url = new URL(buildIssueUrl("me/hub", { repo: "a/b", path: "", note: "" }));
    expect(url.searchParams.has("path")).toBe(false);
    expect(url.searchParams.has("note")).toBe(false);
  });
});
