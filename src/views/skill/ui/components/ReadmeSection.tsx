import { useQuery } from "@tanstack/react-query";
import { Suspense } from "react";

import { LazySkillReadme, skillReadmeQuery, sourceUrl, type Skill } from "@/entities/skill";
import { Skeleton } from "@/shared/ui/skeleton";

export type ReadmeSectionProps = { skill: Skill };

function ReadmeSkeleton() {
  return (
    <output className="block space-y-3" aria-label="Loading SKILL.md">
      <Skeleton className="h-7 w-1/2 bg-muted" />
      <Skeleton className="h-4 w-full bg-muted" />
      <Skeleton className="h-4 w-5/6 bg-muted" />
      <Skeleton className="h-4 w-2/3 bg-muted" />
    </output>
  );
}

export function ReadmeSection({ skill }: ReadmeSectionProps) {
  const { data, isPending, isError, refetch } = useQuery(skillReadmeQuery(skill));

  return (
    <section aria-labelledby="readme-title" className="border border-border bg-black/40">
      <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-2.5 text-[11px] tracking-widest text-subtle">
        <h2 id="readme-title" className="truncate font-mono text-[11px] font-normal text-subtle">
          {skill.path}
        </h2>
        <a
          href={sourceUrl(skill)}
          target="_blank"
          rel="noopener noreferrer"
          className="shrink-0 text-primary hover:underline"
        >
          view on github ↗
        </a>
      </div>
      <div className="px-5 py-8 sm:px-8" aria-busy={isPending}>
        {isPending && <ReadmeSkeleton />}
        {isError && (
          <div role="alert" className="text-sm">
            <p>
              <span className="text-destructive">error:</span> could not load SKILL.md from GitHub.
            </p>
            <button
              type="button"
              onClick={() => void refetch()}
              className="mt-3 border border-border-strong px-3 py-1 text-xs tracking-wider uppercase hover:border-primary hover:text-primary"
            >
              retry
            </button>
          </div>
        )}
        {data !== undefined && (
          <Suspense fallback={<ReadmeSkeleton />}>
            <LazySkillReadme skill={skill} markdown={data} />
          </Suspense>
        )}
      </div>
    </section>
  );
}
