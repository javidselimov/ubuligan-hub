import { z } from "zod";

const NAME = /^[A-Za-z0-9](?:[A-Za-z0-9._-]{0,98}[A-Za-z0-9])?$/;

/** Accepts "owner/repo" or a github.com URL; normalises to "owner/repo". */
export const RepoSchema = z
  .string()
  .trim()
  .min(1, "Enter a GitHub repository")
  .transform((value, ctx) => {
    const cleaned = value
      .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
      .replace(/\.git$/i, "")
      .replace(/\/+$/, "");
    const [owner, repo, ...rest] = cleaned.split("/");
    const isTreeLink = rest.length === 0 || rest[0] === "tree" || rest[0] === "blob";
    if (!owner || !repo || !NAME.test(owner) || !NAME.test(repo) || !isTreeLink) {
      ctx.addIssue({ code: "custom", message: "Use owner/repo or https://github.com/owner/repo" });
      return z.NEVER;
    }
    return `${owner}/${repo}`;
  });

export const SubmitSkillSchema = z.object({
  repo: RepoSchema,
  path: z
    .string()
    .trim()
    .max(200, "Path is too long")
    .refine((p) => p === "" || !p.includes(".."), "Path cannot contain '..'"),
  note: z.string().trim().max(500, "Keep the note under 500 characters"),
});

export type SubmitSkillInput = z.input<typeof SubmitSkillSchema>;
export type SubmitSkillValues = z.output<typeof SubmitSkillSchema>;
