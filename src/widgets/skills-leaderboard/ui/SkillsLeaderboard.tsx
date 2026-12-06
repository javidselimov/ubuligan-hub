import { Link } from "@tanstack/react-router";
import { useDeferredValue } from "react";

import { searchSkills, type Skill, type SkillSort } from "@/entities/skill";
import { SearchSkillsInput } from "@/features/search-skills";

import { PagedSkillList } from "./components/PagedSkillList";
import { SortTabs } from "./components/SortTabs";

export type SkillsLeaderboardProps = {
  skills: Skill[];
  query: string;
  sort: SkillSort;
  onQueryChange: (query: string) => void;
  onSortChange: (sort: SkillSort) => void;
  title?: string;
};

export function SkillsLeaderboard({
  skills,
  query,
  sort,
  onQueryChange,
  onSortChange,
  title = "All Skills",
}: SkillsLeaderboardProps) {
  const deferredQuery = useDeferredValue(query);
  const results = searchSkills(skills, deferredQuery, sort);
  const repos = new Set(skills.map((s) => `${s.owner}/${s.repo}`)).size;
  const owners = new Set(skills.map((s) => s.owner)).size;

  return (
    <section id="skills" aria-labelledby="skills-title" className="scroll-mt-24">
      <div className="mb-8 flex flex-col gap-4 border-b border-border pb-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs text-faint">$ ls ~/skills | sort</p>
          <h1 id="skills-title" className="text-3xl font-bold tracking-tight uppercase sm:text-4xl">
            {title}
          </h1>
          <p className="mt-3 text-[11px] tracking-[0.2em] text-primary uppercase">
            {skills.length} skills · {repos} repos · {owners} owners
          </p>
        </div>
        <SortTabs value={sort} onChange={onSortChange} />
      </div>

      <SearchSkillsInput value={query} onValueChange={onQueryChange} resultCount={results.length} />

      {results.length === 0 ? (
        <div className="mt-6 border border-dashed border-border-strong px-6 py-12 text-center">
          <p className="text-sm text-muted-foreground">
            <span className="text-destructive">grep:</span> no skills match “{deferredQuery}”
          </p>
          <p className="mt-2 text-xs text-subtle">
            Missing one?{" "}
            <Link to="/submit" className="text-primary underline underline-offset-4">
              Submit it
            </Link>
          </p>
        </div>
      ) : (
        <PagedSkillList
          key={`${deferredQuery}|${sort}`}
          skills={results}
          busy={query !== deferredQuery}
        />
      )}
    </section>
  );
}
