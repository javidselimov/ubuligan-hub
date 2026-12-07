# FATALITY REPORT

> Your code deserves no mercy.

**Project:** ubuligan-hub · **Commit:** `a4251e1` · **Date:** 2026-12-07
**Scope:** whole repo (tracked files only — `src/`, `scripts/`, `.github/`, `e2e/`, root config; excluded `node_modules`, `dist`, generated `src/routeTree.gen.ts`, `public/skills.json` data, untracked `.claude/` / `.agents/`) · **Stacks:** React 19 + TypeScript 7 (TanStack Router/Query, Vite 8), Node ≥ 22 scripts, GitHub Actions · **Mode:** audit

## FLAWLESS VICTORY — 90/100

```
SECURITY      █████████░  95/100
ARCHITECTURE  █████████░  96/100
CODE QUALITY  ████████░░  80/100
PERFORMANCE   ████████░░  86/100
TESTING       ████████░░  89/100
```

| Fatalities detected | Count |
| ------------------- | ----- |
| CRITICAL            | 0     |
| HIGH                | 3     |
| MEDIUM              | 5     |
| LOW                 | 4     |

Score clears 80, but three HIGHs are real: submissions can be silently dropped, every data route
downloads a 2.85 MB index, and the code that parses untrusted issue bodies has zero tests.

## Finish these first

1. F-01 · CQ-057 — shared `registry` concurrency group cancels pending add-skill runs → submissions silently lost (`.github/workflows/add-skill.yml:10-12`)
2. F-02 · PERF-014 — 2.85 MB / 939 KB gzip `skills.json` blocks every data route, including a single skill page (`src/routes/$owner/$repo/$skill.tsx:8`)
3. F-03 · TEST-002 — `scripts/` (issue parsing, repo normalising, frontmatter, tree filtering) has no tests (`scripts/add-to-registry.mjs:12`)
4. F-04 · CQ-050 — a `%` in a relative SKILL.md link throws `URIError` and kills the whole skill page (`src/entities/skill/lib/urls.ts:35`)
5. F-05 · CQ-030 — client and bot validate the skill-folder path differently (`src/features/submit-skill/model/submit-skill.schema.ts:26-30`)

## Findings

### F-01 · [HIGH] CQ-057 Shared concurrency group drops queued submissions

- **Domain:** Code Quality · **Status:** OPEN
- **Location:** `.github/workflows/add-skill.yml:3-12`, `.github/workflows/build-index.yml:14-16`, `.github/workflows/add-skill.yml:26`
- **Evidence:**
  ```yaml
  on:
    issues:
      types: [opened, edited, labeled]
  concurrency:
    group: registry # shared with build-index.yml — one writer at a time
    cancel-in-progress: false
  ```
- **Failure scenario:** GitHub concurrency keeps at most **one pending** run per group and cancels
  the older pending run when a newer one is queued. With `cancel-in-progress: false` the running
  job survives, but the queue does not. The 6-hourly `build-index` crawls ~1000 repos and runs for
  minutes. Issue A opens → its run is pending. Issue B opens → A's pending run is **cancelled**. The
  reply step never runs, so A gets no comment and stays open, and A's repo is never added unless
  someone edits the issue. Second problem (likely, not proven): a form issue with a template label
  fires both `opened` and `labeled`. For `issues` events `actions/checkout` checks out the
  default-branch SHA **from the time of the event**. If the second run starts after the first one
  pushed, it reads a stale `repos.json` and returns `added` again. Its `git pull --rebase` then
  conflicts on the single-line `public/skills.json`. The job goes red, and the `always()` reply step
  posts a second "✅ Added" comment.
- **Fix (separate the queues; read fresh state):**
  ```yaml
  on:
    issues:
      types: [opened, edited]          # `labeled` duplicates `opened` for form issues
  concurrency:
    group: add-skill-${{ github.event.issue.number }}   # per issue: nothing gets cancelled
    cancel-in-progress: true
  # …
      - uses: actions/checkout@v4
        with: { ref: main }            # current tip, not the event SHA
  ```
  `public/skills.json` is a generated file, so a rebase conflict on it can be resolved by
  regenerating: on push failure, `git reset --hard origin/main`, re-run `add-to-registry.mjs`
  (its `exists` check now sees the current registry) and `build-index.mjs`, commit, and push again
  (up to 3 attempts).

