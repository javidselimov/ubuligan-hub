import { useSuspenseQuery } from "@tanstack/react-query";
import { Link } from "@tanstack/react-router";

import { installCommand, shortInstallCommand, skillIndexQuery } from "@/entities/skill";
import { CopyCommand } from "@/features/copy-command";
import { PageShell } from "@/shared/ui/page-shell";

import { ReadmeSection } from "./components/ReadmeSection";
import { SkillMeta } from "./components/SkillMeta";

export type SkillViewProps = { owner: string; repo: string; skill: string };

export function SkillView({ owner, repo, skill: name }: SkillViewProps) {
  const { data } = useSuspenseQuery(skillIndexQuery());
  const skill = data.skills.find(
    (s) =>
      s.owner.toLowerCase() === owner.toLowerCase() &&
      s.repo.toLowerCase() === repo.toLowerCase() &&
      s.name === name,
  );

  if (!skill) {
    return (
      <PageShell>
        <title>Skill not found — ubuligan-hub</title>
        <h1 className="text-2xl font-bold uppercase">Skill not found</h1>
        <p className="mt-4 text-sm">
          <span className="text-destructive">cat:</span> {owner}/{repo}/{name}: no such skill in the
          index.{" "}
          <Link to="/submit" className="text-primary underline underline-offset-4">
            Submit it
          </Link>
        </p>
      </PageShell>
    );
  }

  return (
    <PageShell>
      <title>{`${skill.name} — ${skill.owner}/${skill.repo} — ubuligan-hub`}</title>
      <nav aria-label="Breadcrumb" className="mb-6 text-xs break-all text-subtle">
        <Link to="/" className="hover:text-primary">
          skills
        </Link>{" "}
        /{" "}
        <Link to="/$owner" params={{ owner: skill.owner }} className="hover:text-primary">
          {skill.owner}
        </Link>{" "}
        / {skill.repo} / <span className="text-secondary-foreground">{skill.name}</span>
      </nav>
      <header className="mb-10 border-b border-border pb-6">
        <p className="mb-2 text-xs text-faint">$ man {skill.name}</p>
        <h1 className="text-3xl font-bold tracking-tight break-all uppercase sm:text-5xl">
          {skill.name}
        </h1>
        {skill.description && (
          <p className="mt-4 max-w-3xl text-base leading-relaxed text-pretty">
            {skill.description}
          </p>
        )}
      </header>
      <div className="grid gap-10 lg:grid-cols-[1fr_16rem]">
        <div className="min-w-0 space-y-10">
          <section aria-labelledby="install-title" className="space-y-3">
            <h2 id="install-title" className="text-xs tracking-widest text-subtle uppercase">
              ## installation
            </h2>
            <CopyCommand command={installCommand(skill)} />
            <CopyCommand command={shortInstallCommand(skill)} />
          </section>
          <ReadmeSection skill={skill} />
        </div>
        <SkillMeta skill={skill} />
      </div>
    </PageShell>
  );
}
