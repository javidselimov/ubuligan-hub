import type { Skill } from "../model/skill.schema";

export type SkillSort = "stars" | "name" | "recent";

function score(skill: Skill, terms: string[]): number {
  const name = skill.name.toLowerCase();
  const repo = `${skill.owner}/${skill.repo}`.toLowerCase();
  const desc = skill.description.toLowerCase();
  const topics = skill.topics.join(" ").toLowerCase();
  let total = 0;
  for (const term of terms) {
    let s = 0;
    if (name === term) s = 100;
    else if (name.startsWith(term)) s = 60;
    else if (name.includes(term)) s = 40;
    else if (repo.includes(term)) s = 25;
    else if (topics.includes(term)) s = 15;
    else if (desc.includes(term)) s = 10;
    if (s === 0) return 0; // every term must match somewhere
    total += s;
  }
  return total;
}

const comparators: Record<SkillSort, (a: Skill, b: Skill) => number> = {
  stars: (a, b) => b.stars - a.stars || a.name.localeCompare(b.name),
  name: (a, b) => a.name.localeCompare(b.name),
  recent: (a, b) => b.updatedAt.localeCompare(a.updatedAt),
};

/** Client-side search over the static index. Empty query → all skills, sorted. */
export function searchSkills(skills: Skill[], query: string, sort: SkillSort = "stars"): Skill[] {
  const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
  if (terms.length === 0) return skills.toSorted(comparators[sort]);
  return skills
    .map((skill) => ({ skill, s: score(skill, terms) }))
    .filter((r) => r.s > 0)
    .toSorted((a, b) => b.s - a.s || comparators[sort](a.skill, b.skill))
    .map((r) => r.skill);
}

export type OwnerSummary = { owner: string; repos: number; skills: number; stars: number };

export function summarizeOwner(skills: Skill[], owner: string): OwnerSummary {
  const own = skills.filter((s) => s.owner.toLowerCase() === owner.toLowerCase());
  const repoStars = new Map(own.map((s) => [s.repo, s.stars]));
  return {
    owner,
    repos: repoStars.size,
    skills: own.length,
    stars: [...repoStars.values()].reduce((a, b) => a + b, 0),
  };
}

export function topTopics(skills: Skill[], limit = 16): string[] {
  const counts = new Map<string, number>();
  for (const t of skills.flatMap((s) => s.topics)) counts.set(t, (counts.get(t) ?? 0) + 1);
  return [...counts.entries()]
    .toSorted((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, limit)
    .map(([t]) => t);
}