### F-02 · [HIGH] PERF-014 Whole 2.85 MB index downloaded and parsed before any data route renders

- **Domain:** Performance · **Status:** OPEN
- **Location:** `src/routes/$owner/$repo/$skill.tsx:8`, `src/routes/$owner/index.tsx:8`, `src/routes/index.tsx:18`, `src/views/skill/ui/SkillView.tsx:14-20`, `scripts/build-index.mjs:140`
- **Evidence:**
  ```ts
  // $skill.tsx — needs ONE skill
  loader: ({ context }) => context.queryClient.ensureQueryData(skillIndexQuery()),
  // SkillView.tsx
  const skill = data.skills.find((s) => s.owner.toLowerCase() === owner.toLowerCase() && …);
  ```
  `public/skills.json`: 2,853,135 bytes raw, 939,289 bytes gzip, 986 repos / 9,377 skills.
- **Failure scenario:** A deep link to `/owner/repo/skill`, for example one shared on social media,
  first downloads ~0.9 MB compressed and Zod-decodes 9,377 objects. Only then does it start fetching
  `SKILL.md`: a two-step request waterfall (PERF-023). On a mid-range phone on 4G that is seconds of
  skeleton before content (LCP far above 2.5 s). The topic crawl (`maxReposPerTopic: 300` × 4 topics
  plus owners) grows the file every 6 h.
- **Fix (shard the index; route-level data):** have `build-index.mjs` also emit one small file per
  repo, and make the skill and owner routes load only what they need:
  ```js
  // build-index.mjs, after compact()
  for (const [key, list] of groupBy(skills, (s) => `${s.owner}/${s.repo}`.toLowerCase()))
    await writeFile(new URL(`public/r/${key}.json`, ROOT), JSON.stringify(compact(list)));
  ```
  ```ts
  // $skill.tsx
  loader: ({ context, params }) =>
    context.queryClient.ensureQueryData(repoIndexQuery(params.owner, params.repo)),
  ```
  Keep the full index for the home page only, and drop `description` there to a 100-char preview.
  Prefetch `SKILL.md` in the loader with `prefetchQuery(skillReadmeQuery(skill))` so the two
  requests overlap.

### F-03 · [HIGH] TEST-002 Untrusted-input parsing in a privileged workflow has no tests

- **Domain:** Testing · **Status:** OPEN
- **Location:** `scripts/add-to-registry.mjs:12-31`, `scripts/lib/github.mjs:10-13`, `scripts/lib/github.mjs:88-99`, `scripts/lib/github.mjs:122-144`; `vitest.config.mts:33` (coverage excludes `scripts/`)
- **Evidence:**
  ```js
  export function parseIssueForm(body) {          // input = any GitHub user's issue body,
    const fields = {};                            // runs with contents:write
    for (const section of String(body).split(/^###\s+/m).slice(1)) { … }
  ```
  `grep parseIssueForm|normaliseRepo|parseFrontmatter --include=*.test.*` → no hits.
- **Failure scenario:** these functions decide what gets committed to `main` by a bot with
  `contents: write`. F-09 below is a real bug in `parseIssueForm` that no test caught. A regression
  in `parseFrontmatter`, such as a `|` block or quoted value change, silently rewrites every
  description in the index on the next 6-hourly run.
- **Fix (characterisation tests at the module boundary):**
  ```js
  // scripts/add-to-registry.test.mjs  (add "scripts/**" to coverage.include)
  import { parseIssueForm, normaliseRepo } from "./add-to-registry.mjs";
  test("first field wins; note cannot override repository", () => {
    const body = "### Repository\n\na/b\n\n### Note\n\nx\n### Repository\nevil/repo";
    expect(parseIssueForm(body).repository).toBe("a/b");
  });
  test.each([
    ["https://github.com/a/b/tree/main/x", "a/b"],
    ["a/b.git", "a/b"],
  ])("normalises %s", (i, o) => expect(normaliseRepo(i)).toBe(o));
  ```
  Same for `isValidFullName`, `parseFrontmatter` (`>`/`|` blocks, BOM, quotes) and the prefix
  filter in `listSkillFiles` with a stubbed `fetch`.

