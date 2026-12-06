import { Skeleton } from "@/shared/ui/skeleton";
import { PageShell } from "@/shared/ui/page-shell";

export function PendingView() {
  return (
    <PageShell>
      <p className="mb-6 text-xs text-subtle" aria-live="polite">
        $ loading
        <span className="term-caret" />
      </p>
      <div className="space-y-4">
        <Skeleton className="h-12 w-2/3 bg-muted" />
        <Skeleton className="h-4 w-1/2 bg-muted" />
        <div className="grid gap-px border border-border bg-border">
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-16 bg-background" />
          ))}
        </div>
      </div>
    </PageShell>
  );
}
