import ReactMarkdown, { defaultUrlTransform, type Components } from "react-markdown";
import rehypeSanitize from "rehype-sanitize";
import remarkGfm from "remark-gfm";

import { safeHref } from "@/shared/lib/safe-url";

import { stripFrontmatter } from "../lib/frontmatter";
import { resolveSkillUrl } from "../lib/urls";
import type { Skill } from "../model/skill.schema";

export type SkillReadmeProps = {
  skill: Pick<Skill, "owner" | "repo" | "branch" | "path">;
  markdown: string;
};

const components: Components = {
  a: ({ href, children }) => (
    <a href={safeHref(href)} target="_blank" rel="noopener noreferrer nofollow">
      {children}
    </a>
  ),
  img: ({ src, alt }) => (
    <img src={typeof src === "string" ? safeHref(src) : undefined} alt={alt ?? ""} loading="lazy" />
  ),
};

/** Untrusted SKILL.md → sanitised markdown (no raw HTML, safe URLs, links resolved into the repo). */
export function SkillReadme({ skill, markdown }: SkillReadmeProps) {
  return (
    <div className="skill-prose">
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeSanitize]}
        components={components}
        urlTransform={(url, key) =>
          defaultUrlTransform(resolveSkillUrl(skill, url, key === "src" ? "image" : "link"))
        }
      >
        {stripFrontmatter(markdown)}
      </ReactMarkdown>
    </div>
  );
}
