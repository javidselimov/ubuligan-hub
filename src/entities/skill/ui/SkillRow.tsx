import { Link } from "@tanstack/react-router";
import { Star } from "lucide-react";

import type { Skill } from "../model/skill.schema";

export type SkillRowProps = { skill: Skill; rank: number };

const formatStars = new Intl.NumberFormat("en", { notation: "compact" });

export function SkillRow({ skill, rank }: SkillRowProps) {
  return (
    <li className="group relative grid grid-cols-[3rem_1fr_auto] items-center gap-4 bg-card px-4 py-4 transition-colors hover:bg-primary sm:px-6">
      <span className="text-xs tracking-widest text-subtle group-hover:text-black/50">
        [{String(rank).padStart(2, "0")}]
      </span>
      <div className="min-w-0">
        <Link
          to="/$owner/$repo/$skill"
          params={{ owner: skill.owner, repo: skill.repo, skill: skill.name }}
          className="font-display text-base font-bold tracking-tight text-heading outline-none group-hover:text-black after:absolute after:inset-0 focus-visible:underline sm:text-lg"
        >
          {skill.name}
        </Link>
        <p className="truncate text-xs text-muted-foreground group-hover:text-black/70">
          <span className="text-subtle group-hover:text-black/60">
            {skill.owner}/{skill.repo}
          </span>
          <span aria-hidden="true" className="mx-2 text-faint group-hover:text-black/40">
            {"//"}
          </span>
          {skill.description || "No description"}
        </p>
      </div>
      <span
        className="flex items-center gap-1.5 text-sm text-muted-foreground tabular-nums group-hover:text-black"
        title={`${skill.stars} GitHub stars`}
      >
        <Star aria-hidden="true" className="size-3.5" />
        <span className="sr-only">GitHub stars:</span>
        {formatStars.format(skill.stars)}
      </span>
    </li>
  );
}
