import { useSuspenseQuery } from "@tanstack/react-query";

import { skillIndexQuery, type SkillSort } from "@/entities/skill";
import { PageShell } from "@/shared/ui/page-shell";
import { SkillsLeaderboard } from "@/widgets/skills-leaderboard";

export type HomeSearch = { q: string; sort: SkillSort };

export type HomeViewProps = HomeSearch & {
  onSearchChange: (next: Partial<HomeSearch>) => void;
};

export function HomeView({ q, sort, onSearchChange }: HomeViewProps) {
  const { data } = useSuspenseQuery(skillIndexQuery());

  return (
    <PageShell>
      <title>ubuligan-hub — agent skills directory</title>
      <SkillsLeaderboard
        skills={data.skills}
        query={q}
        sort={sort}
        onQueryChange={(value) => onSearchChange({ q: value })}
        onSortChange={(value) => onSearchChange({ sort: value })}
      />
      <p className="mt-6 text-xs text-faint">
        index generated {new Date(data.generatedAt).toLocaleString("en")} · stars from GitHub
      </p>
    </PageShell>
  );
}