### F-04 · [MEDIUM] CQ-050 Malformed `%` in an untrusted SKILL.md link crashes the skill page

- **Domain:** Code Quality · **Status:** OPEN
- **Location:** `src/entities/skill/lib/urls.ts:33-35`, called during render from `src/entities/skill/ui/SkillReadme.tsx:35-37`
- **Evidence:**
  ```ts
  const resolved = new URL(url, base);
  const path = resolved.pathname.replace(/^\/+/, "");
  const decoded = decodeURIComponent(path); // throws URIError
  ```
  Verified: `decodeURIComponent(new URL("100%.md","https://x.invalid/skills/a/").pathname)` → `URIError: URI malformed`.
- **Failure scenario:** any indexed SKILL.md containing `[x](100%.md)` or `![](img%.png)` throws
  inside `urlTransform`. No closer boundary exists, so the error reaches the route `errorComponent`
  and the whole page is replaced by "the skills index could not be loaded". That message is wrong,
  and the retry fails every time. Any repo author can take down their own skill page, and anyone
  can file it.
- **Fix (guard + local boundary, see F-06):**
  ```ts
  function safeDecode(p: string): string {
    try {
      return decodeURIComponent(p);
    } catch {
      return p;
    }
  }
  const decoded = safeDecode(path);
  ```
  Add `expect(resolveSkillUrl(skill, "100%.md", "link")).toContain("100%25.md")` to `urls.test.ts`.

### F-05 · [MEDIUM] CQ-030 Client and bot validate the same issue-form fields with different rules

- **Domain:** Code Quality · **Status:** OPEN
- **Location:** `src/features/submit-skill/model/submit-skill.schema.ts:3-30` vs `scripts/add-to-registry.mjs:24-31,47-54` and `scripts/lib/github.mjs:6`
- **Evidence:**
  ```ts
  // client
  path: z.string().trim().max(200).refine((p) => p === "" || !p.includes(".."), …),
  ```
  ```js
  // bot
  if (path.includes("..") || path.length > 200 || /[^\w./-]/.test(path)) return output("invalid", …);
  ```
- **Failure scenario:** a user enters `skills/my skill` or `skills/café`. The client accepts it, the
  GitHub issue is filed, and the bot rejects it with "The skill folder path is not valid." The user
  has created a public issue for nothing. The `NAME` regex and the repo normalising logic are also
  copied in both places, so the next rule change will land in only one of them.
- **Fix (Extract shared module):** move `NAME`, `normaliseRepo` and `isValidPath` into one
  dependency-free `scripts/lib/validate.mjs` (JS + `.d.ts`). Import it from `submit-skill.schema.ts`
  through a `@/shared/lib` re-export, and add the bot's character check to the client:
  ```ts
  .refine((p) => p === "" || (!p.includes("..") && !/[^\w./-]/.test(p)),
          "Letters, digits, . _ - / only")
  ```

### F-06 · [MEDIUM] ARCH-042 No error boundary around untrusted-content rendering; one generic route error for everything

- **Domain:** Architecture · **Status:** OPEN
- **Location:** `src/views/skill/ui/components/ReadmeSection.tsx:54-58`, `src/app/layout/RouteError.tsx:24-26`, `src/app/router.tsx:14`
- **Evidence:**
  ```tsx
  {
    data !== undefined && (
      <Suspense fallback={<ReadmeSkeleton />}>
        <LazySkillReadme skill={skill} markdown={data} /> // no ErrorBoundary
      </Suspense>
    );
  }
  ```
  ```tsx
  <span className="text-destructive">error:</span> the skills index could not be loaded.
  ```
- **Failure scenario:** a render error in third-party markdown (F-04, or a chunk-load failure after
  a deploy invalidates `SkillReadme-*.js`) destroys the install commands and metadata that were
  already rendered. It shows a message blaming the index, which loaded fine.
