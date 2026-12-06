#!/usr/bin/env node
// Builds public/skills.json from three sources:
//   1. registry/repos.json   — repos added by hand or through the add-skill issue workflow
//   2. registry/sources.json — "topics": GitHub topic search
//   3. registry/sources.json — "owners": every public repo of these users/orgs
// Usage: GITHUB_TOKEN=... node scripts/build-index.mjs
import { readFile, writeFile } from "node:fs/promises";

import {
  getRepo,
  ghPaged,
  fetchRaw,
  isValidFullName,
  listSkillFiles,
  mapLimit,
  parseFrontmatter,
  toRepoMeta,
} from "./lib/github.mjs";

const ROOT = new URL("../", import.meta.url);
const OUT = new URL("public/skills.json", ROOT);
const SKILL_NAME = /^[a-z0-9][a-z0-9._-]{0,63}$/i;
const MAX_DESCRIPTION = 200; // full text is on the skill page (live SKILL.md)
const MAX_TOPICS = 8;

const readJson = async (rel, fallback) => {
  try {
    return JSON.parse(await readFile(new URL(rel, ROOT), "utf8"));
  } catch {
    return fallback;
  }
};

/** fullName(lowercase) → { meta?, prefixes:Set, sources:Set } */
const candidates = new Map();
function addCandidate(fullName, source, { meta, prefix = "" } = {}) {
  if (!isValidFullName(fullName)) return;
  const key = fullName.toLowerCase();
  const entry = candidates.get(key) ?? { fullName, prefixes: new Set(), sources: new Set() };
  entry.sources.add(source);
  entry.prefixes.add(prefix);
  if (meta) entry.meta = meta;
  candidates.set(key, entry);
}

async function collect() {
  const registry = await readJson("registry/repos.json", []);
  const sources = await readJson("registry/sources.json", { owners: [], topics: [] });

  for (const r of registry) addCandidate(r.repo, "registry", { prefix: r.path ?? "" });

  for (const owner of sources.owners ?? []) {
    const repos = await ghPaged(
      `/users/${encodeURIComponent(owner)}/repos?per_page=100&type=owner`,
    );
    for (const r of repos) {
      if (!r.fork && !r.archived) addCandidate(r.full_name, "owner", { meta: toRepoMeta(r) });
    }
  }

  for (const topic of sources.topics ?? []) {
    const q = encodeURIComponent(`topic:${topic} fork:false archived:false`);
    const repos = await ghPaged(
      `/search/repositories?q=${q}&sort=stars&order=desc&per_page=100`,
      sources.maxReposPerTopic ?? 300,
    );
    for (const r of repos) addCandidate(r.full_name, "topic", { meta: toRepoMeta(r) });
  }
}

async function indexRepo(entry) {
  const meta = entry.meta ?? (await getRepo(entry.fullName));
  if (meta.private) return [];
  // "" prefix = whole repo; otherwise only the requested folders
  const prefixes = entry.prefixes.has("") ? [""] : [...entry.prefixes];
  const paths = [
    ...new Set((await Promise.all(prefixes.map((p) => listSkillFiles(meta, p)))).flat()),
  ];

  const skills = await mapLimit(paths, 4, async (path) => {
    const fm = parseFrontmatter(await fetchRaw(meta, path));
    const dir = path.includes("/") ? path.split("/").at(-2) : meta.repo;
    const name = SKILL_NAME.test(fm.name ?? "") ? fm.name : dir;
    if (!SKILL_NAME.test(name)) return null;
    return {
      id: `${meta.owner}/${meta.repo}/${name}`,
      name,
      description: (fm.description ?? "").slice(0, MAX_DESCRIPTION),
      owner: meta.owner,
      repo: meta.repo,
      branch: meta.branch,
      path,
      stars: meta.stars,
      topics: meta.topics,
      updatedAt: meta.updatedAt,
      sources: [...entry.sources].toSorted((a, b) => a.localeCompare(b)),
    };
  });
  return skills.filter(Boolean);
}

async function main() {
  await collect();
  console.log(`candidates: ${candidates.size} repos`);

  let failures = 0;
  const perRepo = await mapLimit([...candidates.values()], 6, async (entry) => {
    try {
      return await indexRepo(entry);
    } catch (error) {
      failures++;
      console.warn(`skip ${entry.fullName}: ${error.message}`);
      return [];
    }
  });

  const byId = new Map();
  for (const skill of perRepo.flat()) if (!byId.has(skill.id)) byId.set(skill.id, skill);
  const skills = [...byId.values()].toSorted(
    (a, b) => b.stars - a.stars || a.id.localeCompare(b.id),
  );

  // Safety net: a flaky/rate-limited run must not wipe a good index.
  const previous = await readJson("public/skills.json", { skills: [] }); // any version has .skills
  if (failures > 0 && skills.length < previous.skills.length * 0.5) {
    console.error(
      `aborting: ${skills.length} skills vs ${previous.skills.length} before, ${failures} failures`,
    );
    process.exit(1);
  }

  const next = compact(skills);
  // Unchanged content → keep the old timestamp so the file (and git) stays untouched.
  const same =
    JSON.stringify([previous.repos, previous.skills]) === JSON.stringify([next.repos, next.skills]);
  if (same) {
    console.log(`unchanged: ${skills.length} skills`);
    return;
  }
  await writeFile(OUT, `${JSON.stringify(next)}\n`);
  console.log(`wrote ${skills.length} skills from ${candidates.size} repos (${failures} failures)`);
}

/**
 * Compact wire format (v2): repo data stored once, skills reference it by index.
 * Decoded in src/entities/skill/model/skill.schema.ts.
 */
function compact(skills) {
  const repos = [];
  const repoIdx = new Map();
  const out = [];
  for (const s of skills) {
    const key = `${s.owner}/${s.repo}`;
    if (!repoIdx.has(key)) {
      repoIdx.set(key, repos.length);
      repos.push({
        o: s.owner,
        r: s.repo,
        b: s.branch,
        s: s.stars,
        t: s.topics.slice(0, MAX_TOPICS),
        u: s.updatedAt,
        src: s.sources,
      });
    }
    out.push({ n: s.name, d: s.description, p: s.path, r: repoIdx.get(key) });
  }
  return { v: 2, generatedAt: new Date().toISOString(), repos, skills: out };
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
