/**
 * Cache policy — skills
 * owner:        ubuligan-hub
 * keys:         skillKeys.* (["skills", ...])
 * index:        /skills.json, rebuilt by GitHub Actions every 6 h → staleTime 10 min, gcTime 1 h
 * readme:       SKILL.md from raw.githubusercontent.com (CDN-cached ~5 min) → staleTime 10 min, gcTime 30 min
 * invalidation: none — read-only data, no mutations in the app
 * realtime:     none
 */
export const skillKeys = {
  all: ["skills"] as const,
  index: () => [...skillKeys.all, "index"] as const,
  readmes: () => [...skillKeys.all, "readme"] as const,
  readme: (id: string, branch: string) => [...skillKeys.readmes(), id, branch] as const,
};

export const SKILL_INDEX_CACHE = {
  staleTime: 10 * 60_000,
  gcTime: 60 * 60_000,
  refetchOnWindowFocus: false,
} as const;

export const SKILL_README_CACHE = {
  staleTime: 10 * 60_000,
  gcTime: 30 * 60_000,
  refetchOnWindowFocus: false,
} as const;
