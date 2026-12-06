import type { Skill, SkillIndex } from "./skill.schema";

/** Test/MSW fixture builder — not exported from the slice's runtime API. */
export function makeSkill(overrides: Partial<Skill> = {}): Skill {
  const owner = overrides.owner ?? "ubuligan-skills";
  const name = overrides.name ?? "brutal-code-review";
  const repo = overrides.repo ?? name;
  return {
    id: `${owner}/${repo}/${name}`,
    name,
    description: `${name} description`,
    owner,
    repo,
    branch: "main",
    path: "SKILL.md",
    stars: 0,
    topics: [],
    updatedAt: "2026-12-01T00:00:00Z",
    sources: ["owner"],
    ...overrides,
  };
}

export function makeSkillIndex(skills: Skill[] = [makeSkill()]): SkillIndex {
  return { generatedAt: "2026-12-06T00:00:00Z", skills };
}
