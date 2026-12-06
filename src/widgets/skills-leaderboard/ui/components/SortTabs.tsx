import type { SkillSort } from "@/entities/skill";
import { cn } from "@/shared/lib/cn";

export type SortTabsProps = { value: SkillSort; onChange: (sort: SkillSort) => void };

const OPTIONS: { value: SkillSort; label: string }[] = [
  { value: "stars", label: "--sort=stars" },
  { value: "recent", label: "--sort=recent" },
  { value: "name", label: "--sort=name" },
];

export function SortTabs({ value, onChange }: SortTabsProps) {
  return (
    <fieldset className="flex flex-wrap gap-2">
      <legend className="sr-only">Sort skills</legend>
      {OPTIONS.map((opt) => (
        <button
          key={opt.value}
          type="button"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
          className={cn(
            "border px-2.5 py-1 text-[11px] tracking-wider transition-colors focus-visible:outline-none",
            value === opt.value
              ? "border-primary/40 bg-primary/5 text-primary"
              : "border-border-strong text-muted-foreground hover:border-primary hover:text-primary focus-visible:border-primary",
          )}
        >
          {opt.label}
        </button>
      ))}
    </fieldset>
  );
}
