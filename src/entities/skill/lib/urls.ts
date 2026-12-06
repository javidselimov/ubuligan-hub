import type { Skill } from "../model/skill.schema";

type SkillLocation = Pick<Skill, "owner" | "repo" | "branch" | "path">;

const enc = (segment: string) => encodeURIComponent(segment);
const encPath = (path: string) => path.split("/").map(enc).join("/");

export function repoUrl(skill: Pick<Skill, "owner" | "repo">): string {
  return `https://github.com/${enc(skill.owner)}/${enc(skill.repo)}`;
}

/** Folder of SKILL.md ("" when it sits at the repo root). */
export function skillDir(path: string): string {
  const idx = path.lastIndexOf("/");
  return idx === -1 ? "" : path.slice(0, idx);
}

export function sourceUrl(skill: SkillLocation): string {
  return `${repoUrl(skill)}/blob/${enc(skill.branch)}/${encPath(skill.path)}`;
}

export function rawUrl(skill: SkillLocation, path = skill.path): string {
  return `https://raw.githubusercontent.com/${enc(skill.owner)}/${enc(skill.repo)}/${enc(skill.branch)}/${encPath(path)}`;
}

/**
 * Resolves a link/image from SKILL.md. Relative links point into the repo:
 * images → raw file, everything else → GitHub blob view. Absolute URLs pass through.
 */
export function resolveSkillUrl(skill: SkillLocation, url: string, kind: "link" | "image"): string {
  if (/^[a-z][a-z\d+.-]*:/i.test(url) || url.startsWith("#") || url.startsWith("//")) return url;
  const base = `https://x.invalid/${skillDir(skill.path)}/`;
  const resolved = new URL(url, base);
  const path = resolved.pathname.replace(/^\/+/, "");
  const decoded = decodeURIComponent(path);
  const target =
    kind === "image"
      ? rawUrl(skill, decoded)
      : `${repoUrl(skill)}/blob/${enc(skill.branch)}/${encPath(decoded)}`;
  return target + resolved.hash;
}

export function installCommand(skill: Pick<Skill, "owner" | "repo" | "name">): string {
  return `npx skills add ${repoUrl(skill)} --skill ${skill.name}`;
}

export function shortInstallCommand(skill: Pick<Skill, "owner" | "repo">): string {
  return `npx skills add ${skill.owner}/${skill.repo}`;
}
