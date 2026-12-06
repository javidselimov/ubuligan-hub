import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { searchSkills, skillIndexQuery, summarizeOwner } from "@/entities/skill";
import { PagedSkillList } from "@/widgets/skills-leaderboard";

import { GithubIcon } from "@/shared/ui/github-icon";
import { PageShell } from "@/shared/ui/page-shell";

export type OwnerViewProps = { owner: string };

export function OwnerView({ owner }: OwnerViewProps) {
  const { data } = useSuspenseQuery(skillIndexQuery());
  const own = data.skills.filter((s) => s.owner.toLowerCase() === owner.toLowerCase());
  const summary = summarizeOwner(data.skills, owner);

  return (
    <PageShell>
      <title>{`${owner} — ubuligan-hub`}</title>
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-subtle">
        <Link to="/" className="hover:text-primary">
          skills
        </Link>{" "}
        / <span className="text-secondary-foreground">{owner}</span>
      </nav>
      <div className="mb-10 flex flex-col gap-4 border-b border-border pb-6 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="mb-2 text-xs text-faint">$ cd ~/{owner}</p>
          <h1 className="text-3xl font-bold tracking-tight break-all uppercase sm:text-4xl">
            {owner}
          </h1>
          <p className="mt-3 text-sm text-muted-foreground">
            {summary.repos} sources · {summary.skills} skills · {summary.stars} stars
          </p>
        </div>
        <a
          href={`https://github.com/${encodeURIComponent(owner)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 border border-border-strong px-4 py-2 text-xs tracking-wider text-secondary-foreground uppercase hover:border-primary hover:text-primary"
        >
          <GithubIcon aria-hidden="true" className="size-4" /> github.com/{owner}
        </a>
      </div>
      {own.length === 0 ? (
        <p className="border border-dashed border-border-strong px-6 py-12 text-center text-sm">
          <span className="text-destructive">ls:</span> ~/{owner}: no indexed skills
        </p>
      ) : (
        <PagedSkillList skills={searchSkills(own, "")} busy={false} />
      )}
    </PageShell>
  );
}
