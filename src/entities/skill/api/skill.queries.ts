import { queryOptions } from "@tanstack/react-query";

import type { Skill } from "../model/skill.schema";

import { SKILL_INDEX_CACHE, SKILL_README_CACHE, skillKeys } from "./query-keys";
import { skillApi } from "./skill.api";

export const skillIndexQuery = () =>
  queryOptions({
    queryKey: skillKeys.index(),
    queryFn: ({ signal }) => skillApi.index({ signal }),
    ...SKILL_INDEX_CACHE,
  });

export const skillReadmeQuery = (skill: Pick<Skill, "id" | "owner" | "repo" | "branch" | "path">) =>
  queryOptions({
    queryKey: skillKeys.readme(skill.id, skill.branch),
    queryFn: ({ signal }) => skillApi.readme(skill, { signal }),
    ...SKILL_README_CACHE,
  });
