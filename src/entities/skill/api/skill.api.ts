import { http } from "@/shared/api";

import { rawUrl } from "../lib/urls";
import { SkillIndexSchema, type Skill, type SkillIndex } from "../model/skill.schema";

type Opts = { signal?: AbortSignal };

export const skillApi = {
  /** Static index built by scripts/build-index.mjs and served from /skills.json. */
  index: (opts?: Opts): Promise<SkillIndex> =>
    http
      .get<unknown>("/skills.json", { signal: opts?.signal })
      .then((r) => SkillIndexSchema.parse(r.data)),

  /** Live SKILL.md from GitHub (raw CDN — not subject to the REST API rate limit). */
  readme: (skill: Pick<Skill, "owner" | "repo" | "branch" | "path">, opts?: Opts) =>
    http
      .get<string>(rawUrl(skill), { signal: opts?.signal, responseType: "text" })
      .then((r) => r.data),
};