- **Fix (local boundary, honest message):** wrap `<LazySkillReadme>` in an error boundary whose
  fallback matches the existing `isError` block ("could not render SKILL.md · view on github"). Make
  `RouteError` generic ("this page failed to load").

### F-07 · [MEDIUM] PERF-028 Content directory is client-rendered only

- **Domain:** Performance · **Status:** OPEN
- **Location:** `index.html:12-16`, `vercel.json:5-7`
- **Evidence:**
  ```html
  <title>ubuligan-hub — agent skills directory</title>
  </head><body><div id="root"></div>
  ```
  Every path rewrites to that same `index.html`. Per-page `<title>` exists only after JS runs (`SkillView.tsx:40`).
- **Failure scenario:** link unfurlers (Slack, X, Discord) and non-JS crawlers get the same generic
  title and description for every one of 9,377 skill URLs. A directory site gets no per-skill search
  or share previews. LCP also waits on JS + F-02.
- **Fix (pre-render at build):** the data is static and rebuilt every 6 h, so emit static HTML per
  skill page at build time (TanStack Router prerender / a small `vite build` post-step writing
  `dist/<owner>/<repo>/<skill>/index.html` with `<title>` + `og:*` + description). At minimum, add
  `og:title`/`og:description` to `index.html`.

### F-08 · [MEDIUM] SEC-071 Actions pinned to mutable tags in jobs holding `contents: write`

- **Domain:** Security · **Status:** OPEN
- **Location:** `.github/workflows/add-skill.yml:26-27`, `.github/workflows/build-index.yml:25-26`, `.github/workflows/ci.yml:20-21,36-37,46-47,57`
- **Evidence:**
  ```yaml
  permissions:
    contents: write
    issues: write
  steps:
    - uses: actions/checkout@v4
    - uses: actions/setup-node@v4
  ```
- **Failure scenario:** a retagged or compromised `v4` runs with a token that can push to `main`.
  Vercel deploys `main` automatically, so the compromise reaches production with no human step.
- **Fix (pin by SHA):** `uses: actions/checkout@<full-40-char-sha> # v4.x.y`, same for
  `setup-node` and `upload-artifact`. Add Dependabot `package-ecosystem: github-actions` to keep
  the pins current.

### F-09 · [LOW] SEC — Issue-form parser is last-field-wins; the Note field can override Repository/Skill folder

- **Domain:** Security · **Status:** OPEN
- **Location:** `scripts/add-to-registry.mjs:14-20`
- **Evidence:**
  ```js
  for (const section of String(body).split(/^###\s+/m).slice(1)) {
    …
    fields[label.trim().toLowerCase()] = value === "_No response_" ? "" : value;
  ```
  Verified: body with Repository `ubuligan-skills/yaddash` and Note `hi\n### Repository\nevil/repo`
  → `{ repository: 'evil/repo', … }`.
- **Failure scenario:** the issue title and the rendered Repository field show `good/repo`, while
  the bot adds `evil/repo`. Anyone reading the issue history is misled. Impact is low because the
  bot accepts any public repo anyway.
- **Fix:** `if (!(key in fields)) fields[key] = …` (first occurrence wins). Test in F-03.

### F-10 · [LOW] CQ — Truncated Git tree responses silently index only part of a repo

- **Domain:** Code Quality · **Status:** OPEN
- **Location:** `scripts/lib/github.mjs:89-98`
- **Evidence:**
  ```js
  const { data } = await gh(`/repos/${meta.fullName}/git/trees/${…}?recursive=1`);
  return data.tree.filter(…)   // data.truncated never checked
  ```
