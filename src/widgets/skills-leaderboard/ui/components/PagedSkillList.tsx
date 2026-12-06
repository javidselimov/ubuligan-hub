import { useState } from "react";

import { SkillRow, type Skill } from "@/entities/skill";

export type PagedSkillListProps = { skills: Skill[]; busy: boolean; pageSize?: number };

/** Renders `pageSize` rows at a time (index has thousands of skills). Remount via `key` to reset. */
export function PagedSkillList({ skills, busy, pageSize = 50 }: PagedSkillListProps) {
  const [visible, setVisible] = useState(pageSize);
  const shown = skills.slice(0, visible);
  const remaining = skills.length - shown.length;

  return (
    <>
      <ol
        aria-label="Skills"
        aria-busy={busy}
        className="mt-6 grid gap-px border border-border bg-border"
      >
        {shown.map((skill, i) => (
          <SkillRow key={skill.id} skill={skill} rank={i + 1} />
        ))}
      </ol>
      {remaining > 0 && (
        <div className="mt-6 flex items-center justify-between gap-4 text-xs text-subtle">
          <span>
            showing {shown.length} of {skills.length}
          </span>
          <button
            type="button"
            onClick={() => setVisible((v) => v + pageSize)}
            className="border border-border-strong px-4 py-2 tracking-wider text-secondary-foreground uppercase transition-colors hover:border-primary hover:text-primary focus-visible:border-primary focus-visible:outline-none"
          >
            $ more --next {Math.min(pageSize, remaining)}
          </button>
        </div>
      )}
    </>
  );
}
