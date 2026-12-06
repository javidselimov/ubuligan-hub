# ubuligan-hub

Static directory of agent skills (SKILL.md) read from public GitHub repos — a skills.sh-style
site with **no backend**. Hosted on Vercel.

## Frontend profile

- profile: shadcn-tailwind-tanstack-router   # next | shadcn-tailwind-tanstack-router | antd-scss-react-router | legacy

## Deviations from the team template

- Lint: **oxlint** (type-aware via `oxlint-tsgolint`), not ESLint. FSD boundaries are enforced
  with per-layer `no-restricted-imports` overrides in `.oxlintrc.json`. Every linted file must
  belong to a tsconfig (`tsconfig.scripts.json` covers `scripts/` and root `*.mjs`) — files
  outside any tsconfig make tsgolint hang.
- TypeScript 7.
- No auth / no API: `shared/api/http.ts` has no token or refresh interceptors; there is no
  `entities/session`. Relative URLs hit the static host, absolute ones public GitHub.
- Single dark "terminal" theme (no theme switcher, no `next-themes`).

## Data flow

1. `scripts/build-index.mjs` (GitHub Action, every 6 h) collects repos from
   `registry/repos.json`, GitHub topics and owners in `registry/sources.json`, finds every
   `SKILL.md`, reads its frontmatter and writes `public/skills.json` (compact wire format v2,
   decoded in `src/entities/skill/model/skill.schema.ts`).
2. The SPA loads `/skills.json` once (route loaders), searches client-side, and fetches each
   `SKILL.md` live from `raw.githubusercontent.com` (no REST rate limit).
3. "Submit" opens a prefilled issue form (`.github/ISSUE_TEMPLATE/add-skill.yml`);
   `.github/workflows/add-skill.yml` validates it with `scripts/add-to-registry.mjs`, appends
   to the registry, rebuilds the index and commits. Vercel redeploys on push.

Keep the issue-form field ids (`repo`, `path`, `note`) and labels (`Repository`,
`Skill folder`) in sync with `build-issue-url.ts` and `add-to-registry.mjs`.
