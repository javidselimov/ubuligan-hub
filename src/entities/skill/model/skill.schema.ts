import { z } from "zod";

export const SkillSourceSchema = z.enum(["registry", "topic", "owner"]);

export const SkillSchema = z.object({
  /** owner/repo/name — unique */
  id: z.string(),
  name: z.string(),
  description: z.string(),
  owner: z.string(),
  repo: z.string(),
  branch: z.string(),
  /** path of SKILL.md inside the repo, e.g. ".agents/skills/foo/SKILL.md" */
  path: z.string(),
  stars: z.number().int().nonnegative(),
  topics: z.array(z.string()),
  updatedAt: z.string(),
  sources: z.array(SkillSourceSchema),
});

export type Skill = z.infer<typeof SkillSchema>;
export type SkillSource = z.infer<typeof SkillSourceSchema>;
export type SkillIndex = { generatedAt: string; skills: Skill[] };

/**
 * Wire format v2 written by scripts/build-index.mjs (public/skills.json):
 * repo data stored once, each skill references its repo by array index.
 */
const WireRepoSchema = z.object({
  o: z.string(),
  r: z.string(),
  b: z.string(),
  s: z.number().int().nonnegative(),
  t: z.array(z.string()),
  u: z.string(),
  src: z.array(SkillSourceSchema),
});

const WireSkillSchema = z.object({
  n: z.string(),
  d: z.string(),
  p: z.string(),
  r: z.number().int().nonnegative(),
});

export const SkillIndexSchema = z
  .object({
    v: z.literal(2),
    generatedAt: z.string(),
    repos: z.array(WireRepoSchema),
    skills: z.array(WireSkillSchema),
  })
  .transform(({ generatedAt, repos, skills }, ctx): SkillIndex => {
    const decoded: Skill[] = [];
    for (const s of skills) {
      const repo = repos[s.r];
      if (!repo) {
        ctx.addIssue({ code: "custom", message: `Unknown repo index ${s.r}` });
        return z.NEVER;
      }
      decoded.push({
        id: `${repo.o}/${repo.r}/${s.n}`,
        name: s.n,
        description: s.d,
        owner: repo.o,
        repo: repo.r,
        branch: repo.b,
        path: s.p,
        stars: repo.s,
        topics: repo.t,
        updatedAt: repo.u,
        sources: repo.src,
      });
    }
    return { generatedAt, skills: decoded };
  });

export type SkillIndexWire = z.input<typeof SkillIndexSchema>;
