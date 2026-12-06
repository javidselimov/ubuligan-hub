// Shared helpers for the index builder and the add-skill workflow.
// Node >= 22 (global fetch). No dependencies.

const API = "https://api.github.com";
const RAW = "https://raw.githubusercontent.com";
const NAME = /^[A-Za-z0-9](?:[A-Za-z0-9._-]{0,98}[A-Za-z0-9])?$/;

export const MAX_SKILLS_PER_REPO = 50;

export function isValidFullName(fullName) {
  const [owner, repo, ...rest] = String(fullName).split("/");
  return rest.length === 0 && NAME.test(owner ?? "") && NAME.test(repo ?? "");
}

function headers() {
  const h = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "skills-hub-indexer",
  };
  if (process.env.GITHUB_TOKEN) h.Authorization = `Bearer ${process.env.GITHUB_TOKEN}`;
  return h;
}

export class GitHubError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

/** GET a GitHub REST endpoint. Retries 5xx and secondary rate limits. */
export async function gh(path, { retries = 3 } = {}) {
  for (let attempt = 0; ; attempt++) {
    const res = await fetch(path.startsWith("http") ? path : `${API}${path}`, {
      headers: headers(),
    });
    if (res.ok) return { data: await res.json(), link: res.headers.get("link") };

    const remaining = res.headers.get("x-ratelimit-remaining");
    const retryable =
      res.status >= 500 || (res.status === 403 && remaining !== "0") || res.status === 429;
    if (retryable && attempt < retries) {
      const wait = Number(res.headers.get("retry-after") ?? 0) * 1000 || 1000 * 2 ** attempt;
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    if (res.status === 403 && remaining === "0") {
      throw new GitHubError("GitHub API rate limit exceeded (set GITHUB_TOKEN)", 403);
    }
    throw new GitHubError(`GitHub ${res.status} for ${path}`, res.status);
  }
}

/** Follows `Link: rel="next"` pagination up to `max` items. */
export async function ghPaged(path, max = 1000) {
  const items = [];
  let next = path;
  while (next && items.length < max) {
    const { data, link } = await gh(next);
    items.push(...(Array.isArray(data) ? data : (data.items ?? [])));
    next = link?.match(/<([^>]+)>;\s*rel="next"/)?.[1] ?? null;
  }
  return items.slice(0, max);
}

export function toRepoMeta(r) {
  return {
    fullName: r.full_name,
    owner: r.owner.login,
    repo: r.name,
    branch: r.default_branch,
    stars: r.stargazers_count ?? 0,
    topics: r.topics ?? [],
    updatedAt: r.pushed_at ?? r.updated_at,
    private: Boolean(r.private),
    fork: Boolean(r.fork),
    archived: Boolean(r.archived),
  };
}

export async function getRepo(fullName) {
  const { data } = await gh(`/repos/${fullName}`);
  return toRepoMeta(data);
}

/** All SKILL.md paths in the repo (optionally under `prefix`). */
export async function listSkillFiles(meta, prefix = "") {
  const { data } = await gh(
    `/repos/${meta.fullName}/git/trees/${encodeURIComponent(meta.branch)}?recursive=1`,
  );
  const base = prefix.replace(/^\/+|\/+$/g, "");
  return data.tree
    .filter((n) => n.type === "blob" && (n.path === "SKILL.md" || n.path.endsWith("/SKILL.md")))
    .map((n) => n.path)
    .filter((p) => !p.split("/").includes("node_modules"))
    .filter((p) => !base || p === `${base}/SKILL.md` || p.startsWith(`${base}/`))
    .slice(0, MAX_SKILLS_PER_REPO);
}

export async function fetchRaw(meta, path) {
  const url = `${RAW}/${meta.owner}/${meta.repo}/${encodeURIComponent(meta.branch)}/${path
    .split("/")
    .map(encodeURIComponent)
    .join("/")}`;
  for (let attempt = 0; ; attempt++) {
    try {
      const res = await fetch(url, { headers: { "User-Agent": "skills-hub-indexer" } });
      if (res.ok) return res.text();
      if (res.status < 500 || attempt >= 2) {
        throw new GitHubError(`raw ${res.status} for ${url}`, res.status);
      }
    } catch (error) {
      // network errors ("fetch failed") are retried too
      if (error instanceof GitHubError || attempt >= 2) throw error;
    }
    await new Promise((r) => setTimeout(r, 1000 * 2 ** attempt));
  }
}

/** Minimal YAML frontmatter reader: `key: value`, quoted values and `>` / `|` blocks. */
export function parseFrontmatter(markdown) {
  const match = markdown.replace(/^﻿/, "").match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!match) return {};
  const out = {};
  const lines = match[1].split(/\r?\n/);
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!m) continue;
    const [, key, raw] = m;
    let value = raw.trim();
    if (/^[>|][+-]?$/.test(value)) {
      const block = [];
      while (i + 1 < lines.length && /^(\s+|$)/.test(lines[i + 1]) && lines[i + 1] !== "") {
        block.push(lines[++i].trim());
      }
      value = value.startsWith(">") ? block.join(" ") : block.join("\n");
    } else if (/^(['"]).*\1$/.test(value)) {
      value = value.slice(1, -1);
    }
    out[key] = value;
  }
  return out;
}

/** Runs `fn` over `items` with at most `limit` in flight. */
export async function mapLimit(items, limit, fn) {
  const results = Array.from({ length: items.length });
  let cursor = 0;
  async function worker() {
    while (cursor < items.length) {
      const i = cursor++;
      results[i] = await fn(items[i], i);
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, worker));
  return results;
}