- **Failure scenario:** a large monorepo (beyond the recursive tree API's entry and size limit) is
  missing SKILL.md files with no warning. With `add-skill`, the bot can even reply "No SKILL.md
  found".
- **Fix:** `if (data.truncated) console.warn(\`${meta.fullName}: tree truncated, results partial\`);`.
When a `prefix`is given, list`/git/trees/{branch}:{prefix}?recursive=1` instead.

### F-11 · [LOW] CQ-031 Dead code and dependencies shipped in `dependencies`

- **Domain:** Code Quality · **Status:** OPEN
- **Location:** `package.json:21` (`"cn": "^0.5.2"`, never imported; `src/shared/lib/cn.ts` is used instead), `package.json:35` (`zustand`, used only by the unused `src/shared/lib/create-resettable-store.ts:1-24`), `src/shared/lib/safe-url.ts:14-19` (`safeRedirect`, unused)
- **Evidence:** `grep -rn 'from "cn"\|createResettableStore\|safeRedirect' src` → only the definitions.
- **Failure scenario:** extra install surface (the `cn` package ships a `bin/`) and audit noise.
  Readers also assume global stores and redirect params exist when they don't.
- **Fix:** `npm rm cn zustand`. Delete `create-resettable-store.ts` and `safeRedirect`. Re-add them
  when a real caller exists.

### F-12 · [LOW] TEST-016 E2E specs depend on live, auto-regenerated data

- **Domain:** Testing · **Status:** OPEN
- **Location:** `e2e/specs/search.spec.ts:82-93`, `e2e/specs/smoke.spec.ts:126-128`
- **Evidence:**
  ```ts
  await search.fill("yaddash");
  await expect(page).toHaveURL(/\/ubuligan-skills\/yaddash\/yaddash$/);
  ```
- **Failure scenario:** `public/skills.json` is rewritten by a bot every 6 h from external GitHub
  state. If `ubuligan-skills/yaddash` is renamed, archived or its frontmatter `name` changes, CI on
  unrelated PRs goes red. `search.spec.ts` also leaves `raw.githubusercontent.com` unstubbed, so it
  makes real network calls.
- **Fix:** serve a fixture index in E2E:
  `await context.route("**/skills.json", (r) => r.fulfill({ path: "e2e/fixtures/skills.json" }))`,
  and copy the third-party stub from `smoke.spec.ts` into `search.spec.ts`.

## Suspicions (unverified, no score impact)

- **Unmoderated listing → install commands for arbitrary code.** Any public repo with a SKILL.md
  gets in through the topic crawl or the issue bot, and the site shows a copy-ready `npx skills add …`
  with no "unreviewed third-party code" notice. Install strings themselves are injection-safe
  (owner/repo/name are regex-validated in `build-index.mjs:22,37`). Whether to add a notice or
  allow/deny lists is a product decision.
- **Duplicate skill names within a repo are silently dropped** (`build-index.mjs:118`, first id
  wins). Usually harmless (mirrored `.claude/` + `.agents/` copies), but genuinely different skills
  that share a `name` are hidden. Logging the drop would confirm how often this happens.

## Tooling run

| Command                                         | Result                                                                                     |
| ----------------------------------------------- | ------------------------------------------------------------------------------------------ |
| `npx vitest run`                                | `Tests  52 passed (52)`                                                                    |
| `npm run typecheck` (`tsc -b`)                  | exit 0, no errors                                                                          |
| `npx oxlint`                                    | no findings in tracked files (hits only in untracked `.claude/` / `.agents/` skill copies) |
| `npm audit --omit=dev`                          | `found 0 vulnerabilities`                                                                  |
| `wc -c public/skills.json` / `gzip -c \| wc -c` | 2,853,135 / 939,289 bytes                                                                  |

## Score arithmetic

| Domain       | Start | Penalties                                    | Score | Weight |
| ------------ | ----- | -------------------------------------------- | ----- | ------ |
| Security     | 100   | F-08 −4, F-09 −1                             | 95    | 25%    |
| Architecture | 100   | F-06 −4                                      | 96    | 20%    |
| Code Quality | 100   | F-01 −10, F-04 −4, F-05 −4, F-10 −1, F-11 −1 | 80    | 20%    |
| Performance  | 100   | F-02 −10, F-07 −4                            | 86    | 15%    |
| Testing      | 100   | F-03 −10, F-12 −1                            | 89    | 20%    |

Overall = 0.25·95 + 0.20·96 + 0.20·80 + 0.15·86 + 0.20·89 = 23.75 + 19.20 + 16.00 + 12.90 + 17.80 = 89.65 → **90** (no open CRITICAL, no cap)

---

Generated by **Fatality** — `npx skills add ubuligan-skills/fatality`
