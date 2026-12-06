#!/usr/bin/env node
// Used by .github/workflows/add-skill.yml.
// Reads the issue-form body from $ISSUE_BODY (untrusted!), validates the repo,
// appends it to registry/repos.json and writes `result` + `message` to $GITHUB_OUTPUT.
import { appendFile, readFile, writeFile } from "node:fs/promises";

import { getRepo, isValidFullName, listSkillFiles } from "./lib/github.mjs";

const REGISTRY = new URL("../registry/repos.json", import.meta.url);

/** Issue forms render each field as "### <label>\n\n<value>". */
export function parseIssueForm(body) {
  const fields = {};
  for (const section of String(body)
    .split(/^###\s+/m)
    .slice(1)) {
    const [label, ...rest] = section.split(/\r?\n/);
    const value = rest.join("\n").trim();
    fields[label.trim().toLowerCase()] = value === "_No response_" ? "" : value;
  }
  return fields;
}

export function normaliseRepo(input) {
  return String(input ?? "")
    .trim()
    .replace(/^https?:\/\/(www\.)?github\.com\//i, "")
    .replace(/\.git$/i, "")
    .replace(/\/(tree|blob)\/.*$/, "")
    .replace(/\/+$/, "");
}

async function output(result, message) {
  console.log(`${result}: ${message}`);
  if (process.env.GITHUB_OUTPUT) {
    // single-line values only (message is built by us, not copied from the issue)
    await appendFile(
      process.env.GITHUB_OUTPUT,
      `result=${result}\nmessage=${message.replace(/\n/g, " ")}\n`,
    );
  }
}

async function main() {
  const fields = parseIssueForm(process.env.ISSUE_BODY ?? "");
  const repo = normaliseRepo(fields["repository"]);
  const path = (fields["skill folder"] ?? "").trim().replace(/^\/+|\/+$/g, "");

  if (!isValidFullName(repo)) {
    return output("invalid", "The repository must look like `owner/repo` or a github.com URL.");
  }
  if (path.includes("..") || path.length > 200 || /[^\w./-]/.test(path)) {
    return output("invalid", "The skill folder path is not valid.");
  }

  let meta;
  try {
    meta = await getRepo(repo);
  } catch {
    return output("invalid", `Repository \`${repo}\` was not found or is not public.`);
  }
  if (meta.private) return output("invalid", `Repository \`${repo}\` is private.`);

  const files = await listSkillFiles(meta, path);
  if (files.length === 0) {
    return output(
      "invalid",
      `No SKILL.md found in \`${meta.fullName}\`${path ? ` under \`${path}\`` : ""}.`,
    );
  }

  const registry = JSON.parse(await readFile(REGISTRY, "utf8"));
  const exists = registry.some(
    (r) => r.repo.toLowerCase() === meta.fullName.toLowerCase() && (r.path ?? "") === path,
  );
  if (exists) return output("exists", `\`${meta.fullName}\` is already in the registry.`);

  registry.push({
    repo: meta.fullName,
    ...(path ? { path } : {}),
    addedAt: new Date().toISOString().slice(0, 10),
    issue: Number(process.env.ISSUE_NUMBER) || undefined,
  });
  registry.sort((a, b) => a.repo.localeCompare(b.repo));
  await writeFile(REGISTRY, `${JSON.stringify(registry, null, 2)}\n`);
  return output("added", `Added \`${meta.fullName}\` with ${files.length} skill(s).`);
}

if (
  import.meta.url === `file://${process.argv[1]}` ||
  process.argv[1]?.endsWith("add-to-registry.mjs")
) {
  main().catch(async (error) => {
    console.error(error);
    await output("error", "Unexpected error while validating the repository.");
    process.exit(1);
  });
}
