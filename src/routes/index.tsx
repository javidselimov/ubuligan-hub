import { createFileRoute } from "@tanstack/react-router";
import { z } from "zod";

import { PendingView, RouteError } from "@/app/layout";
import { skillIndexQuery, type SkillSort } from "@/entities/skill";
import { HomeView } from "@/views/home";

// Both params optional in the URL; defaults applied below so links to "/" need no search.
const SearchSchema = z.object({
  q: z.string().max(100).optional().catch(undefined),
  sort: z.enum(["stars", "recent", "name"]).optional().catch(undefined),
});

type HomeUrlSearch = { q?: string; sort?: SkillSort };

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): HomeUrlSearch => SearchSchema.parse(search),
  loader: ({ context }) => context.queryClient.ensureQueryData(skillIndexQuery()),
  pendingComponent: PendingView,
  errorComponent: RouteError,
  component: function HomeRoute() {
    const { q = "", sort = "stars" } = Route.useSearch();
    const navigate = Route.useNavigate();
    return (
      <HomeView
        q={q}
        sort={sort}
        onSearchChange={(next) =>
          void navigate({
            // drop defaults so the URL stays clean
            search: (prev) => {
              const merged = { ...prev, ...next };
              return {
                q: merged.q || undefined,
                sort: merged.sort === "stars" ? undefined : merged.sort,
              };
            },
            replace: true,
          })
        }
      />
    );
  },
});
