import { createFileRoute } from "@tanstack/react-router";

import { PendingView, RouteError } from "@/app/layout";
import { skillIndexQuery } from "@/entities/skill";
import { OwnerView } from "@/views/owner";

export const Route = createFileRoute("/$owner/")({
  loader: ({ context }) => context.queryClient.ensureQueryData(skillIndexQuery()),
  pendingComponent: PendingView,
  errorComponent: RouteError,
  component: function OwnerRoute() {
    const { owner } = Route.useParams();
    return <OwnerView owner={owner} />;
  },
});
