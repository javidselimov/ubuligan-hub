import { makeSkill } from "../model/skill.fixtures";

import { searchSkills, summarizeOwner, topTopics } from "./search";

const skills = [
  makeSkill({ name: "brutal-code-review", stars: 5, topics: ["review"] }),
  makeSkill({ name: "progit-commit", stars: 9, description: "Conventional commits", topics: [] }),
  makeSkill({ name: "yaddash", owner: "other", repo: "y", stars: 1, topics: ["review", "audit"] }),
];

describe("searchSkills", () => {
  it("returns all sorted by stars for an empty query", () => {
    expect(searchSkills(skills, "  ").map((s) => s.name)).toEqual([
      "progit-commit",
      "brutal-code-review",
      "yaddash",
    ]);
  });

  it("ranks name matches above description/topic matches", () => {
    expect(searchSkills(skills, "review").map((s) => s.name)).toEqual([
      "brutal-code-review",
      "yaddash",
    ]);
  });

  it("requires every term to match", () => {
    expect(searchSkills(skills, "commits progit").map((s) => s.name)).toEqual(["progit-commit"]);
    expect(searchSkills(skills, "commits nope")).toEqual([]);
  });

  it("sorts by name when asked", () => {
    expect(searchSkills(skills, "", "name").map((s) => s.name)).toEqual([
      "brutal-code-review",
      "progit-commit",
      "yaddash",
    ]);
  });
});

it("summarizes an owner (stars counted once per repo)", () => {
  expect(summarizeOwner(skills, "ubuligan-skills")).toEqual({
    owner: "ubuligan-skills",
    repos: 2,
    skills: 2,
    stars: 14,
  });
});

it("lists the most common topics", () => {
  expect(topTopics(skills)).toEqual(["review", "audit"]);
});
