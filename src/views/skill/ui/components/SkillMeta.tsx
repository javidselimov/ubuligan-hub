import { repoUrl, type Skill } from "@/entities/skill";

export type SkillMetaProps = { skill: Skill };

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium" });

export function SkillMeta({ skill }: SkillMetaProps) {
  const rows: [string, React.ReactNode][] = [
    ["stars", `★ ${skill.stars}`],
    [
      "repository",
      <a
        key="repo"
        href={repoUrl(skill)}
        target="_blank"
        rel="noopener noreferrer"
        className="break-all text-primary hover:underline"
      >
        {skill.owner}/{skill.repo}
      </a>,
    ],
    ["branch", skill.branch],
    ["updated", dateFormat.format(new Date(skill.updatedAt))],
    ["indexed via", skill.sources.join(", ")],
  ];

  return (
    <aside
      aria-label="Skill details"
      className="space-y-6 text-sm lg:sticky lg:top-24 lg:self-start"
    >
      <dl className="grid gap-px border border-border bg-border">
        {rows.map(([label, value]) => (
          <div key={label} className="bg-background px-4 py-3">
            <dt className="text-[11px] tracking-widest text-subtle uppercase">{label}</dt>
            <dd className="mt-1 text-secondary-foreground">{value}</dd>
          </div>
        ))}
      </dl>
      {skill.topics.length > 0 && (
        <div>
          <h2 className="mb-2 font-mono text-[11px] font-normal tracking-widest text-subtle uppercase">
            topics
          </h2>
          <ul className="flex flex-wrap gap-2">
            {skill.topics.map((t) => (
              <li
                key={t}
                className="border border-primary/40 bg-primary/5 px-2 py-0.5 text-[11px] text-primary"
              >
                {t}
              </li>
            ))}
          </ul>
        </div>
      )}
    </aside>
  );
}
