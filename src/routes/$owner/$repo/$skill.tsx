import { createFileRoute } from "@tanstack/react-router";

import { PendingView, RouteError } from "@/app/layout";
import { skillIndexQuery } from "@/entities/skill";
import { SkillView } from "@/views/skill";

export const Route = createFileRoute("/$owner/$repo/$skill")({
  loader: ({ context }) => context.queryClient.ensureQueryData(skillIndexQuery()),
  pendingComponent: PendingView,
  errorComponent: RouteError,
  component: function SkillRoute() {
    const params = Route.useParams();
    return <SkillView key={`${params.owner}/${params.repo}/${params.skill}`} {...params} />;
  },
});
