import { useQueryErrorResetBoundary } from "@tanstack/react-query";
import { useRouter, type ErrorComponentProps } from "@tanstack/react-router";

import { logger } from "@/shared/lib/logger";
import { Button } from "@/shared/ui/button";
import { PageShell } from "@/shared/ui/page-shell";

/** Generic error screen — never shows error.message to the user. */
export function RouteError({ error }: ErrorComponentProps) {
  const router = useRouter();
  const queryReset = useQueryErrorResetBoundary();

  function retry() {
    logger.error(error, { where: "RouteError" });
    queryReset.reset();
    void router.invalidate();
  }

  return (
    <PageShell>
      <div role="alert">
        <p className="mb-2 text-xs text-faint">$ exit 1</p>
        <h1 className="text-3xl font-bold uppercase">Something went wrong</h1>
        <p className="mt-4 text-sm">
          <span className="text-destructive">error:</span> the skills index could not be loaded.
        </p>
        <Button size="lg" className="mt-8" onClick={retry}>
          $ retry
        </Button>
      </div>
    </PageShell>
  );
}
