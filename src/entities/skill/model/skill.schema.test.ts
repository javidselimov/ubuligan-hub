import { SkillIndexSchema } from "./skill.schema";

const wire = {
  v: 2 as const,
  generatedAt: "2026-12-06T00:00:00Z",
  repos: [{ o: "a", r: "b", b: "main", s: 3, t: ["x"], u: "2026-12-01", src: ["topic" as const] }],
  skills: [
    { n: "one", d: "first", p: "skills/one/SKILL.md", r: 0 },
    { n: "two", d: "", p: "skills/two/SKILL.md", r: 0 },
  ],
};

it("decodes the compact wire format", () => {
  const index = SkillIndexSchema.parse(wire);
  expect(index.skills).toHaveLength(2);
  expect(index.skills[0]).toEqual({
    id: "a/b/one",
    name: "one",
    description: "first",
    owner: "a",
    repo: "b",
    branch: "main",
    path: "skills/one/SKILL.md",
    stars: 3,
    topics: ["x"],
    updatedAt: "2026-12-01",
    sources: ["topic"],
  });
});

it("rejects a skill pointing at a missing repo", () => {
  const bad = { ...wire, skills: [{ n: "x", d: "", p: "SKILL.md", r: 5 }] };
  expect(SkillIndexSchema.safeParse(bad).success).toBe(false);
});

it("rejects an unknown version", () => {
  expect(SkillIndexSchema.safeParse({ ...wire, v: 1 }).success).toBe(false);
});
