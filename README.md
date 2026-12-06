<p align="center">
  <img src="docs/banner.jpeg" alt="ubuligan-hub" width="100%">
</p>

# ubuligan-hub

An open directory of agent skills (`SKILL.md`) for Claude Code, Codex, Cursor and friends —
read straight from public GitHub repos. Static site, no backend.

## How it works

| Piece                               | What it does                                                               |
| ----------------------------------- | -------------------------------------------------------------------------- |
| `registry/repos.json`               | Repos added by hand or through the "add skill" issue form                  |
| `registry/sources.json`             | GitHub topics and owners that are scanned automatically                    |
| `scripts/build-index.mjs`           | Finds every `SKILL.md`, reads its frontmatter, writes `public/skills.json` |
| `.github/workflows/build-index.yml` | Rebuilds the index every 6 h and commits when it changed                   |
| `.github/workflows/add-skill.yml`   | Validates "add skill" issues, updates the registry, closes the issue       |
| `src/`                              | React SPA (Vite + TanStack Router/Query + Tailwind + shadcn/ui, FSD)       |

Skill pages fetch `SKILL.md` live from `raw.githubusercontent.com`; search runs in the browser
over the static index.

## Add a skill

Open the site's **/submit** page, or an issue with the **Add a skill** template. Repos tagged
with the `agent-skills` or `claude-skill` topic are picked up automatically.

## Develop

```bash
npm ci
npm run dev            # http://localhost:5173
npm run lint           # oxlint (type-aware)
npm run typecheck
npm test               # vitest
npm run test:e2e       # playwright (builds + previews the app)

# refresh the index locally (a token avoids the 60 req/h anonymous limit)
GITHUB_TOKEN=$(gh auth token) npm run index:build
```

Optional env: `VITE_HUB_REPO=owner/repo` — the repo that receives "add skill" issues
(defaults to `javidselimov/ubuligan-hub`).

## Deploy (Vercel)

Import the repo in Vercel — `vercel.json` sets the build, SPA rewrites, CSP and security
headers. Every push to `main` (including index commits from the bot) redeploys.
