import { useRef } from "react";

import { useHotkey } from "@/shared/hooks/use-hotkey";

export type SearchSkillsInputProps = {
  value: string;
  onValueChange: (value: string) => void;
  resultCount?: number;
};

/** Terminal-style search box. "/" focuses it from anywhere on the page. */
export function SearchSkillsInput({ value, onValueChange, resultCount }: SearchSkillsInputProps) {
  const inputRef = useRef<HTMLInputElement>(null);

  useHotkey("/", (event) => {
    event.preventDefault();
    inputRef.current?.focus();
  });

  return (
    <search className="flex items-center gap-3 border border-border-strong bg-black/40 px-4 py-3 focus-within:border-primary focus-within:shadow-window">
      <label htmlFor="skill-search" className="shrink-0 text-sm text-primary">
        $ grep -i
      </label>
      <input
        ref={inputRef}
        id="skill-search"
        type="search"
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") onValueChange("");
        }}
        placeholder="search skills, repos, topics..."
        autoComplete="off"
        spellCheck={false}
        className="min-w-0 flex-1 bg-transparent text-sm text-heading caret-primary outline-none placeholder:text-subtle"
      />
      {resultCount !== undefined && (
        <output htmlFor="skill-search" className="hidden text-xs text-subtle sm:block">
          {resultCount} match{resultCount === 1 ? "" : "es"}
        </output>
      )}
      <kbd
        aria-hidden="true"
        className="hidden border border-border-strong px-1.5 text-[11px] text-subtle sm:block"
      >
        /
      </kbd>
    </search>
  );
}
