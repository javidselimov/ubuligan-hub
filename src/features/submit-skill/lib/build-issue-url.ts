import type { SubmitSkillValues } from "../model/submit-skill.schema";

/** Must match .github/ISSUE_TEMPLATE/add-skill.yml (file name + field ids). */
export const ISSUE_TEMPLATE = "add-skill.yml";

/**
 * Prefilled GitHub issue-form URL. GitHub fills form fields from query params named
 * after each field `id`. The add-skill workflow parses the resulting issue body.
 */
export function buildIssueUrl(hubRepo: string, values: SubmitSkillValues): string {
  const params = new URLSearchParams({
    template: ISSUE_TEMPLATE,
    title: `[add-skill] ${values.repo}`,
    repo: values.repo,
  });
  if (values.path) params.set("path", values.path);
  if (values.note) params.set("note", values.note);
  return `https://github.com/${hubRepo}/issues/new?${params.toString()}`;
}
