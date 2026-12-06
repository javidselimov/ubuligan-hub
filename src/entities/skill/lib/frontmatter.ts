const FRONTMATTER = /^﻿?---\r?\n[\s\S]*?\r?\n---\r?\n?/;

/** Removes the YAML frontmatter block (name/description) from a SKILL.md body. */
export function stripFrontmatter(markdown: string): string {
  return markdown.replace(FRONTMATTER, "").trimStart();
}
